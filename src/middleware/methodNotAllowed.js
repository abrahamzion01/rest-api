/**
 * Creates a middleware that handles requests whose method is not supported
 * on an otherwise valid path. Responds with 405 and an Allow header.
 * Preflight-style OPTIONS requests receive 204 with the same Allow header.
 */
function methodNotAllowed(allowedMethods) {
  const allowHeader = allowedMethods.join(', ');

  return function handleMethodNotAllowed(req, res) {
    res.set('Allow', allowHeader);

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    return res.status(405).json({
      error: 'Method Not Allowed',
      message: `${req.method} is not supported on ${req.originalUrl}`,
    });
  };
}

module.exports = methodNotAllowed;
