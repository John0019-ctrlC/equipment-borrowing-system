const request = require('supertest');
const app = require('../../app');
const db = require('../../data/db');
const { pool } = require('../../data/mysql');

// Call in beforeAll: loads the test database into the app.
const startDb = () => db.load();

// Call in afterAll: finishes pending saves, then closes the pool.
async function stopDb() {
  await db.flush();
  await pool.promise().end();
}

// Reads the hidden _csrf value out of any page that contains a form.
async function csrfFrom(agent, path) {
  const res = await agent.get(path);
  const match = res.text.match(/name="_csrf" value="([^"]+)"/);
  if (!match) throw new Error(`No _csrf field found on ${path} (status ${res.status})`);
  return match[1];
}

// Returns an agent (keeps cookies) that is already logged in.
async function loginAs(email, password = 'test-password') {
  const agent = request.agent(app);
  const _csrf = await csrfFrom(agent, '/login');
  const res = await agent.post('/login').type('form').send({ _csrf, email, password });
  if (![302, 303].includes(res.status)) throw new Error(`Login failed for ${email} (status ${res.status})`);
  return agent;
}

module.exports = { startDb, stopDb, csrfFrom, loginAs };
