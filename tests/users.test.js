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

test('GET /api/users returns paginated seed users', async () => {
  const res = await request('GET', '/api/users');

  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 3);
  assert.deepEqual(res.body.pagination, {
    total: 3,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  assert.equal(res.body.data[0].name, 'Alice Johnson');
});

test('GET /api/users supports pagination', async () => {
  const res = await request('GET', '/api/users?page=2&limit=2');

  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 1);
  assert.equal(res.body.data[0].id, 3);
  assert.deepEqual(res.body.pagination, {
    total: 3,
    page: 2,
    limit: 2,
    totalPages: 2,
  });
});

test('GET /api/users supports filtering by name and age range', async () => {
  const byName = await request('GET', '/api/users?name=smith');
  assert.equal(byName.status, 200);
  assert.deepEqual(byName.body.data.map((user) => user.id), [2]);

  const byAge = await request('GET', '/api/users?minAge=25&maxAge=30');
  assert.equal(byAge.status, 200);
  assert.deepEqual(byAge.body.data.map((user) => user.id), [1]);
});

test('GET /api/users/:id returns a single user', async () => {
  const res = await request('GET', '/api/users/2');

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    id: 2,
    name: 'Bob Smith',
    email: 'bob@example.com',
    age: 34,
  });
});

test('POST /api/users creates a user and returns its location', async () => {
  const res = await request('POST', '/api/users', {
    name: 'Diana Prince',
    email: 'diana@example.com',
    age: 30,
  });

  assert.equal(res.status, 201);
  assert.equal(res.headers.get('location'), '/api/users/4');
  assert.deepEqual(res.body, {
    id: 4,
    name: 'Diana Prince',
    email: 'diana@example.com',
    age: 30,
  });

  const fetched = await request('GET', '/api/users/4');
  assert.equal(fetched.status, 200);
  assert.deepEqual(fetched.body, res.body);
});

test('PUT /api/users/:id replaces an existing user', async () => {
  const res = await request('PUT', '/api/users/1', {
    name: 'Alice Cooper',
    email: 'alice.cooper@example.com',
    age: 29,
  });

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    id: 1,
    name: 'Alice Cooper',
    email: 'alice.cooper@example.com',
    age: 29,
  });
});

test('PATCH /api/users/:id updates only the provided fields', async () => {
  const res = await request('PATCH', '/api/users/2', { age: 35 });

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    id: 2,
    name: 'Bob Smith',
    email: 'bob@example.com',
    age: 35,
  });
});

test('DELETE /api/users/:id removes the user and returns 204', async () => {
  const res = await request('DELETE', '/api/users/3');

  assert.equal(res.status, 204);
  assert.equal(res.body, null);

  const fetched = await request('GET', '/api/users/3');
  assert.equal(fetched.status, 404);

  const list = await request('GET', '/api/users');
  assert.equal(list.body.pagination.total, 2);
});

test('supports a full create -> read -> update -> delete lifecycle', async () => {
  const created = await request('POST', '/api/users', {
    name: 'Eve Adams',
    email: 'eve@example.com',
    age: 26,
  });
  assert.equal(created.status, 201);
  const id = created.body.id;

  const read = await request('GET', `/api/users/${id}`);
  assert.equal(read.status, 200);

  const updated = await request('PATCH', `/api/users/${id}`, { age: 27 });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.age, 27);

  const deleted = await request('DELETE', `/api/users/${id}`);
  assert.equal(deleted.status, 204);

  const gone = await request('GET', `/api/users/${id}`);
  assert.equal(gone.status, 404);
});
