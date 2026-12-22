// Comparison routes (PART 2.5)
const express = require('express');
const fragranceRepository = require('../repositories/fragranceRepository');
const aiService = require('../services/aiService');
const { validateBody, schemas } = require('../middleware/validationMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/compare
 * Compare multiple fragrances
 * Returns consistent, comparable records (PART 2.5)
 */
router.post('/', optionalAuth, validateBody(schemas.compare), async (req, res) => {
  try {
    const { fragranceIds } = req.body;

    if (!fragranceIds || fragranceIds.length < 2 || fragranceIds.length > 10) {
      return res.status(400).json({
        success: false,
        data: null,
        error: { code: 'VALIDATION_ERROR', message: 'Provide 2-10 fragrance IDs' },
      });
    }

    const fragrances = [];
    for (const id of fragranceIds) {
      const f = fragranceRepository.findById(id);
      if (f) {
        fragrances.push({
          id: f.id,
          brand: f.brand,
          name: f.name,
          concentration: f.concentration,
          variant: f.variant,
          releaseYear: f.releaseYear,
          topNotes: f.topNotes || [],
          heartNotes: f.heartNotes || [],
          baseNotes: f.baseNotes || [],
          seasons: f.seasons || [],
          occasions: f.occasions || [],
          weatherSuitability: f.weatherSuitability || [],
          fragranticaUrl: f.fragranticaUrl,
          fragranticaVerified: f.fragranticaVerified,
          noteSourceLabel: f.noteSourceLabel,
          // Note: personal ratings are NOT included here - they're user-specific (PART 2.5)
        });
      } else {
        fragrances.push({ id, error: 'Not found' });
      }
    }

    // AI comparison summary (clearly labeled as AI-generated)
    let aiComparison = null;
    if (aiService.isAvailable()) {
      aiComparison = await aiService.compareFragrances(fragrances.filter(f => !f.error));
    }

    res.json({
      success: true,
      data: {
        fragrances,
        aiComparison,
        comparedAt: new Date().toISOString(),
      },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
