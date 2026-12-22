// Request validation middleware (PART 10.2)
const logger = require('../utils/logger');

function validateBody(schema) {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`Missing required field: ${field}`);
        continue;
      }

      if (value === undefined || value === null) continue;

      // Special handling for array type
      if (rules.type === 'array') {
        if (!Array.isArray(value)) {
          errors.push(`Field ${field} must be an array`);
          continue;
        }
      } else if (rules.type && typeof value !== rules.type) {
        errors.push(`Field ${field} must be ${rules.type}`);
        continue;
      }

      if (rules.type === 'string' && rules.maxLength && value.length > rules.maxLength) {
        errors.push(`Field ${field} exceeds maximum length of ${rules.maxLength}`);
      }

      if (rules.type === 'number' && rules.min !== undefined && value < rules.min) {
        errors.push(`Field ${field} must be at least ${rules.min}`);
      }

      if (rules.type === 'number' && rules.max !== undefined && value > rules.max) {
        errors.push(`Field ${field} must be at most ${rules.max}`);
      }

      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`Field ${field} must be one of: ${rules.enum.join(', ')}`);
      }

      if (rules.pattern && !rules.pattern.test(value)) {
        errors.push(`Field ${field} has invalid format`);
      }

      if (rules.custom && !rules.custom(value)) {
        errors.push(`Field ${field} failed custom validation`);
      }
    }

    if (errors.length > 0) {
      logger.warn('Validation failed', { errors, path: req.path });
      return res.status(400).json({
        success: false,
        data: null,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid request', details: errors },
      });
    }

    next();
  };
}

// Common validation schemas
const schemas = {
  register: {
    email: { required: true, type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { required: true, type: 'string', minLength: 8, maxLength: 128 },
    displayName: { required: false, type: 'string', maxLength: 100 },
  },
  login: {
    email: { required: true, type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    password: { required: true, type: 'string' },
  },
  searchCandidates: {
    query: { required: true, type: 'string', maxLength: 200 },
    limit: { required: false, type: 'number', min: 1, max: 50 },
  },
  researchFragrance: {
    brand: { required: true, type: 'string', maxLength: 100 },
    name: { required: true, type: 'string', maxLength: 200 },
    concentration: { required: false, type: 'string', maxLength: 20 },
    variant: { required: false, type: 'string', maxLength: 100 },
    forceRefresh: { required: false, type: 'boolean' },
  },
  collectionCreate: {
    fragranceId: { required: true, type: 'string', pattern: /^[0-9a-f-]{36}$/i },
    status: { required: true, type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] },
  },
  collectionUpdate: {
    status: { required: false, type: 'string', enum: ['wishlist', 'owned', 'tested', 'sampled'] },
    isFavourite: { required: false, type: 'boolean' },
  },
  journalCreate: {
    fragranceId: { required: true, type: 'string', pattern: /^[0-9a-f-]{36}$/i },
    personalRating: { required: false, type: 'number', min: 0, max: 10 },
    firstSprayImpression: { required: false, type: 'string', maxLength: 5000 },
    dryDownExperience: { required: false, type: 'string', maxLength: 5000 },
    overallFeeling: { required: false, type: 'string', maxLength: 5000 },
    finalThoughts: { required: false, type: 'string', maxLength: 5000 },
    sweetness: { required: false, type: 'number', min: 1, max: 10 },
    freshness: { required: false, type: 'number', min: 1, max: 10 },
    projection: { required: false, type: 'number', min: 1, max: 10 },
    longevity: { required: false, type: 'number', min: 1, max: 10 },
    bestOccasionForMe: { required: false, type: 'string', maxLength: 200 },
    bestWeatherForMe: { required: false, type: 'string', maxLength: 200 },
    whatILiked: { required: false, type: 'string', maxLength: 2000 },
    whatIDisliked: { required: false, type: 'string', maxLength: 2000 },
    wouldPurchase: { required: false, type: 'boolean' },
    wouldRecommend: { required: false, type: 'boolean' },
    personalNotes: { required: false, type: 'string', maxLength: 5000 },
    reviewDate: { required: false, type: 'string', pattern: /^\d{4}-\d{2}-\d{2}$/ },
  },
  journalUpdate: {
    personalRating: { required: false, type: 'number', min: 0, max: 10 },
    firstSprayImpression: { required: false, type: 'string', maxLength: 5000 },
    dryDownExperience: { required: false, type: 'string', maxLength: 5000 },
    overallFeeling: { required: false, type: 'string', maxLength: 5000 },
    finalThoughts: { required: false, type: 'string', maxLength: 5000 },
    sweetness: { required: false, type: 'number', min: 1, max: 10 },
    freshness: { required: false, type: 'number', min: 1, max: 10 },
    projection: { required: false, type: 'number', min: 1, max: 10 },
    longevity: { required: false, type: 'number', min: 1, max: 10 },
    bestOccasionForMe: { required: false, type: 'string', maxLength: 200 },
    bestWeatherForMe: { required: false, type: 'string', maxLength: 200 },
    whatILiked: { required: false, type: 'string', maxLength: 2000 },
    whatIDisliked: { required: false, type: 'string', maxLength: 2000 },
    wouldPurchase: { required: false, type: 'boolean' },
    wouldRecommend: { required: false, type: 'boolean' },
    personalNotes: { required: false, type: 'string', maxLength: 5000 },
    reviewDate: { required: false, type: 'string', pattern: /^\d{4}-\d{2}-\d{2}$/ },
  },
  compare: {
    fragranceIds: { required: true, type: 'array', custom: arr => Array.isArray(arr) && arr.length >= 2 && arr.length <= 10 },
  },
  retailerPrice: {
    fragranceId: { required: true, type: 'string', pattern: /^[0-9a-f-]{36}$/i },
    retailer: { required: true, type: 'string', maxLength: 100 },
    productVariant: { required: true, type: 'string', maxLength: 200 },
    bottleSizeMl: { required: true, type: 'number', min: 1, max: 1000 },
    listedPrice: { required: true, type: 'number', min: 0 },
    mrp: { required: false, type: 'number', min: 0 },
    availability: { required: true, type: 'string', enum: ['in_stock', 'sold_out', 'unavailable', 'not_checked', 'not_found'] },
    productUrl: { required: false, type: 'string', maxLength: 500 },
  },
};

module.exports = { validateBody, schemas };
