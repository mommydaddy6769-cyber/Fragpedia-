// Indian Retailer Price Research (PART 9)
const axios = require('axios');
const retailerPriceRepository = require('../repositories/retailerPriceRepository');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');
const config = require('../config/env');

const RETAILERS = [
  { name: 'Belvish', baseUrl: 'https://belvish.com', searchPath: '/search?q=' },
  { name: 'Perfume Palace', baseUrl: 'https://perfumepalace.in', searchPath: '/search?q=' },
  { name: 'Myntra', baseUrl: 'https://www.myntra.com', searchPath: '/search?q=' },
  { name: 'Perfume Network India', baseUrl: 'https://perfumenetwork.in', searchPath: '/search?q=' },
  { name: 'Second Theory', baseUrl: 'https://secondtheory.com', searchPath: '/search?q=' },
  { name: 'Fragdiction', baseUrl: 'https://fragdiction.com', searchPath: '/search?q=' },
  { name: 'Parcos', baseUrl: 'https://www.parcos.com', searchPath: '/search?q=' },
  { name: 'Scentoria', baseUrl: 'https://scentoria.com', searchPath: '/search?q=' },
];

const REQUEST_TIMEOUT = config.retailer.requestTimeoutMs;
const CACHE_TTL = config.retailer.cacheTtlMs;

/**
 * Search retailer for fragrance price (PART 9.1, 9.2)
 * Note: Most retailers block bots. This attempts fetch but gracefully handles blocks.
 * Returns null if unavailable rather than fake data.
 */
async function searchRetailer(retailer, query) {
  const cacheKey = `retailer:${retailer.name}:${query}`;
  const cached = cacheService.get(cacheKey);
  if (cached) return cached;

  const searchUrl = `${retailer.baseUrl}${retailer.searchPath}${encodeURIComponent(query)}`;

  try {
    const response = await fetchWithRetry(searchUrl, {
      timeout: REQUEST_TIMEOUT,
      maxRetries: 1, // Fewer retries for retailers
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });

    if (!response || response.status !== 200) {
      logger.debug('Retailer search failed', { retailer: retailer.name, status: response?.status });
      return null;
    }

    // Parse product listings - highly retailer-specific
    // For now, return null (unverified) rather than attempt fragile parsing
    // A production implementation would need per-retailer parsers
    logger.debug('Retailer page fetched, parsing not implemented', { retailer: retailer.name });

    return null;
  } catch (err) {
    logger.debug('Retailer request error', { retailer: retailer.name, error: err.message });
    return null;
  }
}

/**
 * Search all retailers for a fragrance
 */
async function searchAllRetailers(fragrance, options = {}) {
  const { brand, name, concentration, variant } = fragrance;
  const query = `${brand} ${name} ${concentration || ''} ${variant || ''}`.trim();

  logger.info('Searching retailers', { query, retailerCount: RETAILERS.length });

  const results = [];
  // Run in parallel but with concurrency limit
  const concurrency = 3;
  for (let i = 0; i < RETAILERS.length; i += concurrency) {
    const batch = RETAILERS.slice(i, i + concurrency);
    const promises = batch.map(r => searchRetailer(r, query));
    const batchResults = await Promise.allSettled(promises);

    for (let j = 0; j < batchResults.length; j++) {
      const result = batchResults[j];
      const retailer = batch[j];
      if (result.status === 'fulfilled' && result.value) {
        results.push({ retailer: retailer.name, ...result.value });
      }
    }
  }

  return results;
}

/**
 * Get stored retailer prices for a fragrance
 */
async function getPricesForFragrance(fragranceId) {
  return retailerPriceRepository.findByFragrance(fragranceId);
}

/**
 * Manually add/update retailer price (for admin or verified sources)
 */
async function upsertPrice(data) {
  // Validate required fields
  const required = ['fragranceId', 'retailer', 'productVariant', 'bottleSizeMl', 'listedPrice', 'availability'];
  for (const field of required) {
    if (!data[field]) throw new Error(`Missing required field: ${field}`);
  }

  return retailerPriceRepository.upsert(data);
}

/**
 * Get price history for a listing
 */
async function getPriceHistory(retailerPriceId) {
  return retailerPriceRepository.getPriceHistory(retailerPriceId);
}

/**
 * Find stale listings that need re-check
 */
async function getStaleListings(maxAgeMs = CACHE_TTL) {
  return retailerPriceRepository.getStaleListings(maxAgeMs);
}

async function fetchWithRetry(url, options = {}) {
  const { timeout = 10000, maxRetries = 3, headers = {} } = options;
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      const response = await axios.get(url, {
        headers,
        signal: controller.signal,
        validateStatus: () => true,
      });

      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }
    }
  }

  throw lastError || new Error('Fetch failed');
}

module.exports = {
  searchRetailer,
  searchAllRetailers,
  getPricesForFragrance,
  upsertPrice,
  getPriceHistory,
  getStaleListings,
  RETAILERS,
};
