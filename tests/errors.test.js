process.env.NODE_ENV = 'test';

const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const app = require('../src/app');
const { resetUsers } = require('../src/data/users');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))));

beforeEach(() => {
  resetUsers();
});

async function request(method, path, body) {
  const options = { method, headers: {} };

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const res = await fetch(`${baseUrl}${path}`, options);
  const text = await res.text();

  return {
    status: res.status,
    headers: res.headers,
    body: text ? JSON.parse(text) : null,
  };
}

test('returns 404 for an unknown user id', async () => {
  const res = await request('GET', '/api/users/99');

  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Not Found');
  assert.match(res.body.message, /User with id 99 not found/);
});

test('returns 400 for a non-numeric user id', async () => {
  const res = await request('GET', '/api/users/abc');

  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'User id must be a positive integer');
});

test('returns 400 with details for invalid create payloads', async () => {
  const res = await request('POST', '/api/users', {
    name: '',
    email: 'not-an-email',
    age: 200,
  });

  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'Bad Request');
  assert.equal(res.body.details.length, 3);
});

test('returns 409 when creating a user with a duplicate email', async () => {
  const res = await request('POST', '/api/users', {
    name: 'Duplicate Alice',
    email: 'alice@example.com',
    age: 25,
  });

  assert.equal(res.status, 409);
  assert.equal(res.body.error, 'Conflict');
  assert.match(res.body.message, /already exists/);
});

test('returns 400 for malformed JSON request bodies', async () => {
  const res = await request('POST', '/api/users', '{"name": "Broken"');

  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'Malformed JSON in request body');
});

test('returns 404 when updating a user that does not exist', async () => {
  const putRes = await request('PUT', '/api/users/99', {
    name: 'Ghost',
    email: 'ghost@example.com',
    age: 30,
  });
  assert.equal(putRes.status, 404);

  const patchRes = await request('PATCH', '/api/users/99', { age: 31 });
  assert.equal(patchRes.status, 404);
});

test('returns 400 when a PUT payload is incomplete', async () => {
  const res = await request('PUT', '/api/users/1', { name: 'Only Name' });

  assert.equal(res.status, 400);
  assert.equal(res.body.details.length, 2);
});

test('returns 400 when a PATCH payload has no updatable fields', async () => {
  const res = await request('PATCH', '/api/users/1', {});

  assert.equal(res.status, 400);
  assert.match(res.body.details[0], /at least one updatable field/);
});

test('returns 409 when updating to an email owned by another user', async () => {
  const putRes = await request('PUT', '/api/users/1', {
    name: 'Alice Johnson',
    email: 'bob@example.com',
    age: 28,
  });
  assert.equal(putRes.status, 409);

  const patchRes = await request('PATCH', '/api/users/1', { email: 'bob@example.com' });
  assert.equal(patchRes.status, 409);
});

test('returns 404 when deleting a user that does not exist', async () => {
  const res = await request('DELETE', '/api/users/99');

  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Not Found');
});

test('returns 405 with Allow header for unsupported collection methods', async () => {
  const res = await request('DELETE', '/api/users');

  assert.equal(res.status, 405);
  assert.equal(res.body.error, 'Method Not Allowed');
  assert.equal(res.headers.get('allow'), 'GET, HEAD, POST');
});

test('returns 405 with Allow header for unsupported item methods', async () => {
  const res = await request('POST', '/api/users/1');

  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET, HEAD, PUT, PATCH, DELETE');
});

test('returns 404 for unknown routes', async () => {
  const res = await request('GET', '/api/unknown');

  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'Not Found');
  assert.match(res.body.message, /Route GET \/api\/unknown not found/);
});

test('returns 400 for invalid pagination and filter query values', async () => {
  assert.equal((await request('GET', '/api/users?limit=500')).status, 400);
  assert.equal((await request('GET', '/api/users?page=0')).status, 400);
  assert.equal((await request('GET', '/api/users?minAge=abc')).status, 400);
  assert.equal((await request('GET', '/api/users?maxAge=500')).status, 400);
});
