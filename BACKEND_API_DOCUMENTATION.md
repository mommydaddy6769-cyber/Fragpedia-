# FRAGPEDIA 2 BACKEND - API DOCUMENTATION

**Version:** 1.0.0  
**Base URL:** `http://localhost:3001/api` (development)  
**Authentication:** JWT Bearer Token (where required)

---

## Authentication

All authenticated endpoints require the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

Tokens expire in 7 days (configurable via `JWT_EXPIRES_IN`).

---

## Error Response Format

All errors follow a consistent structure:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description",
    "details": []  // Optional: validation error details
  }
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Validation Error
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found
- `409` - Conflict (duplicate)
- `429` - Rate Limited
- `500` - Internal Server Error
- `503` - Service Unavailable (Fragrantica/AI)

---

## Endpoints

### 1. Authentication

#### Register User
```
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "displayName": "John Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "displayName": "John Doe",
      "createdAt": "2026-12-22T10:00:00.000Z",
      "updatedAt": "2026-12-22T10:00:00.000Z"
    },
    "token": "jwt_token_here"
  },
  "error": null
}
```

#### Login
```
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "displayName": "..." },
    "token": "jwt_token_here"
  },
  "error": null
}
```

#### Get Current User
```
GET /auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "displayName": "...", "createdAt": "...", "updatedAt": "..." }
  },
  "error": null
}
```

---

### 2. Fragrance Search & Research

#### Search Candidates (Fuzzy Match)
```
POST /search-candidates
```

**Request Body:**
```json
{
  "query": "Nishane Hacivat",
  "limit": 10
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "candidates": [
      {
        "id": "uuid",
        "brand": "Nishane",
        "name": "Hacivat",
        "concentration": "EDP",
        "variant": null,
        "releaseYear": 2017,
        "topNotes": ["Pineapple", "Bergamot"],
        "heartNotes": ["Jasmine"],
        "baseNotes": ["Oakmoss"],
        "fragranticaVerified": true,
        "fragranticaVerificationDate": "2026-12-22T10:00:00.000Z",
        "relevance": 10
      }
    ],
    "criteria": { "brand": "Nishane", "name": "Hacivat" },
    "query": "Nishane Hacivat"
  },
  "error": null
}
```

#### Research Fragrance (Fragrantica Pipeline)
```
POST /research-fragrance
```

**Request Body:**
```json
{
  "brand": "Nishane",
  "name": "Hacivat",
  "concentration": "EDP",
  "variant": null,
  "forceRefresh": false
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "fragrance": {
      "id": "uuid",
      "brand": "Nishane",
      "name": "Hacivat",
      "concentration": "EDP",
      "variant": null,
      "releaseYear": 2017,
      "topNotes": ["Pineapple", "Bergamot", "Grapefruit"],
      "heartNotes": ["Jasmine", "Patchouli"],
      "baseNotes": ["Oakmoss", "Woody Notes", "Cedar"],
      "description": "Official description...",
      "officialDescription": "Official description...",
      "fragranticaUrl": "https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html",
      "fragranticaVerified": true,
      "fragranticaVerificationDate": "2026-12-22T10:00:00.000Z",
      "noteSourceLabel": "Fragrantica",
      "sourceUrls": ["https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html"],
      "sourceRetrievedAt": "2026-12-22T10:00:00.000Z",
      "seasons": ["spring", "summer", "fall"],
      "occasions": ["day", "office", "evening"],
      "weatherSuitability": ["warm", "hot"]
    },
    "source": "fragrantica",
    "cached": false
  },
  "error": null
}
```

**Response (503 - Fragrantica unavailable):**
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "FRAGRANTICA_UNAVAILABLE",
    "message": "Fragrantica research temporarily unavailable",
    "retryAfter": 60
  }
}
```

#### Get Fragrance by ID
```
GET /fragrances/:id
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "fragrance": { ... }
  },
  "error": null
}
```

#### List Fragrances
```
GET /fragrances?q=search&limit=20&offset=0
```

**Query Parameters:**
- `q` (optional) - Search term
- `limit` (optional, default 20, max 100)
- `offset` (optional, default 0)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "fragrances": [...],
    "total": 150,
    "limit": 20,
    "offset": 0
  },
  "error": null
}
```

