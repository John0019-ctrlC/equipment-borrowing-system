const { OAuth2Client } = require('google-auth-library');

const CSPC_DOMAIN = 'cspc.edu.ph';

class OAuthIdentityError extends Error {}

function isRecaptchaConfigured() {
  return Boolean(process.env.RECAPTCHA_SITE_KEY && process.env.RECAPTCHA_SECRET_KEY);
}

function recaptchaSiteKey() {
  return isRecaptchaConfigured() ? process.env.RECAPTCHA_SITE_KEY : '';
}

function isGoogleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID
    && process.env.GOOGLE_CLIENT_SECRET
    && process.env.GOOGLE_REDIRECT_URI
  );
}

function createGoogleClient() {
  if (!isGoogleConfigured()) throw new Error('Google OAuth is not configured.');
  return new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

function createGoogleAuthUrl(state, nonce) {
  return createGoogleClient().generateAuthUrl({
    access_type: 'online',
    prompt: 'select_account',
    scope: ['openid', 'email', 'profile'],
    state,
    nonce,
    hd: CSPC_DOMAIN,
  });
}

async function verifyGoogleCode(code, expectedNonce) {
  const client = createGoogleClient();
  const { tokens } = await client.getToken(code);
  if (!tokens.id_token) throw new Error('Google did not return an ID token.');
  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const identity = ticket.getPayload();
  const email = String(identity && identity.email || '').trim().toLowerCase();
  if (!identity || !identity.sub || identity.nonce !== expectedNonce
    || identity.email_verified !== true
    || identity.hd !== CSPC_DOMAIN
    || !email.endsWith(`@${CSPC_DOMAIN}`)) {
    throw new OAuthIdentityError('Use a verified Google Workspace account ending in @cspc.edu.ph.');
  }
  return {
    googleId: identity.sub,
    email,
    name: String(identity.name || '').trim(),
  };
}

async function verifyRecaptcha(token) {
  const body = new URLSearchParams({
    secret: process.env.RECAPTCHA_SECRET_KEY,
    response: String(token || ''),
  });
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!response.ok) throw new Error(`Google reCAPTCHA verification failed (${response.status}).`);
  const result = await response.json();
  return result.success === true;
}

module.exports = {
  OAuthIdentityError,
  isRecaptchaConfigured,
  recaptchaSiteKey,
  isGoogleConfigured,
  createGoogleAuthUrl,
  verifyGoogleCode,
  verifyRecaptcha,
};
