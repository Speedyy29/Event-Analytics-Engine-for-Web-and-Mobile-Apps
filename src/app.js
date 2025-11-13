const express = require('express');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const cors = require('cors');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Import middleware
const { eventCollectionLimiter, apiKeyManagementLimiter, analyticsLimiter } = require('./middlewares/rateLimiter');

// Import Swagger configuration
const swaggerSpec = require('./config/swagger');

// Import database connection
const db = require('./db/knex');

// Import Redis client
const { redisClient } = require('./utils/cache');

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route - Welcome message with API documentation link
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to the Website Analytics API',
    version: '1.0.0',
    documentation: '/api-docs',
    health: '/health',
    description: 'A scalable backend API for collecting and analyzing website analytics events'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Analytics API is running' });
});

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rate limiting middleware
app.use('/api/analytics/collect', eventCollectionLimiter);
app.use('/api/auth', apiKeyManagementLimiter);
app.use('/api/analytics', analyticsLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticsRoutes);

// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred'
  });
});

// Test database connection
const testDatabaseConnection = async () => {
  try {
    await db.raw('SELECT 1+1 as result');
    console.log('Database connection successful');
  } catch (error) {
    console.warn('Database connection failed:', error.message);
    console.warn('Database functionality will be limited until database is available.');
  }
};

// Test Redis connection
const testRedisConnection = async () => {
  try {
    // Only test Redis if it's connected
    if (redisClient.isOpen) {
      await redisClient.ping();
      console.log('Redis connection successful');
    } else {
      console.warn('Redis is not connected. Caching will be disabled.');
    }
  } catch (error) {
    console.warn('Redis connection failed:', error.message);
    console.warn('Redis caching will be disabled');
  }
};

// Run connection tests
testDatabaseConnection();
testRedisConnection();

module.exports = app;