---

### 3. Collection Management

**Status Values:** `wishlist` | `owned` | `tested` | `sampled`

#### Add to Collection
```
POST /collection
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fragranceId": "uuid",
  "status": "wishlist"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "collection": {
      "id": "uuid",
      "userId": "uuid",
      "fragranceId": "uuid",
      "status": "wishlist",
      "isFavourite": false,
      "personalRating": null,
      "createdAt": "2026-12-22T10:00:00.000Z",
      "updatedAt": "2026-12-22T10:00:00.000Z",
      "fragrance": { "brand": "...", "name": "...", "concentration": "..." }
    }
  },
  "error": null
}
```

#### List User Collections
```
GET /collection
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "collections": [
      {
        "id": "uuid",
        "status": "wishlist",
        "isFavourite": true,
        "personalRating": 9,
        "createdAt": "...",
        "fragrance": { "id": "...", "brand": "...", "name": "...", "concentration": "..." }
      }
    ]
  },
  "error": null
}
```

#### Update Collection Entry
```
PUT /collection/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "owned",
  "isFavourite": true,
  "personalRating": 9.5,
  "purchasePrice": 150.00,
  "purchaseDate": "2026-01-15",
  "purchaseRetailer": "Nykaa",
  "bottleSizeMl": 50,
  "notes": "Birthday gift"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { "collection": { ...updated... } },
  "error": null
}
```

#### Delete Collection Entry
```
DELETE /collection/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": { "deleted": true },
  "error": null
}
```

---

### 4. Four-Stage Personal Journal

**Stages:**
1. `firstSprayImpression` + `sweetness` + `freshness` + `projection` + `longevity`
2. `dryDownExperience` + `overallFeeling`
3. `finalThoughts` + `bestOccasionForMe` + `bestWeatherForMe` + `whatILiked` + `whatIDisliked`
4. `wouldPurchase` + `wouldRecommend` + `personalNotes` + `reviewDate`

#### Create Journal Entry
```
POST /journal
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fragranceId": "uuid",
  "personalRating": 9,
  "firstSprayImpression": "Rich tobacco and vanilla opening",
  "sweetness": 8,
  "freshness": 2,
  "projection": 9,
  "longevity": 10,
  "wouldPurchase": true,
  "wouldRecommend": true
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "journal": {
      "id": "uuid",
      "userId": "uuid",
      "fragranceId": "uuid",
      "personalRating": 9,
      "firstSprayImpression": "Rich tobacco and vanilla opening",
      "sweetness": 8,
      "freshness": 2,
      "projection": 9,
      "longevity": 10,
      "wouldPurchase": true,
      "wouldRecommend": true,
      "createdAt": "2026-12-22T10:00:00.000Z",
      "updatedAt": "2026-12-22T10:00:00.000Z",
      "fragrance": { "brand": "...", "name": "...", "concentration": "..." }
    }
  },
  "error": null
}
```

#### List User Journals
```
GET /journal
Authorization: Bearer <token>
```

#### Update Journal Entry
```
PUT /journal/:id
Authorization: Bearer <token>
```

#### Delete Journal Entry
```
DELETE /journal/:id
Authorization: Bearer <token>
```

---

### 5. Fragrance Comparison

```
POST /compare
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fragranceIds": ["uuid1", "uuid2", "uuid3"]
}
```

**Constraints:** 2-10 fragrance IDs

**Response (200):**
```json
{
  "success": true,
  "data": {
    "fragrances": [
      {
        "id": "uuid1",
        "brand": "Creed",
        "name": "Aventus",
        "concentration": "EDP",
        "topNotes": ["Pineapple"],
        "heartNotes": ["Birch"],
        "baseNotes": ["Musk"],
        "fragranticaVerified": true,
        "noteSourceLabel": "Fragrantica"
      },
      { ... }
    ],
    "aiComparison": "AI-generated comparison summary (if AI enabled)",
    "comparedAt": "2026-12-22T10:00:00.000Z"
  },
  "error": null
}
```

