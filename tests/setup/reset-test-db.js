const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const SOURCE = 'equipment_borrowing_system_db';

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
  const tablesIn = async (schema) => {
    const [rows] = await conn.query(
      "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ? AND table_type = 'BASE TABLE'", [schema]);
    return rows.map((r) => r.name);
  };

  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of await tablesIn(process.env.DB_NAME)) await conn.query('DROP TABLE ??', [t]);
  for (const t of await tablesIn(SOURCE)) await conn.query(`CREATE TABLE \`${t}\` LIKE \`${SOURCE}\`.\`${t}\``);

  // Only fills columns that really exist in the table.
  const insert = async (table, row) => {
    const [cols] = await conn.query('SHOW COLUMNS FROM ??', [table]);
    const names = cols.map((c) => c.Field);
    const clean = Object.fromEntries(Object.entries(row).filter(([key]) => names.includes(key)));
    await conn.query('INSERT INTO ?? SET ?', [table, clean]);
  };

  const hash = bcrypt.hashSync('test-password', 10);
  const now = '2026-01-01 00:00:00';

  await insert('categories', { category_id: 1, category_name: 'Audio & Visual' });
  await insert('orgs', { org_id: 1, name: 'JPCS', full_name: 'Junior Philippine Computer Society', created_at: now });

  const users = [
    [1, 's1@my.cspc.edu.ph', 'member', 'Ana Reyes'],
    [2, 's2@my.cspc.edu.ph', 'member', 'Marco Villanueva'],
    [3, 'staff1@cspc.edu.ph', 'admin', 'Liza Bautista'],
  ];
  for (const [id, email, role, name] of users) {
    await insert('users', { user_id: id, full_name: name, student_id: 'T-' + id, email, password: hash, role, course: 'BSIT', org_id: 1, active: 1, created_at: now });
  }

  await insert('equipment', { equipment_id: 1, equipment_name: 'Multimedia Projector', description: 'Test item', category_id: 1, total: 5, available: 3, max_days: 7, status: 'Available', created_at: now });

  for (const [id, userId] of [[7, 1], [12, 2]]) {
    await insert('borrow_requests', { request_id: id, code: 'BR-TEST-' + id, user_id: userId, equipment_id: 1, quantity: 1, date_needed: '2026-01-02', due_date: '2099-01-01', purpose: 'class activity of ' + userId, notes: '', status: 'Approved', extension_requested: 0, request_date: now });
  }
  await conn.end();
};
