const express = require('express');
const db = require('../data/db');
const { requireLogin } = require('../middleware/auth');
const { displayStatus, isOverdue } = require('../services/borrowing');
const { canView } = require('../services/announcements');

const router = express.Router();

router.get('/dashboard', requireLogin, (req, res) => {
  const u = req.user;
  const now = new Date();
  const localDateKey = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  const scope = (record) => u.role === 'admin' || record.orgId == null || record.orgId === u.orgId;
  const today = localDateKey(now);
  const upcoming = db
    .filter('events', (e) => scope(e) && e.date >= today && e.status !== 'cancelled')
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((event) => {
      const registered = db.filter('registrations', (registration) => registration.eventId === event.id).length;
      const limit = Number(event.limit) || 0;
      return { ...event, isFull: limit > 0 && registered >= limit };
    })
    .slice(0, 5);
  const announcements = db
    .filter('announcements', (announcement) => canView(announcement, u, now))
    .sort((a, b) => Number(b.pinned === true) - Number(a.pinned === true)
      || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const stats = { events: db.filter('events', scope).length };
  const visible = new Set(db.filter('events', scope).map(event => event.id));
  for (const [key, collection] of [['registered','registrations'], ['attended','attendance']]) {
    stats[key] = new Set(db.filter(collection, row => row.userId === u.id && visible.has(row.eventId))
      .map(row => row.eventId)).size;
  }
  if (u.role === 'member') {
    const borrowings = db.filter('borrowings', (b) => b.userId === u.id);
    stats.activeBorrow = borrowings.filter((b) => displayStatus(b) === 'active').length;
    stats.pendingBorrow = borrowings.filter((b) => b.status === 'pending').length;
    stats.overdue = borrowings.filter(isOverdue).length;
    stats.actionBorrow = borrowings.filter((b) => (
      ['awaiting-handover', 'awaiting-receipt', 'return-pending'].includes(displayStatus(b))
    )).length;
  } else {
    stats.pendingApprovals = db.filter('approvals', (a) => a.status === 'pending' && scope(a)).length;
    if (u.role === 'admin') {
      stats.members = db.filter('users', (x) => x.role === 'member' && x.active !== false).length;
      const stock = db.all('equipment');
      stats.service = stock.reduce((sum,e)=>sum+(e.maintenance||0),0);
      stats.out = stock.reduce((sum,e)=>sum+e.total-e.available-(e.maintenance||0),0);
      const total = stock.reduce((sum,e)=>sum+e.total,0);
      stats.utilization = total ? Math.round(stats.out*100/total) : 0;
      stats.extensions = db.filter('borrowings',b=>b.extensionRequested).length;
      stats.pendingBorrow = db.filter('borrowings', (b) => b.status === 'pending').length;
      stats.overdue = db.filter('borrowings', isOverdue).length;
      stats.returnPending = db.filter('borrowings', (b) => displayStatus(b) === 'return-pending').length;
      const todayKey = localDateKey(now);
      stats.approvedBorrowToday = db.filter('borrowings', (b) => (
        b.status === 'approved'
        && (b.approvedAt || b.updatedAt)
        && localDateKey(new Date(b.approvedAt || b.updatedAt)) === todayKey
      )).length;
    } else if (u.role === 'officer') {
      stats.members = db.filter(
        'users',
        (x) => x.role === 'member' && x.active !== false && x.orgId === u.orgId
      ).length;
    }
  }
  const reactions = db.all('announcementReactions');
  const { isStoredCover } = require('../services/images');
  const feed = announcements.map(entry => {
    const likes = reactions.filter(row => row.announcementId === entry.id);
    return { ...entry, likeCount: likes.length, liked: likes.some(row => row.userId === u.id),
      author: db.byId('users', entry.authorId)?.name || 'BorrowBuddy',
      cover: isStoredCover(entry.coverImage, 'announcement-covers') ? entry.coverImage : '' };
  });
  const updates = [];
  if (u.role === 'member') {
    for (const row of db.all('equipmentUpdates').slice().reverse()) {
      const item = db.byId('equipment', row.equipmentId);
      if (!item) continue;
      updates.push({ ...row, item,
        cover: isStoredCover(item.coverImage, 'equipment') ? item.coverImage : '' });
      if (updates.length === 5) break;
    }
  }
  res.render('dashboard', { title: 'Dashboard', updates, announcements: feed, upcoming, stats, active: 'Dashboard' });
});

module.exports = router;
