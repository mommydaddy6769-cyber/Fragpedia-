// Fragrance Research Engine (PART 5: primary - Fragrantica, secondary - brand, etc.)
const axios = require('axios');
const { getDatabase } = require('../config/db');
const matchingService = require('./matchingService');
const aiService = require('./aiService');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');
const config = require('../config/env');

const FRAGRANTICA_BASE = config.source.fragranticaBaseUrl;
const REQUEST_TIMEOUT = config.source.requestTimeoutMs;
const MAX_RETRIES = config.source.maxRetries;

/**
 * Research pipeline stages (PART 5.3):
 * 1. Identify - resolve input to brand, name, concentration, variant
 * 2. Search - find Fragrantica page
 * 3. Verify - confirm page matches exact fragrance
 * 4. Extract - retrieve top/heart/base notes
 * 5. Validate - check structure
 * 6. Cross-check - brand website, secondary sources
 * 7. Store provenance
 * 8. Return structured result
 */

async function researchFragrance(input, options = {}) {
  const { forceRefresh = false, useAI = true } = options;
  const startTime = Date.now();

  logger.info('Starting fragrance research', { input, forceRefresh, useAI });

  // Stage 1: Identify
  const criteria = matchingService.parseFragranceInput(input);
  const { brand, name, concentration, variant } = criteria;

  if (!brand || !name) {
    return {
      success: false,
      error: { code: 'IDENTIFICATION_FAILED', message: 'Could not identify brand and fragrance name from input' },
      stage: 'identify',
    };
  }

  // Check cache first (unless force refresh)
  const cacheKey = `research:${brand}:${name}:${concentration || ''}:${variant || ''}`;
  if (!forceRefresh) {
    const cached = cacheService.get(cacheKey);
    if (cached) {
      logger.info('Research cache hit', { cacheKey, age: Date.now() - cached.cachedAt });
      return { ...cached.data, cached: true, cacheAgeMs: Date.now() - cached.cachedAt };
    }
  }

  // Try to find existing verified fragrance in DB
  const existing = await matchingService.findExactFragrance(brand, name, concentration, variant);
  if (existing && existing.fragranticaVerified && !forceRefresh) {
    logger.info('Found verified fragrance in DB', { id: existing.id });
    return buildSuccessResponse(existing, 'database', Date.now() - startTime);
  }

  // Stage 2-4: Search, Verify, Extract from Fragrantica
  let fragranticaResult = null;
  try {
    fragranticaResult = await searchAndExtractFragrantica(brand, name, concentration, variant);
  } catch (err) {
    logger.warn('Fragrantica research failed', { error: err.message });
  }

  // Stage 6: Cross-check with brand website (if needed)
  let brandResult = null;
  if (fragranticaResult && fragranticaResult.fragranticaVerified && useAI) {
    try {
      brandResult = await crossCheckBrandWebsite(brand, name, concentration, variant);
    } catch (err) {
      logger.debug('Brand cross-check failed', { error: err.message });
    }
  }

  // Stage 7: Merge and store provenance
  const merged = mergeResearchResults(fragranticaResult, brandResult, criteria);

  // Stage 5: Validate
  const validated = validateResearchResult(merged);
  if (!validated.valid) {
    logger.warn('Research validation failed', { errors: validated.errors });
    // Still return what we have but mark as unverified
    merged.fragranticaVerified = false;
    merged.validationErrors = validated.errors;
  }

  // Persist to database
  let persisted = null;
  try {
    persisted = await matchingService.upsertFragranceFromResearch({
      ...criteria,
      ...merged,
      noteSourceLabel: merged.noteSourceLabel || 'Fragrantica',
      sourceRetrievedAt: new Date().toISOString(),
    });
  } catch (err) {
    logger.error('Failed to persist research result', { error: err.message });
  }

  // AI-assisted interpretation (clearly labeled as AI-generated)
  let aiInterpretation = null;
  if (useAI && config.ai.provider !== 'disabled' && persisted) {
    try {
      aiInterpretation = await aiService.interpretFragrance(persisted);
      // Store AI interpretation separately (not as verified notes)
      await matchingService.upsertFragranceFromResearch({
        ...criteria,
        id: persisted.id,
        description: aiInterpretation,
      });
    } catch (err) {
      logger.debug('AI interpretation failed', { error: err.message });
    }
  }

  const response = buildSuccessResponse(persisted || merged, 'research', Date.now() - startTime);
  response.aiInterpretation = aiInterpretation;

  // Cache the result
  cacheService.set(cacheKey, response, config.cache.fragranceTtlMs);

  return response;
}

