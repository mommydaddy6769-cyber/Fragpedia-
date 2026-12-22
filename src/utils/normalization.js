// Normalization utilities for fragrance search and matching (PART 6.1)

/**
 * Normalize a string for comparison: lowercase, trim, remove extra spaces
 */
function normalizeString(str) {
  if (typeof str !== 'string') return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s-]/g, ''); // keep alphanumeric, space, hyphen
}

/**
 * Normalize brand/fragrance name: remove common prefixes/suffixes, standardize
 */
function normalizeName(name) {
  let n = normalizeString(name);
  // Remove common concentration markers from name (they go in separate field)
  n = n.replace(/\b(edt|edp|edc|extrait|parfum|cologne|eau de toilette|eau de parfum|eau de cologne)\b/g, '');
  // Remove common flanker markers
  n = n.replace(/\b(intense|extreme|absolu|absolute|legend|le|elixir|parfum|sport|night|day|pour homme|pour femme|homme|femme|unisex)\b/g, '');
  // Collapse spaces again
  return n.replace(/\s+/g, ' ').trim();
}

/**
 * Normalize concentration string to standard enum
 */
function normalizeConcentration(conc) {
  if (!conc) return null;
  const c = normalizeString(conc);
  const map = {
    'edt': 'EDT',
    'eau de toilette': 'EDT',
    'edp': 'EDP',
    'eau de parfum': 'EDP',
    'edc': 'EDC',
    'eau de cologne': 'EDC',
    'extrait': 'Extrait',
    'extrait de parfum': 'Extrait',
    'parfum': 'Parfum',
    'pure parfum': 'Parfum',
    'cologne': 'Cologne',
  };
  return map[c] || (c.toUpperCase() === c ? c : null);
}

/**
 * Extract concentration from a full fragrance string
 */
function extractConcentration(fullName) {
  const normalized = normalizeString(fullName);
  const patterns = [
    { regex: /\b(eau de parfum|edp)\b/, value: 'EDP' },
    { regex: /\b(eau de toilette|edt)\b/, value: 'EDT' },
    { regex: /\b(eau de cologne|edc)\b/, value: 'EDC' },
    { regex: /\b(extrait de parfum|extrait)\b/, value: 'Extrait' },
    { regex: /\b(pure parfum|parfum)\b/, value: 'Parfum' },
    { regex: /\b(cologne)\b/, value: 'Cologne' },
  ];
  for (const { regex, value } of patterns) {
    if (regex.test(normalized)) return value;
  }
  return null;
}

/**
 * Normalize variant/flanker name
 */
function normalizeVariant(variant) {
  if (!variant) return null;
  return normalizeString(variant);
}

/**
 * Split full fragrance string into brand, name, concentration, variant
 * Heuristic: first word often brand, rest name + concentration
 */
function parseFragranceInput(input) {
  const normalized = normalizeString(input);
  const words = normalized.split(' ');

  // Known major brands (extendable)
  const knownBrands = [
    'nishane', 'amouage', 'creed', 'tom ford', 'maison francis kurkdjian',
    'byredo', 'le labo', 'diptyque', 'jo malone', 'acqua di parma',
    'christian dior', 'chanel', 'gucci', 'ysl', 'viktor rolf',
    'paco rabanne', 'jean paul gaultier', 'givenchy', 'hermes',
    'montale', 'mancera', 'lattafa', 'armani', 'versace', 'prada',
    'burberry', 'calvin klein', 'dolce gabbana', 'bvlgari', 'ferragamo',
    'kenzo', 'moschino', 'narciso rodriguez', 'valentino', 'zac posen',
    'kilian', 'xerjoff', 'tiziana terenzi', 'agatho', 'v canto',
    'maison margiela', 'escentric molecules', 'frederic malle',
    'serge lutens', 'di ser', 'parfums de marly', 'initio',
    'electimuss', 'alexandria fragrances', 'fragrance world',
  ];

  let brand = null;
  let namePart = normalized;

  // Try to match known brand at start
  for (const b of knownBrands) {
    if (normalized.startsWith(b)) {
      brand = b;
      namePart = normalized.slice(b.length).trim();
      break;
    }
  }

  // If no known brand, first word is brand candidate
  if (!brand && words.length > 0) {
    brand = words[0];
    namePart = words.slice(1).join(' ');
  }

  const concentration = extractConcentration(namePart);
  let name = namePart;
  if (concentration) {
    name = namePart.replace(new RegExp(`\\b${concentration.toLowerCase()}\\b`), '').trim();
  }

  return {
    brand: brand || null,
    name: name || null,
    concentration: concentration || null,
    variant: null, // Would need more context
    raw: input,
  };
}

module.exports = {
  normalizeString,
  normalizeName,
  normalizeConcentration,
  normalizeVariant,
  extractConcentration,
  parseFragranceInput,
};
