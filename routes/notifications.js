const express = require('express');
const db = require('../data/db');
const { requireLogin } = require('../middleware/auth');
const { buildNotifications } = require('../services/notifications');

const router = express.Router();

function readIds(user) {
  return Array.isArray(user.readNotifications) ? user.readNotifications : [];
}

router.get('/', requireLogin, (req, res) => {
  const read = new Set(readIds(req.user));
  const items = buildNotifications(req.user).map((item) => ({
    ...item,
    isRead: read.has(item.id),
  }));
  res.render('notifications', {
    title: 'Notifications',
    items,
    unreadCount: items.filter((item) => !item.isRead).length,
    active: 'Notifications',
    styles: ['/css/content-pages.css'],
  });
});

router.post('/read', requireLogin, (req, res) => {
  const items = buildNotifications(req.user);
  const itemId = String(req.body.notificationId || '');
  if (!items.some((item) => item.id === itemId)) {
    req.flash('error', 'That notification is no longer available.');
    return res.redirect('/notifications');
  }
  const currentIds = new Set(items.map((item) => item.id));
  const read = new Set(readIds(req.user).filter((id) => currentIds.has(id)));
  read.add(itemId);
  db.update('users', req.user.id, { readNotifications: [...read] });
  req.flash('success', 'Notification marked as read.');
  res.redirect('/notifications');
});

router.post('/read-all', requireLogin, (req, res) => {
  const items = buildNotifications(req.user);
  db.update('users', req.user.id, { readNotifications: items.map((item) => item.id) });
  req.flash('success', 'All notifications marked as read.');
  res.redirect('/notifications');
});

module.exports = router;
