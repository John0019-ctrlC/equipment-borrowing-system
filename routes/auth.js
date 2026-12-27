const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../data/db');
const { missing } = require('../services/validate');
const {
  OAuthIdentityError,
  isRecaptchaConfigured,
  recaptchaSiteKey,
  isGoogleConfigured,
  createGoogleAuthUrl,
  verifyGoogleCode,
  verifyRecaptcha,
} = require('../services/auth-providers');
const asyncRoute = require('../services/async-route');

const router = express.Router();

function authViewOptions() {
  return {
    recaptchaSiteKey: recaptchaSiteKey(),
    googleEnabled: isGoogleConfigured(),
  };
}

function renderLogin(res, error, form = {}, status = 200) {
  return res.status(status).render('login', {
    title: 'Sign in',
    error,
    form,
    ...authViewOptions(),
  });
}

function renderSignup(res, error, form = {}, status = 200) {
  return res.status(status).render('signup', {
    title: 'Create account',
    error,
    form,
    orgs: db.all('orgs'),
    ...authViewOptions(),
  });
}

async function captchaError(req) {
  if (!isRecaptchaConfigured()) {
    return process.env.NODE_ENV === 'production'
      ? { message: 'Sign-in protection is not configured. Please contact the site administrator.', status: 503 }
      : null;
  }
  if (!await verifyRecaptcha(req.body['g-recaptcha-response'])) {
    return { message: 'Please complete the reCAPTCHA check and try again.', status: 400 };
  }
  return null;
}

function updateSession(req, method) {
  return new Promise((resolve, reject) => {
    req.session[method]((error) => (error ? reject(error) : resolve()));
  });
}

async function startUserSession(req, userId) {
  await updateSession(req, 'regenerate');
  req.session.userId = userId;
  req.session.version = db.byId('users', userId).version || 0;
}

router.get('/login', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  const flashError = res.locals.flash && res.locals.flash.type === 'error'
    ? res.locals.flash.text
    : null;
  res.render('login', { title: 'Sign in', error: flashError, form: {}, ...authViewOptions() });
});

router.post('/login', asyncRoute(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const form = { email };
  const captchaMessage = await captchaError(req);
  if (captchaMessage) return renderLogin(res, captchaMessage.message, form, captchaMessage.status);

  const user = db.find('users', (item) => item.email.toLowerCase() === email);
  if (!user || !user.active || typeof req.body.password !== "string" || !bcrypt.compareSync(req.body.password || '', user.passwordHash || '')) {
    return renderLogin(res, 'Invalid email or password.', form, 401);
  }
  await startUserSession(req, user.id);
  res.redirect('/dashboard');
}));

router.get('/signup', (req, res) => {
  if (req.user) return res.redirect('/dashboard');
  const flashError = res.locals.flash && res.locals.flash.type === 'error'
    ? res.locals.flash.text
    : null;
  renderSignup(res, flashError);
});

router.post('/signup', asyncRoute(async (req, res) => {
  const form = req.body;
  const captchaMessage = await captchaError(req);
  const fail = (error, status = 400) => renderSignup(res, error, form, status);
  if (captchaMessage) return fail(captchaMessage.message, captchaMessage.status);
  if (form.termsAccepted !== '1') return fail('Please review and agree to the Terms & Conditions.');

  const gaps = missing(form, [
    ['name', 'Full name'],
    ['schoolId', 'School ID'],
    ['course', 'Department / Course'],
    ['email', 'Email'],
    ['password', 'Password'],
    ['orgId', 'Organization'],
  ]);
  if (gaps.length) return fail(`Please fill in: ${gaps.join(', ')}.`);
  if (typeof form.password !== 'string' || Buffer.byteLength(form.password)>72) return fail('Use up to 72 password bytes.');
  if (form.password.length < 8) return fail('Password must be at least 8 characters.');
  if (!db.byId('orgs', form.orgId)) return fail('Select a valid organization.');
  const email = String(form.email).trim().toLowerCase();
  if (db.find('users', (user) => user.email.toLowerCase() === email)) {
    return fail('That email is already registered.');
  }
  if (db.find('users', (user) => user.schoolId === String(form.schoolId).trim())) {
    return fail('That School ID is already registered.');
  }

  const user = db.insert('users', {
    name: String(form.name).trim(),
    email,
    schoolId: String(form.schoolId).trim(),
    course: String(form.course).trim(),
    orgId: form.orgId,
    role: 'member',
    passwordHash: bcrypt.hashSync(form.password, 10),
    active: true,
  });
  await startUserSession(req, user.id);
  res.redirect('/dashboard');
}));

