// User repository (PART 11.1: authentication)
const { getDatabase, transaction } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const config = require('../config/env');
const logger = require('../utils/logger');

function rowToUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const userRepository = {
  async create(email, password, displayName = null) {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const saltRounds = config.auth.bcryptSaltRounds;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    try {
      transaction(() => {
        db.prepare(`
          INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(id, email.toLowerCase(), passwordHash, displayName, now, now);
      });
      logger.info('User created', { id, email });
      return this.findById(id);
    } catch (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        throw new Error('Email already registered');
      }
      throw err;
    }
  },

  findById(id) {
    const db = getDatabase();
    const row = db.prepare('SELECT id, email, display_name, created_at, updated_at FROM users WHERE id = ?').get(id);
    return rowToUser(row);
  },

  findByEmail(email) {
    const db = getDatabase();
    const row = db.prepare('SELECT id, email, password_hash, display_name, created_at, updated_at FROM users WHERE email = ?').get(email.toLowerCase());
    return row ? { ...rowToUser(row), passwordHash: row.password_hash } : null;
  },

  async verifyPassword(email, password) {
    const user = this.findByEmail(email);
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    return valid ? this.findById(user.id) : null;
  },

  update(id, data) {
    const db = getDatabase();
    const now = new Date().toISOString();
    const allowedFields = ['displayName'];
    const updates = [];
    const params = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates.push(`${field.replace(/([A-Z])/g, '_$1').toLowerCase()} = ?`);
        params.push(data[field]);
      }
    }

    if (updates.length === 0) return this.findById(id);

    updates.push('updated_at = ?');
    params.push(now);
    params.push(id);

    transaction(() => {
      db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    });

    logger.info('User updated', { id, fields: Object.keys(data) });
    return this.findById(id);
  },

  async changePassword(id, currentPassword, newPassword) {
    const db = getDatabase();
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(id);
    if (!user) throw new Error('User not found');

    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) throw new Error('Current password is incorrect');

    const saltRounds = config.auth.bcryptSaltRounds;
    const newHash = await bcrypt.hash(newPassword, saltRounds);

    transaction(() => {
      db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
        .run(newHash, new Date().toISOString(), id);
    });

    logger.info('Password changed', { id });
    return true;
  },

  delete(id) {
    const db = getDatabase();
    let deleted = false;
    transaction(() => {
      const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
      deleted = result.changes > 0;
    });
    if (deleted) logger.info('User deleted', { id });
    return deleted;
  },
};

module.exports = userRepository;
