const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Cat = require('../models/Cat');
const Match = require('../models/Match');

const router = express.Router();

router.use(auth);

// GET /api/matches?catId=...
router.get('/', async (req, res, next) => {
  try {
    const { catId } = req.query;
    let myCat = null;

    if (catId) {
      if (!mongoose.isValidObjectId(catId)) {
        return res.status(400).json({ message: 'Invalid cat ID.' });
      }
      myCat = await Cat.findOne({ _id: catId, owner: req.userId });
    } else {
      myCat = await Cat.findOne({ owner: req.userId }).sort({ createdAt: 1 });
    }

    if (!myCat) {
      return res.json([]);
    }

    const matches = await Match.find({ cats: myCat._id })
      .sort({ createdAt: -1 })
      .populate({
        path: 'cats',
        populate: { path: 'owner', select: 'username' },
      });

    const formatted = matches
      .map((match) => {
        const otherCat = match.cats.find(
          (cat) => cat && !cat._id.equals(myCat._id)
        );
        if (!otherCat) return null;

        const otherOwnerId = otherCat.owner?._id || otherCat.owner;
        if (
          otherCat.gender === myCat.gender ||
          (otherOwnerId && myCat.owner.equals(otherOwnerId))
        ) {
          return null;
        }

        return {
          _id: match._id,
          matchedAt: match.createdAt,
          cat: otherCat,
        };
      })
      .filter(Boolean);

    return res.json(formatted);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
