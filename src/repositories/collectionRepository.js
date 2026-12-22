// Collection repository (PART 8.3: personal collection record)
const { getDatabase, transaction } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

const VALID_STATUSES = ['wishlist', 'owned', 'tested', 'sampled'];

function rowToCollection(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    fragranceId: row.fragrance_id,
    status: row.status,
    isFavourite: Boolean(row.is_favourite),
    dateAdded: row.date_added,
    lastUpdated: row.last_updated,
  };
}

const collectionRepository = {
  create(userId, fragranceId, status = 'wishlist') {
    if (!VALID_STATUSES.includes(status)) {
      throw new Error(`Invalid status: ${status}. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    try {
      transaction(() => {
        db.prepare(`
          INSERT INTO collections (id, user_id, fragrance_id, status, is_favourite, date_added, last_updated)
          VALUES (?, ?, ?, ?, 0, ?, ?)
        `).run(id, userId, fragranceId, status, now, now);
      });
      logger.info('Collection record created', { id, userId, fragranceId, status });
      return this.findById(id);
    } catch (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        throw new Error('Collection record already exists for this user and fragrance');
      }
      throw err;
    }
  },

  findById(id) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM collections WHERE id = ?').get(id);
    return rowToCollection(row);
  },

  findByUserAndFragrance(userId, fragranceId) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM collections WHERE user_id = ? AND fragrance_id = ?').get(userId, fragranceId);
    return rowToCollection(row);
  },

  findByUser(userId, filters = {}) {
    const db = getDatabase();
    let query = 'SELECT * FROM collections WHERE user_id = ?';
    const params = [userId];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.isFavourite !== undefined) {
      query += ' AND is_favourite = ?';
      params.push(filters.isFavourite ? 1 : 0);
    }

    query += ' ORDER BY last_updated DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
      if (filters.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }
    }

    const rows = db.prepare(query).all(...params);
    return rows.map(rowToCollection);
  },

  update(id, userId, data) {
    const db = getDatabase();
    const now = new Date().toISOString();
    const allowedFields = ['status', 'isFavourite'];
    const updates = [];
    const params = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        if (field === 'status' && !VALID_STATUSES.includes(data[field])) {
          throw new Error(`Invalid status: ${data[field]}`);
        }
        const col = field === 'isFavourite' ? 'is_favourite' : field;
        updates.push(`${col} = ?`);
        params.push(field === 'isFavourite' ? (data[field] ? 1 : 0) : data[field]);
      }
    }

    if (updates.length === 0) return this.findById(id);

    updates.push('last_updated = ?');
    params.push(now);
    params.push(id);
    params.push(userId);

    transaction(() => {
      const result = db.prepare(`UPDATE collections SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...params);
      if (result.changes === 0) {
        throw new Error('Collection record not found or access denied');
      }
    });

    logger.info('Collection updated', { id, userId, fields: Object.keys(data) });
    return this.findById(id);
  },

  delete(id, userId) {
    const db = getDatabase();
    let deleted = false;
    transaction(() => {
      const result = db.prepare('DELETE FROM collections WHERE id = ? AND user_id = ?').run(id, userId);
      deleted = result.changes > 0;
    });
    if (deleted) logger.info('Collection deleted', { id, userId });
    return deleted;
  },

  countByUser(userId) {
    const db = getDatabase();
    return db.prepare('SELECT COUNT(*) as count FROM collections WHERE user_id = ?').get(userId).count;
  },
};

module.exports = collectionRepository;
