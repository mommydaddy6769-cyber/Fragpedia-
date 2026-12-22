// Repository tests (PART 12.4)
const { runMigrations, resetDatabase } = require('../db/migrate');
const fragranceRepository = require('../repositories/fragranceRepository');
const collectionRepository = require('../repositories/collectionRepository');
const journalRepository = require('../repositories/journalRepository');
const retailerPriceRepository = require('../repositories/retailerPriceRepository');
const userRepository = require('../repositories/userRepository');
const { v4: uuidv4 } = require('uuid');

// Shared test user ID
let testUserId;

// Helper to create test fragrance
function createTestFragrance(overrides = {}) {
  return fragranceRepository.create({
    brand: 'Test Brand',
    name: 'Test Fragrance',
    concentration: 'EDP',
    ...overrides,
  });
}

// Reset database before all tests
beforeAll(async () => {
  resetDatabase();
  runMigrations();
  // Create a test user for foreign key references
  const user = await userRepository.create('test@example.com', 'password123', 'Test User');
  testUserId = user.id;
});

afterAll(() => {
  resetDatabase();
});

describe('Fragrance Repository', () => {
  const testFragrance = {
    brand: 'Test Brand',
    name: 'Test Fragrance',
    concentration: 'EDP',
    variant: 'Test Variant',
    releaseYear: 2023,
    topNotes: ['Bergamot', 'Lemon'],
    heartNotes: ['Rose', 'Jasmine'],
    baseNotes: ['Vanilla', 'Musk'],
    description: 'Test description',
    fragranticaUrl: 'https://fragrantica.com/test',
    fragranticaVerified: true,
    fragranticaVerificationDate: new Date().toISOString(),
    noteSourceLabel: 'Fragrantica',
    sourceUrls: ['https://fragrantica.com/test'],
    sourceRetrievedAt: new Date().toISOString(),
    seasons: ['spring', 'summer'],
    occasions: ['day', 'office'],
    weatherSuitability: ['warm'],
  };

  test('create and findById', () => {
    const created = fragranceRepository.create(testFragrance);
    expect(created.id).toBeDefined();
    expect(created.brand).toBe(testFragrance.brand);
    expect(created.topNotes).toEqual(testFragrance.topNotes);

    const found = fragranceRepository.findById(created.id);
    expect(found).toEqual(created);
  });

  test('findByBrandAndName', () => {
    const created = fragranceRepository.create(testFragrance);
    const found = fragranceRepository.findByBrandAndName('Test Brand', 'Test Fragrance', 'EDP');
    expect(found.id).toBe(created.id);
  });

  test('searchCandidates returns scored results', () => {
    // Create fragrances to search
    fragranceRepository.create({ ...testFragrance, name: 'Another Fragrance', concentration: 'EDT' });
    fragranceRepository.create({ ...testFragrance, name: 'Test Fragrance EDP', concentration: 'EDP' });
    const results = fragranceRepository.searchCandidates('Test Brand', 'Fragrance', 'EDP', null, 10);
    expect(results.length).toBeGreaterThan(0);
    expect(typeof results[0].relevance).toBe('number');
  });

  test('update modifies fields', () => {
    const created = fragranceRepository.create(testFragrance);
    const updated = fragranceRepository.update(created.id, { description: 'Updated description' });
    expect(updated.description).toBe('Updated description');
  });

  test('delete removes fragrance', () => {
    const created = fragranceRepository.create(testFragrance);
    const deleted = fragranceRepository.delete(created.id);
    expect(deleted).toBe(true);
    expect(fragranceRepository.findById(created.id)).toBeNull();
  });
});

describe('Collection Repository', () => {
  test('create collection record', () => {
    const fragrance = createTestFragrance();
    const collection = collectionRepository.create(testUserId, fragrance.id, 'wishlist');
    expect(collection.userId).toBe(testUserId);
    expect(collection.fragranceId).toBe(fragrance.id);
    expect(collection.status).toBe('wishlist');
    expect(collection.isFavourite).toBe(false);
  });

  test('prevents duplicate collection records', () => {
    const fragrance = createTestFragrance();
    collectionRepository.create(testUserId, fragrance.id, 'wishlist');
    expect(() => collectionRepository.create(testUserId, fragrance.id, 'owned'))
      .toThrow('already exists');
  });

  test('findByUserAndFragrance', () => {
    const fragrance = createTestFragrance();
    collectionRepository.create(testUserId, fragrance.id, 'wishlist');
    const found = collectionRepository.findByUserAndFragrance(testUserId, fragrance.id);
    expect(found).toBeDefined();
    expect(found.status).toBe('wishlist');
  });

  test('update status and favourite', () => {
    const fragrance = createTestFragrance();
    const collection = collectionRepository.create(testUserId, fragrance.id, 'wishlist');
    const updated = collectionRepository.update(collection.id, testUserId, { status: 'owned', isFavourite: true });
    expect(updated.status).toBe('owned');
    expect(updated.isFavourite).toBe(true);
  });

  test('delete removes collection', () => {
    const fragrance = createTestFragrance();
    const collection = collectionRepository.create(testUserId, fragrance.id, 'wishlist');
    const deleted = collectionRepository.delete(collection.id, testUserId);
    expect(deleted).toBe(true);
    expect(collectionRepository.findByUserAndFragrance(testUserId, fragrance.id)).toBeNull();
  });
});

