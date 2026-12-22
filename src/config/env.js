require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:3000',

  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10),
  },

  database: {
    file: process.env.DATABASE_FILE || './data/fragpedia.db',
  },

  ai: {
    provider: process.env.AI_PROVIDER || 'disabled',
    baseUrl: process.env.AI_BASE_URL || 'https://api.anthropic.com/v1',
    apiKey: process.env.AI_API_KEY,
    model: process.env.AI_MODEL || 'claude-3-haiku-20240307',
    requestTimeoutMs: parseInt(process.env.AI_REQUEST_TIMEOUT_MS || '30000', 10),
    maxRetries: parseInt(process.env.AI_MAX_RETRIES || '3', 10),
  },

  source: {
    fragranticaBaseUrl: process.env.FRAGRANTICA_BASE_URL || 'https://www.fragrantica.com',
    requestTimeoutMs: parseInt(process.env.SOURCE_REQUEST_TIMEOUT_MS || '20000', 10),
    maxRetries: parseInt(process.env.SOURCE_MAX_RETRIES || '2', 10),
  },

  retailer: {
    requestTimeoutMs: parseInt(process.env.RETAILER_REQUEST_TIMEOUT_MS || '20000', 10),
    cacheTtlMs: parseInt(process.env.RETAILER_CACHE_TTL_MS || '900000', 10),
  },

  cache: {
    fragranceTtlMs: parseInt(process.env.FRAGRANCE_CACHE_TTL_MS || '86400000', 10),
  },
};

// Validation at startup (PART 7.5: validate required config, continue for non-dependent tasks)
const requiredForFull = ['JWT_SECRET'];
const missing = requiredForFull.filter(key => !process.env[key]);
if (missing.length > 0) {
  console.warn(`[WARN] Missing required env vars for full functionality: ${missing.join(', ')}`);
  console.warn('Some features (auth, AI) will be degraded. Set them in .env for full operation.');
}

module.exports = config;
