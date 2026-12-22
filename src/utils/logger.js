// Structured logger (PART 4.2: logging module)
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'app.log');

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function formatMessage(level, message, meta = {}) {
  const timestamp = new Date().toISOString();
  const sanitized = sanitizeMeta(meta);
  return JSON.stringify({ timestamp, level, message, ...sanitized });
}

function sanitizeMeta(meta) {
  const sanitized = {};
  for (const [key, value] of Object.entries(meta)) {
    // Never log secrets
    if (/^(jwtSecret|apiKey|password|token|secret|authorization)/i.test(key)) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'string' && value.length > 1000) {
      sanitized[key] = value.slice(0, 1000) + '...[truncated]';
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function writeLog(level, message, meta) {
  ensureLogDir();
  const line = formatMessage(level, message, meta) + '\n';
  fs.appendFileSync(LOG_FILE, line);
  // Also print to console for development
  if (process.env.NODE_ENV !== 'production') {
    const prefix = level.toUpperCase().padEnd(5);
    console.log(`${prefix} ${message}`, Object.keys(meta).length ? meta : '');
  }
}

const logger = {
  info: (message, meta = {}) => writeLog('info', message, meta),
  warn: (message, meta = {}) => writeLog('warn', message, meta),
  error: (message, meta = {}) => writeLog('error', message, meta),
  debug: (message, meta = {}) => writeLog('debug', message, meta),
};

module.exports = logger;
