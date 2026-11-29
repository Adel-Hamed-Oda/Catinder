require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const connectDB = require('./config/db');
const { UPLOADS_DIR } = require('./middleware/upload');
const authRoutes = require('./routes/authRoutes');
const catRoutes = require('./routes/catRoutes');
const matchRoutes = require('./routes/matchRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://localhost:5173',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  })
);
app.use(express.json());

// Serve uploaded & seeded cat images statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Catinder API is purring!' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/cats', catRoutes);
app.use('/api/matches', matchRoutes);

// 404 fallback for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res
        .status(400)
        .json({ message: 'Cat photo must be smaller than 8 MB.' });
    }
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate entry detected.' });
  }
  if (err.name === 'ValidationError') {
    const firstMessage = Object.values(err.errors)[0]?.message;
    return res
      .status(400)
      .json({ message: firstMessage || 'Validation error.' });
  }

  console.error(err);
  return res
    .status(err.status || 500)
    .json({ message: err.message || 'Internal server error.' });
});

async function start() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('Missing JWT_SECRET in server/.env');
    }
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Catinder server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
