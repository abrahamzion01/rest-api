const express = require('express');
const requestLogger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const { getAllUsers, getUserById } = require('./data/users');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(requestLogger);
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Welcome to the User REST API!');
});

// List all users
app.get('/api/users', (req, res) => {
  res.json(getAllUsers());
});

// Get a single user by id
app.get('/api/users/:id', (req, res) => {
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

app.use(notFound);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
