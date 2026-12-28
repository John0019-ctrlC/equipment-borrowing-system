// Borrowing flow: request -> approval -> two-sided handover and return confirmations.
const express = require('express');
const db = require('../data/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const { missing } = require('../services/validate');
const {
  canReportReturn,
  displayStatus,
  isOverdue,
  reserveStock,
  releaseStock,
} = require('../services/borrowing');
const { recordEquipmentUpdate } = require('../services/equipment-updates');

const router = express.Router();

const withDetails = (b) => {
  const u = db.byId('users', b.userId) || {};
  const item = db.byId('equipment', b.equipmentId) || {};
  const nameFor = (id) => (db.byId('users', id) || {}).name || 'Unknown';
  return {
    ...b,
    status2: displayStatus(b),
    borrower: u.name,
    schoolId: u.schoolId,
    course: u.course,
    equipment: item.name,
    item,
    handoverByName: nameFor(b.handoverBy),
    receivedByName: nameFor(b.receivedBy),
    returnReportedByName: nameFor(b.returnReportedBy),
    returnConfirmedByName: nameFor(b.returnConfirmedBy),
  };
};

// ---------- Member side ----------
router.get('/mine', requireLogin, (req, res) => {
  const tab = req.query.tab || 'active';
  const all = db.filter('borrowings', (b) => b.userId === req.user.id).map(withDetails);
  const lists = {
    active: all.filter((b) => b.status2 === 'active'),
    action: all.filter((b) => ['awaiting-handover', 'awaiting-receipt', 'return-pending'].includes(b.status2)),
    pending: all.filter((b) => b.status2 === 'pending'),
    returned: all.filter((b) => b.status === 'returned'),
    overdue: all.filter((b) => b.status2 === 'overdue'),
  };
  const dueSoon = lists.active.sort((a, b) => a.returnDate.localeCompare(b.returnDate))[0];
  res.render('my-borrowings', {
    title: 'My Borrowings',
    lists,
    tab: lists[tab] ? tab : 'active',
    dueSoon,
    active: 'My Borrowings',
  });
});

router.get('/new/:equipmentId', requireLogin, (req, res) => {
  const item = db.byId('equipment', req.params.equipmentId);
  if (!item) return res.redirect('/equipment');
  res.render('borrow-form', { title: 'Borrow Equipment', item, form: {}, error: null, active: 'Equipments' });
});

router.post('/new/:equipmentId', requireLogin, (req, res) => {
  const item = db.byId('equipment', req.params.equipmentId);
  if (!item) return res.redirect('/equipment');
  const returnToItem = (error) => {
    req.flash('error', error);
    res.redirect(`/equipment?category=${encodeURIComponent(item.category)}&borrow=${encodeURIComponent(item.id)}`);
  };

  const gaps = missing(req.body, [['dateNeeded', 'Date needed'], ['returnDate', 'Expected date return'], ['purpose', 'Purpose of borrowing']]);
  if (gaps.length) return returnToItem(`Please fill in: ${gaps.join(', ')}.`);
  if (!req.body.agree) return returnToItem('You must acknowledge the borrowing rules and regulations.');
  const qty = Number(req.body.quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > item.available) {
    return returnToItem(`Enter a quantity from 1 to ${item.available}.`);
  }
  if (req.body.returnDate < req.body.dateNeeded) return returnToItem('Return date cannot be before the date needed.');
  const days = (new Date(req.body.returnDate) - new Date(req.body.dateNeeded)) / 86400000;
  if (days > item.maxDays) return returnToItem(`This item can be borrowed for up to ${item.maxDays} days.`);

  db.insert('borrowings', {
    code: db.nextCode('borrowings', 'BR'),
    userId: req.user.id,
    equipmentId: item.id,
    quantity: qty,
    dateNeeded: req.body.dateNeeded,
    returnDate: req.body.returnDate,
    purpose: req.body.purpose.trim(),
    notes: (req.body.notes || '').trim(),
    status: 'pending',
  });
  req.flash('success', 'Borrowing request submitted. Waiting for approval.');
  res.redirect(`/equipment?category=${encodeURIComponent(item.category)}`);
});

router.post('/:id/extension', requireLogin, (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (b && b.userId === req.user.id && displayStatus(b) === 'active') {
    db.update('borrowings', b.id, { extensionRequested: true });
    req.flash('success', 'Extension requested.');
  }
  res.redirect('/borrowing/mine');
});

router.post('/:id/confirm-receipt', requireLogin, (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (b && b.userId === req.user.id && b.status === 'approved'
    && b.handoverRequired === true && b.handoverAt && !b.receivedAt) {
    db.update('borrowings', b.id, {
      receivedAt: new Date().toISOString(),
      receivedBy: req.user.id,
    });
    req.flash('success', 'Receipt confirmed. Your borrowing is now active.');
  } else {
    req.flash('error', 'This borrowing is not waiting for your receipt confirmation.');
  }
  res.redirect('/borrowing/mine?tab=action');
});

router.post('/:id/report-return', requireLogin, (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (!b || b.userId !== req.user.id || !canReportReturn(b)) {
    req.flash('error', 'This borrowing cannot be reported as returned.');
    return res.redirect('/borrowing/mine');
  }
  const reportedAt = new Date().toISOString();
  db.update('borrowings', b.id, {
    returnReportedAt: reportedAt,
    returnReportedBy: req.user.id,
  });
  req.flash('success', 'Return reported. The equipment administrator must confirm receipt.');
  res.redirect('/borrowing/mine?tab=action');
});

// ---------- Admin side ----------
router.get('/requests', requireRole('admin'), (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const status = [
    'pending',
    'overdue',
    'approved-today',
    'awaiting-handover',
    'awaiting-receipt',
    'return-pending',
  ].includes(req.query.status)
    ? req.query.status
    : '';
  const all = db.all('borrowings').map(withDetails);
  const today = new Date();
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
  const approvedToday = (b) => {
    const approvalTime = b.approvedAt || b.updatedAt;
    if (b.status !== 'approved' || !approvalTime) return false;
    const approvalDate = new Date(approvalTime);
    if (Number.isNaN(approvalDate.getTime())) return false;
    const approvalDateKey = [
      approvalDate.getFullYear(),
      String(approvalDate.getMonth() + 1).padStart(2, '0'),
      String(approvalDate.getDate()).padStart(2, '0'),
    ].join('-');
    return approvalDateKey === todayKey;
  };
  const list = all
    .filter((b) => !status
      || (status === 'approved-today' ? approvedToday(b)
        : status === 'pending' ? b.status === 'pending'
          : b.status2 === status))
    .filter((b) => !q || [b.code, b.borrower, b.equipment].some((v) => String(v || '').toLowerCase().includes(q)))
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  const stats = {
    total: all.length,
    pending: all.filter((b) => b.status === 'pending').length,
    approvedToday: all.filter(approvedToday).length,
    overdue: all.filter((b) => b.status2 === 'overdue').length,
    awaitingHandover: all.filter((b) => b.status2 === 'awaiting-handover').length,
    awaitingReceipt: all.filter((b) => b.status2 === 'awaiting-receipt').length,
    returnPending: all.filter((b) => b.status2 === 'return-pending').length,
  };
  res.render('borrow-requests', {
    title: 'Borrowing Requests',
    list,
    stats,
    q: req.query.q || '',
    status,
    active: 'Borrowing Request',
  });
});

router.get('/requests/:id', requireRole('admin'), (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (!b) return res.redirect('/borrowing/requests');
  res.render('request-detail', { title: b.code, b: withDetails(b), active: 'Borrowing Request' });
});

router.post('/requests/:id/decision', requireRole('admin'), (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (!b || b.status !== 'pending') return res.redirect('/borrowing/requests');
  if (req.body.decision === 'approve') {
    if (!reserveStock(b.equipmentId, b.quantity)) {
      req.flash('error', 'Not enough stock to approve this request.');
      return res.redirect('/borrowing/requests');
    }
    db.update('borrowings', b.id, {
      status: 'approved',
      handoverRequired: true,
      approvedAt: new Date().toISOString(),
      adminComment: (req.body.comment || '').trim(),
      decidedBy: req.user.id,
    });
    req.flash('success', `${b.code} approved.`);
  } else {
    db.update('borrowings', b.id, { status: 'rejected', adminComment: (req.body.comment || '').trim(), decidedBy: req.user.id });
    req.flash('success', `${b.code} rejected.`);
  }
  res.redirect('/borrowing/requests');
});

router.post('/requests/:id/handover', requireRole('admin'), (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (b && b.status === 'approved' && b.handoverRequired === true && !b.handoverAt) {
    db.update('borrowings', b.id, {
      handoverAt: new Date().toISOString(),
      handoverBy: req.user.id,
    });
    req.flash('success', `${b.code} handover recorded. The requester must confirm receipt.`);
  } else {
    req.flash('error', 'This borrowing is not waiting for an administrator handover.');
  }
  res.redirect('/borrowing/requests');
});

router.post('/requests/:id/confirm-return', requireRole('admin'), (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  if (!b || b.status !== 'approved' || !b.returnReportedAt || b.returnConfirmedAt) {
    req.flash('error', 'This borrowing is not waiting for return confirmation.');
    return res.redirect('/borrowing/requests');
  }
  const item = db.byId('equipment', b.equipmentId);
  const wasUnavailable = item && item.available < 1;
  releaseStock(b.equipmentId, b.quantity);
  if (wasUnavailable && item.available > 0) {
    recordEquipmentUpdate(item, 'restocked', b.quantity);
  }
  db.update('borrowings', b.id, {
    status: 'returned',
    actualReturn: b.returnReportedAt.slice(0, 10),
    returnConfirmedAt: new Date().toISOString(),
    returnConfirmedBy: req.user.id,
  });
  req.flash('success', `${b.code} return confirmed and stock restored.`);
  res.redirect('/borrowing/requests');
});

router.get('/records', requireRole('admin'), (req, res) => {
  const records = db
    .filter('borrowings', (b) => (
      b.status === 'returned' || b.status === 'rejected'
      || isOverdue(b) || displayStatus(b) === 'return-pending'
    ))
    .map(withDetails)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.render('borrow-records', { title: 'Borrowing Records', records, active: 'Borrowing Records' });
});

module.exports = router;
