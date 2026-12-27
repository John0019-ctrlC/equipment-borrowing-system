const router = require('express').Router();
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const db = require('../data/db');
const { requireRole } = require('../middleware/auth');
const { displayStatus } = require('../services/borrowing');
const admin = requireRole('admin');

function report() {
  const rows = [['Reference','Borrower','Equipment','Units','Status','Needed','Due','Closed','Damaged','Lost']];
  for (const b of db.all('borrowings').slice().reverse()) {
    rows.push([b.code,db.byId('users',b.userId)?.name,db.byId('equipment',b.equipmentId)?.name,
      b.quantity,displayStatus(b),b.dateNeeded,b.returnDate,b.returnConfirmedAt?.slice(0,10) || b.actualReturn,
      b.damaged || 0,b.lost || 0]);
  }
  return rows;
}

router.get('/operations', admin, (req,res) => {
  const code = req.session.activation;
  delete req.session.activation;
  res.render('operations',{title:'Operations',active:'Operations',code,
    rows:report(), equipment:db.all('equipment'), log:db.all('audit'),
    reviews:db.filter('borrowings', b=>b.extensionRequested || displayStatus(b)==='return-pending')
      .map(b=>({...b, name:db.byId('equipment',b.equipmentId)?.name, borrower:db.byId('users',b.userId)?.name}))});
});

router.get('/operations/report.csv', admin, (req,res) => {
  function quote(value) {
    const text = String(value ?? '').replace(/[\r\n\t]/g,' ');
    return '"' + (/^\s*[=+@-]/.test(text) ? "'" : '') + text.replaceAll('"','""') + '"';
  }
  res.attachment('borrowings.csv').type('text/csv').send('\uFEFF'+report().map(row=>row.map(quote).join(',')).join('\r\n'));
});

router.post('/operations/service/:id', admin, (req,res) => {
  const item = db.byId('equipment',req.params.id);
  const n = Number(req.body.units);
  const restore = req.body.decision === 'restore';
  const held = item?.maintenance || 0;
  if (!item || !['restore','maintenance'].includes(req.body.decision) || !Number.isSafeInteger(n)
      || n < 1 || n > (restore ? held : item.available)) {
    req.flash('error','Check the available or maintenance count before moving units.');
  } else {
    const move = restore ? n : -n;
    db.update('equipment',item.id,{available:item.available+move,maintenance:held-move});
    req.flash('success','Service counts updated.');
  }
  res.redirect('/operations#service');
});

const digest = code => crypto.createHash('sha256').update(code).digest('hex');
router.post('/operations/code', admin, (req,res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = db.find('users',u=>u.email===email && u.active && u.role!=='admin');
  if (!user) req.flash('error','Select an active non-administrator account.');
  else {
    const code = crypto.randomBytes(24).toString('base64url');
    db.update('users',user.id,{resetHash:digest(code),resetUntil:Date.now()+900000});
    req.session.activation = {email,code};
  }
  res.redirect('/operations#recovery');
});

router.get('/recover',(req,res)=>res.render('recover',{error:null}));
router.post('/recover',(req,res)=>{
  const {code,password} = req.body;
  const hash = digest(String(code || '').trim());
  const user = db.find('users',u=>u.active && u.role!=='admin' && u.resetHash===hash && u.resetUntil>Date.now());
  if (!user || typeof password!=='string' || password.length<12 || Buffer.byteLength(password)>72)
    return res.status(400).render('recover',{error:'Check your code and password length or request a fresh code.'});
  db.update('users',user.id,{resetHash:null,resetUntil:0,passwordHash:bcrypt.hashSync(password,12),version:(user.version||0)+1});
  delete req.session.userId;
  res.redirect('/login');
});
module.exports = router;
