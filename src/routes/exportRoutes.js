// CSV export routes (PART 2.6)
const express = require('express');
const collectionRepository = require('../repositories/collectionRepository');
const journalRepository = require('../repositories/journalRepository');
const fragranceRepository = require('../repositories/fragranceRepository');
const { exportCollectionToCsv, exportJournalToCsv } = require('../utils/csv');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/export/collection
 * Export user's collection to CSV
 */
router.get('/collection', requireAuth, async (req, res) => {
  try {
    const collections = collectionRepository.findByUser(req.userId);
    const fragranceIds = collections.map(c => c.fragranceId);
    const fragrances = [];
    for (const id of fragranceIds) {
      const f = fragranceRepository.findById(id);
      if (f) fragrances.push(f);
    }

    const csv = exportCollectionToCsv(collections, fragrances);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="fragpedia-collection-${new Date().toISOString().slice(0,10)}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

/**
 * GET /api/export/journal
 * Export user's journal to CSV
 */
router.get('/journal', requireAuth, async (req, res) => {
  try {
    const journals = journalRepository.findByUser(req.userId);
    const fragranceIds = journals.map(j => j.fragranceId);
    const fragrances = [];
    for (const id of fragranceIds) {
      const f = fragranceRepository.findById(id);
      if (f) fragrances.push(f);
    }

    const csv = exportJournalToCsv(journals, fragrances);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="fragpedia-journal-${new Date().toISOString().slice(0,10)}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, data: null, error: { code: 'INTERNAL_ERROR', message: err.message } });
  }
});

module.exports = router;
