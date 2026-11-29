const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    throw new Error('Missing MONGODB_URI in server/.env');
  }

  await mongoose.connect(uri, { dbName: 'catinder' });
  console.log('Connected to MongoDB (database: catinder)');
}

module.exports = connectDB;
