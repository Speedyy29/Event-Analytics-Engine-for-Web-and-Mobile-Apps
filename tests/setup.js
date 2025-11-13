// Test setup file
const dotenv = require('dotenv');
dotenv.config({ path: '.env.test' });

// Mock Redis for testing
jest.mock('../src/utils/cache', () => {
  return {
    redisClient: {
      get: jest.fn((key, callback) => callback(null, null)),
      setex: jest.fn((key, duration, data, callback) => callback && callback(null, 'OK')),
      del: jest.fn((key, callback) => callback && callback(null, 1)),
      ping: jest.fn((callback) => callback && callback(null, 'PONG'))
    },
    cache: () => (req, res, next) => next(),
    setCache: jest.fn(() => Promise.resolve('OK')),
    getCache: jest.fn(() => Promise.resolve(null)),
    clearCache: jest.fn(() => Promise.resolve(1))
  };
});

// Mock database queries for testing
jest.mock('../src/db/queries', () => {
  return {
    // Users
    createUser: jest.fn(() => Promise.resolve([{ id: 1, email: 'test@example.com', name: 'Test User' }])),
    getUserByEmail: jest.fn(() => Promise.resolve({ id: 1, email: 'test@example.com', name: 'Test User' })),
    getUserByGoogleId: jest.fn(() => Promise.resolve(null)),
    
    // Applications
    createApplication: jest.fn(() => Promise.resolve([{ id: 1, user_id: 1, name: 'Test App' }])),
    getApplicationsByUserId: jest.fn(() => Promise.resolve([])),
    getApplicationById: jest.fn(() => Promise.resolve({ id: 1, user_id: 1, name: 'Test App' })),
    
    // API Keys
    createApiKey: jest.fn(() => Promise.resolve([{ id: 1, application_id: 1, key: 'test-api-key', is_active: true }])),
    getApiKeyByKey: jest.fn(() => Promise.resolve({ id: 1, application_id: 1, key: 'test-api-key', is_active: true })),
    getApiKeysByApplicationId: jest.fn(() => Promise.resolve([{ id: 1, application_id: 1, key: 'test-api-key', is_active: true }])),
    revokeApiKey: jest.fn(() => Promise.resolve([{ id: 1, application_id: 1, key: 'test-api-key', is_active: false, revoked_at: new Date() }])),
    getApiKeyById: jest.fn(() => Promise.resolve({ id: 1, application_id: 1, key: 'test-api-key', is_active: true })),
    generateApiKey: jest.fn(() => 'test-api-key'),
    
    // Events
    createEvent: jest.fn(() => Promise.resolve([{ id: 1, application_id: 1, event_type: 'click' }])),
    
    // Analytics
    getEventSummary: jest.fn(() => Promise.resolve({ event_type: 'click', count: '10' })),
    getDeviceData: jest.fn(() => Promise.resolve([{ device_type: 'mobile', count: '5' }, { device_type: 'desktop', count: '5' }])),
    getUserStats: jest.fn(() => Promise.resolve({ 
      user_id: '192.168.1.1', 
      total_events: '10', 
      last_event: new Date().toISOString(),
      metadata: { browser: 'Chrome', os: 'Windows' }
    }))
  };
});