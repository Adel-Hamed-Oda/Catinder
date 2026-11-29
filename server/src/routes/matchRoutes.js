const express = require('express');
const auth = require('../middleware/auth');
const Cat = require('../models/Cat');
const Match = require('../models/Match');

const router = express.Router();

router.use(auth);

// GET /api/matches
router.get('/', async (req, res, next) => {
  try {
    const myCat = await Cat.findOne({ owner: req.userId });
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
        if (!otherCat || otherCat.gender === myCat.gender) return null;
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