async function searchAndExtractFragrantica(brand, name, concentration, variant) {
  // Build search URL - Fragrantica search pattern
  const searchQuery = encodeURIComponent(`${brand} ${name} ${concentration || ''} ${variant || ''}`.trim());
  const searchUrl = `${FRAGRANTICA_BASE}/search/?q=${searchQuery}`;

  logger.debug('Searching Fragrantica', { searchUrl });

  const response = await fetchWithRetry(searchUrl, {
    timeout: REQUEST_TIMEOUT,
    maxRetries: MAX_RETRIES,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Fragpedia/2.0; +https://fragpedia.example.com/bot)',
      'Accept': 'text/html,application/xhtml+xml',
    },
  });

  if (!response || response.status !== 200) {
    throw new Error(`Fragrantica search failed: ${response?.status || 'no response'}`);
  }

  const html = response.data;

  // Extract fragrance page URL from search results
  // Fragrantica result links look like: /perfume/Brand/Name-12345.html
  const pageUrlMatch = html.match(/href="(\/perfume\/[^"]+\.html)"/);
  if (!pageUrlMatch) {
    throw new Error('No fragrance page found in Fragrantica search results');
  }

  const pageUrl = `${FRAGRANTICA_BASE}${pageUrlMatch[1]}`;

  // Verify this is the correct fragrance (Stage 3)
  const pageResponse = await fetchWithRetry(pageUrl, { timeout: REQUEST_TIMEOUT });
  if (!pageResponse || pageResponse.status !== 200) {
    throw new Error(`Fragrantica page fetch failed: ${pageResponse?.status}`);
  }

  const pageHtml = pageResponse.data;
  const verified = verifyFragranticaPage(pageHtml, brand, name, concentration, variant);

  if (!verified) {
    logger.warn('Fragrantica page verification failed', { pageUrl, expected: { brand, name, concentration, variant } });
    return {
      fragranticaUrl: pageUrl,
      fragranticaVerified: false,
      fragranticaVerificationDate: new Date().toISOString(),
      topNotes: [],
      heartNotes: [],
      baseNotes: [],
      noteSourceLabel: 'Fragrantica (unverified)',
      sourceUrls: [pageUrl],
    };
  }

  // Stage 4: Extract notes
  const notes = extractNotesFromPage(pageHtml);

  return {
    fragranticaUrl: pageUrl,
    fragranticaVerified: true,
    fragranticaVerificationDate: new Date().toISOString(),
    topNotes: notes.top,
    heartNotes: notes.heart,
    baseNotes: notes.base,
    noteSourceLabel: 'Fragrantica',
    sourceUrls: [pageUrl],
    seasons: extractSeasons(pageHtml),
    occasions: extractOccasions(pageHtml),
    weatherSuitability: extractWeather(pageHtml),
  };
}

function verifyFragranticaPage(html, expectedBrand, expectedName, expectedConcentration, expectedVariant) {
  const brandMatch = html.match(/<span[^>]*class="[^"]*brand[^"]*"[^>]*>([^<]+)</i) ||
                       html.match(/itemprop="brand"[^>]*>([^<]+)</i);
  const nameMatch = html.match(/<h1[^>]*itemprop="name"[^>]*>([^<]+)</i) ||
                    html.match(/<h1[^>]*class="[^"]*perfume-name[^"]*"[^>]*>([^<]+)</i);
  const concMatch = html.match(/(EDT|EDP|Extrait|Parfum|Cologne|EDC)/i);

  const foundBrand = brandMatch ? normalizeString(brandMatch[1]) : '';
  const foundName = nameMatch ? normalizeString(nameMatch[1]) : '';
  const foundConc = concMatch ? concMatch[1].toUpperCase() : '';

  const brandOk = similarityScore(foundBrand, normalizeString(expectedBrand)) > 0.8;
  const nameOk = similarityScore(foundName, normalizeString(expectedName)) > 0.7;
  const concOk = !expectedConcentration || foundConc === expectedConcentration.toUpperCase() || !foundConc;

  return brandOk && nameOk && concOk;
}

