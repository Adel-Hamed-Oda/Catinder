const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Cat = require('../models/Cat');
const {
  uploadCatImage,
  deleteUploadedFileIfLocal,
} = require('../middleware/upload');
const { validateAndParseCatPayload } = require('../utils/validateCat');

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/auth/register (supports JSON or multipart/form-data with optional "image" file)
router.post(
  '/register',
  uploadCatImage.single('image'),
  async (req, res, next) => {
    const uploadedPath = req.file ? `/uploads/${req.file.filename}` : '';

    try {
      const rawUsername =
        typeof req.body.username === 'string' ? req.body.username : '';
      const password =
        typeof req.body.password === 'string' ? req.body.password : '';
      const username = rawUsername.trim().toLowerCase();

      if (username.length < 2 || username.length > 30) {
        if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
        return res
          .status(400)
          .json({ message: 'Username must be between 2 and 30 characters.' });
      }

      if (password.length < 4) {
        if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
        return res
          .status(400)
          .json({ message: 'Password must be at least 4 characters.' });
      }

      let rawCat = req.body.cat;
      if (typeof rawCat === 'string') {
        try {
          rawCat = JSON.parse(rawCat);
        } catch {
          rawCat = {};
        }
      }

      const catInput = {
        ...(rawCat && typeof rawCat === 'object' ? rawCat : {}),
        ...(uploadedPath ? { imageUrl: uploadedPath } : {}),
      };

      const parsedCat = validateAndParseCatPayload(catInput);
      if (parsedCat.error) {
        if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
        return res.status(400).json({ message: parsedCat.error });
      }

      const existingUser = await User.findOne({ username });
      if (existingUser) {
        if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
        return res
          .status(409)
          .json({ message: 'That username is already taken.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ username, passwordHash });

      const catDoc = await Cat.create({
        owner: user._id,
        ...parsedCat.value,
      });
      const cat = await catDoc.populate('owner', 'username');

      const token = signToken(user._id);

      return res.status(201).json({
        token,
        user: { id: user._id, username: user.username },
        cats: [cat],
        cat,
      });
    } catch (err) {
      if (uploadedPath) deleteUploadedFileIfLocal(uploadedPath);
      return next(err);
    }
  }
);

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const rawUsername =
      typeof req.body.username === 'string' ? req.body.username : '';
    const password =
      typeof req.body.password === 'string' ? req.body.password : '';
    const username = rawUsername.trim().toLowerCase();

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: 'Username and password are required.' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const cats = await Cat.find({ owner: user._id })
      .populate('owner', 'username')
      .sort({ createdAt: 1 });
    const token = signToken(user._id);

    return res.json({
      token,
      user: { id: user._id, username: user.username },
      cats,
      cat: cats[0] || null,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
