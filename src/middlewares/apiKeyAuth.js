const db = require('../db/queries');

// API Key authentication middleware
const authenticateApiKey = async (req, res, next) => {
  try {
    // Get API key from header
    const apiKey = req.headers['x-api-key'];
    
    // Check if API key is provided
    if (!apiKey) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'API key is required'
      });
    }
    
    // Validate API key format
    if (typeof apiKey !== 'string' || apiKey.length === 0) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid API key format'
      });
    }
    
    // Get API key from database
    const keyRecord = await db.getApiKeyByKey(apiKey);
    
    // Check if API key exists and is active
    if (!keyRecord) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or inactive API key'
      });
    }
    
    // Check if API key has expired
    if (keyRecord.expires_at && new Date(keyRecord.expires_at) < new Date()) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'API key has expired'
      });
    }
    
    // Attach API key info to request object
    req.apiKey = keyRecord;
    req.applicationId = keyRecord.application_id;
    
    next();
  } catch (error) {
    console.error('API key authentication error:', error.message);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication service temporarily unavailable'
    });
  }
};

module.exports = authenticateApiKey;