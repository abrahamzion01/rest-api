const {
  getAllUsers,
  getUserById,
  createUser: addUser,
} = require('../data/users');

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
  const { name, email, age } = req.body;
  const user = addUser({ name, email, age });

  res
    .status(201)
    .location(`${req.baseUrl}/${user.id}`)
    .json(user);
}

module.exports = { listUsers, getUser, createUser };