function extractNotesFromPage(html) {
  // Fragrantica notes are typically in pyramid structure
  // Try multiple selectors
  const topMatch = html.match(/top notes?[^>]*>([^<]+)</gi) ||
                   html.match(/class="[^"]*top[^"]*"[^>]*>([^<]+)</gi);
  const heartMatch = html.match(/heart notes?[^>]*>([^<]+)</gi) ||
                     html.match(/middle notes?[^>]*>([^<]+)</gi) ||
                     html.match(/class="[^"]*heart[^"]*"[^>]*>([^<]+)</gi);
  const baseMatch = html.match(/base notes?[^>]*>([^<]+)</gi) ||
                    html.match(/class="[^"]*base[^"]*"[^>]*>([^<]+)</gi);

  // More robust: look for note lists in structured data or known patterns
  const notes = { top: [], heart: [], base: [] };

  // Try to find JSON-LD structured data
  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (jsonLdMatch) {
    try {
      const data = JSON.parse(jsonLdMatch[1]);
      if (data['@type'] === 'Product' && data.description) {
        // Parse from description if structured
        const extracted = parseNotesFromText(data.description);
        if (extracted.top.length || extracted.heart.length || extracted.base.length) {
          return extracted;
        }
      }
    } catch {}
  }

  // Fallback: parse from visible text
  return parseNotesFromHtml(html);
}

function parseNotesFromHtml(html) {
  const notes = { top: [], heart: [], base: [] };

  // Look for common Fragrantica note patterns
  const patterns = {
    top: [
      /top notes?[:\s]*([^<\n]+)/gi,
      /class="[^"]*top[^"]*"[^>]*>([^<]+)/gi,
    ],
    heart: [
      /heart notes?[:\s]*([^<\n]+)/gi,
      /middle notes?[:\s]*([^<\n]+)/gi,
      /class="[^"]*heart[^"]*"[^>]*>([^<]+)/gi,
    ],
    base: [
      /base notes?[:\s]*([^<\n]+)/gi,
      /class="[^"]*base[^"]*"[^>]*>([^<]+)/gi,
    ],
  };

  for (const [layer, regexes] of Object.entries(patterns)) {
    for (const regex of regexes) {
      let match;
      while ((match = regex.exec(html)) !== null) {
        const text = match[1].trim();
        const extractedNotes = text.split(/[,;]/).map(n => n.trim()).filter(n => n.length > 1 && n.length < 50);
        notes[layer].push(...extractedNotes);
      }
    }
    // Deduplicate
    notes[layer] = [...new Set(notes[layer].map(n => n.toLowerCase()))].map(n => n.charAt(0).toUpperCase() + n.slice(1));
  }

  return notes;
}

function parseNotesFromText(text) {
  const notes = { top: [], heart: [], base: [] };
  const layers = ['top', 'heart', 'base'];
  for (const layer of layers) {
    const regex = new RegExp(`${layer} notes?[:\s]+([^\n.]+)`, 'gi');
    let match;
    while ((match = regex.exec(text)) !== null) {
      const extracted = match[1].split(/[,;]/).map(n => n.trim()).filter(n => n.length > 1);
      notes[layer].push(...extracted);
    }
    notes[layer] = [...new Set(notes[layer])];
  }
  return notes;
}

function extractSeasons(html) {
  const seasons = [];
  const seasonPatterns = [
    /spring/i, /summer/i, /autumn|fall/i, /winter/i
  ];
  for (const pattern of seasonPatterns) {
    if (pattern.test(html)) seasons.push(pattern.source.toLowerCase());
  }
  return [...new Set(seasons)];
}

