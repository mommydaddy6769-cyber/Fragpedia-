// Authentication middleware (PART 11.1, 11.2)
const authService = require('../services/authService');
const logger = require('../utils/logger');

/**
 * Require valid JWT token - attaches user to req.user
 */
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      data: null,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
    });
  }

  const token = authHeader.slice(7);
  const decoded = authService.verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      data: null,
      error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' },
    });
  }

  // Attach user ID (lazy load full user if needed)
  req.userId = decoded.userId;
  req.userEmail = decoded.email;
  next();
}

/**
 * Optional auth - attaches user if token present
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    const decoded = authService.verifyToken(token);
    if (decoded) {
      req.userId = decoded.userId;
      req.userEmail = decoded.email;
    }
  }
  next();
}

/**
 * Require ownership of resource - checks userId matches resource owner
 * Usage: requireOwnership(req, res, next, resourceUserId)
 */
function requireOwnership(req, res, next, resourceUserId) {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      data: null,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
    });
  }
  if (req.userId !== resourceUserId) {
    logger.warn('Ownership violation attempt', { requestUser: req.userId, resourceUser: resourceUserId });
    return res.status(403).json({
      success: false,
      data: null,
      error: { code: 'FORBIDDEN', message: 'Access denied: not your resource' },
    });
  }
  next();
}

module.exports = {
  requireAuth,
  optionalAuth,
  requireOwnership,
};
