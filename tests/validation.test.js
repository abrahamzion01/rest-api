const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

const {
  validateUserInput,
  validateUserUpdate,
} = require('../src/utils/validateUser');
const parseUserId = require('../src/utils/parseUserId');

describe('validateUserInput', () => {
  test('accepts a complete valid payload', () => {
    const errors = validateUserInput({
      name: 'Jane Doe',
      email: 'jane@example.com',
      age: 30,
    });

    assert.deepEqual(errors, []);
  });

  test('reports every missing or invalid field', () => {
    const errors = validateUserInput({
      name: '   ',
      email: 'not-an-email',
      age: 121,
    });

    assert.equal(errors.length, 3);
    assert.match(errors[0], /name/);
    assert.match(errors[1], /email/);
    assert.match(errors[2], /age/);
  });

  test('rejects non-integer ages', () => {
    assert.equal(
      validateUserInput({ name: 'Jane', email: 'jane@example.com', age: '30' }).length,
      1,
    );
    assert.equal(
      validateUserInput({ name: 'Jane', email: 'jane@example.com', age: 30.5 }).length,
      1,
    );
  });

  test('enforces age boundaries of 1 and 120', () => {
    assert.equal(validateUserInput({ name: 'Jane', email: 'jane@example.com', age: 0 }).length, 1);
    assert.equal(validateUserInput({ name: 'Jane', email: 'jane@example.com', age: 121 }).length, 1);
    assert.deepEqual(validateUserInput({ name: 'Jane', email: 'jane@example.com', age: 1 }), []);
    assert.deepEqual(validateUserInput({ name: 'Jane', email: 'jane@example.com', age: 120 }), []);
  });
});

describe('validateUserUpdate', () => {
  test('accepts a single valid field', () => {
    assert.deepEqual(validateUserUpdate({ age: 31 }), []);
  });

  test('rejects an empty payload', () => {
    const errors = validateUserUpdate({});
    assert.equal(errors.length, 1);
    assert.match(errors[0], /at least one/);
  });

  test('reports invalid provided fields', () => {
    const errors = validateUserUpdate({ name: '', email: 'bad', age: -5 });
    assert.equal(errors.length, 3);
  });

  test('allows a partial update with a valid name only', () => {
    assert.deepEqual(validateUserUpdate({ name: 'New Name' }), []);
  });
});

describe('parseUserId', () => {
  test('parses positive integer ids', () => {
    assert.equal(parseUserId('1'), 1);
    assert.equal(parseUserId('42'), 42);
  });

  test('throws a 400 ApiError for invalid ids', () => {
    for (const value of ['abc', '0', '-3', '1.5', '']) {
      assert.throws(
        () => parseUserId(value),
        (err) => err.name === 'ApiError' && err.status === 400,
      );
    }
  });
});
