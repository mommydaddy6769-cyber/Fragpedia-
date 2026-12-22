// Collection routes (PART 2.3, 8.3)
const express = require('express');
const collectionRepository = require('../repositories/collectionRepository');
const fragranceRepository = require('../repositories/fragranceRepository');
const { validateBody, schemas } = require('../middleware/validationMiddleware');
const { requireAuth, requireOwnership } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/collection
 * List user's collection with filters
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const { status, isFavourite, limit, offset } = req.query;
    const filters = {};
    if (status) filters.status = status;
    if (isFavourite !== undefined) filters.isFavourite = isFavourite === 'true';
    if (limit) filters.limit = parseInt(limit);
    if (offset) filters.offset = parseInt(offset);

    const collections = collectionRepository.findByUser(req.userId, filters);
    const total = collectionRepository.countByUser(req.userId);

    // Enrich with fragrance data
    const fragranceIds = collections.map(c => c.fragranceId);
    const fragrances = {};
    for (const id of fragranceIds) {
      const f = fragranceRepository.findById(id);
      if (f) fragrances[id] = f;
    }

    const enriched = collections.map(c => ({
      ...c,
      fragrance: fragrances[c.fragranceId] || null,
    }));

    res.json({
      success: true,
      data: { collections: enriched, total, limit: filters.limit || 50, offset: filters.offset || 0 },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * POST /api/collection
 * Add fragrance to collection
 */
router.post('/', requireAuth, validateBody(schemas.collectionCreate), async (req, res) => {
  try {
    const { fragranceId, status } = req.body;

    // Verify fragrance exists
    const fragrance = fragranceRepository.findById(fragranceId);
    if (!fragrance) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Fragrance not found' } });
    }

    // Check if already in collection
    const existing = collectionRepository.findByUserAndFragrance(req.userId, fragranceId);
    if (existing) {
      return res.status(409).json({
        success: false,
        data: null,
        error: { code: 'CONFLICT', message: 'Fragrance already in collection', data: { collectionId: existing.id } },
      });
    }

    const collection = collectionRepository.create(req.userId, fragranceId, status);
    res.status(201).json({ success: true, data: { collection }, error: null });
  } catch (err) {
    res.status(err.message.includes('already exists') ? 409 : 400).json({
      success: false,
      data: null,
      error: { code: err.message.includes('already exists') ? 'CONFLICT' : 'VALIDATION_ERROR', message: err.message },
    });
  }
});

/**
 * PUT /api/collection/:id
 * Update collection status or favourite
 */
router.put('/:id', requireAuth, validateBody(schemas.collectionUpdate), async (req, res) => {
  try {
    const collection = collectionRepository.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Collection record not found' } });
    }

    // Verify ownership
    requireOwnership(req, res, () => {}, collection.userId);

    const updated = collectionRepository.update(req.params.id, req.userId, req.body);
    res.json({ success: true, data: { collection: updated }, error: null });
  } catch (err) {
    if (err.message.includes('access denied')) {
      return res.status(403).json({ success: false, data: null, error: { code: 'FORBIDDEN', message: err.message } });
    }
    res.status(400).json({ success: false, data: null, error: { code: 'VALIDATION_ERROR', message: err.message } });
  }
});

/**
 * DELETE /api/collection/:id
 * Remove from collection
 */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const collection = collectionRepository.findById(req.params.id);
    if (!collection) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Collection record not found' } });
    }

    requireOwnership(req, res, () => {}, collection.userId);

    const deleted = collectionRepository.delete(req.params.id, req.userId);
    if (!deleted) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Collection record not found' } });
    }

    res.json({ success: true, data: { message: 'Removed from collection' }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
