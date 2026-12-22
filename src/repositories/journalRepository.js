// Journal repository (PART 8.4: personal journal record)
const { getDatabase, transaction } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

function rowToJournal(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    fragranceId: row.fragrance_id,
    personalRating: row.personal_rating,
    firstSprayImpression: row.first_spray_impression,
    dryDownExperience: row.dry_down_experience,
    overallFeeling: row.overall_feeling,
    finalThoughts: row.final_thoughts,
    sweetness: row.sweetness,
    freshness: row.freshness,
    projection: row.projection,
    longevity: row.longevity,
    bestOccasionForMe: row.best_occasion_for_me,
    bestWeatherForMe: row.best_weather_for_me,
    whatILiked: row.what_i_liked,
    whatIDisliked: row.what_i_disliked,
    wouldPurchase: Boolean(row.would_purchase),
    wouldRecommend: Boolean(row.would_recommend),
    personalNotes: row.personal_notes,
    reviewDate: row.review_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const journalRepository = {
  create(userId, fragranceId, data) {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    const fields = [
      'personalRating', 'firstSprayImpression', 'dryDownExperience', 'overallFeeling',
      'finalThoughts', 'sweetness', 'freshness', 'projection', 'longevity',
      'bestOccasionForMe', 'bestWeatherForMe', 'whatILiked', 'whatIDisliked',
      'wouldPurchase', 'wouldRecommend', 'personalNotes', 'reviewDate'
    ];

    const cols = [];
    const params = [id, userId, fragranceId];

    for (const field of fields) {
      const snake = field.replace(/([A-Z])/g, '_$1').toLowerCase();
      cols.push(snake);
      const val = data[field];
      if (typeof val === 'boolean') params.push(val ? 1 : 0);
      else params.push(val ?? null);
    }

    cols.push('created_at', 'updated_at');
    params.push(now, now);

    try {
      transaction(() => {
        db.prepare(`
          INSERT INTO journals (id, user_id, fragrance_id, ${cols.join(', ')})
          VALUES (?, ?, ?, ${cols.map(() => '?').join(', ')})
        `).run(...params);
      });
      logger.info('Journal created', { id, userId, fragranceId });
      return this.findById(id);
    } catch (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        throw new Error('Journal entry already exists for this user and fragrance');
      }
      throw err;
    }
  },

  findById(id) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM journals WHERE id = ?').get(id);
    return rowToJournal(row);
  },

  findByUserAndFragrance(userId, fragranceId) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM journals WHERE user_id = ? AND fragrance_id = ?').get(userId, fragranceId);
    return rowToJournal(row);
  },

  findByUser(userId, filters = {}) {
    const db = getDatabase();
    let query = 'SELECT * FROM journals WHERE user_id = ?';
    const params = [userId];

    if (filters.fragranceId) {
      query += ' AND fragrance_id = ?';
      params.push(filters.fragranceId);
    }
    if (filters.minRating !== undefined) {
      query += ' AND personal_rating >= ?';
      params.push(filters.minRating);
    }

    query += ' ORDER BY updated_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
      if (filters.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }
    }

    const rows = db.prepare(query).all(...params);
    return rows.map(rowToJournal);
  },

  update(id, userId, data) {
    const db = getDatabase();
    const now = new Date().toISOString();
    const allowedFields = [
      'personalRating', 'firstSprayImpression', 'dryDownExperience', 'overallFeeling',
      'finalThoughts', 'sweetness', 'freshness', 'projection', 'longevity',
      'bestOccasionForMe', 'bestWeatherForMe', 'whatILiked', 'whatIDisliked',
      'wouldPurchase', 'wouldRecommend', 'personalNotes', 'reviewDate'
    ];

    const updates = [];
    const params = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        const snake = field.replace(/([A-Z])/g, '_$1').toLowerCase();
        updates.push(`${snake} = ?`);
        const val = data[field];
        params.push(typeof val === 'boolean' ? (val ? 1 : 0) : val);
      }
    }

    if (updates.length === 0) return this.findById(id);

    updates.push('updated_at = ?');
    params.push(now);
    params.push(id);
    params.push(userId);

    transaction(() => {
      const result = db.prepare(`UPDATE journals SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`).run(...params);
      if (result.changes === 0) {
        throw new Error('Journal entry not found or access denied');
      }
    });

    logger.info('Journal updated', { id, userId, fields: Object.keys(data) });
    return this.findById(id);
  },

  delete(id, userId) {
    const db = getDatabase();
    let deleted = false;
    transaction(() => {
      const result = db.prepare('DELETE FROM journals WHERE id = ? AND user_id = ?').run(id, userId);
      deleted = result.changes > 0;
    });
    if (deleted) logger.info('Journal deleted', { id, userId });
    return deleted;
  },

  countByUser(userId) {
    const db = getDatabase();
    return db.prepare('SELECT COUNT(*) as count FROM journals WHERE user_id = ?').get(userId).count;
  },
};

module.exports = journalRepository;
