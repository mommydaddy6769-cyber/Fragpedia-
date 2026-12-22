// Retailer pricing routes (PART 9)
const express = require('express');
const retailerService = require('../services/retailerService');
const fragranceRepository = require('../repositories/fragranceRepository');
const { validateBody, schemas } = require('../middleware/validationMiddleware');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/retailer/prices?fragranceId=...
 * Get stored retailer prices for a fragrance
 */
router.get('/prices', optionalAuth, async (req, res) => {
  try {
    const { fragranceId } = req.query;
    if (!fragranceId) {
      return res.status(400).json({ success: false, data: null, error: { code: 'VALIDATION_ERROR', message: 'fragranceId query parameter required' } });
    }

    const fragrance = fragranceRepository.findById(fragranceId);
    if (!fragrance) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Fragrance not found' } });
    }

    const prices = await retailerService.getPricesForFragrance(fragranceId);

    res.json({
      success: true,
      data: { fragrance: { id: fragrance.id, brand: fragrance.brand, name: fragrance.name }, prices },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * POST /api/retailer/search
 * Search all retailers for a fragrance (PART 9.1)
 * Note: Respects retailer access restrictions, returns unverified if blocked
 */
router.post('/search', optionalAuth, async (req, res) => {
  try {
    const { fragranceId } = req.body;
    if (!fragranceId) {
      return res.status(400).json({ success: false, data: null, error: { code: 'VALIDATION_ERROR', message: 'fragranceId required' } });
    }

    const fragrance = fragranceRepository.findById(fragranceId);
    if (!fragrance) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Fragrance not found' } });
    }

    const results = await retailerService.searchAllRetailers(fragrance);

    res.json({
      success: true,
      data: { fragrance: { id: fragrance.id, brand: fragrance.brand, name: fragrance.name }, results, searchedAt: new Date().toISOString() },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * POST /api/retailer/price
 * Manually add/update a retailer price (admin/verified source)
 */
router.post('/price', requireAuth, validateBody(schemas.retailerPrice), async (req, res) => {
  try {
    const price = await retailerService.upsertPrice(req.body);
    res.status(201).json({ success: true, data: { price }, error: null });
  } catch (err) {
    res.status(400).json({ success: false, data: null, error: { code: 'VALIDATION_ERROR', message: err.message } });
  }
});

/**
 * GET /api/retailer/price/:id/history
 * Get price history for a listing
 */
router.get('/price/:id/history', optionalAuth, async (req, res) => {
  try {
    const history = await retailerService.getPriceHistory(req.params.id);
    res.json({ success: true, data: { history }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
