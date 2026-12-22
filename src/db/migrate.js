// Database migration runner (PART 8.6: safe migrations)
const fs = require('fs');
const path = require('path');
const { getDatabase, transaction } = require('../config/db');
const logger = require('../utils/logger');

const SCHEMA_FILE = path.join(__dirname, 'schema.sql');
const MIGRATIONS = [
  { version: 1, name: 'initial_schema', sql: null }, // null = read from schema.sql
];

function readSchema() {
  return fs.readFileSync(SCHEMA_FILE, 'utf8');
}

function getAppliedMigrations() {
  const db = getDatabase();
  // Check if schema_migrations table exists
  const tableExists = db.prepare(`
    SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'
  `).get();

  if (!tableExists) {
    return new Set();
  }

  const rows = db.prepare('SELECT version FROM schema_migrations ORDER BY version').all();
  return new Set(rows.map(r => r.version));
}

function applyMigration(migration) {
  const db = getDatabase();
  const sql = migration.sql || readSchema();

  logger.info('Applying migration', { version: migration.version, name: migration.name });

  transaction(() => {
    db.exec(sql);
    db.prepare(
      "INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, datetime('now'))"
    ).run(migration.version, migration.name);
  });

  logger.info('Migration applied', { version: migration.version });
}

function runMigrations() {
  const applied = getAppliedMigrations();
  let appliedCount = 0;

  for (const migration of MIGRATIONS) {
    if (!applied.has(migration.version)) {
      applyMigration(migration);
      appliedCount++;
    } else {
      logger.debug('Migration already applied', { version: migration.version });
    }
  }

  if (appliedCount > 0) {
    logger.info('Migrations completed', { applied: appliedCount });
  } else {
    logger.info('Database up to date');
  }

  return appliedCount;
}

function resetDatabase() {
  const db = getDatabase();
  logger.warn('Resetting database (dropping all tables)');
  transaction(() => {
    // Drop in reverse dependency order
    db.exec(`
      DROP TABLE IF EXISTS retailer_price_history;
      DROP TABLE IF EXISTS retailer_prices;
      DROP TABLE IF EXISTS journals;
      DROP TABLE IF EXISTS collections;
      DROP TABLE IF EXISTS fragrances;
      DROP TABLE IF EXISTS users;
      DROP TABLE IF EXISTS schema_migrations;
    `);
  });
  logger.info('Database reset complete');
}

// Run if executed directly
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--reset')) {
    resetDatabase();
  }
  runMigrations();
  console.log('Migration done.');
}

module.exports = { runMigrations, resetDatabase, getAppliedMigrations };
