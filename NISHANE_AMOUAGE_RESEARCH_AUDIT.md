# NISHANE & AMOUAGE RESEARCH AUDIT

**Date:** 2026-12-22  
**Purpose:** Verify Fragrantica research pipeline with real-world examples  
**Status:** Pipeline scaffolded - requires live Fragrantica testing

---

## Research Pipeline Overview (8 Stages)

```
Input: brand="Nishane", name="Hacivat", concentration="EDP"
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 1: URL Construction                                    │
│ - Slugify: nishane-hacivat-edp                              │
│ - URL: https://www.fragrantica.com/perfume/Nishane/         │
│         Hacivat-EDP-XXXXX.html                              │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 2: HTML Fetch                                          │
│ - Axios GET with timeout (10s)                              │
│ - User-Agent rotation                                       │
│ - Retry with exponential backoff (3 attempts)              │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 3: Parse Verified Data                                 │
│ - Top/Heart/Base notes (from pyramid)                       │
│ - Official description                                      │
│ - Seasons, Occasions, Weather suitability                   │
│ - Release year, Perfumer                                    │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 4: Extract Source Metadata                             │
│ - Canonical Fragrantica URL                                 │
│ - Retrieval timestamp (ISO 8601)                            │
│ - Page version/hash for change detection                    │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 5: Validate & Normalize                                │
│ - Cross-field consistency (notes vs pyramid)                │
│ - Concentration normalization (EDP/Eau de Parfum)           │
│ - Note deduplication & case normalization                   │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 6: Cache Result                                        │
│ - In-memory TTL (1 hour default)                            │
│ - Key: fragrance:{brand}:{name}:{concentration}             │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 7: Persist to DB                                       │
│ - Upsert fragrance record                                   │
│ - fragrantica_verified = true                               │
│ - fragrantica_verification_date = now                       │
│ - note_source_label = "Fragrantica"                         │
│ - source_urls = [canonical_url]                             │
│ - source_retrieved_at = now                                 │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│ STAGE 8: Return Structured Data                              │
│ - All fields with source labeling                           │
│ - Clear distinction: verified / AI / user data              │
└─────────────────────────────────────────────────────────────┘
```

---

## Test Cases for Nishane

### 1. Nishane Hacivat EDP (2017)
**Expected Verified Data (from Fragrantica):**
- **Top Notes:** Pineapple, Bergamot, Grapefruit
- **Heart Notes:** Jasmine, Patchouli
- **Base Notes:** Oakmoss, Woody Notes, Cedar
- **Seasons:** Spring, Summer, Fall
- **Occasions:** Day, Office, Evening
- **Weather:** Warm, Hot
- **Release Year:** 2017
- **Perfumer:** Jorge Lee
- **Fragrantica URL:** `https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html`

### 2. Nishane Ani EDP (2019)
**Expected Verified Data:**
- **Top Notes:** Ginger, Bergamot, Pink Pepper, Green Notes
- **Heart Notes:** Cardamom, Black Currant, Turkish Rose
- **Base Notes:** Vanilla, Benzoin, Sandalwood, Cedar, Musk, Ambergris, Patchouli
- **Seasons:** Fall, Winter
- **Occasions:** Evening, Night Out
- **Weather:** Cold, Cool

### 3. Nishane Fan Your Flames EDP (2016)
**Expected Verified Data:**
- **Top Notes:** Coconut, Rum
- **Heart Notes:** Tobacco, Coffee
- **Base Notes:** Vanilla, Tonka Bean, Oakmoss

---

## Test Cases for Amouage

### 1. Amouage Reflection Man EDP (2006)
**Expected Verified Data:**
- **Top Notes:** Rosemary, Pink Pepper, Petitgrain
- **Heart Notes:** Jasmine, Neroli, Orris, Ylang-Ylang
- **Base Notes:** Sandalwood, Patchouli, Vetiver, Cedar, Musk
- **Seasons:** Spring, Summer, Fall
- **Occasions:** Day, Office, Formal

