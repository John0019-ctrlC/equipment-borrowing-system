// Starts the app. Tests import app.js directly and never run this file.
const app = require('./app');
const db = require('./data/db');

const PORT = process.env.PORT || 3000;

async function start() {
  await db.load();
  require('./data/seed')();
  await db.flush();

  app.listen(PORT, () => {
    console.log(`CCS OrgHub running on http://localhost:${PORT}`);
    console.log(`MySQL database: ${process.env.DB_NAME || 'equipment_borrowing_system_db'}`);
  });
}

start().catch((error) => {
  console.error('Unable to start CCS OrgHub:', error.message);
  process.exit(1);
});