function extractOccasions(html) {
  const occasions = [];
  const patterns = [/day/i, /night/i, /office/i, /romantic/i, /casual/i, /formal/i, /sport/i];
  for (const pattern of patterns) {
    if (pattern.test(html)) occasions.push(pattern.source.toLowerCase());
  }
  return [...new Set(occasions)];
}

function extractWeather(html) {
  const weather = [];
  const patterns = [/warm/i, /cool/i, /humid/i, /dry/i, /cold/i, /hot/i];
  for (const pattern of patterns) {
    if (pattern.test(html)) weather.push(pattern.source.toLowerCase());
  }
  return [...new Set(weather)];
}

async function crossCheckBrandWebsite(brand, name, concentration, variant) {
  // Placeholder for brand website cross-check
  // Would search brand.com for the fragrance
  logger.debug('Brand cross-check not implemented', { brand, name });
  return null;
}

function mergeResearchResults(fragrantica, brand, criteria) {
  const merged = { ...criteria };

  if (fragrantica) {
    Object.assign(merged, fragrantica);
  }

  if (brand && brand.fragranticaVerified) {
    // Brand verification corroborates Fragrantica
    merged.crossChecked = true;
    merged.crossCheckSource = 'brand_website';
  }

  // Ensure note arrays exist
  merged.topNotes = merged.topNotes || [];
  merged.heartNotes = merged.heartNotes || [];
  merged.baseNotes = merged.baseNotes || [];

  return merged;
}

function validateResearchResult(result) {
  const errors = [];

  if (!result.topNotes || result.topNotes.length === 0) {
    errors.push('Missing top notes');
  }
  if (!result.heartNotes || result.heartNotes.length === 0) {
    errors.push('Missing heart notes');
  }
  if (!result.baseNotes || result.baseNotes.length === 0) {
    errors.push('Missing base notes');
  }

  // Check for duplicates across layers
  const allNotes = [...result.topNotes, ...result.heartNotes, ...result.baseNotes];
  const uniqueNotes = new Set(allNotes.map(n => n.toLowerCase()));
  if (uniqueNotes.size !== allNotes.length) {
    errors.push('Duplicate notes found across layers');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function buildSuccessResponse(fragrance, source, elapsedMs) {
  return {
    success: true,
    data: {
      fragrance: fragrance ? {
        id: fragrance.id,
        brand: fragrance.brand,
        name: fragrance.name,
        concentration: fragrance.concentration,
        variant: fragrance.variant,
        releaseYear: fragrance.releaseYear,
        topNotes: fragrance.topNotes || [],
        heartNotes: fragrance.heartNotes || [],
        baseNotes: fragrance.baseNotes || [],
        description: fragrance.description,
        officialDescription: fragrance.officialDescription,
        fragranticaUrl: fragrance.fragranticaUrl,
        fragranticaVerified: fragrance.fragranticaVerified,
        fragranticaVerificationDate: fragrance.fragranticaVerificationDate,
        noteSourceLabel: fragrance.noteSourceLabel,
        sourceUrls: fragrance.sourceUrls || [],
        sourceRetrievedAt: fragrance.sourceRetrievedAt,
        seasons: fragrance.seasons || [],
        occasions: fragrance.occasions || [],
        weatherSuitability: fragrance.weatherSuitability || [],
      } : null,
      source,
      researchTimeMs: elapsedMs,
    },
    error: null,
  };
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
        validateStatus: () => true, // Don't throw on non-2xx
      });

      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      lastError = err;
      if (err.name === 'AbortError' || err.code === 'ECONNABORTED') {
        logger.debug(`Fetch timeout`, { url, attempt });
      } else {
        logger.debug(`Fetch error`, { url, attempt, error: err.message });
      }
      if (attempt < maxRetries) {
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt))); // Exponential backoff
      }
    }
  }

  throw lastError || new Error('Fetch failed after retries');
}

module.exports = {
  researchFragrance,
  searchAndExtractFragrantica,
  verifyFragranticaPage,
  extractNotesFromPage,
  crossCheckBrandWebsite,
};
