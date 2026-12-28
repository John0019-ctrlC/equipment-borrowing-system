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
  'announcements',
  'announcementReactions',
  'approvals',
  'equipment',
  'equipmentUpdates',
  'borrowings',
  'events',
  'registrations',
  'attendance',
  'reports',
];

let data = {};
const pendingSaves = new Map();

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

async function writeCollection(collection, payload) {
  await promisePool.execute(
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

  if (rows.length === 0 && fs.existsSync(LEGACY_FILE)) {
    const legacy = JSON.parse(fs.readFileSync(LEGACY_FILE, 'utf8'));
    COLLECTIONS.forEach((collection) => {
      data[collection] = Array.isArray(legacy[collection]) ? legacy[collection] : [];
    });
    await saveAll();
    console.log('Imported existing data/store.json into MySQL app_state.');
  }
}

function save(collection) {
  const payload = JSON.stringify(data[collection] || []);
  const previous = pendingSaves.get(collection) || Promise.resolve();
  const current = previous
    .catch(() => undefined)
    .then(() => writeCollection(collection, payload));

  pendingSaves.set(collection, current);
  current.catch((error) => {
    console.error(`Unable to save MySQL collection "${collection}":`, error.message);
  });
  return current;
}

async function saveAll() {
  await Promise.all(COLLECTIONS.map((collection) => save(collection)));
}

async function flush() {
  await Promise.all(Array.from(pendingSaves.values()));
}

const newId = () => crypto.randomBytes(5).toString('hex');

module.exports = {
  load,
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
