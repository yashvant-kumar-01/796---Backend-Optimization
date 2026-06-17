const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();

// ─────────────────────────────────────────────
// 1. SECURITY MIDDLEWARES
// ─────────────────────────────────────────────
app.use(helmet());                    // Set secure HTTP headers
app.use(mongoSanitize());             // Prevent NoSQL injection
app.use(compression());               // Gzip compress all responses

// ─────────────────────────────────────────────
// 2. CORS CONFIGURATION
// ─────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:3000',
  'https://796-backend-optimization.vercel.app',
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ─────────────────────────────────────────────
// 3. BODY PARSERS
// ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─────────────────────────────────────────────
// 4. LOGGER
// ─────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ─────────────────────────────────────────────
// 5. RATE LIMITER MIDDLEWARE
// ─────────────────────────────────────────────
const {
  globalRateLimiter,
  authRateLimiter,
  searchRateLimiter,
  apiRateLimiter
} = require('./middleware/rateLimiter');

app.use('/api/', globalRateLimiter);
app.use('/api/auth/', authRateLimiter);
app.use('/api/search/', searchRateLimiter);
app.use('/api/v1/', apiRateLimiter);

// ─────────────────────────────────────────────
// 6. ROUTES
// ─────────────────────────────────────────────
const authRoutes    = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const userRoutes    = require('./routes/userRoutes');
const searchRoutes  = require('./routes/searchRoutes');
const healthRoutes  = require('./routes/healthRoutes');

app.use('/api/auth',    authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users',   userRoutes);
app.use('/api/search',  searchRoutes);
app.use('/api/health',  healthRoutes);

// Root
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Task 796 - Backend Optimization Server Running',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ─────────────────────────────────────────────
// 7. DATABASE CONNECTION & SERVER START
// ─────────────────────────────────────────────
const connectDB = require('./config/db');
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
};

startServer();

module.exports = app;
