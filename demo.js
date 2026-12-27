// Local demonstration only. Use a separate schema and never import the legacy snapshot.
require('dotenv').config();
const mysql = require('mysql2/promise');
const { randomBytes } = require('node:crypto');
if (process.env.NODE_ENV === 'production') throw new Error('Demo is local only.');
Object.assign(process.env,{HOST:'127.0.0.1',DB_HOST:'127.0.0.1',DB_NAME:'equipment_round2_demo',
  DEMO_MODE:'1',IMPORT_LEGACY:'0',SESSION_SECRET:randomBytes(32).toString('hex')});
if (process.env.DEMO_GOOGLE_AUTH === '1') {
  process.env.GOOGLE_REDIRECT_URI = 'http://localhost:' + (process.env.PORT || 3001) + '/auth/google/callback';
  process.env.PORT ||= '3001';
} else {
  Object.assign(process.env, {GOOGLE_CLIENT_ID:'', GOOGLE_CLIENT_SECRET:''});
}
if (process.env.DEMO_RECAPTCHA !== '1') {
  Object.assign(process.env, {RECAPTCHA_SITE_KEY:'', RECAPTCHA_SECRET_KEY:''});
}
async function run(){
  const conn = await mysql.createConnection({host:'127.0.0.1',user:process.env.DB_USER||'root',
    password:process.env.DB_PASS||'',port:process.env.DB_PORT||3306});
  try { await conn.query('CREATE DATABASE IF NOT EXISTS equipment_round2_demo CHARACTER SET utf8mb4'); }
  finally { await conn.end(); }
  require('./server');
}
run().catch(error=>{console.error('Start local MySQL and check DB settings.',error.message);process.exitCode=1;});
