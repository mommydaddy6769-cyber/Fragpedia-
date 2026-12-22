// API integration tests (PART 12.2, 12.3)
const request = require('supertest');
const app = require('../index');
const fragranceRepository = require('../repositories/fragranceRepository');
const userRepository = require('../repositories/userRepository');
const { runMigrations, resetDatabase } = require('../db/migrate');
const { v4: uuidv4 } = require('uuid');

// Reset database before all API tests
beforeAll(async () => {
  resetDatabase();
  runMigrations();
});

afterAll(() => {
  resetDatabase();
});

describe('Auth API', () => {
  test('POST /api/auth/register creates user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'api-test@example.com', password: 'password123', displayName: 'API Test' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  test('POST /api/auth/login returns token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'api-test@example.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  test('POST /api/auth/login rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'api-test@example.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me returns user with valid token', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'api-test@example.com', password: 'password123' });
    const token = login.body.data.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('api-test@example.com');
  });
});

describe('Fragrance API', () => {
  let authToken;
  let testFragranceId;

  beforeAll(async () => {
    // Create test user and login
    await userRepository.create('fragrance-test@example.com', 'password123');
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'fragrance-test@example.com', password: 'password123' });
    authToken = login.body.data.token;

    // Create test fragrance
    const fragrance = fragranceRepository.create({
      brand: 'Nishane',
      name: 'Hacivat',
      concentration: 'EDP',
      variant: null,
      releaseYear: 2017,
      topNotes: ['Pineapple', 'Bergamot', 'Grapefruit'],
      heartNotes: ['Jasmine', 'Patchouli'],
      baseNotes: ['Oakmoss', 'Woody Notes'],
      fragranticaUrl: 'https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html',
      fragranticaVerified: true,
      fragranticaVerificationDate: new Date().toISOString(),
      noteSourceLabel: 'Fragrantica',
      sourceUrls: ['https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html'],
      sourceRetrievedAt: new Date().toISOString(),
      seasons: ['spring', 'summer'],
      occasions: ['day', 'office'],
      weatherSuitability: ['warm'],
    });
    testFragranceId = fragrance.id;
  });

  test('POST /api/search-candidates finds candidates', async () => {
    const res = await request(app)
      .post('/api/search-candidates')
      .send({ query: 'Nishane Hacivat', limit: 5 });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.candidates.length).toBeGreaterThan(0);
    expect(res.body.data.candidates[0].brand).toBe('Nishane');
  });

  test('POST /api/search-candidates handles typos', async () => {
    const res = await request(app)
      .post('/api/search-candidates')
      .send({ query: 'Nishne Hacivat', limit: 5 });
    expect(res.status).toBe(200);
    // Should still find with fuzzy matching
  });

  test('POST /api/research-fragrance returns structured data', async () => {
    const res = await request(app)
      .post('/api/research-fragrance')
      .send({ brand: 'Nishane', name: 'Hacivat', concentration: 'EDP', forceRefresh: true });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.fragrance).toBeDefined();
    expect(res.body.data.fragrance.topNotes).toBeDefined();
  });

  test('GET /api/fragrances/:id returns fragrance', async () => {
    const res = await request(app)
      .get(`/api/fragrances/${testFragranceId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.fragrance.id).toBe(testFragranceId);
  });

  test('GET /api/fragrances/:id returns 404 for invalid ID', async () => {
    const res = await request(app)
      .get('/api/fragrances/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
  });
});

describe('Collection API', () => {
  let authToken;
  let testFragranceId;

  beforeAll(async () => {
    await userRepository.create('collection-test@example.com', 'password123');
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'collection-test@example.com', password: 'password123' });
    authToken = login.body.data.token;

    const fragrance = fragranceRepository.create({
      brand: 'Creed',
      name: 'Aventus',
      concentration: 'EDP',
    });
    testFragranceId = fragrance.id;
  });

  test('POST /api/collection adds to collection', async () => {
    const res = await request(app)
      .post('/api/collection')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ fragranceId: testFragranceId, status: 'wishlist' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.collection.status).toBe('wishlist');
  });

  test('GET /api/collection returns user collections', async () => {
    const res = await request(app)
      .get('/api/collection')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.collections.length).toBeGreaterThan(0);
  });

  test('PUT /api/collection/:id updates status', async () => {
    const list = await request(app)
      .get('/api/collection')
      .set('Authorization', `Bearer ${authToken}`);
    const collectionId = list.body.data.collections[0].id;

    const res = await request(app)
      .put(`/api/collection/${collectionId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'owned', isFavourite: true });
    expect(res.status).toBe(200);
    expect(res.body.data.collection.status).toBe('owned');
    expect(res.body.data.collection.isFavourite).toBe(true);
  });

  test('DELETE /api/collection/:id removes from collection', async () => {
    const list = await request(app)
      .get('/api/collection')
      .set('Authorization', `Bearer ${authToken}`);
    const collectionId = list.body.data.collections[0].id;

    const res = await request(app)
      .delete(`/api/collection/${collectionId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
  });
});

describe('Journal API', () => {
  let authToken;
  let testFragranceId;

  beforeAll(async () => {
    await userRepository.create('journal-test@example.com', 'password123');
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'journal-test@example.com', password: 'password123' });
    authToken = login.body.data.token;

    const fragrance = fragranceRepository.create({
      brand: 'Tom Ford',
      name: 'Tobacco Vanille',
      concentration: 'EDP',
    });
    testFragranceId = fragrance.id;
  });

  test('POST /api/journal creates entry', async () => {
    const res = await request(app)
      .post('/api/journal')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        fragranceId: testFragranceId,
        personalRating: 9,
        firstSprayImpression: 'Rich tobacco and vanilla',
        sweetness: 8,
        freshness: 2,
        projection: 9,
        longevity: 10,
        wouldPurchase: true,
        wouldRecommend: true,
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.journal.personalRating).toBe(9);
  });

  test('GET /api/journal returns user journals', async () => {
    const res = await request(app)
      .get('/api/journal')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.journals.length).toBeGreaterThan(0);
  });

  test('PUT /api/journal/:id updates entry', async () => {
    const list = await request(app)
      .get('/api/journal')
      .set('Authorization', `Bearer ${authToken}`);
    const journalId = list.body.data.journals[0].id;

    const res = await request(app)
      .put(`/api/journal/${journalId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ personalRating: 9.5, finalThoughts: 'Masterpiece' });
    expect(res.status).toBe(200);
    expect(res.body.data.journal.personalRating).toBe(9.5);
  });
});

