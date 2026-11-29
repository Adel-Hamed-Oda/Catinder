const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    cats: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cat',
        required: true,
      },
    ],
    // Deterministic sorted "<catIdA>_<catIdB>" key to prevent duplicate matches
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Match', matchSchema);
