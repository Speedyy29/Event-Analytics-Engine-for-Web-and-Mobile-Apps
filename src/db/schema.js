/**
 * Database Schema Design for Website Analytics API
 * 
 * Tables:
 * 1. users - Stores information about users who register apps/websites
 * 2. applications - Stores registered apps/websites
 * 3. api_keys - Stores API keys for authentication
 * 4. events - Stores collected analytics events
 */

module.exports = {
  // Users table - for Google Auth integration
  users: {
    id: 'SERIAL PRIMARY KEY',
    google_id: 'VARCHAR(255) UNIQUE', // Google user ID
    email: 'VARCHAR(255) UNIQUE NOT NULL',
    name: 'VARCHAR(255)',
    created_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
    updated_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
  },
  
  // Applications table - registered websites/apps
  applications: {
    id: 'SERIAL PRIMARY KEY',
    user_id: 'INTEGER REFERENCES users(id) ON DELETE CASCADE',
    name: 'VARCHAR(255) NOT NULL', // App/website name
    url: 'TEXT', // Website URL
    description: 'TEXT',
    created_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
    updated_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
  },
  
  // API Keys table
  api_keys: {
    id: 'SERIAL PRIMARY KEY',
    application_id: 'INTEGER REFERENCES applications(id) ON DELETE CASCADE',
    key: 'VARCHAR(255) UNIQUE NOT NULL', // The actual API key
    name: 'VARCHAR(255)', // Name/description of the key
    is_active: 'BOOLEAN DEFAULT true',
    expires_at: 'TIMESTAMP', // Optional expiration
    created_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
    revoked_at: 'TIMESTAMP' // When the key was revoked
  },
  
  // Events table - collected analytics data
  events: {
    id: 'SERIAL PRIMARY KEY',
    application_id: 'INTEGER REFERENCES applications(id) ON DELETE CASCADE',
    api_key_id: 'INTEGER REFERENCES api_keys(id) ON DELETE SET NULL', // Keep events even if API key is deleted
    event_type: 'VARCHAR(255) NOT NULL', // e.g., 'click', 'visit', 'form_submit'
    url: 'TEXT',
    referrer: 'TEXT',
    device_type: 'VARCHAR(50)', // mobile, desktop, tablet
    ip_address: 'VARCHAR(45)', // Supports IPv6
    user_agent: 'TEXT',
    timestamp: 'TIMESTAMP NOT NULL',
    metadata: 'JSONB', // Flexible storage for additional data like browser, os, screen size, etc.
    created_at: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
  },
  
  // Indexes for performance
  indexes: {
    events_application_id_idx: 'CREATE INDEX events_application_id_idx ON events(application_id)',
    events_event_type_idx: 'CREATE INDEX events_event_type_idx ON events(event_type)',
    events_timestamp_idx: 'CREATE INDEX events_timestamp_idx ON events(timestamp)',
    events_device_type_idx: 'CREATE INDEX events_device_type_idx ON events(device_type)',
    api_keys_key_idx: 'CREATE INDEX api_keys_key_idx ON api_keys(key)',
    api_keys_application_id_idx: 'CREATE INDEX api_keys_application_id_idx ON api_keys(application_id)'
  }
};