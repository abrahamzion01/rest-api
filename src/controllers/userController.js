const {
  getAllUsers,
  getUserById,
  createUser: addUser,
  updateUser: modifyUser,
} = require('../data/users');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates a user payload for creation.
 * Returns an array of human-readable error messages (empty when valid).
 */
function validateUserInput({ name, email, age }) {
  const errors = [];

  if (typeof name !== 'string' || name.trim() === '') {
    errors.push('name is required and must be a non-empty string');
  }

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email)) {
    errors.push('email is required and must be a valid email address');
  }

  if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.push('age is required and must be an integer between 1 and 120');
  }

  return errors;
}

/**
 * GET /api/users
 * Returns the full list of users.
 */
function listUsers(req, res) {
  res.json(getAllUsers());
}

/**
 * GET /api/users/:id
 * Returns a single user or 404 if it does not exist.
 */
function getUser(req, res) {
  const id = Number(req.params.id);
  const user = getUserById(id);

  if (!user) {
    return res.status(404).json({
      error: 'Not Found',
      message: `User with id ${id} not found`,
    });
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
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid user data',
      details: errors,
    });
  }

  const { name, email, age } = payload;
  const user = addUser({ name: name.trim(), email: email.trim(), age });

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
  const id = Number(req.params.id);
  const existing = getUserById(id);

  if (!existing) {
    return res.status(404).json({
      error: 'Not Found',
      message: `User with id ${id} not found`,
    });
  }

  const payload = req.body || {};
  const errors = validateUserInput(payload);

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid user data',
      details: errors,
    });
  }

  const { name, email, age } = payload;
  const updated = modifyUser(id, {
    name: name.trim(),
    email: email.trim(),
    age,
  });

  res.json(updated);
}

module.exports = { listUsers, getUser, createUser, replaceUser };
