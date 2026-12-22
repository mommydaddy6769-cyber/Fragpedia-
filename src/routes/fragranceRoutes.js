// Fragrance routes - core search and research endpoints (PART 2.1, 6.3, 10.1)
const express = require('express');
const matchingService = require('../services/matchingService');
const researchService = require('../services/researchService');
const fragranceRepository = require('../repositories/fragranceRepository');
const { validateBody, schemas } = require('../middleware/validationMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/search-candidates
 * Find possible fragrance matches for user input
 * Preserves original endpoint behavior (PART 2.1)
 */
router.post('/search-candidates', optionalAuth, validateBody(schemas.searchCandidates), async (req, res) => {
  try {
    const { query, limit = 10 } = req.body;
    const result = await matchingService.searchCandidates(query, limit);

    res.json({
      success: true,
      data: {
        candidates: result.candidates,
        criteria: result.criteria,
        query: result.query,
      },
      error: null,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      data: null,
      error: { code: 'SEARCH_FAILED', message: err.message },
    });
  }
});

/**
 * POST /api/research-fragrance
 * Research and retrieve verified fragrance information
 * Preserves original endpoint behavior (PART 2.1)
 */
router.post('/research-fragrance', optionalAuth, validateBody(schemas.researchFragrance), async (req, res) => {
  try {
    const { brand, name, concentration, variant, forceRefresh } = req.body;
    const result = await researchService.researchFragrance(
      `${brand} ${name} ${concentration || ''} ${variant || ''}`.trim(),
      { forceRefresh, useAI: true }
    );

    if (!result.success) {
      return res.status(503).json({
        success: false,
        data: null,
        error: result.error,
      });
    }

    res.json({
      success: true,
      data: result.data,
      error: null,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      data: null,
      error: { code: 'RESEARCH_FAILED', message: err.message },
    });
  }
});

/**
 * GET /api/fragrances/:id
 * Get single fragrance by ID
 */
router.get('/fragrances/:id', optionalAuth, async (req, res) => {
  try {
    const fragrance = fragranceRepository.findById(req.params.id);
    if (!fragrance) {
      return res.status(404).json({
        success: false,
        data: null,
        error: { code: 'NOT_FOUND', message: 'Fragrance not found' },
      });
    }
    res.json({ success: true, data: { fragrance }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * GET /api/fragrances
 * List fragrances with optional search
 */
router.get('/fragrances', optionalAuth, async (req, res) => {
  try {
    const { q, limit = 20, offset = 0 } = req.query;
    let fragrances;
    if (q) {
      fragrances = fragranceRepository.search(q, parseInt(limit), parseInt(offset));
    } else {
      fragrances = fragranceRepository.listAll(parseInt(limit), parseInt(offset));
    }
    const total = fragranceRepository.count();
    res.json({
      success: true,
      data: { fragrances, total, limit: parseInt(limit), offset: parseInt(offset) },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
