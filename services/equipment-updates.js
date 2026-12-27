const db = require('../data/db');

function recordEquipmentUpdate(item, type, quantity) {
  return db.insert('equipmentUpdates', {
    equipmentId: item.id,
    type,
    quantity,
  });
}

module.exports = { recordEquipmentUpdate };
