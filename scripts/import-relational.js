// One-time, offline copy from the group's normalized database to a fresh app_state DB.
require('dotenv').config();
const mysql = require('mysql2/promise');
const schema = require('../data/schema');

async function copyRecords(conn, source, target, apply = false) {
  if (![source, target].every(n => typeof n === 'string' && /^[a-zA-Z0-9_]+$/.test(n))
      || source.toLowerCase() === target.toLowerCase()) {
    throw Error('Specify separate LEGACY_DB_NAME and DB_NAME databases.');
  }
  const data = {};
  const toIso = (v) => (v instanceof Date ? v.toISOString() : new Date(String(v).replace(' ', 'T') + 'Z').toISOString());
  function fromSql(type, v) {
    if (v === null || v === undefined) return null;
    switch (type) {
      case 'id': return String(v);
      case 'num': return Number(v);
      case 'bool': return !!Number(v);
      case 'date': return String(v).slice(0, 10);
      case 'ts': return toIso(v);
      case 'enumCap': return String(v).toLowerCase();
      case 'category': {
        const c = (data.categories || []).find((x) => x.id === String(v));
        return c ? c.name : null;
      }
      default: return v;
    }
  }

  function rowToRec(def, row) {
    const rec = { id: String(row[def.pk]) };
    for (const [field, [col, type]] of Object.entries(def.fields)) rec[field] = fromSql(type, row[col]);
    return rec;
  }

  await conn.beginTransaction();
  try {
    const [existing] = await conn.query('SELECT collection_name FROM ?? . app_state FOR UPDATE', [target]);
    if (existing.length) throw Error('Destination app_state must be empty.');
    for (const [collection, def] of Object.entries(schema)) {
      const columns = [def.pk, ...Object.values(def.fields).map(([column]) => column)];
      const [rows] = await conn.query('SELECT ?? FROM ?? . ??', [columns, source, def.table]);
      data[collection] = rows.map(row => rowToRec(def, row));
    }
    if (!data.users.some(u => u.active && u.role === 'admin')) throw Error('No active legacy admin.');
    for (const [key, records] of Object.entries(data)) {
      if (apply) await conn.execute('INSERT INTO ' + mysql.escapeId(target) +
        '.app_state (collection_name,payload) VALUES (?,?)', [key, JSON.stringify(records)]);
    }
    if (apply) await conn.commit();
    else await conn.rollback();
    return Object.fromEntries(Object.entries(data).map(([key,rows]) => [key,rows.length]));
  } catch (error) {
    await conn.rollback();
    throw error;
  }
}

module.exports = copyRecords;
if (require.main === module) {
  const e = process.env;
  const apply = process.argv.includes('--apply');
  (async () => {
    const conn = await mysql.createConnection({
      host:e.DB_HOST || '127.0.0.1', port:e.DB_PORT || 3306, user:e.DB_USER || 'root',
      password:e.DB_PASS || e.DB_PASSWORD || '', dateStrings:true, decimalNumbers:true,
      ssl:e.DB_SSL === 'true' ? {rejectUnauthorized:true} : undefined
    });
    try {
      console.log(apply ? 'Copied' : 'Preview', await copyRecords(conn,e.LEGACY_DB_NAME,e.DB_NAME,apply));
    } finally { await conn.end(); }
  })().catch(e=>{console.error(e.code || e.message);process.exitCode=1;});
}
