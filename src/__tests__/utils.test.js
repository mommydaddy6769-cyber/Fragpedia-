// Unit tests for utilities (PART 12.1)
const {
  normalizeString,
  normalizeName,
  normalizeConcentration,
  extractConcentration,
  parseFragranceInput,
} = require('../utils/normalization');

const {
  levenshteinDistance,
  similarityScore,
  isFuzzyMatch,
  tokenSimilarity,
} = require('../utils/levenshtein');

describe('Normalization utilities', () => {
  test('normalizeString lowercases and trims', () => {
    expect(normalizeString('  Hello World  ')).toBe('hello world');
    expect(normalizeString('HELLO')).toBe('hello');
    expect(normalizeString('')).toBe('');
  });

  test('normalizeString removes special chars', () => {
    expect(normalizeString('Test@#$%')).toBe('test');
    expect(normalizeString('hello-world')).toBe('hello-world');
  });

  test('normalizeName removes concentration markers', () => {
    expect(normalizeName('Sauvage EDP')).toBe('sauvage');
    expect(normalizeName('Bleu de Chanel EDT')).toBe('bleu de chanel');
    expect(normalizeName('Aventus Extrait')).toBe('aventus');
  });

  test('normalizeName removes flanker markers', () => {
    expect(normalizeName('Sauvage Intense')).toBe('sauvage');
    expect(normalizeName('Bleu de Chanel Parfum')).toBe('bleu de chanel');
  });

  test('normalizeConcentration standardizes', () => {
    expect(normalizeConcentration('edt')).toBe('EDT');
    expect(normalizeConcentration('eau de parfum')).toBe('EDP');
    expect(normalizeConcentration('Extrait')).toBe('Extrait');
    expect(normalizeConcentration('unknown')).toBeNull();
  });

  test('extractConcentration finds concentration in string', () => {
    expect(extractConcentration('Sauvage EDP')).toBe('EDP');
    expect(extractConcentration('Bleu de Chanel Eau de Toilette')).toBe('EDT');
    expect(extractConcentration('Aventus Extrait de Parfum')).toBe('Extrait');
    expect(extractConcentration('No concentration here')).toBeNull();
  });

  test('parseFragranceInput extracts brand and name', () => {
    const result = parseFragranceInput('Creed Aventus EDP');
    expect(result.brand).toBe('creed');
    expect(result.name).toBe('aventus');
    expect(result.concentration).toBe('EDP');
  });

  test('parseFragranceInput handles unknown brands', () => {
    const result = parseFragranceInput('UnknownBrand Fragrance Name');
    expect(result.brand).toBe('unknownbrand');
    expect(result.name).toBe('fragrance name');
  });
});

describe('Levenshtein utilities', () => {
  test('levenshteinDistance calculates correctly', () => {
    expect(levenshteinDistance('kitten', 'sitting')).toBe(3);
    expect(levenshteinDistance('flaw', 'lawn')).toBe(2);
    expect(levenshteinDistance('same', 'same')).toBe(0);
    expect(levenshteinDistance('', 'abc')).toBe(3);
    expect(levenshteinDistance('abc', '')).toBe(3);
  });

  test('similarityScore returns 0-1', () => {
    expect(similarityScore('hello', 'hello')).toBe(1);
    expect(similarityScore('hello', 'world')).toBeLessThan(1);
    expect(similarityScore('', '')).toBe(1);
  });

  test('isFuzzyMatch works for short strings', () => {
    expect(isFuzzyMatch('EDT', 'EDP')).toBe(true); // distance 1, minLen 3
    expect(isFuzzyMatch('AB', 'CD')).toBe(false); // distance 2, minLen 2 -> stricter
  });

  test('isFuzzyMatch works for longer strings', () => {
    expect(isFuzzyMatch('aventus', 'aventus')).toBe(true);
    expect(isFuzzyMatch('aventus', 'aventusx')).toBe(true); // distance 1
    expect(isFuzzyMatch('aventus', 'completelydifferent')).toBe(false);
  });

  test('tokenSimilarity handles multi-word names', () => {
    expect(tokenSimilarity('Bleu de Chanel', 'Bleu de Chanel')).toBe(1);
    expect(tokenSimilarity('Bleu de Chanel', 'Bleu Chanel')).toBeGreaterThan(0.6);
    expect(tokenSimilarity('Sauvage Dior', 'Sauvage Elixir')).toBeGreaterThan(0.4);
  });
});
