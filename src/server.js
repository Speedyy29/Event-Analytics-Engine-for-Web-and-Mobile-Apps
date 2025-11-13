const app = require('./app');
const { redisClient } = require('./utils/cache');
require('dotenv').config();

// Get port from environment variable or default to 3000
// Render will set the PORT environment variable
const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;

// Connect to Redis
const connectRedis = async () => {
  try {
    // Only try to connect if Redis is configured (not localhost in production)
    if (process.env.REDIS_HOST && process.env.REDIS_HOST !== 'localhost' && process.env.REDIS_HOST !== '::1') {
      await redisClient.connect();
      console.log('Redis client connected');
    } else if (!process.env.REDIS_HOST || process.env.REDIS_HOST === 'localhost' || process.env.REDIS_HOST === '::1') {
      console.log('Redis not configured for production. Caching will be disabled.');
    }
  } catch (error) {
    console.warn('Failed to connect to Redis:', error.message);
    console.warn('Redis caching will be disabled');
  }
};

// Start server after connecting to Redis
const startServer = () => {
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Analytics API server is running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
  });

  // Handle server errors
  server.on('error', (error) => {
    console.error('Server error:', error);
  });
};

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

// Connect to Redis and then start the server
connectRedis().then(() => {
  startServer();
}).catch((error) => {
  console.error('Failed to start server:', error);
  // Still start the server even if Redis connection fails
  startServer();
});