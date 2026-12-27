// MySQL-backed collection store. The in-memory API keeps existing route logic
// synchronous while persisting each collection to the configured database.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { promisePool } = require('./mysql');

const LEGACY_FILE = path.join(__dirname, 'store.json');
const COLLECTIONS = [
  'orgs',
  'users',
  'announcements', 'announcementReactions', 'equipmentUpdates',
  'approvals',
  'equipment',
  'borrowings',
  'events',
  'registrations',
  'attendance',
  'reports', 'audit',
];

const context = new (require('node:async_hooks').AsyncLocalStorage)();
let committed = {};
const data = new Proxy({}, { get: (_, key) => (context.getStore()?.draft || committed)[key],
  set: (_, key, value) => { (context.getStore()?.draft || committed)[key] = value; return true; } });
const startup = new Set();
let queue = Promise.resolve();

async function ensureTable() {
  await promisePool.execute(`
    CREATE TABLE IF NOT EXISTS app_state (
      collection_name VARCHAR(64) NOT NULL PRIMARY KEY,
      payload LONGTEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
  `);
}

async function writeCollection(connection, collection, payload) {
  await connection.execute(
    `INSERT INTO app_state (collection_name, payload)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE payload = VALUES(payload)`,
    [collection, payload]
  );
}

async function load() {
  await ensureTable();
  const [rows] = await promisePool.execute(
    'SELECT collection_name, payload FROM app_state'
  );

  if (!rows.length) {
    const [legacy] = await promisePool.query(
      "SELECT 1 FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='borrow_requests'");
    if (legacy.length) throw Error('Legacy tables found. Follow MIGRATION.md before starting BorrowBuddy.');
  }

  COLLECTIONS.forEach((collection) => {
    data[collection] = [];
  });

  rows.forEach((row) => {
    try {
      data[row.collection_name] = JSON.parse(row.payload);
    } catch (error) {
      throw new Error(`Invalid JSON in MySQL app_state collection "${row.collection_name}".`);
    }
  });

  if (rows.length === 0 && process.env.IMPORT_LEGACY === "1" && fs.existsSync(LEGACY_FILE)) {
    const legacy = JSON.parse(fs.readFileSync(LEGACY_FILE, 'utf8'));
    COLLECTIONS.forEach((collection) => {
      data[collection] = Array.isArray(legacy[collection]) ? legacy[collection] : [];
    });
    await saveAll();
    console.log('Imported existing data/store.json into MySQL app_state.');
  }
}

function save(collection) {
  (context.getStore()?.dirty || startup).add(collection);
}

async function persist(state, names) {
  if (!names.size) return;
  const conn = await promisePool.getConnection();
  try {
    await conn.beginTransaction();
    for (const name of names) await writeCollection(conn, name, JSON.stringify(state[name]));
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally { conn.release(); }
}

async function flush() {
  await persist(committed, startup);
  startup.clear();
}
function saveAll() { COLLECTIONS.forEach(save); return flush(); }

// Mutation routes redirect on success. Discard drafts on errors or validation renders.
// A second writer based on a stale snapshot must retry instead of overwriting stock.
function unitOfWork(req, res, next) {
  if (req.method !== 'POST' && req.path !== '/auth/google/callback') return next();
  const base = committed;
  const tx = { draft: structuredClone(base), dirty: new Set() };
  const redirect = res.redirect.bind(res);
  const json = res.json.bind(res);
  res.redirect = (...args) => commitResponse(() => redirect(...args));
  res.json = body => body?.ok === true && res.statusCode < 400
    ? commitResponse(() => json(body)) : json(body);
  function commitResponse(send) {
    if (!tx.dirty.size) return send();
    if (req.user?.role === 'admin') {
      tx.draft.audit.unshift({ at: new Date().toISOString(), actor: req.user.name,
        actorId: req.user.id, path: req.originalUrl.split('?')[0],
        decision: ['approve','reject','good','damaged','lost','maintenance','restore'].includes(req.body.decision) ? req.body.decision : '' });
      tx.draft.audit.length = Math.min(1000, tx.draft.audit.length);
      tx.dirty.add('audit');
    }
    queue = queue.then(async () => {
      if (base !== committed) throw Object.assign(new Error('Concurrent update'), { conflict: true });
      await persist(tx.draft, tx.dirty);
      committed = tx.draft;
      send();
    }).catch(err => {
      console.error('Save failed:', err.message);
      if (req.session) { delete req.session.flash; delete req.session.activation; delete req.session.userId; }
      res.status(err.conflict ? 409 : 503).send('Changes were not saved. Sign in again and retry.');
    });
  };
  context.run(tx, next);
}

const newId = () => crypto.randomBytes(5).toString('hex');

module.exports = {
  load, unitOfWork,
  save() {
    return saveAll();
  },
  saveAll,
  flush,
  all: (collection) => data[collection],
  find: (collection, predicate) => data[collection].find(predicate),
  byId: (collection, id) => data[collection].find((record) => record.id === id),
  filter: (collection, predicate) => data[collection].filter(predicate),
  insert(collection, values) {
    const record = { id: newId(), createdAt: new Date().toISOString(), ...values };
    data[collection] = data[collection] || [];
    data[collection].push(record);
    save(collection);
    return record;
  },
  update(collection, id, patch) {
    const record = data[collection].find((item) => item.id === id);
    if (!record) return null;
    Object.assign(record, patch, { updatedAt: new Date().toISOString() });
    save(collection);
    return record;
  },
  remove(collection, id) {
    const index = data[collection].findIndex((record) => record.id === id);
    if (index === -1) return false;
    data[collection].splice(index, 1);
    save(collection);
    return true;
  },
  nextCode(collection, prefix) {
    const number = data[collection].length + 1;
    return `${prefix}-${String(number).padStart(4, '0')}`;
  },
};