describe('Comparison API', () => {
  let authToken;
  let fragranceIds;

  beforeAll(async () => {
    await userRepository.create('compare-test@example.com', 'password123');
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'compare-test@example.com', password: 'password123' });
    authToken = login.body.data.token;

    const f1 = fragranceRepository.create({ brand: 'Creed', name: 'Aventus', concentration: 'EDP', topNotes: ['Pineapple'], heartNotes: ['Birch'], baseNotes: ['Musk'] });
    const f2 = fragranceRepository.create({ brand: 'Armaf', name: 'Club de Nuit Intense', concentration: 'EDP', topNotes: ['Lemon'], heartNotes: ['Rose'], baseNotes: ['Vanilla'] });
    fragranceIds = [f1.id, f2.id];
  });

  test('POST /api/compare returns comparison data', async () => {
    const res = await request(app)
      .post('/api/compare')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ fragranceIds });
    expect(res.status).toBe(200);
    expect(res.body.data.fragrances.length).toBe(2);
    expect(res.body.data.fragrances[0].brand).toBe('Creed');
  });

  test('POST /api/compare validates minimum 2 fragrances', async () => {
    const res = await request(app)
      .post('/api/compare')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ fragranceIds: [fragranceIds[0]] });
    expect(res.status).toBe(400);
  });
});

describe('Export API', () => {
  let authToken;

  beforeAll(async () => {
    await userRepository.create('export-test@example.com', 'password123');
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'export-test@example.com', password: 'password123' });
    authToken = login.body.data.token;
  });

  test('GET /api/export/collection returns CSV', async () => {
    const res = await request(app)
      .get('/api/export/collection')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Fragrance ID');
  });

  test('GET /api/export/journal returns CSV', async () => {
    const res = await request(app)
      .get('/api/export/journal')
      .set('Authorization', `Bearer ${authToken}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('Personal Rating');
  });
});
