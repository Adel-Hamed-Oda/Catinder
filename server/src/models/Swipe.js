const mongoose = require('mongoose');

const swipeSchema = new mongoose.Schema(
  {
    fromCat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cat',
      required: true,
    },
    toCat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cat',
      required: true,
    },
    direction: {
      type: String,
      enum: ['like', 'pass'],
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent a cat from swiping twice on the same target cat
swipeSchema.index({ fromCat: 1, toCat: 1 }, { unique: true });

module.exports = mongoose.model('Swipe', swipeSchema);
