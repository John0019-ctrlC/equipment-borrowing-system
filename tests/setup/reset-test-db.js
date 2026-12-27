const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

module.exports = async function setup() {
  if (process.env.DB_NAME !== 'equipment_borrowing_test') {
    throw new Error('Refusing to reset ' + process.env.DB_NAME + '. Tests must use equipment_borrowing_test.');
  }
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
  });

  const hash = bcrypt.hashSync('test-password', 10);
  const now = '2026-01-01T00:00:00.000Z';
  const user = (id, email, role, name) => ({ id, email, role, name, schoolId: 'T-' + id, course: 'BSIT', orgId: 'org1', passwordHash: hash, active: true, createdAt: now });
  const borrowing = (id, userId) => ({ id, code: 'BR-TEST-' + id, userId, equipmentId: 'eq1', quantity: 1, dateNeeded: '2026-01-02', returnDate: '2099-01-01', purpose: 'class activity of ' + userId, notes: '', status: 'approved', handoverRequired: false, createdAt: now });

  const data = {
    orgs: [{ id: 'org1', name: 'JPCS', fullName: 'Junior Philippine Computer Society' }],
    users: [
      user('1', 's1@my.cspc.edu.ph', 'member', 'Ana Reyes'),
      user('2', 's2@my.cspc.edu.ph', 'member', 'Marco Villanueva'),
      user('3', 'staff1@cspc.edu.ph', 'admin', 'Liza Bautista'),
      user('4', 's3@my.cspc.edu.ph', 'member', 'Jun Ocampo'),
    ],
    equipment: [{ id: 'eq1', name: 'Multimedia Projector', category: 'Audio & Visual', total: 5, available: 3, maxDays: 7, spec: '', createdAt: now }],
    borrowings: [borrowing('7', '1'), borrowing('12', '2')],
    announcements: [], announcementReactions: [], approvals: [], equipmentUpdates: [],
    events: [], registrations: [], attendance: [], reports: [],
  };

  await conn.query('DROP TABLE IF EXISTS app_state');
  await conn.query(`CREATE TABLE app_state (
    collection_name VARCHAR(64) NOT NULL PRIMARY KEY,
    payload LONGTEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  for (const [name, rows] of Object.entries(data)) {
    await conn.query('INSERT INTO app_state (collection_name, payload) VALUES (?, ?)', [name, JSON.stringify(rows)]);
  }
  await conn.end();
};
