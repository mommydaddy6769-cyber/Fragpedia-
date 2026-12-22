/**
 * Retailer Scraper Registry
 * Centralized access to all retailer scrapers
 */

const perfumenetworkScraper = require('./perfumenetworkScraper');
const scentoriaScraper = require('./scentoriaScraper');
const fridaycharmScraper = require('./fridaycharmScraper');
const secondtheoryScraper = require('./secondtheoryScraper');
const belvishScraper = require('./belvishScraper');
const myntraScraper = require('./myntraScraper');

const scrapers = [
  perfumenetworkScraper,
  scentoriaScraper,
  fridaycharmScraper,
  secondtheoryScraper,
  belvishScraper,
  myntraScraper,
];

// Filter out scrapers that require special handling (anti-bot)
const getActiveScrapers = (includeSpecial = false) => {
  return scrapers.filter(s => includeSpecial || !s.requiresSpecialHandling);
};

/**
 * Search all retailers for a fragrance
 */
async function searchAllRetailers(query, options = {}) {
  const { limit = 5, includeSpecial = false, concurrency = 3 } = options;
  const activeScrapers = getActiveScrapers(includeSpecial);

  const results = [];

  // Process in batches to avoid overwhelming retailers
  for (let i = 0; i < activeScrapers.length; i += concurrency) {
    const batch = activeScrapers.slice(i, i + concurrency);
    const batchPromises = batch.map(async (scraper) => {
      try {
        const scraperResults = await scraper.search(query, limit);
        return scraperResults.map(r => ({ ...retailer: scraper.name, ...r }));
      } catch (error) {
        console.error(scraper.name + ' search failed:', error.message);
        return [];
      }
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults.flat());
  }

  // Sort all results by price (ascending) then relevance (descending)
  results.sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    return b.relevance - a.relevance;
  });

  return results;
}

/**
 * Get price history for a specific product across retailers
 */
async function getPriceHistory(fragranceName, brand, days = 30) {
  // This would query the price_history table in the database
  // Implementation depends on retailerPriceRepository
  const retailerPriceRepository = require('../../repositories/retailerPriceRepository');
  return retailerPriceRepository.getPriceHistory(fragranceName, brand, days);
}

/**
 * Find best price across all retailers
 */
async function findBestPrice(query) {
  const results = await searchAllRetailers(query, { limit: 3 });
  if (results.length === 0) return null;

  // Return the cheapest available option
  const available = results.filter(r => r.availability.toLowerCase() !== 'out of stock');
  return available.length > 0 ? available[0] : results[0];
}

module.exports = {
  scrapers,
  getActiveScrapers,
  searchAllRetailers,
  getPriceHistory,
  findBestPrice,
  // Individual exports for direct access
  perfumenetwork: perfumenetworkScraper,
  scentoria: scentoriaScraper,
  fridaycharm: fridaycharmScraper,
  secondtheory: secondtheoryScraper,
  belvish: belvishScraper,
  myntra: myntraScraper,
};