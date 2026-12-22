/**
 * FragranticaService - Real HTTP scraping implementation for Fragrantica.com
 *
 * This service implements the 8-stage research pipeline with actual HTTP requests.
 * All scraped data goes through the verification pipeline before being stored.
 */

const axios = require('axios');
const cheerio = require('cheerio');
const { normalizeForMatching, normalizeFragranceName, extractBrandFromName } = require('../utils/normalization');
const { calculateTokenSimilarity } = require('../utils/levenshtein');
const logger = require('../utils/logger');
const cacheService = require('./cacheService');
const config = require('../config/env');

class FragranticaService {
  constructor() {
    this.baseURL = config.fragrantica.baseUrl || 'https://www.fragrantica.com';
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: config.fragrantica.timeoutMs || 15000,
      headers: {
        'User-Agent': config.fragrantica.userAgent || 'FragpediaBot/1.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      },
    });
    this.requestDelay = config.fragrantica.requestDelayMs || 2000;
    this.lastRequestTime = 0;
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

    const maxRetries = config.fragrantica.maxRetries || 3;
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await this.client.get(url, options);
        return response.data;
      } catch (error) {
        lastError = error;
        logger.warn({ url, attempt, error: error.message }, 'Fragrantica request failed, retrying');
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
    throw lastError;
  }

  /**
   * Stage 1: Search for fragrances by name
   * Returns candidate URLs for verification
   */
  async searchFragrances(query, limit = 10) {
    const cacheKey = 'fragrantica:search:' + normalizeForMatching(query) + ':' + limit;
    const cached = cacheService.get(cacheKey);
    if (cached) return cached;

    try {
      const searchUrl = '/search';
      const params = new URLSearchParams({ q: query });
      const html = await this._request(searchUrl + '?' + params);

      const $ = cheerio.load(html);
      const results = [];

      // Parse search results - Fragrantica uses specific selectors
      $('.cell.text-left.prefix').each((i, el) => {
        if (i >= limit) return false;

        const link = $(el).find('a').first();
        const href = link.attr('href');
        const name = link.text().trim();

        if (href && name) {
          const brandEl = $(el).find('.text-small.text-gray').first();
          const brand = brandEl.text().trim() || extractBrandFromName(name);

          results.push({
            name: normalizeFragranceName(name),
            brand,
            url: href.startsWith('http') ? href : this.baseURL + href,
            source: 'fragrantica_search',
          });
        }
      });

      // Also check for "Did you mean" suggestions
      $('.search-suggestion a').each((i, el) => {
        if (results.length >= limit) return false;
        const href = $(el).attr('href');
        const name = $(el).text().trim();
        if (href && name) {
          results.push({
            name: normalizeFragranceName(name),
            brand: extractBrandFromName(name),
            url: href.startsWith('http') ? href : this.baseURL + href,
            source: 'fragrantica_suggestion',
          });
        }
      });

      cacheService.set(cacheKey, results, 3600);
      logger.info({ query, count: results.length }, 'Fragrantica search completed');
      return results;
    } catch (error) {
      logger.error({ query, error: error.message }, 'Fragrantica search failed');
      throw error;
    }
  }

  /**
   * Stage 2: Fetch detailed fragrance page
   */
  async fetchFragranceDetails(url) {
    const cacheKey = 'fragrantica:details:' + url;
    const cached = cacheService.get(cacheKey);
    if (cached) return cached;

    try {
      const html = await this._request(url);
      const $ = cheerio.load(html);

      // Extract main fragrance info
      const name = $('h1[itemprop="name"]').first().text().trim() ||
                   $('.page-title').first().text().trim();
      const brand = $('.brand a').first().text().trim() ||
                    $('[itemprop="brand"]').first().text().trim();

      // Extract notes - Fragrantica has top/heart/base note sections
      const notes = { top: [], heart: [], base: [] };

      // Top notes
      $('#pyramid .top-notes .note, .accord-bar.top .note-name').each((i, el) => {
        const note = $(el).text().trim();
        if (note) notes.top.push(note);
      });

      // Heart notes
      $('#pyramid .heart-notes .note, .accord-bar.heart .note-name').each((i, el) => {
        const note = $(el).text().trim();
        if (note) notes.heart.push(note);
      });

      // Base notes
      $('#pyramid .base-notes .note, .accord-bar.base .note-name').each((i, el) => {
        const note = $(el).text().trim();
        if (note) notes.base.push(note);
      });

      // Extract accords
      const accords = [];
      $('.accord-bar .accord-name').each((i, el) => {
        const accord = $(el).text().trim();
        const value = $(el).next('.accord-value').text().trim();
        if (accord) accords.push({ name: accord, intensity: value });
      });

      // Extract longevity/sillage ratings
      const longevity = $('.rating-longevity .value').first().text().trim();
      const sillage = $('.rating-sillage .value').first().text().trim();
      const projection = $('.rating-projection .value').first().text().trim();

      // Extract year
      const yearText = $('.year').first().text().trim();
      const yearMatch = yearText.match(/\b(19|20)\d{2}\b/);
      const year = yearMatch ? parseInt(yearMatch[0], 10) : null;

      // Extract perfumer
      const perfumer = $('.perfumer a').first().text().trim() ||
                       $('[itemprop="creator"]').first().text().trim();

      // Extract description
      const description = $('[itemprop="description"]').first().text().trim() ||
                          $('.fragrance-description').first().text().trim();

      // Extract gender
      const genderText = $('.gender').first().text().trim().toLowerCase();
      let gender = 'unisex';
      if (genderText.includes('men') || genderText.includes('male')) gender = 'men';
      else if (genderText.includes('women') || genderText.includes('female')) gender = 'women';

      // Extract concentration
      const concentrationText = $('.concentration').first().text().trim().toLowerCase();
      let concentration = 'eau de parfum';
      if (concentrationText.includes('parfum') && !concentrationText.includes('eau')) concentration = 'parfum';
      else if (concentrationText.includes('eau de toilette')) concentration = 'eau de toilette';
      else if (concentrationText.includes('eau de cologne')) concentration = 'eau de cologne';
      else if (concentrationText.includes('eau fraiche')) concentration = 'eau fraiche';

      // Extract image
      const imageUrl = $('[itemprop="image"]').first().attr('src') ||
                       $('.fragrance-image img').first().attr('src');

      const result = {
        name: normalizeFragranceName(name),
        brand: brand || extractBrandFromName(name),
        url,
        notes,
        accords,
        longevity: longevity ? parseFloat(longevity) : null,
        sillage: sillage ? parseFloat(sillage) : null,
        projection: projection ? parseFloat(projection) : null,
        year,
        perfumer: perfumer || null,
        description: description || null,
        gender,
        concentration,
        imageUrl: imageUrl ? (imageUrl.startsWith('http') ? imageUrl : this.baseURL + imageUrl) : null,
        scrapedAt: new Date().toISOString(),
      };

      cacheService.set(cacheKey, result, 86400);
      logger.info({ url, name: result.name }, 'Fragrantica details fetched');
      return result;
    } catch (error) {
      logger.error({ url, error: error.message }, 'Fragrantica details fetch failed');
      throw error;
    }
  }

  /**
   * Stage 3: Verify fragrance data against multiple sources
   */
  async verifyFragrance(data) {
    const verification = {
      verified: false,
      confidence: 0,
      sources: ['fragrantica'],
      discrepancies: [],
      flags: [],
    };

    // Cross-reference with search results
    try {
      const searchResults = await this.searchFragrances(data.brand + ' ' + data.name, 5);
      const exactMatch = searchResults.find(r =>
        calculateTokenSimilarity(r.name.toLowerCase(), data.name.toLowerCase()) > 0.8 &&
        calculateTokenSimilarity(r.brand.toLowerCase(), data.brand.toLowerCase()) > 0.8
      );

      if (exactMatch) {
        verification.verified = true;
        verification.confidence = 0.9;
        verification.sources.push('fragrantica_search_crossref');
      }
    } catch (error) {
      logger.warn({ error: error.message }, 'Cross-reference verification failed');
      verification.flags.push('cross_reference_failed');
    }

    // Check for required fields
    const requiredFields = ['name', 'brand', 'notes'];
    const missingFields = requiredFields.filter(f => !data[f] || (Array.isArray(data[f]) && data[f].length === 0));

    if (missingFields.length > 0) {
      verification.discrepancies.push({ type: 'missing_fields', fields: missingFields });
      verification.confidence = Math.max(0, verification.confidence - 0.2);
    }

    // Validate year range
    if (data.year && (data.year < 1800 || data.year > new Date().getFullYear() + 1)) {
      verification.discrepancies.push({ type: 'invalid_year', value: data.year });
      verification.flags.push('invalid_year');
    }

    // Validate ratings range
    ['longevity', 'sillage', 'projection'].forEach(field => {
      if (data[field] !== null && (data[field] < 0 || data[field] > 10)) {
        verification.discrepancies.push({ type: 'invalid_rating', field, value: data[field] });
        verification.flags.push('invalid_rating');
      }
    });

    logger.info({ name: data.name, verified: verification.verified, confidence: verification.confidence }, 'Fragrantica verification completed');
    return verification;
  }

  /**
   * Stage 4-8: Full research pipeline
   *
   * Stage 4: Candidate Search - searchFragrances()
   * Stage 5: Detail Fetching - fetchFragranceDetails()
   * Stage 6: Data Verification - verifyFragrance()
   * Stage 7: AI Classification (optional) - classifyFragrance()
   * Stage 8: Database Persistence - handled by researchService
   */
  async researchFragrance(query) {
    logger.info({ query }, 'Starting Fragrantica research pipeline');

    // Stage 4: Candidate Search
    const candidates = await this.searchFragrances(query);
    if (candidates.length === 0) {
      throw new Error('No candidates found on Fragrantica');
    }

    // Take best candidate (first result is usually most relevant)
    const bestCandidate = candidates[0];

    // Stage 5: Detail Fetching
    const details = await this.fetchFragranceDetails(bestCandidate.url);

    // Stage 6: Verification
    const verification = await this.verifyFragrance(details);

    // Stage 7: AI Classification (if enabled)
    let classification = null;
    if (config.ai.enabled && config.ai.provider !== 'mock') {
      try {
        classification = await this.classifyFragrance(details);
      } catch (error) {
        logger.warn({ error: error.message }, 'AI classification failed, continuing without');
      }
    }

    return {
      candidate: bestCandidate,
      details,
      verification,
      classification,
      pipelineVersion: '1.0',
      completedAt: new Date().toISOString(),
    };
  }

  /**
   * AI-powered fragrance classification (Stage 7)
   */
  async classifyFragrance(details) {
    const aiService = require('./aiService');

    const prompt = 'Analyze this fragrance data and provide a JSON classification:\n\n' +
      'Name: ' + details.name + '\n' +
      'Brand: ' + details.brand + '\n' +
      'Notes: Top: ' + details.notes.top.join(', ') + '; Heart: ' + details.notes.heart.join(', ') + '; Base: ' + details.notes.base.join(', ') + '\n' +
      'Accords: ' + details.accords.map(a => a.name).join(', ') + '\n' +
      'Concentration: ' + details.concentration + '\n' +
      'Gender: ' + details.gender + '\n' +
      'Year: ' + details.year + '\n\n' +
      'Return JSON with:\n' +
      '- fragrance_family: (floral, oriental, woody, fresh, fougere, chypre, gourmand, leather, aromatic)\n' +
      '- sub_families: array of sub-families\n' +
      '- occasion_tags: array (daily, evening, office, romantic, sport, formal, casual)\n' +
      '- season_tags: array (spring, summer, autumn, winter)\n' +
      '- personality_tags: array (elegant, bold, fresh, warm, sweet, spicy, green, aquatic)\n' +
      '- target_audience: (unisex, men, women, niche, designer)\n' +
      '- confidence: 0-1';

    const response = await aiService.generateCompletion(prompt, {
      systemPrompt: 'You are a fragrance expert. Return only valid JSON.',
      temperature: 0.2,
      maxTokens: 1000,
    });

    try {
      return JSON.parse(response);
    } catch (error) {
      logger.warn({ error: error.message }, 'Failed to parse AI classification');
      return null;
    }
  }
}

module.exports = new FragranticaService();