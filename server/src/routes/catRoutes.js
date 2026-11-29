const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Cat = require('../models/Cat');
const Swipe = require('../models/Swipe');
const Match = require('../models/Match');
const { validateAndParseCatPayload } = require('../utils/validateCat');

const router = express.Router();

router.use(auth);

// GET /api/cats/me
router.get('/me', async (req, res, next) => {
  try {
    const cat = await Cat.findOne({ owner: req.userId }).populate(
      'owner',
      'username'
    );
    return res.json(cat || null);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/cats/me (create or update the logged-in user's cat profile)
router.put('/me', async (req, res, next) => {
  try {
    const parsedCat = validateAndParseCatPayload(req.body);
    if (parsedCat.error) {
      return res.status(400).json({ message: parsedCat.error });
    }

    const existingCat = await Cat.findOne({ owner: req.userId });

    const cat = await Cat.findOneAndUpdate(
      { owner: req.userId },
      { owner: req.userId, ...parsedCat.value },
      { upsert: true, returnDocument: 'after', runValidators: true }
    ).populate('owner', 'username');

    // If the cat's gender changed, clear old swipes/matches that would now be same-gender
    if (existingCat && existingCat.gender !== parsedCat.value.gender) {
      await Promise.all([
        Swipe.deleteMany({
          $or: [{ fromCat: cat._id }, { toCat: cat._id }],
        }),
        Match.deleteMany({ cats: cat._id }),
      ]);
    }

    return res.json(cat);
  } catch (err) {
    return next(err);
  }
});

// GET /api/cats/feed (opposite-gender cats not swiped on yet)
router.get('/feed', async (req, res, next) => {
  try {
    const myCat = await Cat.findOne({ owner: req.userId });
    if (!myCat) {
      return res
        .status(400)
        .json({ message: 'Create your cat profile before swiping!' });
    }

    const oppositeGender = myCat.gender === 'Male' ? 'Female' : 'Male';

    const existingSwipes = await Swipe.find({ fromCat: myCat._id }).select(
      'toCat'
    );
    const excludedIds = [myCat._id, ...existingSwipes.map((s) => s.toCat)];

    const feed = await Cat.find({
      _id: { $nin: excludedIds },
      gender: oppositeGender,
    })
      .populate('owner', 'username')
      .sort({ createdAt: -1 });

    return res.json(feed);
  } catch (err) {
    return next(err);
  }
});

// POST /api/cats/:targetCatId/swipe
router.post('/:targetCatId/swipe', async (req, res, next) => {
  try {
    const { targetCatId } = req.params;
    const { direction } = req.body;

    if (!['like', 'pass'].includes(direction)) {
      return res
        .status(400)
        .json({ message: 'Swipe direction must be "like" or "pass".' });
    }

    if (!mongoose.isValidObjectId(targetCatId)) {
      return res.status(400).json({ message: 'Invalid target cat ID.' });
    }

    const myCat = await Cat.findOne({ owner: req.userId });
    if (!myCat) {
      return res
        .status(400)
        .json({ message: 'Create your cat profile before swiping!' });
    }

    if (myCat._id.equals(targetCatId)) {
      return res
        .status(400)
        .json({ message: 'Your cat cannot swipe on itself!' });
    }

    const targetCat = await Cat.findById(targetCatId).populate(
      'owner',
      'username'
    );
    if (!targetCat) {
      return res.status(404).json({ message: 'Cat not found.' });
    }

    if (myCat.gender === targetCat.gender) {
      return res.status(400).json({
        message: 'Male cats can only match with female cats and vice versa.',
      });
    }

    await Swipe.findOneAndUpdate(
      { fromCat: myCat._id, toCat: targetCat._id },
      { direction },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    if (direction === 'like') {
      const reverseLike = await Swipe.findOne({
        fromCat: targetCat._id,
        toCat: myCat._id,
        direction: 'like',
      });

      if (reverseLike) {
        const pairKey = [myCat._id.toString(), targetCat._id.toString()]
          .sort()
          .join('_');

        const match = await Match.findOneAndUpdate(
          { pairKey },
          {
            $setOnInsert: {
              cats: [myCat._id, targetCat._id],
              pairKey,
            },
          },
          { upsert: true, returnDocument: 'after' }
        );

        return res.json({
          matched: true,
          match,
          matchedCat: targetCat,
        });
      }
    }

    return res.json({ matched: false });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
