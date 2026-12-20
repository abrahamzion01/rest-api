const ApiError = require('./ApiError');

/**
 * Parses a route :id parameter into a positive integer.
 * Throws 400 Bad Request when the value is not a positive integer.
 */
function parseUserId(value) {
  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    throw ApiError.badRequest('User id must be a positive integer');
  }

  return id;
}

module.exports = parseUserId;
