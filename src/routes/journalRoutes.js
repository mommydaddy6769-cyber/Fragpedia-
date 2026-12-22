// Journal routes (PART 2.4, 8.4)
const express = require('express');
const journalRepository = require('../repositories/journalRepository');
const fragranceRepository = require('../repositories/fragranceRepository');
const { validateBody, schemas } = require('../middleware/validationMiddleware');
const { requireAuth, requireOwnership } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/journal
 * List user's journal entries
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const { fragranceId, minRating, limit, offset } = req.query;
    const filters = {};
    if (fragranceId) filters.fragranceId = fragranceId;
    if (minRating !== undefined) filters.minRating = parseFloat(minRating);
    if (limit) filters.limit = parseInt(limit);
    if (offset) filters.offset = parseInt(offset);

    const journals = journalRepository.findByUser(req.userId, filters);
    const total = journalRepository.countByUser(req.userId);

    // Enrich with fragrance data
    const fragranceIds = journals.map(j => j.fragranceId);
    const fragrances = {};
    for (const id of fragranceIds) {
      const f = fragranceRepository.findById(id);
      if (f) fragrances[id] = f;
    }

    const enriched = journals.map(j => ({
      ...j,
      fragrance: fragrances[j.fragranceId] || null,
    }));

    res.json({
      success: true,
      data: { journals: enriched, total, limit: filters.limit || 50, offset: filters.offset || 0 },
      error: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * POST /api/journal
 * Create journal entry
 */
router.post('/', requireAuth, validateBody(schemas.journalCreate), async (req, res) => {
  try {
    const { fragranceId, ...data } = req.body;

    // Verify fragrance exists
    const fragrance = fragranceRepository.findById(fragranceId);
    if (!fragrance) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Fragrance not found' } });
    }

    // Check if already has journal
    const existing = journalRepository.findByUserAndFragrance(req.userId, fragranceId);
    if (existing) {
      return res.status(409).json({
        success: false,
        data: null,
        error: { code: 'CONFLICT', message: 'Journal entry already exists for this fragrance', data: { journalId: existing.id } },
      });
    }

    const journal = journalRepository.create(req.userId, fragranceId, data);
    res.status(201).json({ success: true, data: { journal }, error: null });
  } catch (err) {
    res.status(err.message.includes('already exists') ? 409 : 400).json({
      success: false,
      data: null,
      error: { code: err.message.includes('already exists') ? 'CONFLICT' : 'VALIDATION_ERROR', message: err.message },
    });
  }
});

/**
 * GET /api/journal/:id
 * Get single journal entry
 */
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const journal = journalRepository.findById(req.params.id);
    if (!journal) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Journal entry not found' } });
    }

    requireOwnership(req, res, () => {}, journal.userId);

    // Enrich with fragrance
    const fragrance = fragranceRepository.findById(journal.fragranceId);
    res.json({ success: true, data: { journal: { ...journal, fragrance } }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * PUT /api/journal/:id
 * Update journal entry
 */
router.put('/:id', requireAuth, validateBody(schemas.journalUpdate), async (req, res) => {
  try {
    const journal = journalRepository.findById(req.params.id);
    if (!journal) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Journal entry not found' } });
    }

    requireOwnership(req, res, () => {}, journal.userId);

    const updated = journalRepository.update(req.params.id, req.userId, req.body);
    res.json({ success: true, data: { journal: updated }, error: null });
  } catch (err) {
    if (err.message.includes('access denied')) {
      return res.status(403).json({ success: false, data: null, error: { code: 'FORBIDDEN', message: err.message } });
    }
    res.status(400).json({ success: false, data: null, error: { code: 'VALIDATION_ERROR', message: err.message } });
  }
});

/**
 * DELETE /api/journal/:id
 * Delete journal entry
 */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const journal = journalRepository.findById(req.params.id);
    if (!journal) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Journal entry not found' } });
    }

    requireOwnership(req, res, () => {}, journal.userId);

    const deleted = journalRepository.delete(req.params.id, req.userId);
    if (!deleted) {
      return res.status(404).json({ success: false, data: null, error: { code: 'NOT_FOUND', message: 'Journal entry not found' } });
    }

    res.json({ success: true, data: { message: 'Journal entry deleted' }, error: null });
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
