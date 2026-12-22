// Request logging middleware (PART 4.2)
const logger = require('../utils/logger');

function loggingMiddleware(req, res, next) {
  const start = Date.now();

  // Log request
  logger.debug('Request received', {
    method: req.method,
    path: req.path,
    query: req.query,
    userId: req.userId,
    ip: req.ip,
  });

  // Capture response
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request completed', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: duration,
      userId: req.userId,
    });
  });

  next();
}

module.exports = { loggingMiddleware };
