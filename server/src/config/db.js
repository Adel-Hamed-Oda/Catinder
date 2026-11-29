const mongoose = require('mongoose');
const Cat = require('../models/Cat');

async function connectDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!uri) {
    throw new Error('Missing MONGODB_URI in server/.env');
  }

  await mongoose.connect(uri, { dbName: 'catinder' });
  // Sync indexes so any old unique index on Cat.owner is dropped cleanly
  await Cat.syncIndexes();
  console.log('Connected to MongoDB (database: catinder)');
}

module.exports = connectDB;
