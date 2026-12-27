const request = require('supertest');
const app = require('../app');
const db = require('../data/db');
const { startDb, stopDb, csrfFrom, loginAs } = require('./helpers/session');

const form = { quantity: '1', dateNeeded: '2027-01-01', returnDate: '2027-01-05', purpose: 'thesis defense', agree: '1' };

beforeAll(startDb);
afterAll(stopDb);

describe('public and anonymous access', () => {
  it('GET /health reports ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('redirects an anonymous user away from their borrowings', async () => {
    const res = await request(app).get('/borrowing/mine');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });
});

describe('borrow form as member s1', () => {
  let s1;
  beforeAll(async () => { s1 = await loginAs('s1@my.cspc.edu.ph'); });

  it('rejects too high a quantity with 422 and keeps what was typed', async () => {
    const _csrf = await csrfFrom(s1, '/borrowing/new/eq1');
    const before = db.all('borrowings').length;
    const res = await s1.post('/borrowing/new/eq1').type('form').send({ ...form, _csrf, quantity: '99' });
    expect(res.status).toBe(422);
    expect(res.text).toContain('Enter a quantity from 1 to 3.');
    expect(res.text).toContain('thesis defense');
    expect(db.all('borrowings')).toHaveLength(before);
  });

  it('saves a valid request and redirects with 303', async () => {
    const _csrf = await csrfFrom(s1, '/borrowing/new/eq1');
    const before = db.all('borrowings').length;
    const res = await s1.post('/borrowing/new/eq1').type('form').send({ ...form, _csrf });
    expect(res.status).toBe(303);
    expect(db.all('borrowings')).toHaveLength(before + 1);
  });

  it('refuses a POST without a CSRF token', async () => {
    const res = await s1.post('/borrowing/new/eq1').type('form').send(form);
    expect(res.status).toBe(403);
  });
});

describe('ownership and roles', () => {
  it('member s2 cannot report a return on borrowing 7, which belongs to s1', async () => {
    const s2 = await loginAs('s2@my.cspc.edu.ph');
    const _csrf = await csrfFrom(s2, '/borrowing/new/eq1');
    await s2.post('/borrowing/7/report-return').type('form').send({ _csrf });
    expect(db.byId('borrowings', '7').returnReportedAt).toBeUndefined();
  });

  it('member s1 sees their own borrowing but not another member\'s', async () => {
    const s1 = await loginAs('s1@my.cspc.edu.ph');
    const res = await s1.get('/borrowing/mine');
    expect(res.status).toBe(200);
    expect(res.text).toContain('class activity of 1');
    expect(res.text).not.toContain('class activity of 2');
  });

  it('a member is refused the admin requests page with 403', async () => {
    const s1 = await loginAs('s1@my.cspc.edu.ph');
    expect((await s1.get('/borrowing/requests')).status).toBe(403);
  });

  it('an admin can open the requests page', async () => {
    const staff = await loginAs('staff1@cspc.edu.ph');
    expect((await staff.get('/borrowing/requests')).status).toBe(200);
  });
});
