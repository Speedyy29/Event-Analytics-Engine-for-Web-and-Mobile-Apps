const redis = require('redis');
require('dotenv').config();

// Create Redis client only if Redis is configured
let redisClient;

if (process.env.REDIS_HOST && process.env.REDIS_HOST !== 'localhost' && process.env.REDIS_HOST !== '::1') {
  redisClient = redis.createClient({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    retry_strategy: (options) => {
      if (options.error && options.error.code === 'ECONNREFUSED') {
        // End reconnecting on a specific error and flush all commands with
        // an individual error
        return new Error('The server refused the connection');
      }
      if (options.total_retry_time > 1000 * 60 * 60) {
        // End reconnecting after a specific timeout and flush all commands
        // with an individual error
        return new Error('Retry time exhausted');
      }
      if (options.attempt > 10) {
        // End reconnecting with built in error
        return undefined;
      }
      // reconnect after
      return Math.min(options.attempt * 100, 3000);
    }
  });

  // Connect to Redis
  redisClient.on('connect', () => {
    console.log('Connected to Redis');
  });

  redisClient.on('error', (err) => {
    console.warn('Redis error:', err.message);
    console.warn('Redis caching will be disabled');
  });
} else {
  // Create a mock Redis client for development/local environments
  redisClient = {
    isOpen: false,
    connect: async () => {},
    ping: async () => {},
    get: (key, callback) => callback(null, null),
    setex: (key, duration, data, callback) => callback && callback(null),
    del: (key, callback) => callback && callback(null),
    on: () => {}
  };
  console.log('Redis not configured. Caching will be disabled.');
}

// Cache middleware for analytics endpoints
const cache = (duration = 60) => {
  return (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }
    
    // Skip caching if Redis is not available
    if (!redisClient.isOpen) {
      return next();
    }
    
    // Create cache key from URL and query parameters
    const key = '__express__' + req.originalUrl || req.url;
    
    redisClient.get(key, (err, cachedData) => {
      if (err) {
        console.error('Redis GET error:', err);
        return next();
      }
      
      if (cachedData != null) {
        // Return cached data
        try {
          const parsedData = JSON.parse(cachedData);
          return res.json(parsedData);
        } catch (parseError) {
          console.error('Error parsing cached data:', parseError);
          return next();
        }
      } else {
        // Override res.send to cache the response
        res.sendResponse = res.send;
        res.send = (body) => {
          redisClient.setex(key, duration, body);
          res.sendResponse(body);
        };
        next();
      }
    });
  };
};

// Function to manually cache data
const setCache = (key, data, duration = 60) => {
  // Skip caching if Redis is not available
  if (!redisClient.isOpen) {
    return Promise.resolve(null);
  }
  
  return new Promise((resolve, reject) => {
    const serializedData = JSON.stringify(data);
    redisClient.setex(key, duration, serializedData, (err, reply) => {
      if (err) {
        reject(err);
      } else {
        resolve(reply);
      }
    });
  });
};

// Function to get cached data
const getCache = (key) => {
  // Skip caching if Redis is not available
  if (!redisClient.isOpen) {
    return Promise.resolve(null);
  }
  
  return new Promise((resolve, reject) => {
    redisClient.get(key, (err, data) => {
      if (err) {
        reject(err);
      } else if (data) {
        try {
          resolve(JSON.parse(data));
        } catch (parseError) {
          reject(parseError);
        }
      } else {
        resolve(null);
      }
    });
  });
};

// Function to clear cache
const clearCache = (key) => {
  // Skip caching if Redis is not available
  if (!redisClient.isOpen) {
    return Promise.resolve(null);
  }
  
  return new Promise((resolve, reject) => {
    redisClient.del(key, (err, reply) => {
      if (err) {
        reject(err);
      } else {
        resolve(reply);
      }
    });
  });
};

module.exports = {
  redisClient,
  cache,
  setCache,
  getCache,
  clearCache
};