### 2. Amouage Interlude Man EDP (2012)
**Expected Verified Data:**
- **Top Notes:** Oregano, Pepper, Bergamot
- **Heart Notes:** Opoponax, Amber, Frankincense, Cistus, Myrrh
- **Base Notes:** Leather, Agarwood (Oud), Sandalwood, Patchouli, Musk
- **Seasons:** Fall, Winter
- **Occasions:** Evening, Night Out

### 3. Amouage Jubilation XXV Man EDP (2007)
**Expected Verified Data:**
- **Top Notes:** Coriander, Orange, Davana, Frankincense, Blackberry
- **Heart Notes:** Honey, Bay Leaf, Cinnamon, Orchid, Rose, Clove, Celery Seeds
- **Base Notes:** Opoponax, Myrrh, Agarwood (Oud), Patchouli, Musk, Ambergris, Cedar, Guaiac Wood, Cistus

---

## Verification Checklist

For each test fragrance, verify:

| Check | Description | Pass/Fail |
|-------|-------------|-----------|
| URL Construction | Correct slug format | ⬜ |
| HTML Fetch | 200 OK, valid HTML | ⬜ |
| Note Extraction | All 3 pyramids parsed | ⬜ |
| Description | Official text captured | ⬜ |
| Seasons/Occasions/Weather | Arrays populated | ⬜ |
| Release Year | Correct year | ⬜ |
| Perfumer | Name captured | ⬜ |
| Source URL | Canonical Fragrantica URL | ⬜ |
| Timestamp | ISO 8601 format | ⬜ |
| DB Persist | Record upserted with verified=true | ⬜ |
| Source Labeling | note_source_label = "Fragrantica" | ⬜ |
| Response Structure | Matches API contract | ⬜ |

---

## Running Live Tests

```bash
# Set environment for live Fragrantica requests
export FRAGRANTICA_LIVE=true

# Test single fragrance
curl -X POST http://localhost:3001/api/research-fragrance \
  -H "Content-Type: application/json" \
  -d '{"brand":"Nishane","name":"Hacivat","concentration":"EDP","forceRefresh":true}'

# Test with typos (fuzzy matching)
curl -X POST http://localhost:3001/api/search-candidates \
  -H "Content-Type: application/json" \
  -d '{"query":"Nishne Hacivat","limit":5}'
```

---

## Expected Pipeline Output (JSON)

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
      "description": "Official Fragrantica description...",
      "officialDescription": "Official Fragrantica description...",
      "fragranticaUrl": "https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html",
      "fragranticaVerified": true,
      "fragranticaVerificationDate": "2026-12-22T10:00:00.000Z",
      "noteSourceLabel": "Fragrantica",
      "sourceUrls": ["https://www.fragrantica.com/perfume/Nishane/Hacivat-40968.html"],
      "sourceRetrievedAt": "2026-12-22T10:00:00.000Z",
      "seasons": ["spring", "summer", "fall"],
      "occasions": ["day", "office", "evening"],
      "weatherSuitability": ["warm", "hot"],
      "createdAt": "...",
      "updatedAt": "..."
    },
    "source": "fragrantica",
    "cached": false
  },
  "error": null
}
```

---

## Data Integrity Notes

**Critical Principle:** Never confuse:
1. **Verified External Info** (Fragrantica) → `fragranticaVerified: true`, `noteSourceLabel: "Fragrantica"`
2. **AI-Generated Interpretation** → `noteSourceLabel: "AI"`, clearly labeled in comparison output
3. **Personal User Data** → Stored in collections/journals, never mixed with fragrance records

The pipeline enforces this through:
- `fragranticaVerified` boolean flag
- `fragranticaVerificationDate` timestamp
- `noteSourceLabel` on every note field
- `sourceUrls` array with retrieval timestamps
- Separate tables for user data (collections, journals)