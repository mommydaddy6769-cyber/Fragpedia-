// SQLite database connection (PART 8.2-8.5)
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const config = require('./env');
const logger = require('../utils/logger');

let db = null;

function getDatabase() {
  if (db) return db;

  const dbPath = config.database.file;
  const dir = path.dirname(dbPath);

  // Ensure data directory exists
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  try {
    db = new Database(dbPath);
    // Enable WAL mode for better concurrency
    db.pragma('journal_mode = WAL');
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    // Performance pragmas
    db.pragma('synchronous = NORMAL');
    db.pragma('cache_size = -32768'); // 32MB cache

    logger.info('Database connected', { path: dbPath });
    return db;
  } catch (err) {
    logger.error('Failed to connect to database', { error: err.message, path: dbPath });
    throw err;
  }
}

function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    logger.info('Database closed');
  }
}

// Transaction helper
function transaction(fn) {
  const database = getDatabase();
  return database.transaction(fn)();
}

module.exports = {
  getDatabase,
  closeDatabase,
  transaction,
};
