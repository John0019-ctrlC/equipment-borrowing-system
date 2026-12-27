const app = require('./app');
const PORT = process.env.PORT || 3000;

async function start() {
  const db = require('./data/db');
  await db.load();
  require('./data/seed')();
  await db.flush();

  app.listen(PORT, process.env.HOST || (process.env.NODE_ENV==='production'?'0.0.0.0':'127.0.0.1'), () => {
    console.log(`CCS OrgHub running on http://localhost:${PORT}`);
    console.log(`MySQL database: ${process.env.DB_NAME || 'equipment_borrowing_system_db'}`);
  });
}

start().catch(err=>{console.error(err.message);process.exit(1)});