router.get('/auth/google', (req, res) => {
  if (!isGoogleConfigured()) {
    req.flash('error', 'CSPC Google sign-in is not configured yet.');
    return res.redirect('/login');
  }
  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  req.session.googleOAuth = { state, nonce, startedAt: Date.now() };
  const authorizationUrl = createGoogleAuthUrl(state, nonce);
  req.session.save((error) => {
    if (error) return res.status(500).render('error', { title: 'Error', message: 'Could not start Google sign-in.' });
    res.redirect(authorizationUrl);
  });
});

router.get('/auth/google/callback', asyncRoute(async (req, res) => {
  const challenge = req.session.googleOAuth;
  const state = String(req.query.state || '');
  if (!challenge || state !== challenge.state || Date.now() - challenge.startedAt > 10 * 60 * 1000) {
    delete req.session.googleOAuth;
    req.flash('error', 'Google sign-in expired. Please try again.');
    return res.redirect('/login');
  }
  delete req.session.googleOAuth;
  await updateSession(req, 'save');

  if (req.query.error || !req.query.code) {
    req.flash('error', 'Google sign-in was cancelled or could not be completed.');
    return res.redirect('/login');
  }

  let identity;
  try {
    identity = await verifyGoogleCode(String(req.query.code), challenge.nonce);
  } catch (error) {
    if (!(error instanceof OAuthIdentityError)) throw error;
    req.flash('error', error.message);
    return res.redirect('/login');
  }

  const googleUser = db.find('users', (user) => user.googleId === identity.googleId);
  const emailUser = db.find('users', (user) => user.email.toLowerCase() === identity.email);
  if (googleUser && emailUser && googleUser.id !== emailUser.id) {
    req.flash('error', 'This Google account conflicts with an existing account. Contact an administrator.');
    return res.redirect('/login');
  }
  const user = googleUser || emailUser;
  if (user) {
    if (!user.active) {
      req.flash('error', 'This account has been disabled. Contact an administrator.');
      return res.redirect('/login');
    }
    if (user.googleId && user.googleId !== identity.googleId) {
      req.flash('error', 'This email is already linked to another Google account.');
      return res.redirect('/login');
    }
    if (!user.googleId || user.email !== identity.email) {
      db.update('users', user.id, { googleId: identity.googleId, email: identity.email });
    }
    await startUserSession(req, user.id);
    return res.redirect('/dashboard');
  }

  req.session.pendingGoogleProfile = identity;
  await updateSession(req, 'save');
  res.redirect('/google/complete');
}));

router.get('/google/complete', (req, res) => {
  if (!req.session.pendingGoogleProfile) return res.redirect('/signup');
  res.render('google-profile', {
    title: 'Complete your account',
    error: null,
    form: {},
    profile: req.session.pendingGoogleProfile,
    orgs: db.all('orgs'),
  });
});

router.post('/google/complete', (req, res) => {
  const profile = req.session.pendingGoogleProfile;
  if (!profile) return res.redirect('/signup');
  const form = req.body;
  const fail = (error) => res.status(400).render('google-profile', {
    title: 'Complete your account',
    error,
    form,
    profile,
    orgs: db.all('orgs'),
  });
  if (form.termsAccepted !== '1') return fail('Please review and agree to the Terms & Conditions.');
  const gaps = missing(form, [
    ['schoolId', 'School ID'],
    ['course', 'Department / Course'],
    ['orgId', 'Organization'],
  ]);
  if (gaps.length) return fail(`Please fill in: ${gaps.join(', ')}.`);
  if (!db.byId('orgs', form.orgId)) return fail('Select a valid organization.');
  if (db.find('users', (user) => user.email.toLowerCase() === profile.email)) {
    return fail('That email is already registered. Please use the sign-in page.');
  }
  if (db.find('users', (user) => user.schoolId === String(form.schoolId).trim())) {
    return fail('That School ID is already registered.');
  }

  const user = db.insert('users', {
    name: profile.name || profile.email.split('@')[0],
    email: profile.email,
    googleId: profile.googleId,
    schoolId: String(form.schoolId).trim(),
    course: String(form.course).trim(),
    orgId: form.orgId,
    role: 'member',
    passwordHash: null,
    active: true,
  });
  req.session.regenerate((error) => {
    if (error) return res.status(500).render('error', { title: 'Error', message: 'Could not start your account session.' });
    req.session.userId = user.id;
    res.redirect('/dashboard');
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

module.exports = router;
