// Run with: npm run db:check
// Confirms MySQL is reachable and every table the app needs exists. Changes nothing.
require('dotenv').config();
const mysql = require('mysql2/promise');
const schema = require('../data/schema');

(async () => {
  let conn;
  try {
    conn = await mysql.createConnection({
      ssl: process.env.DB_SSL === 'true' ? {rejectUnauthorized:true} : undefined,
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'equipment_borrowing_system_db',
    });
    console.log(`OK  connected to "${process.env.DB_NAME || 'equipment_borrowing_system_db'}"`);
  } catch (e) {
    console.error('FAIL cannot connect:', e.message);
    process.exit(1);
  }
  const [state] = await conn.query("SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='app_state'");
  if (state.length && !process.argv.includes('--legacy')) {
    try {
      const [rows] = await conn.query('SELECT collection_name, payload FROM app_state');
      const names = new Set(rows.map(row => row.collection_name));
      for (const row of rows) {
        if (!Array.isArray(JSON.parse(row.payload))) throw Error('Invalid collection: '+row.collection_name);
      }
      if (!names.has('users') || !names.has('equipment')) throw Error('Missing collections. Check MIGRATION.md before startup.');
      console.log('OK  app_state collections:', rows.length);
    } catch (error) {
      console.error('FAIL', error.message);
      process.exitCode=1;
    } finally { await conn.end(); }
    return;
  }
  let bad = 0;
  for (const [name, def] of Object.entries(schema)) {
    try {
      const [[{ n }]] = await conn.query(`SELECT COUNT(*) AS n FROM \`${def.table}\``);
      // also confirm every mapped column exists
      const cols = [def.pk, ...Object.values(def.fields).map(([c]) => c)].map((c) => `\`${c}\``).join(', ');
      await conn.query(`SELECT ${cols} FROM \`${def.table}\` LIMIT 1`);
      console.log(`OK  ${def.table.padEnd(15)} ${String(n).padStart(4)} row(s)   (app collection: ${name})`);
    } catch (e) {
      bad++;
      console.error(`FAIL ${def.table}: ${e.message}`);
    }
  }
  await conn.end();
  console.log(bad ? `\n${bad} problem(s). Re-check the migration step.` : '\nAll checks passed. You can run: npm start');
  process.exit(bad ? 1 : 0);
})();
