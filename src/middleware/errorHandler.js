const { STATUS_CODES } = require('node:http');

/**
 * Central error-handling middleware.
 * Converts thrown or forwarded errors into consistent JSON responses.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || err.statusCode || 500;

  // Invalid JSON sent to express.json()
  if (status === 400 && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Malformed JSON in request body',
    });
  }

  if (status >= 500) {
    console.error(err);
  }

  const body = {
    error: STATUS_CODES[status] || 'Error',
    message: status >= 500 ? 'Internal Server Error' : err.message,
  };

  if (err.details) {
    body.details = err.details;
  }

  return res.status(status).json(body);
}

module.exports = errorHandler;
