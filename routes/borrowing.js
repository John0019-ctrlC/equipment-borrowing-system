// Borrowing flow: request -> approval -> two-sided handover and return confirmations.
const express = require('express');
const db = require('../data/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const { missing } = require('../services/validate');
const {
  todayStr, validDate, canReportReturn,
  displayStatus,
  isOverdue,
  reserveStock,
  releaseStock,
} = require('../services/borrowing');

const {validPurpose,owned}=require('../services/request-validation');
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

router.get('/mine/:id',requireLogin,(req,res)=>{
  const b=db.byId('borrowings',req.params.id);
  if(!owned(b,req.user.id)) return res.sendStatus(404);
  res.render('loan',{title:b.code,b:withDetails(b)});
});
router.get('/mine', requireLogin, (req, res) => {
  const tab = req.query.tab || 'active';
  const all = db.filter('borrowings', (b) => b.userId === req.user.id).map(withDetails);
  const lists = {
    closed: all.filter(b=>['rejected','cancelled'].includes(b.status)),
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
    tab: typeof tab === 'string' && Object.hasOwn(lists,tab) ? tab : 'active',
    dueSoon,
    active: 'My Borrowings',
  });
});

router.get('/new/:equipmentId', requireLogin, (req, res) => {
  const item = db.byId('equipment', req.params.equipmentId);
  if (!item) return res.redirect('/equipment');
  res.render('borrow-form', { title: 'Borrow Equipment', item, form: {}, error: null, active: 'Equipment' });
});

