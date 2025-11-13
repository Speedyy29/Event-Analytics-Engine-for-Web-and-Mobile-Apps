const express = require('express');
const db = require('../db/queries');
const router = express.Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new application and generate an API key
 *     description: Registers a new website or app to obtain an API key for analytics collection
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApplicationRegistration'
 *     responses:
 *       201:
 *         description: Application registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegistrationResponse'
 *       400:
 *         description: Bad request - missing required fields
 *       500:
 *         description: Internal server error
 */
router.post('/register', async (req, res) => {
  try {
    const { name, url, description, userEmail, userName } = req.body;
    
    // Validate required fields
    if (!name) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Application name is required'
      });
    }
    
    // For now, we'll create a simple user if email is provided
    // In a full implementation, this would integrate with Google Auth
    let userId = null;
    if (userEmail) {
      // Check if user exists
      let user = await db.getUserByEmail(userEmail);
      if (!user) {
        // Create new user
        const newUser = await db.createUser({
          email: userEmail,
          name: userName || userEmail.split('@')[0]
        });
        userId = newUser[0].id;
      } else {
        userId = user.id;
      }
    }
    
    // Create application
    const application = await db.createApplication({
      user_id: userId,
      name,
      url: url || null,
      description: description || null
    });
    
    const appId = application[0].id;
    
    // Generate API key for the application
    const apiKey = await db.createApiKey({
      application_id: appId,
      name: `${name} API Key`,
      is_active: true
    });
    
    res.status(201).json({
      message: 'Application registered successfully',
      application: {
        id: appId,
        name,
        url,
        description
      },
      apiKey: apiKey[0].key
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to register application'
    });
  }
});

/**
 * @swagger
 * /auth/api-key:
 *   get:
 *     summary: Retrieve API key for an application
 *     description: Gets the API key(s) associated with a registered application
 *     parameters:
 *       - in: query
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the application
 *     responses:
 *       200:
 *         description: API keys retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 applicationId:
 *                   type: integer
 *                 apiKeys:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       key:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       expiresAt:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Bad request - missing application ID
 *       404:
 *         description: No API keys found for this application
 *       500:
 *         description: Internal server error
 */
router.get('/api-key', async (req, res) => {
  try {
    const { applicationId } = req.query;
    
    if (!applicationId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Application ID is required'
      });
    }
    
    // Get API keys for the application
    const apiKeys = await db.getApiKeysByApplicationId(applicationId);
    
    if (!apiKeys || apiKeys.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'No API keys found for this application'
      });
    }
    
    // Return active API keys
    const activeKeys = apiKeys.filter(key => key.is_active);
    
    res.json({
      applicationId,
      apiKeys: activeKeys.map(key => ({
        id: key.id,
        name: key.name,
        key: key.key,
        createdAt: key.created_at,
        expiresAt: key.expires_at
      }))
    });
  } catch (error) {
    console.error('Get API key error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to retrieve API keys'
    });
  }
});

/**
 * @swagger
 * /auth/revoke:
 *   post:
 *     summary: Revoke an API key
 *     description: Revokes an API key to prevent further use
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RevokeApiKeyRequest'
 *     responses:
 *       200:
 *         description: API key revoked successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RevokeApiKeyResponse'
 *       400:
 *         description: Bad request - missing API key ID
 *       404:
 *         description: API key not found
 *       500:
 *         description: Internal server error
 */
router.post('/revoke', async (req, res) => {
  try {
    const { apiKeyId } = req.body;
    
    if (!apiKeyId) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'API key ID is required'
      });
    }
    
    // Revoke the API key
    const revokedKey = await db.revokeApiKey(apiKeyId);
    
    if (!revokedKey || revokedKey.length === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'API key not found'
      });
    }
    
    res.json({
      message: 'API key revoked successfully',
      apiKey: {
        id: revokedKey[0].id,
        name: revokedKey[0].name,
        isActive: revokedKey[0].is_active,
        revokedAt: revokedKey[0].revoked_at
      }
    });
  } catch (error) {
    console.error('Revoke API key error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to revoke API key'
    });
  }
});

module.exports = router;