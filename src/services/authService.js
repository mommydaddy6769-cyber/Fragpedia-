// Authentication service (PART 11.1, 11.2)
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const config = require('../config/env');
const logger = require('../utils/logger');

function generateToken(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiresIn }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, config.auth.jwtSecret);
  } catch (err) {
    return null;
  }
}

const authService = {
  async register(email, password, displayName = null) {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }
    const user = await userRepository.create(email, password, displayName);
    const token = generateToken(user);
    logger.info('User registered', { userId: user.id });
    return { user, token };
  },

  async login(email, password) {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    const user = await userRepository.verifyPassword(email, password);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    const token = generateToken(user);
    logger.info('User logged in', { userId: user.id });
    return { user, token };
  },

  async getUserFromToken(token) {
    if (!token) return null;
    const decoded = verifyToken(token);
    if (!decoded) return null;
    return userRepository.findById(decoded.userId);
  },

  verifyToken,

  async changePassword(userId, currentPassword, newPassword) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters');
    }
    return userRepository.changePassword(userId, currentPassword, newPassword);
  },

  async updateProfile(userId, data) {
    return userRepository.update(userId, data);
  },
};

module.exports = authService;
