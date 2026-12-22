// Fragrance matching & candidate search service (PART 6.1, 6.2)
const fragranceRepository = require('../repositories/fragranceRepository');
const { similarityScore, tokenSimilarity, isFuzzyMatch } = require('../utils/levenshtein');
const { normalizeString, normalizeName, normalizeConcentration, extractConcentration, parseFragranceInput } = require('../utils/normalization');
const logger = require('../utils/logger');

/**
 * Score a candidate against search criteria
 * Returns 0-100 relevance score
 */
function scoreCandidate(candidate, criteria) {
  let score = 0;
  const weights = {
    brand: 30,
    name: 35,
    concentration: 20,
    variant: 15,
  };

  // Brand matching (exact or fuzzy)
  if (criteria.brand) {
    const brandScore = similarityScore(candidate.brand || '', criteria.brand);
    if (brandScore === 1) score += weights.brand;
    else if (brandScore > 0.8) score += weights.brand * 0.7;
    else if (isFuzzyMatch(candidate.brand, criteria.brand)) score += weights.brand * 0.5;
  }

  // Name matching
  if (criteria.name) {
    const nameScore = tokenSimilarity(candidate.name || '', criteria.name);
    if (nameScore === 1) score += weights.name;
    else if (nameScore > 0.85) score += weights.name * 0.8;
    else if (nameScore > 0.7) score += weights.name * 0.5;
  }

  // Concentration - must match exactly or be unknown
  if (criteria.concentration) {
    if (!candidate.concentration) {
      score += weights.concentration * 0.5; // Unknown concentration - partial
    } else if (candidate.concentration === criteria.concentration) {
      score += weights.concentration;
    }
    // Mismatch = 0 (don't add)
  }

  // Variant matching
  if (criteria.variant) {
    if (!candidate.variant && !criteria.variant) {
      score += weights.variant;
    } else if (candidate.variant && criteria.variant) {
      const variantScore = similarityScore(candidate.variant, criteria.variant);
      if (variantScore === 1) score += weights.variant;
      else if (variantScore > 0.8) score += weights.variant * 0.7;
    }
  }

  return Math.round(score);
}

/**
 * Search for candidate fragrances based on parsed input
 * Returns array of candidates with relevance scores
 */
async function searchCandidates(input, limit = 10) {
  const criteria = parseFragranceInput(input);
  const { brand, name, concentration, variant } = criteria;

  logger.debug('Searching candidates', { criteria, limit });

  // First try exact-ish matches via repository
  const repoResults = fragranceRepository.searchCandidates(brand, name, concentration, variant, limit * 2);

  // Score and sort
  const scored = repoResults.map(c => ({
    ...c,
    matchScore: scoreCandidate(c, { brand, name, concentration, variant }),
    matchReason: buildMatchReason(c, { brand, name, concentration, variant }),
  }));

  scored.sort((a, b) => b.matchScore - a.matchScore);

  const results = scored.slice(0, limit);

  logger.info('Candidate search complete', {
    input,
    criteria,
    resultCount: results.length,
    topScore: results[0]?.matchScore || 0,
  });

  return {
    candidates: results,
    criteria,
    query: input,
  };
}

/**
 * Build human-readable match reason
 */
function buildMatchReason(candidate, criteria) {
  const reasons = [];
  if (criteria.brand && candidate.brand?.toLowerCase() === criteria.brand.toLowerCase()) {
    reasons.push('exact brand match');
  } else if (criteria.brand && isFuzzyMatch(candidate.brand, criteria.brand)) {
    reasons.push('fuzzy brand match');
  }
  if (criteria.name && candidate.name?.toLowerCase() === criteria.name.toLowerCase()) {
    reasons.push('exact name match');
  } else if (criteria.name && tokenSimilarity(candidate.name, criteria.name) > 0.7) {
    reasons.push('similar name');
  }
  if (criteria.concentration && candidate.concentration === criteria.concentration) {
    reasons.push('exact concentration match');
  }
  if (criteria.variant && candidate.variant?.toLowerCase() === criteria.variant.toLowerCase()) {
    reasons.push('exact variant match');
  }
  return reasons.length > 0 ? reasons.join(', ') : 'partial match';
}

/**
 * Find exact fragrance by brand, name, concentration, variant
 * Returns single fragrance or null
 */
async function findExactFragrance(brand, name, concentration, variant) {
  return fragranceRepository.findByBrandAndName(brand, name, concentration);
}

/**
 * Get or create fragrance from research result
 * Used by research service to persist verified data
 */
async function upsertFragranceFromResearch(data) {
  const { brand, name, concentration, variant } = data;
  const existing = await findExactFragrance(brand, name, concentration, variant);

  if (existing) {
    // Update with new verified data (but don't overwrite verified fields with unverified)
    const updateData = {};
    if (data.topNotes && data.noteSourceLabel) updateData.topNotes = data.topNotes;
    if (data.heartNotes && data.noteSourceLabel) updateData.heartNotes = data.heartNotes;
    if (data.baseNotes && data.noteSourceLabel) updateData.baseNotes = data.baseNotes;
    if (data.fragranticaUrl) updateData.fragranticaUrl = data.fragranticaUrl;
    if (data.fragranticaVerified !== undefined) updateData.fragranticaVerified = data.fragranticaVerified;
    if (data.fragranticaVerificationDate) updateData.fragranticaVerificationDate = data.fragranticaVerificationDate;
    if (data.noteSourceLabel) updateData.noteSourceLabel = data.noteSourceLabel;
    if (data.sourceUrls) updateData.sourceUrls = data.sourceUrls;
    if (data.sourceRetrievedAt) updateData.sourceRetrievedAt = data.sourceRetrievedAt;
    if (data.seasons) updateData.seasons = data.seasons;
    if (data.occasions) updateData.occasions = data.occasions;
    if (data.weatherSuitability) updateData.weatherSuitability = data.weatherSuitability;

    if (Object.keys(updateData).length > 0) {
      return fragranceRepository.update(existing.id, updateData);
    }
    return existing;
  } else {
    return fragranceRepository.create({
      brand,
      name,
      concentration,
      variant,
      releaseYear: data.releaseYear,
      topNotes: data.topNotes || [],
      heartNotes: data.heartNotes || [],
      baseNotes: data.baseNotes || [],
      description: data.description,
      officialDescription: data.officialDescription,
      fragranticaUrl: data.fragranticaUrl,
      fragranticaVerified: data.fragranticaVerified || false,
      fragranticaVerificationDate: data.fragranticaVerificationDate,
      noteSourceLabel: data.noteSourceLabel,
      sourceUrls: data.sourceUrls || [],
      sourceRetrievedAt: data.sourceRetrievedAt,
      seasons: data.seasons || [],
      occasions: data.occasions || [],
      weatherSuitability: data.weatherSuitability || [],
    });
  }
}

module.exports = {
  searchCandidates,
  findExactFragrance,
  upsertFragranceFromResearch,
  scoreCandidate,
  parseFragranceInput,
  normalizeString,
  normalizeName,
  normalizeConcentration,
  extractConcentration,
};
