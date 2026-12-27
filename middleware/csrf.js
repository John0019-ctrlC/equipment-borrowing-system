// Gives each session a secret token and rejects POSTs that do not send it back.
const crypto = require('crypto');

module.exports = function csrf(req, res, next) {
  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;

  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  // Upload forms send the token in the URL because their body is parsed later.
  const sent = Buffer.from(String((req.body && req.body._csrf) || req.query._csrf || ''));
  const expected = Buffer.from(req.session.csrfToken);
  if (sent.length === expected.length && crypto.timingSafeEqual(sent, expected)) return next();

  return res.status(403).render('error', {
    title: 'Forbidden',
    message: 'Your form expired. Go back, refresh the page, and try again.',
  });
};
