const db = require('./knex');
const crypto = require('crypto');

// Helper function to generate API keys
const generateApiKey = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Users queries
const createUser = async (userData) => {
  try {
    return await db('users').insert(userData).returning('*');
  } catch (error) {
    console.error('Database error in createUser:', error.message);
    throw new Error('Database operation failed');
  }
};

const getUserByEmail = async (email) => {
  try {
    return await db('users').where({ email }).first();
  } catch (error) {
    console.error('Database error in getUserByEmail:', error.message);
    throw new Error('Database operation failed');
  }
};

const getUserByGoogleId = async (googleId) => {
  try {
    return await db('users').where({ google_id: googleId }).first();
  } catch (error) {
    console.error('Database error in getUserByGoogleId:', error.message);
    throw new Error('Database operation failed');
  }
};

// Applications queries
const createApplication = async (appData) => {
  try {
    return await db('applications').insert(appData).returning('*');
  } catch (error) {
    console.error('Database error in createApplication:', error.message);
    throw new Error('Database operation failed');
  }
};

const getApplicationsByUserId = async (userId) => {
  try {
    return await db('applications').where({ user_id: userId });
  } catch (error) {
    console.error('Database error in getApplicationsByUserId:', error.message);
    throw new Error('Database operation failed');
  }
};

const getApplicationById = async (id) => {
  try {
    return await db('applications').where({ id }).first();
  } catch (error) {
    console.error('Database error in getApplicationById:', error.message);
    throw new Error('Database operation failed');
  }
};

// API Keys queries
const createApiKey = async (apiKeyData) => {
  try {
    // Generate a unique API key if not provided
    if (!apiKeyData.key) {
      apiKeyData.key = generateApiKey();
    }
    return await db('api_keys').insert(apiKeyData).returning('*');
  } catch (error) {
    console.error('Database error in createApiKey:', error.message);
    throw new Error('Database operation failed');
  }
};

const getApiKeyByKey = async (key) => {
  try {
    return await db('api_keys')
      .where({ key, is_active: true })
      .where(function() {
        this.whereNull('expires_at').orWhere('expires_at', '>', new Date());
      })
      .first();
  } catch (error) {
    console.error('Database error in getApiKeyByKey:', error.message);
    throw new Error('Database operation failed');
  }
};

const getApiKeysByApplicationId = async (applicationId) => {
  try {
    return await db('api_keys').where({ application_id: applicationId });
  } catch (error) {
    console.error('Database error in getApiKeysByApplicationId:', error.message);
    throw new Error('Database operation failed');
  }
};

const revokeApiKey = async (id) => {
  try {
    return await db('api_keys')
      .where({ id })
      .update({ is_active: false, revoked_at: new Date() })
      .returning('*');
  } catch (error) {
    console.error('Database error in revokeApiKey:', error.message);
    throw new Error('Database operation failed');
  }
};

const getApiKeyById = async (id) => {
  try {
    return await db('api_keys').where({ id }).first();
  } catch (error) {
    console.error('Database error in getApiKeyById:', error.message);
    throw new Error('Database operation failed');
  }
};

// Events queries
const createEvent = async (eventData) => {
  try {
    return await db('events').insert(eventData).returning('*');
  } catch (error) {
    console.error('Database error in createEvent:', error.message);
    throw new Error('Database operation failed');
  }
};

// Analytics queries
const getEventSummary = async (filters = {}) => {
  try {
    const { event_type, start_date, end_date, application_id } = filters;
    
    let query = db('events');
    
    if (event_type) {
      query = query.where('event_type', event_type);
    }
    
    if (start_date) {
      query = query.where('timestamp', '>=', start_date);
    }
    
    if (end_date) {
      query = query.where('timestamp', '<=', end_date);
    }
    
    if (application_id) {
      query = query.where('application_id', application_id);
    }
    
    return await query
      .count('* as count')
      .groupBy('event_type')
      .first();
  } catch (error) {
    console.error('Database error in getEventSummary:', error.message);
    throw new Error('Database operation failed');
  }
};

const getDeviceData = async (filters = {}) => {
  try {
    const { event_type, start_date, end_date, application_id } = filters;
    
    let query = db('events');
    
    if (event_type) {
      query = query.where('event_type', event_type);
    }
    
    if (start_date) {
      query = query.where('timestamp', '>=', start_date);
    }
    
    if (end_date) {
      query = query.where('timestamp', '<=', end_date);
    }
    
    if (application_id) {
      query = query.where('application_id', application_id);
    }
    
    return await query
      .select('device_type')
      .count('* as count')
      .groupBy('device_type');
  } catch (error) {
    console.error('Database error in getDeviceData:', error.message);
    throw new Error('Database operation failed');
  }
};

const getUserStats = async (userId) => {
  try {
    return await db('events')
      .where('ip_address', userId)
      .select(
        'ip_address as user_id',
        db.raw('COUNT(*) as total_events'),
        db.raw('MAX(timestamp) as last_event'),
        'user_agent',
        'metadata'
      )
      .groupBy('ip_address', 'user_agent', 'metadata')
      .first();
  } catch (error) {
    console.error('Database error in getUserStats:', error.message);
    throw new Error('Database operation failed');
  }
};

module.exports = {
  // Users
  createUser,
  getUserByEmail,
  getUserByGoogleId,
  
  // Applications
  createApplication,
  getApplicationsByUserId,
  getApplicationById,
  
  // API Keys
  createApiKey,
  getApiKeyByKey,
  getApiKeysByApplicationId,
  revokeApiKey,
  getApiKeyById,
  generateApiKey,
  
  // Events
  createEvent,
  
  // Analytics
  getEventSummary,
  getDeviceData,
  getUserStats
};