---

### 6. Retailer Price Tracking

**Supported Retailers (8):** Nykaa, Purplle, FragranceNet India, ScentKart, PerfumeBooth, ThePerfumeShop, FragranceX India, Amazon India

#### Record Price
```
POST /retailer/price
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fragranceId": "uuid",
  "retailer": "Nykaa",
  "productVariant": "50ml",
  "bottleSizeMl": 50,
  "listedPrice": 4500,
  "mrp": 5000,
  "availability": "in_stock",
  "productUrl": "https://nykaa.com/..."
}
```

**Availability Values:** `in_stock` | `sold_out` | `unavailable` | `not_checked` | `not_found`

#### Get Prices for Fragrance
```
GET /retailer/prices/:fragranceId
```

#### Research Prices Across Retailers
```
POST /retailer/research
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fragranceId": "uuid",
  "forceRefresh": false
}
```

#### Get Price History
```
GET /retailer/history/:fragranceId
```

---

### 7. CSV Export

#### Export Collection
```
GET /export/collection
Authorization: Bearer <token>
```

**Response:** `text/csv` with headers:
```
Fragrance ID,Brand,Name,Concentration,Variant,Status,Is Favourite,Personal Rating,Purchase Price,Purchase Date,Purchase Retailer,Bottle Size (ml),Notes,Created At,Fragrantica URL
```

#### Export Journal
```
GET /export/journal
Authorization: Bearer <token>
```

**Response:** `text/csv` with headers:
```
Fragrance ID,Brand,Name,Concentration,Personal Rating,First Spray Impression,Dry Down Experience,Overall Feeling,Final Thoughts,Sweetness,Freshness,Projection,Longevity,Best Occasion,Best Weather,What I Liked,What I Disliked,Would Purchase,Would Recommend,Personal Notes,Review Date,Created At,Updated At
```

---

### 8. Health Check

```
GET /health
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2026-12-22T10:00:00.000Z"
  },
  "error": null
}
```

---

## Data Source Labeling

Every fragrance field includes source metadata:

| Field | Description |
|-------|-------------|
| `fragranticaVerified` | Boolean - verified from Fragrantica |
| `fragranticaVerificationDate` | ISO timestamp of verification |
| `noteSourceLabel` | "Fragrantica" \| "User" \| "AI" |
| `sourceUrls` | Array of source URLs |
| `sourceRetrievedAt` | ISO timestamp of retrieval |

**AI-generated content** (comparison summaries) is clearly labeled and never mixed with verified data.

---

## Rate Limiting

- **Window:** 15 minutes
- **Max Requests:** 200 per IP
- **Headers:** `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## Example Workflow

```bash
# 1. Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","displayName":"User"}'

# 2. Login (save token)
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' | jq -r .data.token)

# 3. Search for fragrance
curl -X POST http://localhost:3001/api/search-candidates \
  -H "Content-Type: application/json" \
  -d '{"query":"Nishane Hacivat"}'

# 4. Research full details
curl -X POST http://localhost:3001/api/research-fragrance \
  -H "Content-Type: application/json" \
  -d '{"brand":"Nishane","name":"Hacivat","concentration":"EDP"}'

# 5. Add to collection
curl -X POST http://localhost:3001/api/collection \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fragranceId":"<uuid>","status":"wishlist"}'

# 6. Create journal entry
curl -X POST http://localhost:3001/api/journal \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fragranceId":"<uuid>","personalRating":9,"firstSprayImpression":"Amazing!"}'

# 7. Compare fragrances
curl -X POST http://localhost:3001/api/compare \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"fragranceIds":["<uuid1>","<uuid2>"]}'

# 8. Export collection as CSV
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/export/collection > my_collection.csv
```