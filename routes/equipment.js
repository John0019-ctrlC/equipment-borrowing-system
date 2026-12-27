// Equipment module: admin inventory (CRUD) + member catalog by category.
const express = require('express');
const db = require('../data/db');
const { requireLogin, requireRole } = require('../middleware/auth');
const { missing } = require('../services/validate');
const {
  receiveCover,
  storeCover,
  removeCover,
  isStoredCover,
} = require('../services/images');
const asyncRoute = require('../services/async-route');

const router = express.Router();
const DEFAULT_CATEGORIES = ['Audio & Visual', 'Computer & Accessories', 'Sports & Recreation', 'Event Supplies', 'Tools & Maintenance'];

function getCategories(items) {
  return [...new Set(DEFAULT_CATEGORIES.concat(items.map((item) => item.category).filter(Boolean)))]
    .sort((a, b) => a.localeCompare(b));
}

router.get('/', requireLogin, (req, res) => {
  const allItems = db.all('equipment');
  const categories = getCategories(allItems);
  const counts = categories.map((c) => ({
    name: c,
    items: allItems.filter((i) => i.category === c).length,
    available: allItems.filter((i) => i.category === c).reduce((s, i) => s + i.available, 0),
  }));

  if (req.user.role === 'admin') {
    const category = categories.includes(req.query.category) ? req.query.category : null;
    const items = (category ? allItems.filter((item) => item.category === category) : allItems)
      .map((item) => ({
        ...item,
        coverImage: isStoredCover(item.coverImage, 'equipment') ? item.coverImage : '',
      }));
    return res.render('inventory', {
      title: 'Equipment Inventory',
      items,
      counts,
      categories,
      category,
      active: 'Equipment Inventory',
    });
  }

  const category = categories.includes(req.query.category) ? req.query.category : null;
  const q = String(req.query.q || '').trim();
  const availableOnly = req.query.available === '1';
  const showItems = Boolean(category || q || availableOnly);
  const list = (showItems ? allItems : []).filter(item =>
    (!category || item.category === category) &&
    (!availableOnly || item.available > 0) &&
    (!q || [item.name, item.spec, item.category].some(value =>
      String(value || '').toLowerCase().includes(q.toLowerCase())))
  ).map((item) => ({
      ...item,
      coverImage: isStoredCover(item.coverImage, 'equipment') ? item.coverImage : '',
    }));
  const activeBorrow = db
    .filter('borrowings', (borrowing) => borrowing.userId === req.user.id && borrowing.status === 'approved')
    .reduce((total, borrowing) => total + (Number(borrowing.quantity) || 0), 0);
  const borrowItem = req.query.borrow ? db.byId('equipment', req.query.borrow) : null;
  const catalogTotals = {
    total: allItems.reduce((total, item) => total + (Number(item.total) || 0), 0),
    ready: allItems.reduce((total, item) => total + (Number(item.available) || 0), 0),
    activeBorrow,
  };
  res.render('catalog', {
    title: 'Equipment',
    list,
    counts,
    category,
    q,
    availableOnly, showItems,
    totals: catalogTotals,
    borrowItem,
    active: 'Equipment',
  });
});

router.post('/', requireRole('admin'), receiveCover('/equipment'), asyncRoute(async (req, res) => {
  const gaps = missing(req.body, [['name', 'Item name'], ['category', 'Category']]);
  const qty = Number(req.body.quantity);
  if (gaps.length || !Number.isSafeInteger(qty) || qty < 1) {
    req.flash('error', 'Item name, category and quantity of at least 1 are required.');
    return res.redirect('/equipment');
  }
  const coverImage = req.file
    ? await storeCover(req.file, req.imageExtension, 'equipment')
    : '';
  try {
    const added = db.insert('equipment', {
      name: req.body.name.trim(),
      category: req.body.category.trim(),
      total: qty,
      available: qty,
      spec: (req.body.spec || '').trim(),
      maxDays: 7,
      coverImage,
    });
    require('../services/equipment-updates').recordEquipmentUpdate(added, 'new', qty);
  } catch (error) {
    if (coverImage) await removeCover(coverImage, 'equipment');
    throw error;
  }
  req.flash('success', 'Equipment added.');
  res.redirect('/equipment');
}));

router.post('/:id/edit', requireRole('admin'), receiveCover('/equipment'), asyncRoute(async (req, res) => {
  const item = db.byId('equipment', req.params.id);
  const total = Number(req.body.total);
  const name = String(req.body.name || '').trim();
  const category = String(req.body.category || '').trim();
  if (!item || !Number.isSafeInteger(total) || total < 0 || !name || !category) {
    req.flash('error', 'Item name, category and a valid quantity are required.');
    return res.redirect('/equipment');
  }
  const out = item.total - item.available; // units currently borrowed
  if (total < out) {
    req.flash('error', `Cannot set total below the ${out} unit(s) currently borrowed.`);
    return res.redirect('/equipment');
  }
  const coverImage = req.file
    ? await storeCover(req.file, req.imageExtension, 'equipment')
    : item.coverImage;
  const previousAvailable = item.available;
  db.update('equipment', item.id, {
    name,
    category,
    total,
    available: total - out,
    coverImage,
  });
  if (previousAvailable === 0 && item.available > 0) {
    require('../services/equipment-updates').recordEquipmentUpdate(item, 'restocked', item.available);
  }
  if (req.file && item.coverImage) await removeCover(item.coverImage, 'equipment');
  res.redirect('/equipment');
}));

router.post('/:id/delete', requireRole('admin'), asyncRoute(async (req, res) => {
  const item = db.byId('equipment', req.params.id);
  if (item && item.total === item.available && !db.find('borrowings', b=>b.equipmentId===item.id)) {
    db.remove('equipment', item.id);
    await removeCover(item.coverImage, 'equipment');
  }
  else req.flash('error', 'Cannot delete equipment with borrowing history or unavailable units.');
  res.redirect('/equipment');
}));

module.exports = router;
