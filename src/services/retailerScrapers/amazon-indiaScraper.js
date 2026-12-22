/**
 * Amazon India Scraper
 * Note: Amazon has strong anti-bot measures. This scraper may require special handling
 * (rotating proxies, headless browser, etc.) for production use.
 */

const BaseRetailerScraper = require('./baseScraper');
const { normalizeForMatching } = require('../../utils/normalization');
const { calculateTokenSimilarity } = require('../../utils/levenshtein');
const logger = require('../../utils/logger');

class AmazonIndiaScraper extends BaseRetailerScraper {
  constructor() {
    super({
      name: 'Amazon India',
      baseURL: 'https://www.amazon.in',
      searchPath: '/s',
      selectors: {
        productContainer: '[data-component-type="s-search-result"]',
        productName: 'h2 a span',
        productPrice: '.a-price-whole',
        productUrl: 'h2 a',
        availability: '.a-color-success',
        productImage: '.s-image',
      },
      requestDelayMs: 5000,
      maxRetries: 3,
      timeoutMs: 20000,
    });
    this.queryParam = 'k';
    this.currency = 'INR';
    this.requiresSpecialHandling = true;
  }

  async search(query, limit = 10) {
    try {
      const params = new URLSearchParams({ [this.queryParam]: query });
      const searchUrl = this.searchPath + '?' + params;
      const html = await this._request(searchUrl);

      const $ = cheerio.load(html);
      const results = [];
      const containers = $(this.selectors.productContainer);

      containers.each((i, el) => {
        if (i >= limit) return false;

        const $el = $(el);
        const name = this._extractProductName($el);
        const price = this._extractPrice($el);
        const url = this._extractProductUrl($el);
        const availability = this._extractAvailability($el);
        const imageUrl = this._extractImageUrl($el);

        if (name && price) {
          const relevance = calculateTokenSimilarity(
            normalizeForMatching(query),
            normalizeForMatching(name)
          );

          results.push({
            name: name.trim(),
            price,
            currency: this.currency,
            url: url ? (url.startsWith('http') ? url : this.baseURL + url) : null,
            availability: availability || 'unknown',
            imageUrl,
            retailer: this.name,
            relevance,
            scrapedAt: new Date().toISOString(),
          });
        }
      });

      results.sort((a, b) => b.relevance - a.relevance);
      logger.info({ retailer: this.name, query, count: results.length }, 'Retailer search completed');
      return results.slice(0, limit);
    } catch (error) {
      logger.error({ retailer: this.name, query, error: error.message }, 'Retailer search failed');
      throw error;
    }
  }

  async fetchProductDetails(url) {
    try {
      const html = await this._request(url);
      const $ = cheerio.load(html);

      const name = $('#productTitle').first().text().trim();
      const price = this._parsePrice($('.a-price .a-offscreen').first().text());
      const originalPrice = this._parsePrice($('.a-text-price .a-offscreen').first().text());
      const description = $('#productDescription').first().text().trim();
      const brand = $('#bylineInfo').first().text().trim().replace('Visit the ', '').replace(' Store', '');
      const availability = $('#availability').first().text().trim();
      const imageUrl = $('#landingImage').first().attr('src');

      const sizes = [];
      $('#variation_size_name .a-button-text').each((i, el) => {
        const sizeText = $(el).text().trim();
        if (sizeText) sizes.push({ size: sizeText, price: null });
      });

      return {
        name,
        brand,
        price,
        originalPrice,
        currency: this.currency,
        description,
        availability: availability || 'unknown',
        imageUrl: imageUrl ? (imageUrl.startsWith('http') ? imageUrl : this.baseURL + imageUrl) : null,
        sizes,
        url,
        retailer: this.name,
        scrapedAt: new Date().toISOString(),
      };
    } catch (error) {
      logger.error({ retailer: this.name, url, error: error.message }, 'Product details fetch failed');
      throw error;
    }
  }

  _extractProductName($el) {
    return $el.find(this.selectors.productName).first().text().trim();
  }

  _extractPrice($el) {
    const priceText = $el.find(this.selectors.productPrice).first().text();
    return this._parsePrice(priceText);
  }

  _extractProductUrl($el) {
    return $el.find(this.selectors.productUrl).first().attr('href');
  }

  _extractAvailability($el) {
    return $el.find(this.selectors.availability).first().text().trim() || 'unknown';
  }

  _extractImageUrl($el) {
    return $el.find(this.selectors.productImage).first().attr('src') ||
           $el.find(this.selectors.productImage).first().attr('data-src');
  }
}

module.exports = new AmazonIndiaScraper();