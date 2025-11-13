const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db/queries');

// Mock the database queries
jest.mock('../src/db/queries');

describe('API Key Authentication Middleware', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should return 401 if API key is missing', async () => {
    const response = await request(app)
      .get('/api/analytics/event-summary')
      .expect(401);

    expect(response.body).toHaveProperty('error', 'Unauthorized');
    expect(response.body).toHaveProperty('message', 'API key is required');
  });

  it('should return 401 if API key is invalid', async () => {
    db.getApiKeyByKey.mockResolvedValue(null);

    const response = await request(app)
      .get('/api/analytics/event-summary')
      .set('x-api-key', 'invalid-key')
      .expect(401);

    expect(response.body).toHaveProperty('error', 'Unauthorized');
    expect(response.body).toHaveProperty('message', 'Invalid or inactive API key');
  });

  it('should return 401 if API key is expired', async () => {
    const expiredDate = new Date();
    expiredDate.setDate(expiredDate.getDate() - 1); // Yesterday
    
    db.getApiKeyByKey.mockResolvedValue({
      id: 1,
      application_id: 1,
      key: 'expired-key',
      is_active: true,
      expires_at: expiredDate
    });

    const response = await request(app)
      .get('/api/analytics/event-summary')
      .set('x-api-key', 'expired-key')
      .expect(401);

    expect(response.body).toHaveProperty('error', 'Unauthorized');
    expect(response.body).toHaveProperty('message', 'API key has expired');
  });

  it('should allow request with valid API key', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1); // Tomorrow
    
    db.getApiKeyByKey.mockResolvedValue({
      id: 1,
      application_id: 1,
      key: 'valid-key',
      is_active: true,
      expires_at: futureDate
    });

    // We're using a route that would normally require authentication
    // For this test, we just want to verify the middleware allows the request to proceed
    // The actual route handler would be tested separately
    const response = await request(app)
      .get('/api/analytics/event-summary')
      .set('x-api-key', 'valid-key')
      .expect(200); // This assumes the route handler returns 200 for valid requests

    // The fact that we get a 200 (rather than a 401) indicates the middleware passed the request through
    expect(response.status).toBe(200);
  });
});