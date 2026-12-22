-- Fragpedia 2 Database Schema
-- PART 8.2-8.5: Fragrance, Collection, Journal, Retailer Price records
-- Safe migrations: versioned, idempotent where possible

-- Migration tracking
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Users (PART 11.1: authentication)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,                 -- UUID
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Fragrances (shared, verified external information) - PART 8.2
CREATE TABLE IF NOT EXISTS fragrances (
  id TEXT PRIMARY KEY,                 -- UUID
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  concentration TEXT,                  -- EDT, EDP, Extrait, Parfum, Cologne, EDC
  variant TEXT,                        -- flanker/variant name
  release_year INTEGER,
  top_notes TEXT,                      -- JSON array
  heart_notes TEXT,                    -- JSON array
  base_notes TEXT,                     -- JSON array
  description TEXT,                    -- AI-generated interpretation (clearly labeled)
  official_description TEXT,           -- from brand website
  fragrantica_url TEXT,
  fragrantica_verified INTEGER NOT NULL DEFAULT 0,  -- 0/1
  fragrantica_verification_date TEXT,
  note_source_label TEXT,              -- e.g., "Fragrantica", "Brand Official"
  source_urls TEXT,                    -- JSON array of source URLs
  source_retrieved_at TEXT,
  seasons TEXT,                        -- JSON array: spring, summer, autumn, winter
  occasions TEXT,                      -- JSON array: day, night, office, romantic, etc.
  weather_suitability TEXT,            -- JSON array: warm, cool, humid, dry
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_fragrances_brand ON fragrances(brand);
CREATE INDEX IF NOT EXISTS idx_fragrances_name ON fragrances(name);
CREATE INDEX IF NOT EXISTS idx_fragrances_brand_name ON fragrances(brand, name);
CREATE INDEX IF NOT EXISTS idx_fragrances_concentration ON fragrances(concentration);

-- Personal Collection Records (PART 8.3)
CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY,                 -- UUID
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fragrance_id TEXT NOT NULL REFERENCES fragrances(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('wishlist', 'owned', 'tested', 'sampled')),
  is_favourite INTEGER NOT NULL DEFAULT 0,
  date_added TEXT NOT NULL DEFAULT (datetime('now')),
  last_updated TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, fragrance_id)        -- Prevent duplicate records per user
);

CREATE INDEX IF NOT EXISTS idx_collections_user ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collections_user_status ON collections(user_id, status);
CREATE INDEX IF NOT EXISTS idx_collections_fragrance ON collections(fragrance_id);

-- Personal Journal Records (PART 8.4)
CREATE TABLE IF NOT EXISTS journals (
  id TEXT PRIMARY KEY,                 -- UUID
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  fragrance_id TEXT NOT NULL REFERENCES fragrances(id) ON DELETE CASCADE,
  personal_rating REAL CHECK (personal_rating >= 0 AND personal_rating <= 10),
  first_spray_impression TEXT,
  dry_down_experience TEXT,
  overall_feeling TEXT,
  final_thoughts TEXT,
  sweetness INTEGER CHECK (sweetness >= 1 AND sweetness <= 10),
  freshness INTEGER CHECK (freshness >= 1 AND freshness <= 10),
  projection INTEGER CHECK (projection >= 1 AND projection <= 10),
  longevity INTEGER CHECK (longevity >= 1 AND longevity <= 10),
  best_occasion_for_me TEXT,
  best_weather_for_me TEXT,
  what_i_liked TEXT,
  what_i_disliked TEXT,
  would_purchase INTEGER CHECK (would_purchase IN (0, 1)),
  would_recommend INTEGER CHECK (would_recommend IN (0, 1)),
  personal_notes TEXT,
  review_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, fragrance_id)        -- One journal entry per user per fragrance
);

CREATE INDEX IF NOT EXISTS idx_journals_user ON journals(user_id);
CREATE INDEX IF NOT EXISTS idx_journals_fragrance ON journals(fragrance_id);
CREATE INDEX IF NOT EXISTS idx_journals_user_fragrance ON journals(user_id, fragrance_id);

-- Retailer Price Records (PART 8.5, PART 9)
CREATE TABLE IF NOT EXISTS retailer_prices (
  id TEXT PRIMARY KEY,                 -- UUID
  fragrance_id TEXT NOT NULL REFERENCES fragrances(id) ON DELETE CASCADE,
  retailer TEXT NOT NULL,              -- Belvish, Perfume Palace, Myntra, etc.
  product_variant TEXT NOT NULL,       -- Exact product name as listed
  bottle_size_ml INTEGER NOT NULL,     -- e.g., 50, 100
  currency TEXT NOT NULL DEFAULT 'INR',
  listed_price INTEGER NOT NULL,       -- Price in smallest currency unit (paise for INR)
  mrp INTEGER,                         -- MRP in smallest currency unit
  availability TEXT NOT NULL CHECK (availability IN ('in_stock', 'sold_out', 'unavailable', 'not_checked', 'not_found')),
  product_url TEXT,
  last_checked TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_retailer_prices_fragrance ON retailer_prices(fragrance_id);
CREATE INDEX IF NOT EXISTS idx_retailer_prices_retailer ON retailer_prices(retailer);
CREATE INDEX IF NOT EXISTS idx_retailer_prices_fragrance_retailer ON retailer_prices(fragrance_id, retailer);

-- Price history (optional, for tracking over time)
CREATE TABLE IF NOT EXISTS retailer_price_history (
  id TEXT PRIMARY KEY,
  retailer_price_id TEXT NOT NULL REFERENCES retailer_prices(id) ON DELETE CASCADE,
  listed_price INTEGER NOT NULL,
  availability TEXT NOT NULL,
  checked_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_price_history_retailer_price ON retailer_price_history(retailer_price_id);
