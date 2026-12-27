const db = require('../data/db');
const { displayStatus } = require('./borrowing');
const { canView, isPublished } = require('./announcements');

function createdAtOf(record) {
  return String(record.updatedAt || record.createdAt || '');
}

function notification(id, type, title, message, href, createdAt) {
  return { id, type, title, message, href, createdAt };
}

function buildNotifications(user, now = new Date()) {
  const items = db
    .filter('announcements', (announcement) => (
      isPublished(announcement, now) && canView(announcement, user, now)
    ))
    .sort((a, b) => createdAtOf(b).localeCompare(createdAtOf(a)))
    .slice(0, 5)
    .map((announcement) => notification(
      `announcement-${announcement.id}`,
      'announcement',
      announcement.title,
      `New announcement · ${announcement.audience || 'All members'}`,
      `/announcements/${encodeURIComponent(announcement.id)}`,
      createdAtOf(announcement)
    ));

  if (user.role === 'admin') {
    db.all('borrowings').forEach((borrowing) => {
      const status = displayStatus(borrowing);
      if (!['pending', 'awaiting-handover', 'return-pending'].includes(status)) return;
      const equipment = db.byId('equipment', borrowing.equipmentId) || {};
      const borrower = db.byId('users', borrowing.userId) || {};
      const details = {
        pending: ['Borrowing request needs review', `${borrower.name || 'A member'} requested ${equipment.name || 'equipment'}.`],
        'awaiting-handover': ['Handover needs confirmation', `${borrowing.code || 'A borrowing'} is ready for handover.`],
        'return-pending': ['Return needs confirmation', `${borrowing.code || 'A borrowing'} was reported returned.`],
      }[status];
      items.push(notification(
        `borrowing-${borrowing.id}-${status}`,
        'action',
        details[0],
        details[1],
        `/borrowing/requests?status=${status}`,
        createdAtOf(borrowing)
      ));
    });
  } else if (user.role === 'adviser') {
    db
      .filter('approvals', (approval) => (
        approval.status === 'pending'
        && (approval.orgId == null || approval.orgId === user.orgId)
      ))
      .forEach((approval) => {
        items.push(notification(
          `approval-${approval.id}-pending`,
          'action',
          'Submission awaiting review',
          `${approval.type}: ${approval.title}`,
          '/approvals?status=pending',
          createdAtOf(approval)
        ));
      });
  } else if (user.role === 'member') {
    db
      .filter('borrowings', (borrowing) => borrowing.userId === user.id)
      .forEach((borrowing) => {
        const status = displayStatus(borrowing);
        const details = {
          pending: ['Request submitted', 'Your borrowing request is waiting for review.', 'pending'],
          'awaiting-receipt': ['Confirm your equipment handover', 'Please confirm that you received the approved equipment.', 'action'],

          'return-pending': ['Return report received', 'The equipment administrator needs to confirm the return.', 'action'],
          rejected: ['Borrowing request declined', 'Your borrowing request was not approved.', 'closed'],
          returned: ['Borrowing complete', 'Your equipment return has been recorded.', 'returned'],
          active: ['Borrowing is active', 'Your equipment borrowing is now active.', 'active'],
        }[status];
        if (!details) return;
        const equipment = db.byId('equipment', borrowing.equipmentId) || {};
        items.push(notification(
          `borrowing-${borrowing.id}-${status}`,
          status === 'pending' || status === 'awaiting-receipt' || status === 'overdue' ? 'action' : 'update',
          details[0],
          `${equipment.name || 'Equipment'} · ${details[1]}`,
          `/borrowing/mine?tab=${details[2]}`,
          createdAtOf(borrowing)
        ));
      });
  } else if (user.role === 'officer') {
    db
      .filter('approvals', (approval) => (
        approval.submittedBy === user.id && ['approved', 'rejected'].includes(approval.status)
      ))
      .forEach((approval) => {
        items.push(notification(
          `approval-${approval.id}-${approval.status}`,
          'update',
          `Submission ${approval.status}`,
          `${approval.type}: ${approval.title}`,
          `/approvals?status=${approval.status}`,
          createdAtOf(approval)
        ));
      });
  }

  for (const b of db.all('borrowings')) {
    const admin = user.role === 'admin';
    if (!admin && b.userId !== user.id) continue;
    const status = displayStatus(b);
    const date = now.toLocaleDateString('sv-SE');
    if (status === 'overdue') {
      items.unshift(notification('late-'+b.id+'-'+date, 'action', 'Daily overdue reminder',
        b.code+' · Due '+b.returnDate, admin?'/borrowing/requests?status=overdue':'/borrowing/mine?tab=overdue',now.toISOString()));
    }
    if (admin && b.extensionRequested) items.push(notification('extend-'+b.id+b.updatedAt,'action',
      'Extension requested', b.code+' · '+(b.until||'Review request'),'/operations',createdAtOf(b)));
    if (!admin && b.extensionResult && b.status==='approved') items.push(notification('review-'+b.id+b.updatedAt,'update',
      'Extension '+b.extensionResult,b.code+' · Due '+b.returnDate,'/borrowing/mine?tab='+status,createdAtOf(b)));
  }
  return items
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30);
}

module.exports = { buildNotifications };
