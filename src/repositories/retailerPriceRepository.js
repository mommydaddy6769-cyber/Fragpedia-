// Retailer price repository (PART 8.5, 9)
const { getDatabase, transaction } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

const VALID_AVAILABILITY = ['in_stock', 'sold_out', 'unavailable', 'not_checked', 'not_found'];

function rowToRetailerPrice(row) {
  if (!row) return null;
  return {
    id: row.id,
    fragranceId: row.fragrance_id,
    retailer: row.retailer,
    productVariant: row.product_variant,
    bottleSizeMl: row.bottle_size_ml,
    currency: row.currency,
    listedPrice: row.listed_price,
    mrp: row.mrp,
    availability: row.availability,
    productUrl: row.product_url,
    lastChecked: row.last_checked,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const retailerPriceRepository = {
  create(data) {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();

    if (!VALID_AVAILABILITY.includes(data.availability)) {
      throw new Error(`Invalid availability: ${data.availability}`);
    }

    transaction(() => {
      db.prepare(`
        INSERT INTO retailer_prices (
          id, fragrance_id, retailer, product_variant, bottle_size_ml,
          currency, listed_price, mrp, availability, product_url,
          last_checked, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        data.fragranceId,
        data.retailer,
        data.productVariant,
        data.bottleSizeMl,
        data.currency || 'INR',
        data.listedPrice,
        data.mrp || null,
        data.availability,
        data.productUrl || null,
        now,
        now,
        now
      );
    });

    logger.info('Retailer price created', { id, fragranceId: data.fragranceId, retailer: data.retailer });
    return this.findById(id);
  },

  findById(id) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM retailer_prices WHERE id = ?').get(id);
    return rowToRetailerPrice(row);
  },

  findByFragrance(fragranceId) {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM retailer_prices WHERE fragrance_id = ? ORDER BY retailer, bottle_size_ml').all(fragranceId);
    return rows.map(rowToRetailerPrice);
  },

  findByFragranceAndRetailer(fragranceId, retailer) {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM retailer_prices WHERE fragrance_id = ? AND retailer = ? ORDER BY bottle_size_ml').all(fragranceId, retailer);
    return rows.map(rowToRetailerPrice);
  },

  upsert(data) {
    // Upsert by fragrance_id, retailer, product_variant, bottle_size_ml
    const db = getDatabase();
    const now = new Date().toISOString();

    const existing = db.prepare(`
      SELECT * FROM retailer_prices
      WHERE fragrance_id = ? AND retailer = ? AND product_variant = ? AND bottle_size_ml = ?
    `).get(data.fragranceId, data.retailer, data.productVariant, data.bottleSizeMl);

    if (existing) {
      // Update + record history
      transaction(() => {
        db.prepare(`
          UPDATE retailer_prices SET
            listed_price = ?, mrp = ?, availability = ?, product_url = ?,
            last_checked = ?, updated_at = ?
          WHERE id = ?
        `).run(
          data.listedPrice,
          data.mrp || null,
          data.availability,
          data.productUrl || null,
          now,
          now,
          existing.id
        );

        // Record history
        const historyId = uuidv4();
        db.prepare(`
          INSERT INTO retailer_price_history (id, retailer_price_id, listed_price, availability, checked_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(historyId, existing.id, data.listedPrice, data.availability, now);
      });

      logger.info('Retailer price updated', { id: existing.id, retailer: data.retailer });
      return this.findById(existing.id);
    } else {
      return this.create(data);
    }
  },

  delete(id) {
    const db = getDatabase();
    let deleted = false;
    transaction(() => {
      const result = db.prepare('DELETE FROM retailer_prices WHERE id = ?').run(id);
      deleted = result.changes > 0;
    });
    if (deleted) logger.info('Retailer price deleted', { id });
    return deleted;
  },

  getPriceHistory(retailerPriceId) {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM retailer_price_history WHERE retailer_price_id = ? ORDER BY checked_at DESC').all(retailerPriceId);
    return rows.map(r => ({
      id: r.id,
      listedPrice: r.listed_price,
      availability: r.availability,
      checkedAt: r.checked_at,
    }));
  },

  getStaleListings(maxAgeMs = 86400000) {
    const db = getDatabase();
    const cutoff = new Date(Date.now() - maxAgeMs).toISOString();
    const rows = db.prepare(`
      SELECT * FROM retailer_prices
      WHERE last_checked < ? AND availability != 'not_found'
    `).all(cutoff);
    return rows.map(rowToRetailerPrice);
  },
};

module.exports = retailerPriceRepository;
