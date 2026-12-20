/**
 * Catch-all middleware for routes that do not exist.
 */
function notFound(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

module.exports = notFound;
