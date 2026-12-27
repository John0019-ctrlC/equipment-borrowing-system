const app = require('./app');
const db = require('./data/db');

// Start only after MySQL is reachable and data is loaded.
const PORT = process.env.PORT || 3000;
(async () => {
  try {
    await db.load();
    console.log('[db] Connected to MySQL and loaded data.');
    await require('./data/seed')();
  } catch (err) {
    console.error('[db] Could not start. Check MySQL is running and your .env settings.\n ', err.message);
    process.exit(1);
  }
  const server = app.listen(PORT, () => console.log(`CCS OrgHub running on http://localhost:${PORT}`));
  const shutdown = async () => {
    server.close();
    await db.close(); // finish pending writes before exiting
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})();
