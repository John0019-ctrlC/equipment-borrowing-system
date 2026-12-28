const express = require('express');
const db = require('../data/db');
const { requireLogin } = require('../middleware/auth');
const { displayStatus, isOverdue } = require('../services/borrowing');
const { canView } = require('../services/announcements');
const { isStoredCover } = require('../services/images');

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
  const announcements = db
    .filter('announcements', (announcement) => canView(announcement, u, now))
    .sort((a, b) => Number(b.pinned === true) - Number(a.pinned === true)
      || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
  const announcementReactions = db.all('announcementReactions');
  const feedAnnouncements = announcements.map((announcement) => {
    const reactions = announcementReactions
      .filter((item) => item.announcementId === announcement.id);
    return {
      ...announcement,
      author: (db.byId('users', announcement.authorId) || {}).name || 'CCS OrgHub',
      coverImage: isStoredCover(announcement.coverImage, 'announcement-covers')
        ? announcement.coverImage
        : '',
      likeCount: reactions.length,
      likedByUser: reactions.some((item) => item.userId === u.id),
    };
  });
  const equipmentUpdates = u.role === 'member'
    ? db.all('equipmentUpdates')
      .slice()
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .map((update) => {
        const item = db.byId('equipment', update.equipmentId);
        if (!item) return null;
        return {
          ...update,
          itemName: item.name,
          category: item.category,
          available: Number(item.available) || 0,
          coverImage: isStoredCover(item.coverImage, 'equipment') ? item.coverImage : '',
        };
      })
      .filter(Boolean)
      .slice(0, 5)
    : [];

  const stats = {};
  if (u.role !== 'member') {
    stats.pendingApprovals = db.filter('approvals', (a) => a.status === 'pending' && scope(a)).length;
    if (u.role === 'admin') {
      stats.members = db.filter('users', (x) => x.role === 'member' && x.active !== false).length;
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
  res.render('dashboard', {
    title: 'Dashboard',
    announcements: feedAnnouncements,
    equipmentUpdates,
    stats,
    active: 'Dashboard',
  });
});

module.exports = router;
