import app from './app.js';
import config from './config/env.js';
import { runMigrations } from './db/migrate.js';
import { runSeed } from './db/seed.js';

async function startServer() {
  try {
    console.log('Running startup database migrations & seed checks...');
    await runMigrations();
    await runSeed();

    app.listen(config.port, () => {
      console.log(`CivicResolve server running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();