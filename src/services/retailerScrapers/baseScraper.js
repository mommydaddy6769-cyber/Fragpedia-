/**
 * BaseRetailerScraper - Abstract base class for all retailer scrapers
 * Provides common functionality: rate limiting, retry logic, error handling
 */

const axios = require('axios');
const cheerio = require('cheerio');
const logger = require('../../utils/logger');
const config = require('../../config/env');

class BaseRetailerScraper {
  constructor(options = {}) {
    this.name = options.name || 'Unknown Retailer';
    this.baseURL = options.baseURL || '';
    this.searchPath = options.searchPath || '/search';
    this.selectors = options.selectors || {};
    this.requestDelay = options.requestDelayMs || config.retailer.requestDelayMs || 3000;
    this.maxRetries = options.maxRetries || config.retailer.maxRetries || 3;
    this.timeout = options.timeoutMs || config.retailer.timeoutMs || 15000;
    this.lastRequestTime = 0;

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'User-Agent': options.userAgent || 'FragpediaBot/1.0 (+https://fragpedia.example.com/bot)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-IN,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
      },
    });
  }

  /**
   * Rate limiting between requests
   */
  async _rateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.requestDelay) {
      await new Promise(resolve => setTimeout(resolve, this.requestDelay - timeSinceLastRequest));
    }
    this.lastRequestTime = Date.now();
  }

  /**
   * Make HTTP request with retry logic
   */
  async _request(url, options = {}) {
    await this._rateLimit();

    let lastError;
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await this.client.get(url, options);
        return response.data;
      } catch (error) {
        lastError = error;
        logger.warn({
          retailer: this.name,
          url,
          attempt,
          error: error.message
        }, 'Retailer request failed, retrying');
        if (attempt < this.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
    throw lastError;
  }

  /**
   * Parse price string to number (handles INR format)
   */
  _parsePrice(priceStr) {
    if (!priceStr) return null;
    // Remove currency symbols, commas, whitespace
    const cleaned = priceStr.replace(/[₹,\s]/g, '').replace(/INR/gi, '');
    const match = cleaned.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : null;
  }

  /**
   * Normalize product name for matching
   */
  _normalizeProductName(name) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Abstract method - must be implemented by subclasses
   * Search for products matching query
   */
  async search(query, limit = 10) {
    throw new Error('search() must be implemented by subclass');
  }

  /**
   * Abstract method - must be implemented by subclasses
   * Fetch detailed product page
   */
  async fetchProductDetails(url) {
    throw new Error('fetchProductDetails() must be implemented by subclass');
  }

  /**
   * Abstract method - must be implemented by subclasses
   * Extract price from product element
   */
  _extractPrice($element) {
    throw new Error('_extractPrice() must be implemented by subclass');
  }

  /**
   * Abstract method - must be implemented by subclasses
   * Extract product URL from search result element
   */
  _extractProductUrl($element) {
    throw new Error('_extractProductUrl() must be implemented by subclass');
  }

  /**
   * Abstract method - must be implemented by subclasses
   * Extract product name from search result element
   */
  _extractProductName($element) {
    throw new Error('_extractProductName() must be implemented by subclass');
  }

  /**
   * Abstract method - must be implemented by subclasses
   * Extract availability from product element
   */
  _extractAvailability($element) {
    throw new Error('_extractAvailability() must be implemented by subclass');
  }
}

module.exports = BaseRetailerScraper;