const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.DB_NAME || 'levelupme';

let client;
let db;

async function connectDB() {
  if (db) return db;

  if (!MONGO_URI) {
    throw new Error('❌ MONGO_URI is not defined in environment variables');
  }

  try {
    client = new MongoClient(MONGO_URI);
    await client.connect();

    db = client.db(DB_NAME);

    console.log(`✅ MongoDB connected to: ${DB_NAME}`);
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

function getDB() {
  if (!db) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return db;
}

async function closeDB() {
  if (client) {
    await client.close();
    console.log('🔌 MongoDB connection closed');
  }
}

module.exports = {
  connectDB,
  getDB,
  closeDB,
};
