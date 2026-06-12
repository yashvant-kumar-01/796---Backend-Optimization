const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // ─── Connection Pool Optimization ───
      maxPoolSize: 10,          // Max concurrent connections
      minPoolSize: 2,           // Keep at least 2 connections alive
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,

      // ─── Auto-Index (disable in production for performance) ───
      autoIndex: process.env.NODE_ENV !== 'production',
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // ─── Create Optimized Indexes on startup ───
    if (process.env.NODE_ENV !== 'test') {
      await createIndexes();
    }
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

// ─────────────────────────────────────────────
// CREATE INDEXES FOR FAST SEARCH
// ─────────────────────────────────────────────
const createIndexes = async () => {
  try {
    const db = mongoose.connection.db;

    // ── Products Collection Indexes ──
    await db.collection('products').createIndexes([
      // Text index for full-text search
      { key: { name: 'text', description: 'text', category: 'text' }, name: 'product_text_search' },
      // Category + price for filtered queries
      { key: { category: 1, price: -1 }, name: 'category_price_idx' },
      // Seller lookup
      { key: { seller: 1, createdAt: -1 }, name: 'seller_date_idx' },
      // Active products sorted by date
      { key: { isActive: 1, createdAt: -1 }, name: 'active_date_idx' },
      // Price range queries
      { key: { price: 1 }, name: 'price_idx' },
    ]);

    // ── Users Collection Indexes ──
    await db.collection('users').createIndexes([
      { key: { email: 1 }, unique: true, name: 'email_unique_idx' },
      { key: { role: 1 }, name: 'role_idx' },
      { key: { createdAt: -1 }, name: 'user_date_idx' },
    ]);

    // ── Orders Collection Indexes ──
    await db.collection('orders').createIndexes([
      { key: { buyer: 1, createdAt: -1 }, name: 'buyer_date_idx' },
      { key: { seller: 1, status: 1 }, name: 'seller_status_idx' },
      { key: { status: 1, createdAt: -1 }, name: 'status_date_idx' },
      { key: { createdAt: -1 }, name: 'order_date_idx' },
    ]);

    // ── Auctions Collection Indexes ──
    await db.collection('auctions').createIndexes([
      { key: { endTime: 1, status: 1 }, name: 'auction_end_status_idx' },
      { key: { seller: 1, status: 1 }, name: 'auction_seller_idx' },
      { key: { startingPrice: 1 }, name: 'auction_price_idx' },
    ]);

    console.log('✅ MongoDB Indexes created successfully for fast search');
  } catch (error) {
    // Indexes may already exist
    if (error.code !== 85 && error.code !== 86) {
      console.warn('⚠️  Index creation warning:', error.message);
    }
  }
};

module.exports = connectDB;
