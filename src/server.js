const express = require('express');
const requestLogger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const { getAllUsers } = require('./data/users');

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

app.use(notFound);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
