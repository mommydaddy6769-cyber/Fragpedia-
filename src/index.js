// Fragpedia 2 Backend - Main Entry Point
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { runMigrations } = require('./db/migrate');
const { loggingMiddleware } = require('./middleware/loggingMiddleware');
const { errorMiddleware, notFoundMiddleware } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const fragranceRoutes = require('./routes/fragranceRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const journalRoutes = require('./routes/journalRoutes');
const comparisonRoutes = require('./routes/comparisonRoutes');
const retailerRoutes = require('./routes/retailerRoutes');
const exportRoutes = require('./routes/exportRoutes');
const swaggerRoutes = require('./routes/swaggerRoutes');

const config = require('./config/env');
const logger = require('./utils/logger');

const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Adjust for API
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors({
  origin: config.nodeEnv === 'production' ? config.apiBaseUrl : '*',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: { success: false, data: null, error: { code: 'RATE_LIMITED', message: 'Too many requests' } },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(loggingMiddleware);

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() }, error: null });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api', fragranceRoutes);
app.use('/api/collection', collectionRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/compare', comparisonRoutes);
app.use('/api/retailer', retailerRoutes);
app.use('/api/export', exportRoutes);
app.use('/api', swaggerRoutes);

// 404 handler
app.use(notFoundMiddleware);

// Error handler (must be last)
app.use(errorMiddleware);

// Startup
async function start() {
  try {
    // Run migrations
    runMigrations();

    const server = app.listen(config.port, () => {
      logger.info('Server started', {
        port: config.port,
        env: config.nodeEnv,
        aiProvider: config.ai.provider,
      });
      console.log(`Fragpedia 2 Backend running on http://localhost:${config.port}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => shutdown(server));
    process.on('SIGINT', () => shutdown(server));

  } catch (err) {
    logger.error('Failed to start server', { error: err.message, stack: err.stack });
    process.exit(1);
  }
}

function shutdown(server) {
  logger.info('Shutting down...');
  server.close(() => {
    logger.info('Server closed');
    require('./config/db').closeDatabase();
    process.exit(0);
  });

  // Force close after 10s
  setTimeout(() => {
    logger.error('Forced shutdown');
    process.exit(1);
  }, 10000);
}

// Handle uncaught errors
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { error: err.message, stack: err.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason: String(reason) });
});

start();

module.exports = app;
