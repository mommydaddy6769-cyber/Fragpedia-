// Levenshtein distance for fuzzy matching (PART 6.1, 6.2)

/**
 * Compute Levenshtein distance between two strings
 * Optimized for short strings (fragrance names/brands)
 */
function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (!a) return b.length;
  if (!b) return a.length;

  const lenA = a.length;
  const lenB = b.length;

  // Use only two rows for memory efficiency
  let previousRow = new Array(lenB + 1);
  let currentRow = new Array(lenB + 1);

  for (let j = 0; j <= lenB; j++) {
    previousRow[j] = j;
  }

  for (let i = 1; i <= lenA; i++) {
    currentRow[0] = i;
    const charA = a[i - 1];

    for (let j = 1; j <= lenB; j++) {
      const charB = b[j - 1];
      const cost = charA === charB ? 0 : 1;

      currentRow[j] = Math.min(
        previousRow[j] + 1,      // deletion
        currentRow[j - 1] + 1,   // insertion
        previousRow[j - 1] + cost // substitution
      );
    }

    [previousRow, currentRow] = [currentRow, previousRow];
  }

  return previousRow[lenB];
}

/**
 * Normalized similarity score (0-1), higher = more similar
 */
function similarityScore(a, b) {
  const normA = a ? a.toLowerCase() : '';
  const normB = b ? b.toLowerCase() : '';
  if (normA === normB) return 1;
  const maxLen = Math.max(normA.length, normB.length);
  if (maxLen === 0) return 1;
  const dist = levenshteinDistance(normA, normB);
  return 1 - dist / maxLen;
}

/**
 * Check if two strings are fuzzy match within threshold
 * Historical rule: max distance ~2 for sufficiently long tokens
 */
function isFuzzyMatch(a, b, maxDistance = 2) {
  if (!a || !b) return false;
  const dist = levenshteinDistance(a.toLowerCase(), b.toLowerCase());
  // For very short strings, be stricter
  const minLen = Math.min(a.length, b.length);
  if (minLen <= 3) return dist <= 1;
  return dist <= maxDistance;
}

/**
 * Token-based fuzzy matching for multi-word names
 * Returns best token match score
 */
function tokenSimilarity(a, b) {
  const tokensA = a.toLowerCase().split(/\s+/).filter(t => t.length > 1);
  const tokensB = b.toLowerCase().split(/\s+/).filter(t => t.length > 1);

  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  let totalScore = 0;
  let matched = 0;

  for (const ta of tokensA) {
    let bestScore = 0;
    for (const tb of tokensB) {
      const score = similarityScore(ta, tb);
      if (score > bestScore) bestScore = score;
    }
    if (bestScore > 0.7) { // Only count reasonably good matches
      totalScore += bestScore;
      matched++;
    }
  }

  return matched > 0 ? totalScore / tokensA.length : 0;
}

module.exports = {
  levenshteinDistance,
  similarityScore,
  isFuzzyMatch,
  tokenSimilarity,
};
