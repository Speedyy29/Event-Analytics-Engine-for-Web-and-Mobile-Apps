const request = require('supertest');
const app = require('../src/app');

describe('Analytics Routes', () => {
  const validApiKey = 'test-api-key';
  
  describe('POST /api/analytics/collect', () => {
    it('should collect an analytics event with valid API key', async () => {
      const response = await request(app)
        .post('/api/analytics/collect')
        .set('x-api-key', validApiKey)
        .send({
          event: 'button_click',
          url: 'https://testapp.com/page',
          referrer: 'https://google.com',
          ipAddress: '192.168.1.1',
          timestamp: '2024-02-20T12:34:56Z',
          metadata: {
            browser: 'Chrome',
            os: 'Windows',
            screenSize: '1920x1080'
          }
        })
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Event collected successfully');
      expect(response.body).toHaveProperty('eventId');
    });

    it('should return 401 if API key is missing', async () => {
      const response = await request(app)
        .post('/api/analytics/collect')
        .send({
          event: 'button_click'
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
      expect(response.body).toHaveProperty('message', 'API key is required');
    });

    it('should return 400 if event type is missing', async () => {
      const response = await request(app)
        .post('/api/analytics/collect')
        .set('x-api-key', validApiKey)
        .send({
          url: 'https://testapp.com/page'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message', 'Event type is required');
    });
  });

  describe('GET /api/analytics/event-summary', () => {
    it('should retrieve event summary with valid API key', async () => {
      const response = await request(app)
        .get('/api/analytics/event-summary?event=button_click')
        .set('x-api-key', validApiKey)
        .expect(200);

      expect(response.body).toHaveProperty('event');
      expect(response.body).toHaveProperty('count');
      expect(response.body).toHaveProperty('uniqueUsers');
      expect(response.body).toHaveProperty('deviceData');
    });

    it('should return 401 if API key is missing', async () => {
      const response = await request(app)
        .get('/api/analytics/event-summary')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });
  });

  describe('GET /api/analytics/user-stats', () => {
    it('should retrieve user stats with valid API key', async () => {
      const response = await request(app)
        .get('/api/analytics/user-stats?userId=192.168.1.1')
        .set('x-api-key', validApiKey)
        .expect(200);

      expect(response.body).toHaveProperty('userId');
      expect(response.body).toHaveProperty('totalEvents');
      expect(response.body).toHaveProperty('lastEvent');
      expect(response.body).toHaveProperty('deviceDetails');
      expect(response.body).toHaveProperty('ipAddress');
    });

    it('should return 400 if userId is missing', async () => {
      const response = await request(app)
        .get('/api/analytics/user-stats')
        .set('x-api-key', validApiKey)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Bad Request');
      expect(response.body).toHaveProperty('message', 'User ID is required');
    });

    it('should return 401 if API key is missing', async () => {
      const response = await request(app)
        .get('/api/analytics/user-stats?userId=192.168.1.1')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Unauthorized');
    });
  });
});