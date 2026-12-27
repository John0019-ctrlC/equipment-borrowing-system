// Shared borrowing logic used by routes/borrowing.js and routes/dashboard.js.
const db = require('../data/db');

const todayStr = () => new Date().toLocaleDateString('sv-SE');
function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

function isOverdue(b) {
  const borrowerHasItem = b.status === 'approved'
    && (Boolean(b.receivedAt) || b.handoverRequired !== true);
  return borrowerHasItem && !b.returnReportedAt && b.returnDate < todayStr();
}

// Display status shown in tables/badges.
function displayStatus(b) {
  if (b.status !== 'approved') return b.status;
  if (b.returnReportedAt) return 'return-pending';
  if (b.handoverRequired === true && !b.handoverAt) return 'awaiting-handover';
  if (b.handoverRequired === true && !b.receivedAt) return 'awaiting-receipt';
  if (isOverdue(b)) return 'overdue';
  return 'active';
}

function canReportReturn(b) {
  const borrowerHasItem = b.status === 'approved'
    && (Boolean(b.receivedAt) || b.handoverRequired !== true);
  return borrowerHasItem && !b.returnReportedAt;
}

function availableFor(equipmentId) {
  const item = db.byId('equipment', equipmentId);
  return item ? item.available : 0;
}

function reserveStock(equipmentId, qty) {
  const item = db.byId('equipment', equipmentId);
  if (!item || item.available < qty) return false;
  db.update('equipment', item.id, { available: item.available - qty });
  return true;
}

function releaseStock(equipmentId, qty) {
  const item = db.byId('equipment', equipmentId);
  if (!item) return;
  db.update('equipment', item.id, { available: Math.min(item.total, item.available + qty) });
}

module.exports = {
  isOverdue,
  displayStatus,
  canReportReturn,
  availableFor,
  reserveStock,
  releaseStock,
  todayStr, validDate,
};
