const ApiError = require('../utils/ApiError');
const {
  validateUserInput,
  validateUserUpdate,
} = require('../utils/validateUser');
const parseUserId = require('../utils/parseUserId');
const {
  getAllUsers,
  getUserById,
  getUserByEmail,
  createUser: addUser,
  updateUser: modifyUser,
  deleteUser: removeUser,
} = require('../data/users');

/**
 * Parses a numeric query string value and validates its range.
 */
function parseIntegerQuery(value, fieldName, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    const range = max === Number.MAX_SAFE_INTEGER ? `>= ${min}` : `between ${min} and ${max}`;
    throw ApiError.badRequest(`${fieldName} must be an integer ${range}`);
  }

  return parsed;
}

/**
 * GET /api/users
 * Lists users with optional filtering (name, minAge, maxAge)
 * and pagination (page, limit).
 */
function listUsers(req, res) {
  const { name, minAge, maxAge, page = '1', limit = '10' } = req.query;

  let users = getAllUsers();

  if (name !== undefined) {
    const needle = String(name).trim().toLowerCase();
    users = users.filter((user) => user.name.toLowerCase().includes(needle));
  }

  if (minAge !== undefined) {
    const min = parseIntegerQuery(minAge, 'minAge', { min: 0, max: 120 });
    users = users.filter((user) => user.age >= min);
  }

  if (maxAge !== undefined) {
    const max = parseIntegerQuery(maxAge, 'maxAge', { min: 0, max: 120 });
    users = users.filter((user) => user.age <= max);
  }

  const pageNumber = parseIntegerQuery(page, 'page', { min: 1 });
  const pageSize = parseIntegerQuery(limit, 'limit', { min: 1, max: 100 });

  const total = users.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (pageNumber - 1) * pageSize;

  res.json({
    data: users.slice(start, start + pageSize),
    pagination: {
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages,
    },
  });
}

/**
 * GET /api/users/:id
 * Returns a single user or 404 if it does not exist.
 */
function getUser(req, res) {
  const id = parseUserId(req.params.id);
  const user = getUserById(id);

  if (!user) {
    throw ApiError.notFound(`User with id ${id} not found`);
  }

  res.json(user);
}

/**
 * POST /api/users
 * Creates a new user from the request body.
 */
function createUser(req, res) {
  const payload = req.body || {};
  const errors = validateUserInput(payload);

  if (errors.length > 0) {
    throw ApiError.badRequest('Invalid user data', errors);
  }

  const { name, email, age } = payload;
  const normalizedEmail = email.trim();

  if (getUserByEmail(normalizedEmail)) {
    throw ApiError.conflict(`A user with email ${normalizedEmail} already exists`);
  }

  const user = addUser({ name: name.trim(), email: normalizedEmail, age });

  res
    .status(201)
    .location(`${req.baseUrl}/${user.id}`)
    .json(user);
}

/**
 * PUT /api/users/:id
 * Fully replaces a user's mutable fields.
 */
function replaceUser(req, res) {
  const id = parseUserId(req.params.id);
  const existing = getUserById(id);

  if (!existing) {
    throw ApiError.notFound(`User with id ${id} not found`);
  }

  const payload = req.body || {};
  const errors = validateUserInput(payload);

  if (errors.length > 0) {
    throw ApiError.badRequest('Invalid user data', errors);
  }

  const { name, email, age } = payload;
  const normalizedEmail = email.trim();
  const duplicate = getUserByEmail(normalizedEmail);

  if (duplicate && duplicate.id !== id) {
    throw ApiError.conflict(`A user with email ${normalizedEmail} already exists`);
  }

  const updated = modifyUser(id, {
    name: name.trim(),
    email: normalizedEmail,
    age,
  });

  res.json(updated);
}

/**
 * PATCH /api/users/:id
 * Partially updates the provided fields of an existing user.
 */
function patchUser(req, res) {
  const id = parseUserId(req.params.id);
  const existing = getUserById(id);

  if (!existing) {
    throw ApiError.notFound(`User with id ${id} not found`);
  }

  const payload = req.body || {};
  const errors = validateUserUpdate(payload);

  if (errors.length > 0) {
    throw ApiError.badRequest('Invalid user data', errors);
  }

  const changes = {};
  if (payload.name !== undefined) changes.name = payload.name.trim();
  if (payload.email !== undefined) {
    const normalizedEmail = payload.email.trim();
    const duplicate = getUserByEmail(normalizedEmail);

    if (duplicate && duplicate.id !== id) {
      throw ApiError.conflict(`A user with email ${normalizedEmail} already exists`);
    }

    changes.email = normalizedEmail;
  }
  if (payload.age !== undefined) changes.age = payload.age;

  const updated = modifyUser(id, changes);
  res.json(updated);
}

/**
 * DELETE /api/users/:id
 * Removes a user. Returns 204 No Content on success.
 */
function deleteUser(req, res) {
  const id = parseUserId(req.params.id);
  const deleted = removeUser(id);

  if (!deleted) {
    throw ApiError.notFound(`User with id ${id} not found`);
  }

  res.status(204).end();
}

module.exports = {
  listUsers,
  getUser,
  createUser,
  replaceUser,
  patchUser,
  deleteUser,
};
