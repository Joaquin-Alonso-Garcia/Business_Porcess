const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'business_process_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
}

async function initializeDatabase() {
  try {
    await testConnection();
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS business_processes (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS process_steps (
        id SERIAL PRIMARY KEY,
        process_id INTEGER REFERENCES business_processes(id) ON DELETE CASCADE,
        step_number INTEGER NOT NULL,
        step_name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(process_id, step_number)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS process_history (
        id SERIAL PRIMARY KEY,
        process_id INTEGER REFERENCES business_processes(id) ON DELETE CASCADE,
        step_id INTEGER REFERENCES process_steps(id) ON DELETE CASCADE,
        action VARCHAR(100) NOT NULL,
        previous_data JSONB,
        new_data JSONB,
        hash VARCHAR(64) NOT NULL,
        previous_hash VARCHAR(64),
        block_index INTEGER NOT NULL DEFAULT 0,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_process_steps_process_id ON process_steps(process_id);
    `);
    
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_process_history_process_id ON process_history(process_id);
    `);
    
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_process_history_hash ON process_history(hash);
    `);

    console.log('Database tables initialized successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}

module.exports = {
  pool,
  testConnection,
  initializeDatabase
};