require('dotenv').config();
const { MongoClient } = require('mongodb');

// The connection string is never written in the code: it comes from the environment.
const url = process.env.MONGO_URI;
const dbName = process.env.DB_NAME || 'tantaStation';

if (!url) {
  throw new Error(
    'MONGO_URI is not set. Copy .env.example to .env and put your MongoDB connection string there.'
  );
}

const client = new MongoClient(url, { ssl: true });

async function connectDB() {
  await client.connect();
  console.log('✅ Connected to MongoDB Successfully');
  return client.db(dbName);
}

module.exports = {
  connectDB,
  dbName
};
