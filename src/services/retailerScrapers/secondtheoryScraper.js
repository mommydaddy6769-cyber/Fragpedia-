/**
 * Second Theory Scraper
 * https://second-theory.com/
 */

const BaseRetailerScraper = require('./baseScraper');
const { normalizeForMatching } = require('../../utils/normalization');
const { calculateTokenSimilarity } = require('../../utils/levenshtein');
const logger = require('../../utils/logger');

class SecondTheoryScraper extends BaseRetailerScraper {
  constructor() {
    super({
      name: 'Second Theory',
      baseURL: 'https://second-theory.com',
      searchPath: '/search',
      selectors: {
        productContainer: '.product-item, .product-card, .grid-item, .product, [data-product-id]',
        productName: '.product-title, .product-name, .card-title, h3.title, .product-info .name, .product__title',
        productPrice: '.price, .product-price, .sale-price, .price-box .price, [data-price], .money, .price__current',
        productUrl: 'a.product-link, a.product-item-link, .product-image a, h3.title a, .card a, .product__link',
        availability: '.stock-status, .availability, .product-status, .in-stock, .badge, .inventory',
        productImage: 'img.product-image, .product-image img, .card-image img, [data-src], [data-lazy], .product__image img',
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

      const name = $('h1.product-title, h1[itemprop="name"], .product-name, .product-title, h1.title, .product__title').first().text().trim();
      const price = this._parsePrice($('.price-box .special-price, .price-box .price, [itemprop="price"], .product-price, .price__current, .price-item--regular').first().text());
      const originalPrice = this._parsePrice($('.price-box .old-price, .price-box .regular-price, .old-price, .price__compare, .price-item--compare').first().text());
      const description = $('[itemprop="description"], .product-description, .description, .product-details, .rte, .product__description').first().text().trim();
      const brand = $('[itemprop="brand"], .product-brand, .brand, .vendor, .manufacturer, .product__brand').first().text().trim();
      const availability = $('[itemprop="availability"], .stock-status, .availability, .product-status, .inventory, .product__availability').first().text().trim();
      const imageUrl = $('[itemprop="image"], .product-image img, .gallery-image img, .main-image img, .featured-image img, .product__media img').first().attr('src') ||
                       $('[itemprop="image"], .product-image img, .gallery-image img, .main-image img, .featured-image img, .product__media img').first().attr('data-src');

      const sizes = [];
      $('.size-options .option, .variant-option, [data-size], .product-variants .variant, .selector-wrapper .option, .product-form__input').each((i, el) => {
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
           $el.find(this.selectors.productImage).first().attr('data-src') ||
           $el.find(this.selectors.productImage).first().attr('data-lazy');
  }
}

module.exports = new SecondTheoryScraper();