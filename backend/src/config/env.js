import dotenv from 'dotenv';

dotenv.config();

/**
 * List of environment variables that must be present for the
 * application to start safely.
 */
const REQUIRED_ENV_VARS = ['PORT', 'DATABASE_URL', 'JWT_SECRET', 'AI_SERVICE_URL', 'FRONTEND_URL'];

/**
 * Validates that all required environment variables are present
 * and non-empty. Throws a clear, actionable error if any are missing.
 */
function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => {
    const value = process.env[key];
    return value === undefined || value === null || value.trim() === '';
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        `Please check your .env file against .env.example and ensure all required values are set.`
    );
  }
}

validateEnv();

/**
 * Centralized, immutable application configuration derived from
 * environment variables. Import this object anywhere config values
 * are needed instead of reading from process.env directly.
 */
const config = Object.freeze({
  port: Number(process.env.PORT),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  nodeEnv: process.env.NODE_ENV || 'development',
  aiServiceUrl: process.env.AI_SERVICE_URL,
  frontendUrl: process.env.FRONTEND_URL,
});

export default config;