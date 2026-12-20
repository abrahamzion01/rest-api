const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates a user payload for creation.
 * Returns an array of human-readable error messages (empty when valid).
 */
function validateUserInput(payload = {}) {
  const { name, email, age } = payload;
  const errors = [];

  if (typeof name !== 'string' || name.trim() === '') {
    errors.push('name is required and must be a non-empty string');
  }

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email)) {
    errors.push('email is required and must be a valid email address');
  }

  if (!Number.isInteger(age) || age < 1 || age > 120) {
    errors.push('age is required and must be an integer between 1 and 120');
  }

  return errors;
}

/**
 * Validates a partial user payload for updates.
 * Only provided fields are checked. Requires at least one updatable field.
 */
function validateUserUpdate(payload = {}) {
  const { name, email, age } = payload;
  const errors = [];

  if (name === undefined && email === undefined && age === undefined) {
    errors.push('at least one updatable field (name, email, age) must be provided');
  }

  if (name !== undefined && (typeof name !== 'string' || name.trim() === '')) {
    errors.push('name must be a non-empty string');
  }

  if (email !== undefined && (typeof email !== 'string' || !EMAIL_PATTERN.test(email))) {
    errors.push('email must be a valid email address');
  }

  if (age !== undefined && (!Number.isInteger(age) || age < 1 || age > 120)) {
    errors.push('age must be an integer between 1 and 120');
  }

  return errors;
}

module.exports = {
  EMAIL_PATTERN,
  validateUserInput,
  validateUserUpdate,
};
