// Fragrance repository (PART 8.2: shared fragrance record)
const { getDatabase, transaction } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

function parseJsonField(field) {
  try {
    return field ? JSON.parse(field) : [];
  } catch {
    return [];
  }
}

function stringifyJson(arr) {
  return JSON.stringify(arr || []);
}

function rowToFragrance(row) {
  if (!row) return null;
  return {
    id: row.id,
    brand: row.brand,
    name: row.name,
    concentration: row.concentration,
    variant: row.variant,
    releaseYear: row.release_year,
    topNotes: parseJsonField(row.top_notes),
    heartNotes: parseJsonField(row.heart_notes),
    baseNotes: parseJsonField(row.base_notes),
    description: row.description,
    officialDescription: row.official_description,
    fragranticaUrl: row.fragrantica_url,
    fragranticaVerified: Boolean(row.fragrantica_verified),
    fragranticaVerificationDate: row.fragrantica_verification_date,
    noteSourceLabel: row.note_source_label,
    sourceUrls: parseJsonField(row.source_urls),
    sourceRetrievedAt: row.source_retrieved_at,
    seasons: parseJsonField(row.seasons),
    occasions: parseJsonField(row.occasions),
    weatherSuitability: parseJsonField(row.weather_suitability),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const fragranceRepository = {
  create(data) {
    const db = getDatabase();
    const id = data.id || uuidv4(); // Allow explicit ID for testing
    const now = new Date().toISOString();

    transaction(() => {
      db.prepare(`
        INSERT INTO fragrances (
          id, brand, name, concentration, variant, release_year,
          top_notes, heart_notes, base_notes,
          description, official_description,
          fragrantica_url, fragrantica_verified, fragrantica_verification_date,
          note_source_label, source_urls, source_retrieved_at,
          seasons, occasions, weather_suitability,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.brand,
        data.name,
        data.concentration || null,
        data.variant || null,
        data.releaseYear || null,
        stringifyJson(data.topNotes),
        stringifyJson(data.heartNotes),
        stringifyJson(data.baseNotes),
        data.description || null,
        data.officialDescription || null,
        data.fragranticaUrl || null,
        data.fragranticaVerified ? 1 : 0,
        data.fragranticaVerificationDate || null,
        data.noteSourceLabel || null,
        stringifyJson(data.sourceUrls),
        data.sourceRetrievedAt || null,
        stringifyJson(data.seasons),
        stringifyJson(data.occasions),
        stringifyJson(data.weatherSuitability),
        now,
        now
      );
    });

    logger.info('Fragrance created', { id, brand: data.brand, name: data.name });
    return this.findById(id);
  },

  findById(id) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM fragrances WHERE id = ?').get(id);
    return rowToFragrance(row);
  },

  findByBrandAndName(brand, name, concentration = null) {
    const db = getDatabase();
    let query = 'SELECT * FROM fragrances WHERE brand = ? AND name = ?';
    const params = [brand, name];
    if (concentration) {
      query += ' AND concentration = ?';
      params.push(concentration);
    }
    query += ' ORDER BY created_at DESC LIMIT 1';
    const row = db.prepare(query).get(...params);
    return rowToFragrance(row);
  },

  search(query, limit = 20, offset = 0) {
    const db = getDatabase();
    const searchTerm = `%${query.toLowerCase()}%`;
    const rows = db.prepare(`
      SELECT * FROM fragrances
      WHERE LOWER(brand) LIKE ? OR LOWER(name) LIKE ? OR LOWER(variant) LIKE ?
      ORDER BY
        CASE WHEN LOWER(brand) = LOWER(?) THEN 0 ELSE 1 END,
        CASE WHEN LOWER(name) = LOWER(?) THEN 0 ELSE 1 END,
        created_at DESC
      LIMIT ? OFFSET ?
    `).all(searchTerm, searchTerm, searchTerm, query, query, limit, offset);
    return rows.map(rowToFragrance);
  },

  searchCandidates(brand, name, concentration, variant, limit = 10) {
    const db = getDatabase();
    // Build candidate query with relevance scoring
    const conditions = [];
    const whereParams = [];

    if (brand) {
      conditions.push('LOWER(brand) = LOWER(?)');
      whereParams.push(brand);
    }
    if (name) {
      conditions.push('LOWER(name) LIKE LOWER(?)');
      whereParams.push(`%${name}%`);
    }
    if (concentration) {
      conditions.push('concentration = ?');
      whereParams.push(concentration);
    }
    if (variant) {
      conditions.push('LOWER(variant) LIKE LOWER(?)');
      whereParams.push(`%${variant}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `
      SELECT *,
        (CASE WHEN LOWER(brand) = LOWER(?) THEN 3 ELSE 0 END) +
        (CASE WHEN LOWER(name) = LOWER(?) THEN 3 ELSE 0 END) +
        (CASE WHEN concentration = ? THEN 2 ELSE 0 END) +
        (CASE WHEN LOWER(variant) = LOWER(?) THEN 2 ELSE 0 END) AS relevance
      FROM fragrances
      ${whereClause}
      ORDER BY relevance DESC, created_at DESC
      LIMIT ?
    `;

    // Query expects: relevance params first (brand, name, concentration, variant), then WHERE params, then LIMIT
    const relevanceParams = [brand || '', name || '', concentration || '', variant || ''];
    const finalParams = [...relevanceParams, ...whereParams, limit];
    const rows = db.prepare(query).all(...finalParams);
    return rows.map(row => ({
      ...rowToFragrance(row),
      relevance: row.relevance,
    }));
  },

  update(id, data) {
    const db = getDatabase();
    const now = new Date().toISOString();
    const allowedFields = [
      'brand', 'name', 'concentration', 'variant', 'releaseYear',
      'topNotes', 'heartNotes', 'baseNotes',
      'description', 'officialDescription',
      'fragranticaUrl', 'fragranticaVerified', 'fragranticaVerificationDate',
      'noteSourceLabel', 'sourceUrls', 'sourceRetrievedAt',
      'seasons', 'occasions', 'weatherSuitability',
    ];

    const updates = [];
    const params = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates.push(`${field} = ?`);
        if (['topNotes', 'heartNotes', 'baseNotes', 'sourceUrls', 'seasons', 'occasions', 'weatherSuitability'].includes(field)) {
          params.push(stringifyJson(data[field]));
        } else if (field === 'fragranticaVerified') {
          params.push(data[field] ? 1 : 0);
        } else {
          params.push(data[field]);
        }
      }
    }

    if (updates.length === 0) return this.findById(id);

    updates.push('updated_at = ?');
    params.push(now);
    params.push(id);

    transaction(() => {
      db.prepare(`UPDATE fragrances SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    });

    logger.info('Fragrance updated', { id, fields: Object.keys(data) });
    return this.findById(id);
  },

  delete(id) {
    const db = getDatabase();
    transaction(() => {
      db.prepare('DELETE FROM fragrances WHERE id = ?').run(id);
    });
    logger.info('Fragrance deleted', { id });
    return true;
  },

  listAll(limit = 100, offset = 0) {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM fragrances ORDER BY brand, name LIMIT ? OFFSET ?').all(limit, offset);
    return rows.map(rowToFragrance);
  },

  count() {
    const db = getDatabase();
    return db.prepare('SELECT COUNT(*) as count FROM fragrances').get().count;
  },
};

module.exports = fragranceRepository;