router.post('/new/:equipmentId', requireLogin, (req, res) => {
  const item = db.byId('equipment', req.params.equipmentId);
  if (!item) return res.redirect('/equipment');
  const returnToItem = error => res.status(422).render('borrow-form',{
    title:'Borrow Equipment',item,form:req.body,error,active:'Equipment'});
  if(!validPurpose(req.body.purpose)) return returnToItem('Purpose must contain 5 to 255 characters.');
  if(String(req.body.notes||'').length>500) return returnToItem('Notes cannot exceed 500 characters.');
  if (!validDate(req.body.dateNeeded) || !validDate(req.body.returnDate) || req.body.dateNeeded < todayStr())
    return returnToItem('Use valid dates starting today or later.');
  if (typeof req.body.purpose !== 'string' || typeof (req.body.notes || '') !== 'string')
    return returnToItem('Enter a purpose and optional notes.');
  const gaps = missing(req.body, [['dateNeeded', 'Date needed'], ['returnDate', 'Expected date return'], ['purpose', 'Purpose of borrowing']]);
  if (gaps.length) return returnToItem(`Please fill in: ${gaps.join(', ')}.`);
  if (!['on','yes','1','true'].includes(req.body.agree)) return returnToItem('You must acknowledge the borrowing rules and regulations.');
  const qty = Number(req.body.quantity);
  if (typeof req.body.quantity !== 'string' || !Number.isSafeInteger(qty) || qty < 1 || qty > item.available) {
    return returnToItem(`Enter a quantity from 1 to ${item.available}.`);
  }
  if (req.body.returnDate < req.body.dateNeeded) return returnToItem('Return date cannot be before the date needed.');
  const days = (new Date(req.body.returnDate) - new Date(req.body.dateNeeded)) / 86400000;
  if (days > (item.maxDays || 7)) return returnToItem(`This item can be borrowed for up to ${item.maxDays || 7} days.`);

  const created = db.insert('borrowings', {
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
  req.flash('success', created.code+' submitted · '+item.name+' · Awaiting approval.');
  req.session.flash.loanId = created.id;
  res.redirect(303,`/equipment?category=${encodeURIComponent(item.category)}`);
});

router.post('/:id/extension', requireLogin, (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  const until = req.body.until;
  if (b && b.userId === req.user.id && displayStatus(b) === 'active' && !b.extensionRequested &&
    validDate(until) && until > b.returnDate && Date.parse(until) - Date.parse(b.returnDate) <= 7 * 86400000) {
    db.update('borrowings', b.id, { extensionRequested: true, until, extensionResult: null });
    req.flash('success', 'Extension requested.');
  } else req.flash('error', 'Choose a date 1–7 days after the current due date.');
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
  const condition = req.body.condition;
  if (!['good','damaged','lost'].includes(condition)) return res.sendStatus(400);
  const reportedAt = new Date().toISOString();
  db.update('borrowings', b.id, {
    returnReportedAt: reportedAt, condition, extensionRequested: false,
    incident: String(req.body.incident || '').trim().slice(0,500),
    returnReportedBy: req.user.id,
  });
  req.flash('success', 'Report received. An administrator will review the equipment condition.');
  res.redirect('/borrowing/mine?tab=action');
});

router.post('/:id/cancel', requireLogin, (req,res) => {
  const b = db.byId('borrowings', req.params.id);
  if (!b || b.userId !== req.user.id || !['pending','awaiting-handover'].includes(displayStatus(b)))
    return res.sendStatus(409);
  if (b.status === 'approved') releaseStock(b.equipmentId,b.quantity);
  db.update('borrowings',b.id,{status:'cancelled'});
  req.flash('success','Request cancelled.');
  res.redirect('/borrowing/mine');
});

router.post('/:id/extension-review', requireRole('admin'), (req,res) => {
  const b = db.byId('borrowings', req.params.id);
  const approve = req.body.decision === 'approve';
  if (!b?.extensionRequested || !['approve','reject'].includes(req.body.decision)) return res.sendStatus(409);
  if (approve && (!validDate(b.until) || b.until <= b.returnDate || b.until < todayStr() ||
    Date.parse(b.until)-Date.parse(b.returnDate)>604800000)) return res.sendStatus(400);
  db.update('borrowings', b.id, {extensionRequested:false, extensionResult:approve?'approved':'declined',
    returnDate:approve?b.until:b.returnDate});
  req.flash('success','Extension reviewed.');
  res.redirect('/operations');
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
  if (!['approve','reject'].includes(req.body.decision)) return res.sendStatus(400);
  if (req.body.decision === 'approve') {
    if (!validDate(b.returnDate) || b.returnDate < todayStr()) {
      req.flash('error', 'The return date has passed. Decline and request new dates.');
      return res.redirect('/borrowing/requests');
    }
    if (!reserveStock(b.equipmentId, b.quantity)) {
      req.flash('error', 'Not enough stock to approve this request.');
      return res.redirect('/borrowing/requests');
    }
    db.update('borrowings', b.id, {
      status: 'approved',
      handoverRequired: true,
      approvedAt: new Date().toISOString(),
      adminComment: String(req.body.comment || '').trim(),
      decidedBy: req.user.id,
    });
    req.flash('success', `${b.code} approved.`);
  } else {
    db.update('borrowings', b.id, { status: 'rejected', adminComment: String(req.body.comment || '').trim(), decidedBy: req.user.id });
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

router.post(['/requests/:id/confirm-return','/requests/:id/returned'], requireRole('admin'), (req, res) => {
  const b = db.byId('borrowings', req.params.id);
  const legacyReturn = req.path.endsWith('/returned') && b?.handoverRequired !== true;
  if (!b || b.status !== 'approved' || (!legacyReturn && !b.returnReportedAt) || b.returnConfirmedAt) {
    req.flash('error', 'This borrowing is not waiting for return confirmation.');
    return res.redirect('/borrowing/requests');
  }
  const item = db.byId('equipment', b.equipmentId);
  const decision = legacyReturn ? 'good' : req.body.decision;
  const damaged = Number(req.body.damaged || 0), lost = Number(req.body.lost || 0);
  if (!item || !['good','inspect'].includes(decision) ||
      ![damaged,lost].every(n => Number.isSafeInteger(n) && n >= 0) ||
      damaged + lost > b.quantity || (decision === 'good') !== (damaged + lost === 0)) {
    req.flash('error', 'Check the inspection result and affected unit counts.');
    return res.redirect('/operations');
  }
  const usable = b.quantity - damaged - lost;
  if (item.available === 0 && usable > 0) {
    require('../services/equipment-updates').recordEquipmentUpdate(item, 'restocked', usable);
  }
  db.update('equipment', item.id, {
    available: item.available + b.quantity - damaged - lost,
    total: item.total - lost, maintenance: (item.maintenance || 0) + damaged,
    lost: (item.lost || 0) + lost
  });
  db.update('borrowings', b.id, {
    status: 'returned', damaged, lost,
    actualReturn: (b.returnReportedAt || new Date().toISOString()).slice(0, 10),
    returnConfirmedAt: new Date().toISOString(),
    returnConfirmedBy: req.user.id,
  });
  req.flash('success', `${b.code} closed. Damaged: ${damaged}. Lost: ${lost}.`);
  res.redirect('/borrowing/requests');
});

router.get('/records', requireRole('admin'), (req, res) => {
  const records = db
    .filter('borrowings', (b) => (
      ['returned','cancelled','rejected'].includes(b.status)
      || isOverdue(b) || displayStatus(b) === 'return-pending'
    ))
    .map(withDetails)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.render('borrow-records', { title: 'Borrowing Records', records, active: 'Borrowing Records' });
});

module.exports = router;
