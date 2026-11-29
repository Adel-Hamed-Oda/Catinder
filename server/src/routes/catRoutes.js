const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const {
  uploadCatImage,
  deleteUploadedFileIfLocal,
} = require('../middleware/upload');
const Cat = require('../models/Cat');
const Swipe = require('../models/Swipe');
const Match = require('../models/Match');
const { validateAndParseCatPayload } = require('../utils/validateCat');

const router = express.Router();

router.use(auth);

async function resolveUserCat(userId, requestedCatId) {
  if (requestedCatId) {
    if (!mongoose.isValidObjectId(requestedCatId)) {
      return null;
    }
    return Cat.findOne({ _id: requestedCatId, owner: userId });
  }
  return Cat.findOne({ owner: userId }).sort({ createdAt: 1 });
}

// GET /api/cats/mine (all cats owned by the logged-in user)
router.get('/mine', async (req, res, next) => {
  try {
    const cats = await Cat.find({ owner: req.userId })
      .populate('owner', 'username')
      .sort({ createdAt: 1 });
    return res.json(cats);
  } catch (err) {
    return next(err);
  }
});

// GET /api/cats/me (first cat of the logged-in user, kept for compatibility)
router.get('/me', async (req, res, next) => {
  try {
    const cat = await Cat.findOne({ owner: req.userId })
      .populate('owner', 'username')
      .sort({ createdAt: 1 });
    return res.json(cat || null);
  } catch (err) {
    return next(err);
  }
});

// POST /api/cats (add a new cat for the logged-in owner, with optional "image" file)
router.post('/', uploadCatImage.single('image'), async (req, res, next) => {
  const uploadedPath = req.file ? `/uploads/${req.file.filename}` : '';

  try {
    const parsedCat = validateAndParseCatPayload({
      ...req.body,
      ...(uploadedPath ? { imageUrl: uploadedPath } : {}),
    });
    if (parsedCat.error) {
      if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
      return res.status(400).json({ message: parsedCat.error });
    }

    const catDoc = await Cat.create({
      owner: req.userId,
      ...parsedCat.value,
    });
    const cat = await catDoc.populate('owner', 'username');

    return res.status(201).json(cat);
  } catch (err) {
    if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
    return next(err);
  }
});

// PUT /api/cats/:catId (update a specific cat owned by the logged-in user, with optional "image" file)
router.put('/:catId', uploadCatImage.single('image'), async (req, res, next) => {
  const uploadedPath = req.file ? `/uploads/${req.file.filename}` : '';

  try {
    const { catId } = req.params;

    let existingCat = null;
    if (catId === 'me') {
      existingCat = await Cat.findOne({ owner: req.userId }).sort({
        createdAt: 1,
      });
    } else {
      if (!mongoose.isValidObjectId(catId)) {
        if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
        return res.status(400).json({ message: 'Invalid cat ID.' });
      }
      existingCat = await Cat.findOne({ _id: catId, owner: req.userId });
      if (!existingCat) {
        if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
        return res.status(404).json({ message: 'Cat not found.' });
      }
    }

    const removeImage =
      req.body.removeImage === 'true' || req.body.removeImage === true;

    let nextImageUrl = existingCat?.imageUrl || '';
    if (uploadedPath) {
      nextImageUrl = uploadedPath;
    } else if (removeImage) {
      nextImageUrl = '';
    }

    const parsedCat = validateAndParseCatPayload({
      ...req.body,
      imageUrl: nextImageUrl,
    });
    if (parsedCat.error) {
      if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
      return res.status(400).json({ message: parsedCat.error });
    }

    if (!existingCat) {
      const created = await Cat.create({
        owner: req.userId,
        ...parsedCat.value,
      });
      return res.json(await created.populate('owner', 'username'));
    }

    const previousImageUrl = existingCat.imageUrl;

    const updatedCat = await Cat.findByIdAndUpdate(
      existingCat._id,
      { ...parsedCat.value },
      { returnDocument: 'after', runValidators: true }
    ).populate('owner', 'username');

    if (previousImageUrl && previousImageUrl !== updatedCat.imageUrl) {
      deleteUploadedFileIfLocal(previousImageUrl);
    }

    // If the cat's gender changed, clear old swipes/matches that would now be same-gender
    if (existingCat.gender !== parsedCat.value.gender) {
      await Promise.all([
        Swipe.deleteMany({
          $or: [{ fromCat: updatedCat._id }, { toCat: updatedCat._id }],
        }),
        Match.deleteMany({ cats: updatedCat._id }),
      ]);
    }

    return res.json(updatedCat);
  } catch (err) {
    if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
    return next(err);
  }
});

// DELETE /api/cats/:catId (remove a cat from the owner's roster & clean up its swipes/matches/photo)
router.delete('/:catId', async (req, res, next) => {
  try {
    const { catId } = req.params;
    if (!mongoose.isValidObjectId(catId)) {
      return res.status(400).json({ message: 'Invalid cat ID.' });
    }

    const cat = await Cat.findOneAndDelete({ _id: catId, owner: req.userId });
    if (!cat) {
      return res.status(404).json({ message: 'Cat not found.' });
    }

    if (cat.imageUrl) {
      deleteUploadedFileIfLocal(cat.imageUrl);
    }

    await Promise.all([
      Swipe.deleteMany({
        $or: [{ fromCat: cat._id }, { toCat: cat._id }],
      }),
      Match.deleteMany({ cats: cat._id }),
    ]);

    return res.json({ deletedCatId: cat._id });
  } catch (err) {
    return next(err);
  }
});

// GET /api/cats/feed?catId=... (opposite-gender cats from OTHER owners not swiped on yet)
router.get('/feed', async (req, res, next) => {
  try {
    const myCat = await resolveUserCat(req.userId, req.query.catId);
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
      owner: { $ne: req.userId },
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
    const { direction, fromCatId } = req.body;

    if (!['like', 'pass'].includes(direction)) {
      return res
        .status(400)
        .json({ message: 'Swipe direction must be "like" or "pass".' });
    }

    if (!mongoose.isValidObjectId(targetCatId)) {
      return res.status(400).json({ message: 'Invalid target cat ID.' });
    }

    const myCat = await resolveUserCat(req.userId, fromCatId);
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

    const targetOwnerId = targetCat.owner?._id || targetCat.owner;
    if (myCat.owner.equals(targetOwnerId)) {
      return res.status(400).json({
        message: 'Cats from the same owner cannot match with each other!',
      });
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
