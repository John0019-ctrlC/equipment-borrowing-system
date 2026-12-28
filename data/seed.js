const bcrypt = require('bcryptjs');
const db = require('./db');

module.exports = function seed() {
  if (db.all('users').length) return;

  const jpcs = db.insert('orgs', { name: 'JPCS', fullName: 'Junior Philippine Computer Society' });
  db.insert('orgs', { name: 'CCS Student Council', fullName: 'CCS Student Council' });

  const pw = bcrypt.hashSync('password123', 10);
  const mk = (name, email, role, schoolId, course, orgId) =>
    db.insert('users', { name, email, role, schoolId, course, orgId, passwordHash: pw, active: true });

  // roles: admin | adviser | officer | member
  mk('Admin User', 'admin@ccs.edu', 'admin', 'ADM-0001', 'CCS Office', null);
  mk('Faculty Adviser', 'adviser@ccs.edu', 'adviser', 'FAC-0001', 'CCS Faculty', jpcs.id);
  mk('Jake Roi Eloreta', 'officer@ccs.edu', 'officer', '12230001', 'BSIT', jpcs.id);
  mk('Mona Lisa', 'member@ccs.edu', 'member', '12239942', 'BSIT', jpcs.id);

  const cats = ['Audio & Visual', 'Computer & Accessories', 'Sports & Recreation', 'Event Supplies', 'Tools & Maintenance'];
  const eq = (name, category, total, spec) =>
    db.insert('equipment', { name, category, total, available: total, spec: spec || '', maxDays: 7 });
  eq('Multimedia Projector', cats[0], 5, 'Epson EB-X49 - HDMI / VGA');
  eq('Handheld Microphone', cats[0], 5, 'Wireless - Qty 1');
  eq('Portable PA Speaker', cats[0], 3, 'Rechargeable');
  eq('Soccer Ball', cats[2], 5, 'Size 5');
  eq('Monobloc Chair Set', cats[3], 20, 'Pack of 10');
  eq('Screwdriver Kit', cats[4], 4, '12 pieces');
  eq('USB Extension Cord', cats[1], 6, '5 meters');

  db.insert('announcements', {
    orgId: jpcs.id,
    title: 'Equipment Borrowing Guidelines',
    message: 'Browse available equipment before submitting a request. Return approved items by their due date.',
    audience: 'All members',
    authorId: db.find('users', (u) => u.role === 'officer').id,
  });
};
