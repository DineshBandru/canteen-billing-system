const { MongoClient, ObjectId } = require('mongodb');

let client = null;
let db = null;

/**
 * Establishes and reuses the MongoDB connection
 */
async function connectDB() {
  if (db) {
    return db;
  }

  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME;

  if (!uri || !dbName) {
    throw new Error('MONGODB_URI and DB_NAME environment variables are required');
  }

  try {
    client = new MongoClient(uri);
    await client.connect();
    console.log('Connected to MongoDB Atlas');
    
    db = client.db(dbName);
    await initializeCollections();
    
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
}

/**
 * Returns the active database instance
 */
function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return db;
}

/**
 * Creates required indexes and initializes the counter when necessary
 */
async function initializeCollections() {
  try {
    const ordersCollection = db.collection('orders');
    const countersCollection = db.collection('counters');

    // Create unique index on orderId
    await ordersCollection.createIndex({ orderId: 1 }, { unique: true });

    // Initialize counter if it doesn't exist
    const counter = await countersCollection.findOne({ _id: 'orderId' });
    if (!counter) {
      await countersCollection.insertOne({ _id: 'orderId', sequence: 1000 });
      console.log('Counter initialized');
    }

    console.log('Collections and indexes initialized');
  } catch (error) {
    console.error('Error initializing collections:', error.message);
    throw error;
  }
}

/**
 * Closes the database connection during graceful shutdown
 */
async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('MongoDB connection closed');
  }
}

module.exports = {
  connectDB,
  getDB,
  closeDB,
  ObjectId
};
