/**
 * Swagger UI Routes for API Documentation
 */

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapiSpec = require('../docs/openapi');
const config = require('../config/env');

const router = express.Router();

// Serve OpenAPI spec as JSON
router.get('/openapi.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(openapiSpec);
});

// Serve Swagger UI
const swaggerOptions = {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none; } .swagger-ui .info .title { color: #2c3e50; } .swagger-ui .scheme-container { background: #f8f9fa; padding: 15px; border-radius: 4px; }',
  customSiteTitle: 'Fragpedia 2 API Documentation',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
  },
};

// Mount Swagger UI at /docs
router.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec, swaggerOptions));

// Redirect /docs to /docs/
router.get('/docs', (req, res) => {
  res.redirect('/api/docs/');
});

module.exports = router;