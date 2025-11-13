const rateLimit = require('express-rate-limit');

// Rate limiter for event collection endpoint (higher limits for data ingestion)
const eventCollectionLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: {
    error: 'Too Many Requests',
    message: 'Rate limit exceeded for event collection. Please try again later.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Rate limiter for API key management endpoints
const apiKeyManagementLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too Many Requests',
    message: 'Rate limit exceeded for API key management. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for analytics endpoints
const analyticsLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 500, // limit each IP to 500 requests per windowMs
  message: {
    error: 'Too Many Requests',
    message: 'Rate limit exceeded for analytics requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  eventCollectionLimiter,
  apiKeyManagementLimiter,
  analyticsLimiter
};