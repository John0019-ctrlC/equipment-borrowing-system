require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production.');
}
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);

const { attachLocals } = require('./middleware/auth');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'Views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'Public')));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'ccs-orghub-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 8,
      sameSite: 'lax',
      secure: 'auto',
    },
  })
);
app.use(attachLocals);
app.use(require('./middleware/csrf'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/', require('./routes/home'));
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/dashboard'));
app.use('/notifications', require('./routes/notifications'));
app.use('/', require('./routes/pages'));
app.use('/announcements', require('./routes/announcements'));
app.use('/approvals', require('./routes/approvals'));
app.use('/members', require('./routes/members'));
app.use('/equipment', require('./routes/equipment'));
app.use('/borrowing', require('./routes/borrowing'));

app.use((req, res) => res.status(404).render('error', { title: 'Not found', message: 'Page not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Error', message: 'Something went wrong.' });
});

module.exports = app;
