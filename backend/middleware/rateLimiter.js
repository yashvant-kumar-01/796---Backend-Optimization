const rateLimit = require('express-rate-limit');

// ─────────────────────────────────────────────
// HELPER: Standard rate limit response
// ─────────────────────────────────────────────
const rateLimitResponse = (message, retryAfter = 60) => ({
  success: false,
  message,
  retryAfter: `${retryAfter} seconds`,
  timestamp: new Date().toISOString()
});

// ─────────────────────────────────────────────
// 1. GLOBAL RATE LIMITER
//    Applied to all /api/* routes
// ─────────────────────────────────────────────
const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 5,                      // 5 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Too many requests from this IP. Please try again after 15 minutes.',
    900
  ),
  skip: (req) => {
    // req.path strips the /api prefix since middleware is mounted at /api/
    return req.path === '/health';
  }
});

// ─────────────────────────────────────────────
// 2. AUTH RATE LIMITER
//    Strict limit for login/register to prevent brute force
// ─────────────────────────────────────────────
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 5,                      // Only 5 auth attempts
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
  message: rateLimitResponse(
    'Too many login attempts. Account temporarily locked. Try again in 15 minutes.',
    900
  )
});

// ─────────────────────────────────────────────
// 3. SEARCH RATE LIMITER
//    Prevent search abuse / scraping
// ─────────────────────────────────────────────
const searchRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,    // 1 minute window
  max: 5,                      // 5 searches per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Search rate limit exceeded. Please wait before searching again.',
    60
  )
});

// ─────────────────────────────────────────────
// 4. API RATE LIMITER (General v1 endpoints)
// ─────────────────────────────────────────────
const apiRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,   // 10 minutes
  max: 5,                      // 5 requests per 10 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'API rate limit exceeded. Please slow down your requests.',
    600
  )
});

// ─────────────────────────────────────────────
// 5. UPLOAD RATE LIMITER
//    Prevent large file upload abuse
// ─────────────────────────────────────────────
const uploadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,   // 1 hour
  max: 5,                      // 5 uploads per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse(
    'Upload limit reached. You can upload a maximum of 20 files per hour.',
    3600
  )
});

module.exports = {
  globalRateLimiter,
  authRateLimiter,
  searchRateLimiter,
  apiRateLimiter,
  uploadRateLimiter
};
