// CSV export utility (PART 2.6, 8.6)
const logger = require('../utils/logger');

function escapeCsvField(field) {
  if (field === null || field === undefined) return '';
  const str = String(field);
  // Escape quotes by doubling them
  const escaped = str.replace(/"/g, '""');
  // Wrap in quotes if contains comma, quote, newline
  if (/[",\n\r]/.test(escaped)) {
    return `"${escaped}"`;
  }
  return escaped;
}

function arrayToCsv(arr, headers) {
  if (!arr || arr.length === 0) return headers.join(',') + '\n';

  const rows = [headers.join(',')];
  for (const item of arr) {
    const row = headers.map(h => escapeCsvField(item[h]));
    rows.push(row.join(','));
  }
  return rows.join('\n');
}

/**
 * Export user collection to CSV (PART 2.6)
 */
function exportCollectionToCsv(collections, fragrances) {
  // Build fragrance lookup
  const fragMap = new Map(fragrances.map(f => [f.id, f]));

  const headers = [
    'Fragrance ID',
    'Brand',
    'Fragrance Name',
    'Concentration',
    'Variant',
    'Release Year',
    'Top Notes',
    'Heart Notes',
    'Base Notes',
    'Fragrantica URL',
    'Collection Status',
    'Favourite',
    'Date Added',
    'Last Updated',
  ];

  const rows = collections.map(c => {
    const f = fragMap.get(c.fragranceId) || {};
    return {
      'Fragrance ID': c.fragranceId,
      'Brand': f.brand || '',
      'Fragrance Name': f.name || '',
      'Concentration': f.concentration || '',
      'Variant': f.variant || '',
      'Release Year': f.releaseYear || '',
      'Top Notes': (f.topNotes || []).join('; '),
      'Heart Notes': (f.heartNotes || []).join('; '),
      'Base Notes': (f.baseNotes || []).join('; '),
      'Fragrantica URL': f.fragranticaUrl || '',
      'Collection Status': c.status,
      'Favourite': c.isFavourite ? 'Yes' : 'No',
      'Date Added': c.dateAdded,
      'Last Updated': c.lastUpdated,
    };
  });

  return arrayToCsv(rows, headers);
}

/**
 * Export user journal to CSV
 */
function exportJournalToCsv(journals, fragrances) {
  const fragMap = new Map(fragrances.map(f => [f.id, f]));

  const headers = [
    'Fragrance ID',
    'Brand',
    'Fragrance Name',
    'Concentration',
    'Variant',
    'Personal Rating',
    'First Spray Impression',
    'Dry Down Experience',
    'Overall Feeling',
    'Final Thoughts',
    'Sweetness',
    'Freshness',
    'Projection',
    'Longevity',
    'Best Occasion For Me',
    'Best Weather For Me',
    'What I Liked',
    'What I Disliked',
    'Would Purchase',
    'Would Recommend',
    'Personal Notes',
    'Review Date',
    'Created At',
    'Updated At',
  ];

  const rows = journals.map(j => {
    const f = fragMap.get(j.fragranceId) || {};
    return {
      'Fragrance ID': j.fragranceId,
      'Brand': f.brand || '',
      'Fragrance Name': f.name || '',
      'Concentration': f.concentration || '',
      'Variant': f.variant || '',
      'Personal Rating': j.personalRating ?? '',
      'First Spray Impression': j.firstSprayImpression || '',
      'Dry Down Experience': j.dryDownExperience || '',
      'Overall Feeling': j.overallFeeling || '',
      'Final Thoughts': j.finalThoughts || '',
      'Sweetness': j.sweetness ?? '',
      'Freshness': j.freshness ?? '',
      'Projection': j.projection ?? '',
      'Longevity': j.longevity ?? '',
      'Best Occasion For Me': j.bestOccasionForMe || '',
      'Best Weather For Me': j.bestWeatherForMe || '',
      'What I Liked': j.whatILiked || '',
      'What I Disliked': j.whatIDisliked || '',
      'Would Purchase': j.wouldPurchase ? 'Yes' : 'No',
      'Would Recommend': j.wouldRecommend ? 'Yes' : 'No',
      'Personal Notes': j.personalNotes || '',
      'Review Date': j.reviewDate || '',
      'Created At': j.createdAt,
      'Updated At': j.updatedAt,
    };
  });

  return arrayToCsv(rows, headers);
}

module.exports = {
  escapeCsvField,
  arrayToCsv,
  exportCollectionToCsv,
  exportJournalToCsv,
};
