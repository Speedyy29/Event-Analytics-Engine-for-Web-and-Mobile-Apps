const request = require('supertest');
const app = require('../src/app');

describe('Auth Routes', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new application and return an API key', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Application',
          url: 'https://testapp.com',
          description: 'A test application',
          userEmail: 'test@example.com',
          userName: 'Test User'
        })
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('application');
      expect(response.body).toHaveProperty('apiKey');
      expect(response.body.application).toHaveProperty('id');
      expect(response.body.application).toHaveProperty('name', 'Test Application');
    });

    it('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          url: 'https://testapp.com'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message', 'Application name is required');
    });
  });

  describe('GET /api/auth/api-key', () => {
    it('should retrieve API keys for an application', async () => {
      const response = await request(app)
        .get('/api/auth/api-key?applicationId=1')
        .expect(200);

      expect(response.body).toHaveProperty('applicationId', '1');
      expect(response.body).toHaveProperty('apiKeys');
      expect(Array.isArray(response.body.apiKeys)).toBe(true);
    });

    it('should return 400 if applicationId is missing', async () => {
      const response = await request(app)
        .get('/api/auth/api-key')
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message', 'Application ID is required');
    });
  });

  describe('POST /api/auth/revoke', () => {
    it('should revoke an API key', async () => {
      const response = await request(app)
        .post('/api/auth/revoke')
        .send({
          apiKeyId: 1
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'API key revoked successfully');
      expect(response.body).toHaveProperty('apiKey');
      expect(response.body.apiKey).toHaveProperty('id', 1);
      expect(response.body.apiKey).toHaveProperty('isActive', false);
    });

    it('should return 400 if apiKeyId is missing', async () => {
      const response = await request(app)
        .post('/api/auth/revoke')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message', 'API key ID is required');
    });
  });
});