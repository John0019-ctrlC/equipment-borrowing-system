const express = require('express');

const router = express.Router();

router.get('/help', (req, res) => {
  res.render('help', {
    title: 'Help & Support',
    styles: ['/css/content-pages.css'],
  });
});

router.get('/terms', (req, res) => {
  res.render('terms', {
    title: 'Terms & Conditions',
    styles: ['/css/content-pages.css'],
  });
});

module.exports = router;
