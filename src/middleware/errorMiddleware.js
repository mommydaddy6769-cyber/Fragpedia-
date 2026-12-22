// Error handling middleware (PART 4.2, 10.3)
const logger = require('../utils/logger');

function errorMiddleware(err, req, res, next) {
  // Log error with context (no secrets)
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.userId,
  });

  // Known error codes
  const knownErrors = {
    'VALIDATION_ERROR': 400,
    'UNAUTHORIZED': 401,
    'FORBIDDEN': 403,
    'NOT_FOUND': 404,
    'CONFLICT': 409,
    'RATE_LIMITED': 429,
    'RESEARCH_UNAVAILABLE': 503,
    'AI_PROVIDER_ERROR': 502,
  };

  // If error has a code we recognize, use it
  if (err.code && knownErrors[err.code]) {
    return res.status(knownErrors[err.code]).json({
      success: false,
      data: null,
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  // Database constraint errors
  if (err.message?.includes('UNIQUE constraint failed')) {
    return res.status(409).json({
      success: false,
      data: null,
      error: { code: 'CONFLICT', message: 'Resource already exists' },
    });
  }

  if (err.message?.includes('FOREIGN KEY constraint failed')) {
    return res.status(400).json({
      success: false,
      data: null,
      error: { code: 'INVALID_REFERENCE', message: 'Referenced resource not found' },
    });
  }

  // Default: 500 internal server error
  // Don't expose internal details in production
  const isProd = process.env.NODE_ENV === 'production';
  res.status(500).json({
    success: false,
    data: null,
    error: {
      code: 'INTERNAL_ERROR',
      message: isProd ? 'An internal error occurred' : err.message,
    },
  });
}

function notFoundMiddleware(req, res) {
  res.status(404).json({
    success: false,
    data: null,
    error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` },
  });
}

module.exports = { errorMiddleware, notFoundMiddleware };
