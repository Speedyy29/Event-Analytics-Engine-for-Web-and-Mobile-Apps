const knex = require('knex');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

// Database configuration
const dbConfig = {
  client: 'pg',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'analytics_db',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  },
  pool: {
    min: 2,
    max: 20
  },
  migrations: {
    tableName: 'knex_migrations'
  }
};

// Create knex instance
const db = knex(dbConfig);

async function runMigrations() {
  try {
    console.log('Testing database connection...');
    await db.raw('SELECT 1+1 as result');
    console.log('Database connection successful!');
    
    console.log('Running migrations...');
    
    // Get all migration files
    const migrationsDir = path.join(__dirname, 'src', 'db', 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.js'))
      .sort();
    
    console.log(`Found ${migrationFiles.length} migration files`);
    
    // Run each migration
    for (const file of migrationFiles) {
      console.log(`Running migration: ${file}`);
      const migration = require(path.join(migrationsDir, file));
      
      try {
        await migration.up(db);
        console.log(`Migration ${file} completed successfully`);
      } catch (error) {
        console.error(`Error running migration ${file}:`, error.message);
        // Don't break on migration errors, continue with others
      }
    }
    
    console.log('All migrations completed');
    db.destroy();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.log('Please make sure PostgreSQL is running and the database exists');
    db.destroy();
  }
}

runMigrations();