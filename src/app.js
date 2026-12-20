const express = require('express');
const cors = require('cors');
const config = require('./config');
const requestLogger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const userRoutes = require('./routes/userRoutes');

const app = express();

// Global middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(requestLogger);
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to the User REST API!');
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// User resource routes
app.use('/api/users', userRoutes);

// 404 handler and centralized error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
