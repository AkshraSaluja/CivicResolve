import pg from 'pg';
import config from './env.js';

const { Pool } = pg;

/**
 * Shared PostgreSQL connection pool for the application.
 * Configured from the validated DATABASE_URL in config/env.js.
 * Import this pool anywhere database queries are needed.
 */
const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Surface unexpected errors on idle clients (e.g. connection drops)
// instead of letting them crash the process silently.
pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client:', err);
});

/**
 * Runs a lightweight query against the database to verify connectivity.
 * @returns {Promise<boolean>} true if the connection is healthy, false otherwise.
 */
export async function checkDbConnection() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (err) {
    console.error('Database connection check failed:', err.message);
    return false;
  }
}

export default pool;