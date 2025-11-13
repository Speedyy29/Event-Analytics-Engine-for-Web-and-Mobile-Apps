const express = require('express');
const db = require('../db/queries');
const { parseUserAgent, extractIpAddress } = require('../utils/helpers');
const { cache } = require('../utils/cache');
const authenticateApiKey = require('../middlewares/apiKeyAuth');
const router = express.Router();

/**
 * @swagger
 * /analytics/collect:
 *   post:
 *     summary: Submit analytics events
 *     description: Submits analytics events from a website or mobile app. Requests must be authenticated using API keys specified in the header.
 *     security:
 *       - apiKey: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventData'
 *     responses:
 *       201:
 *         description: Event collected successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventCollectionResponse'
 *       400:
 *         description: Bad request - missing required fields
 *       401:
 *         description: Unauthorized - invalid or missing API key
 *       500:
 *         description: Internal server error
 */
router.post('/collect', authenticateApiKey, async (req, res) => {
  try {
    const { event, url, referrer, ipAddress, timestamp, metadata } = req.body;
    
    // Validate required fields
    if (!event) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Event type is required'
      });
    }
    
    // Parse device information from user agent
    const deviceInfo = parseUserAgent(req.get('User-Agent'));
    
    // Extract IP address if not provided in request body
    const clientIpAddress = ipAddress || extractIpAddress(req);
    
    // Prepare event data
    const eventData = {
      application_id: req.applicationId,
      api_key_id: req.apiKey.id,
      event_type: event,
      url: url || null,
      referrer: referrer || null,
      device_type: deviceInfo.device_type,
      ip_address: clientIpAddress,
      user_agent: req.get('User-Agent') || null,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      metadata: metadata || null
    };
    
    // Store the event
    const result = await db.createEvent(eventData);
    
    res.status(201).json({
      message: 'Event collected successfully',
      eventId: result[0].id
    });
  } catch (error) {
    console.error('Event collection error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to collect event'
    });
  }
});

/**
 * @swagger
 * /analytics/event-summary:
 *   get:
 *     summary: Retrieve analytics summary for a specific event type
 *     description: Gets analytics summary with counts and device data for events
 *     security:
 *       - apiKey: []
 *     parameters:
 *       - in: query
 *         name: event
 *         schema:
 *           type: string
 *         description: Filter by event type
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for filtering (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for filtering (YYYY-MM-DD)
 *       - in: query
 *         name: appId
 *         schema:
 *           type: integer
 *         description: Application ID to filter by
 *     responses:
 *       200:
 *         description: Event summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/EventSummaryResponse'
 *       401:
 *         description: Unauthorized - invalid or missing API key
 *       500:
 *         description: Internal server error
 */
router.get('/event-summary', authenticateApiKey, cache(60), async (req, res) => {
  try {
    const { event, startDate, endDate, appId } = req.query;
    
    // Prepare filters
    const filters = {};
    if (event) filters.event_type = event;
    if (startDate) filters.start_date = new Date(startDate);
    if (endDate) filters.end_date = new Date(endDate);
    if (appId) filters.application_id = appId;
    
    // If no app ID specified, use the authenticated app
    if (!filters.application_id) {
      filters.application_id = req.applicationId;
    }
    
    // Get event summary
    const eventSummary = await db.getEventSummary(filters);
    
    // Get device data
    const deviceData = await db.getDeviceData(filters);
    
    res.json({
      event: eventSummary?.event_type || event || '',
      count: parseInt(eventSummary?.count || 0),
      uniqueUsers: 0, // This would require more complex querying
      deviceData: deviceData.reduce((acc, item) => {
        acc[item.device_type] = parseInt(item.count);
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('Event summary error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve event summary'
    });
  }
});

/**
 * @swagger
 * /analytics/user-stats:
 *   get:
 *     summary: Returns stats based on unique users
 *     description: Gets user statistics including event counts, recent events, and device details
 *     security:
 *       - apiKey: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to get stats for
 *     responses:
 *       200:
 *         description: User stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserStatsResponse'
 *       400:
 *         description: Bad request - missing user ID
 *       401:
 *         description: Unauthorized - invalid or missing API key
 *       404:
 *         description: No stats found for this user
 *       500:
 *         description: Internal server error
 */
router.get('/user-stats', authenticateApiKey, cache(60), async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'User ID is required'
      });
    }
    
    // Get user stats
    const userStats = await db.getUserStats(userId);
    
    if (!userStats) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'No stats found for this user'
      });
    }
    
    res.json({
      userId: userStats.user_id,
      totalEvents: parseInt(userStats.total_events),
      lastEvent: userStats.last_event,
      deviceDetails: userStats.metadata || {},
      ipAddress: userStats.user_id // Using user_id as IP address in our simplified model
    });
  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve user stats'
    });
  }
});

module.exports = router;