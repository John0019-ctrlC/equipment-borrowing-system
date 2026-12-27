if(process.env.NODE_ENV!=='test') require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET.startsWith('replace-this')) {
  throw new Error('SESSION_SECRET must contain at least 32 random characters. See README.md.');
}
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);

const { attachLocals } = require('./middleware/auth');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'Views'));

app.get('/health',(req,res)=>res.json({status:'ok'}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'Public')));
const threeBuild = path.dirname(require.resolve('three'));
app.get('/vendor/three.min.js', (req,res) => res.sendFile(path.join(threeBuild,'three.min.js')));
app.get('/vendor/OrbitControls.js', (req,res) =>
  res.sendFile(path.resolve(threeBuild,'../examples/js/controls/OrbitControls.js')));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    store: process.env.NODE_ENV==='test' ? undefined :
      new (require('express-mysql-session')(session))({},require('./data/mysql').promisePool),
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 8,
      sameSite: 'lax',
      secure: process.env.NODE_ENV==='production' ? true : 'auto',
    },
  })
);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'POST' && (req.get('Sec-Fetch-Site') === 'cross-site' ||
    (req.get('Origin') && req.get('Origin') !== req.protocol + '://' + req.get('host')))) return res.sendStatus(403);
  next();
});
app.use((req,res,next)=>{
  res.locals.csrf = req.session.csrf ||= require('node:crypto').randomBytes(32).toString('hex');
  if(req.method!=='POST') return next();
  if(req.is('multipart/form-data')){
    if(!/^\/(equipment(\/[^/]+\/edit)?|announcements\/(manage(\/[^/]+)?|[^/]+\/edit))$/.test(req.path)) return res.sendStatus(403);
    return next(); // upload parser validates before handing off
  }
  if(req.body?._csrf!==req.session.csrf) return res.sendStatus(403);
  next();
});
app.use(require('./data/db').unitOfWork);
app.use(attachLocals);
app.use(require('./routes/control'));

app.use('/', require('./routes/home'));
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/dashboard'));
app.use('/notifications', require('./routes/notifications'));
app.use('/', require('./routes/pages'));
app.use('/announcements', require('./routes/announcements'));
app.use('/approvals', require('./routes/approvals'));
app.use('/events', require('./routes/events'));
app.use('/attendance', require('./routes/attendance'));
app.use('/reports', require('./routes/reports'));
app.use('/compliance', require('./routes/compliance'));
app.use('/members', require('./routes/members'));
app.use('/equipment', require('./routes/equipment'));
app.use('/borrowing', require('./routes/borrowing'));

app.use((req, res) => res.status(404).render('error', { title: 'Not found', message: 'Page not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Error', message: 'Something went wrong.' });
});

module.exports = app;
