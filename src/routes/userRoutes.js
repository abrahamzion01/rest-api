const express = require('express');
const { getAllUsers, getUserById } = require('../data/users');

const router = express.Router();

// GET /api/users - list all users
router.get('/', (req, res) => {
  res.json(getAllUsers());
});

// GET /api/users/:id - get a single user
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = getUserById(id);

  if (!user) {
    return res.status(404).json({
      error: 'Not Found',
      message: `User with id ${id} not found`,
    });
  }

  res.json(user);
});

module.exports = router;
