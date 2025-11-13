const knex = require('knex');

// Database configuration
const dbConfig = {
  client: 'pg',
  connection: {
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'analytics_db',
    ssl: false
  },
  pool: {
    min: 2,
    max: 20
  }
};

// Create knex instance
const db = knex(dbConfig);

// Test connection
async function testConnection() {
  try {
    console.log('Testing database connection...');
    await db.raw('SELECT 1+1 as result');
    console.log('Database connection successful!');
    
    // Try to create tables
    console.log('Checking if tables exist...');
    
    // Check if users table exists
    try {
      await db.schema.hasTable('users').then(exists => {
        console.log('Users table exists:', exists);
      });
    } catch (error) {
      console.log('Error checking users table:', error.message);
    }
    
    db.destroy();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    
    // Try with different password
    console.log('Trying with empty password...');
    const dbConfig2 = {
      client: 'pg',
      connection: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: '',
        database: 'analytics_db',
        ssl: false
      },
      pool: {
        min: 2,
        max: 20
      }
    };
    
    const db2 = knex(dbConfig2);
    
    db2.raw('SELECT 1+1 as result')
      .then(() => {
        console.log('Database connection successful with empty password!');
        db2.destroy();
      })
      .catch(error2 => {
        console.error('Database connection failed with empty password:', error2.message);
        db2.destroy();
      });
  }
}

testConnection();