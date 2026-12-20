const express = require('express');
const requestLogger = require('./middleware/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(requestLogger);
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Welcome to the User REST API!');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
