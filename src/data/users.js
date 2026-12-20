/**
 * In-memory user data store.
 * Acts as a stand-in for a real database so the API can focus on HTTP behavior.
 */

const SEED_USERS = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', age: 28 },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', age: 34 },
  { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', age: 22 },
];

let users = [];
let nextId = 1;

/**
 * Restores the store to its initial seed data.
 * Primarily useful for tests that need a clean slate.
 */
function resetUsers() {
  users = SEED_USERS.map((user) => ({ ...user }));
  nextId = SEED_USERS.length + 1;
}

resetUsers();

function getAllUsers() {
  return users;
}

function getUserById(id) {
  return users.find((user) => user.id === id);
}

function getUserByEmail(email) {
  return users.find((user) => user.email.toLowerCase() === String(email).toLowerCase());
}

function createUser({ name, email, age }) {
  const user = { id: nextId++, name, email, age };
  users.push(user);
  return user;
}

function updateUser(id, data) {
  const user = getUserById(id);
  if (!user) return null;

  Object.assign(user, data);
  return user;
}

function deleteUser(id) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return null;

  return users.splice(index, 1)[0];
}

module.exports = {
  resetUsers,
  getAllUsers,
  getUserById,
  getUserByEmail,
  createUser,
  updateUser,
  deleteUser,
};
