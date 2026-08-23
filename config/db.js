const mongoose = require('mongoose');
const { resolveMongoUri } = require('../utils/dbState');

async function connectDB() {
  const uri = await resolveMongoUri();
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}

module.exports = connectDB;
