/**
 * Myntra Scraper
 */

const BaseRetailerScraper = require('./baseScraper');
const { normalizeForMatching } = require('../../utils/normalization');
const { calculateTokenSimilarity } = require('../../utils/levenshtein');
const logger = require('../../utils/logger');

class MyntraScraper extends BaseRetailerScraper {
  constructor() {
    super({
      name: 'Myntra',
      baseURL: 'https://www.myntra.com',
      searchPath: '/search',
      selectors: {
        productContainer: '.product-base, .product-card',
        productName: '.product-brand, .product-product',
        productPrice: '.product-discountedPrice, .product-price',
        productUrl: 'a.product-link',
        availability: '.product-availability',
        productImage: 'img.product-image',
      },
      requestDelayMs: 3000,
      maxRetries: 3,
      timeoutMs: 15000,
    });
    this.queryParam = 'q';
    this.currency = 'INR';
    this.requiresSpecialHandling = false;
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

      const name = $('h1.product-title, h1[itemprop="name"], .product-name').first().text().trim();
      const price = this._parsePrice($('.price-box .special-price, .price-box .price, [itemprop="price"]').first().text());
      const originalPrice = this._parsePrice($('.price-box .old-price, .price-box .regular-price').first().text());
      const description = $('[itemprop="description"], .product-description, .description').first().text().trim();
      const brand = $('[itemprop="brand"], .product-brand, .brand').first().text().trim();
      const availability = $('[itemprop="availability"], .stock-status, .availability').first().text().trim();
      const imageUrl = $('[itemprop="image"], .product-image img, .gallery-image img').first().attr('src');

      const sizes = [];
      $('.size-options .option, .variant-option, [data-size]').each((i, el) => {
        const sizeText = $(el).text().trim();
        const sizePrice = this._parsePrice($(el).attr('data-price') || $(el).find('.price').text());
        if (sizeText) sizes.push({ size: sizeText, price: sizePrice });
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
    const brand = $el.find('.product-brand').first().text().trim();
    const product = $el.find('.product-product').first().text().trim();
    return (brand + ' ' + product).trim();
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

module.exports = new MyntraScraper();