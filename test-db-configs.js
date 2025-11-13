const knex = require('knex');

// Different database configurations to test
const configs = [
  {
    name: 'Default config',
    config: {
      client: 'pg',
      connection: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: 'postgres',
        database: 'analytics_db',
        ssl: false
      }
    }
  },
  {
    name: 'Empty password',
    config: {
      client: 'pg',
      connection: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: '',
        database: 'analytics_db',
        ssl: false
      }
    }
  },
  {
    name: 'Different database name',
    config: {
      client: 'pg',
      connection: {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: 'postgres',
        database: 'postgres',
        ssl: false
      }
    }
  }
];

async function testConfigs() {
  for (const { name, config } of configs) {
    console.log(`\nTesting ${name}...`);
    const db = knex(config);
    
    try {
      await db.raw('SELECT 1+1 as result');
      console.log(`✅ ${name} - Connection successful!`);
      
      // Try to list databases
      try {
        const result = await db.raw('SELECT datname FROM pg_database WHERE datistemplate = false');
        console.log(`Available databases:`, result.rows.map(row => row.datname));
      } catch (error) {
        console.log(`Could not list databases:`, error.message);
      }
      
      db.destroy();
    } catch (error) {
      console.log(`❌ ${name} - Connection failed:`, error.message);
      db.destroy();
    }
  }
}

testConfigs();