describe('Journal Repository', () => {
  test('create journal entry', () => {
    const fragrance = createTestFragrance();
    const journal = journalRepository.create(testUserId, fragrance.id, {
      personalRating: 8.5,
      firstSprayImpression: 'Fresh citrus opening',
      sweetness: 3,
      freshness: 9,
      projection: 7,
      longevity: 8,
      wouldPurchase: true,
      wouldRecommend: true,
    });
    expect(journal.personalRating).toBe(8.5);
    expect(journal.firstSprayImpression).toBe('Fresh citrus opening');
  });

  test('prevents duplicate journal entries', () => {
    const fragrance = createTestFragrance();
    journalRepository.create(testUserId, fragrance.id, {});
    expect(() => journalRepository.create(testUserId, fragrance.id, {}))
      .toThrow('already exists');
  });

  test('findByUserAndFragrance', () => {
    const fragrance = createTestFragrance();
    journalRepository.create(testUserId, fragrance.id, { personalRating: 8.5 });
    const found = journalRepository.findByUserAndFragrance(testUserId, fragrance.id);
    expect(found.personalRating).toBe(8.5);
  });

  test('update journal fields', () => {
    const fragrance = createTestFragrance();
    const journal = journalRepository.create(testUserId, fragrance.id, { personalRating: 8.5 });
    const updated = journalRepository.update(journal.id, testUserId, {
      personalRating: 9,
      finalThoughts: 'Excellent fragrance',
    });
    expect(updated.personalRating).toBe(9);
    expect(updated.finalThoughts).toBe('Excellent fragrance');
  });

  test('delete removes journal', () => {
    const fragrance = createTestFragrance();
    const journal = journalRepository.create(testUserId, fragrance.id, { personalRating: 8.5 });
    const deleted = journalRepository.delete(journal.id, testUserId);
    expect(deleted).toBe(true);
    expect(journalRepository.findByUserAndFragrance(testUserId, fragrance.id)).toBeNull();
  });
});

describe('Retailer Price Repository', () => {
  let fragranceId;

  beforeAll(() => {
    const fragrance = createTestFragrance();
    fragranceId = fragrance.id;
  });

  test('create retailer price', () => {
    const price = retailerPriceRepository.create({
      fragranceId,
      retailer: 'Belvish',
      productVariant: 'Test Fragrance EDP 100ml',
      bottleSizeMl: 100,
      currency: 'INR',
      listedPrice: 850000,
      mrp: 950000,
      availability: 'in_stock',
      productUrl: 'https://belvish.com/test',
    });
    expect(price.retailer).toBe('Belvish');
    expect(price.listedPrice).toBe(850000);
  });

  test('upsert updates existing', () => {
    const updated = retailerPriceRepository.upsert({
      fragranceId,
      retailer: 'Belvish',
      productVariant: 'Test Fragrance EDP 100ml',
      bottleSizeMl: 100,
      listedPrice: 800000,
      availability: 'in_stock',
    });
    expect(updated.listedPrice).toBe(800000);
  });

  test('findByFragrance returns all prices', () => {
    const prices = retailerPriceRepository.findByFragrance(fragranceId);
    expect(prices.length).toBeGreaterThan(0);
  });

  test('price history tracked on upsert', () => {
    const prices = retailerPriceRepository.findByFragranceAndRetailer(fragranceId, 'Belvish');
    expect(prices.length).toBeGreaterThan(0);
    const history = retailerPriceRepository.getPriceHistory(prices[0].id);
    expect(history.length).toBeGreaterThanOrEqual(1);
  });
});

describe('User Repository', () => {
  test('create user with hashed password', async () => {
    const user = await userRepository.create('test2@example.com', 'password123', 'Test User');
    expect(user.email).toBe('test2@example.com');
    expect(user.displayName).toBe('Test User');
  });

  test('findByEmail returns user with password hash', () => {
    const user = userRepository.findByEmail('test@example.com');
    expect(user).toBeDefined();
    expect(user.passwordHash).toBeDefined();
  });

  test('verifyPassword works', async () => {
    const user = await userRepository.verifyPassword('test@example.com', 'password123');
    expect(user).toBeDefined();
    expect(user.email).toBe('test@example.com');
  });

  test('verifyPassword rejects wrong password', async () => {
    const user = await userRepository.verifyPassword('test@example.com', 'wrongpassword');
    expect(user).toBeNull();
  });

  test('prevents duplicate email', async () => {
    await expect(userRepository.create('test@example.com', 'password123'))
      .rejects.toThrow('already registered');
  });

  test('changePassword works', async () => {
    const user = userRepository.findByEmail('test@example.com');
    await userRepository.changePassword(user.id, 'password123', 'newpassword123');
    const verified = await userRepository.verifyPassword('test@example.com', 'newpassword123');
    expect(verified).toBeDefined();
  });
});
