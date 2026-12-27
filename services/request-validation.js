exports.validPurpose = s => typeof s==='string' && s.trim().length >= 5 && s.trim().length <= 255;
exports.owned = (record,id) => Boolean(record && record.userId === id);
