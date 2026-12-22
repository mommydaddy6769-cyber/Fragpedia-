// In-memory cache with TTL (PART 7.4: caching and deduplication)
const logger = require('../utils/logger');

class CacheService {
  constructor() {
    this.store = new Map();
    this.stats = { hits: 0, misses: 0, sets: 0, evictions: 0 };
  }

  /**
   * Get value if not expired
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      this.stats.misses++;
      this.stats.evictions++;
      return null;
    }

    this.stats.hits++;
    return entry.value;
  }

  /**
   * Set value with TTL
   */
  set(key, value, ttlMs = 300000) {
    const expiresAt = Date.now() + ttlMs;
    this.store.set(key, { value, expiresAt, createdAt: Date.now() });
    this.stats.sets++;

    // Prevent unbounded growth - simple eviction if over 10000 entries
    if (this.store.size > 10000) {
      this.evictOldest();
    }
  }

  /**
   * Delete key
   */
  delete(key) {
    return this.store.delete(key);
  }

  /**
   * Clear all entries
   */
  clear() {
    this.store.clear();
    this.stats = { hits: 0, misses: 0, sets: 0, evictions: 0 };
  }

  /**
   * Evict expired entries
   */
  evictExpired() {
    const now = Date.now();
    let evicted = 0;
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
        evicted++;
      }
    }
    this.stats.evictions += evicted;
    return evicted;
  }

  /**
   * Evict oldest entry (by createdAt)
   */
  evictOldest() {
    let oldestKey = null;
    let oldestTime = Infinity;
    for (const [key, entry] of this.store.entries()) {
      if (entry.createdAt < oldestTime) {
        oldestTime = entry.createdAt;
        oldestKey = key;
      }
    }
    if (oldestKey) {
      this.store.delete(oldestKey);
      this.stats.evictions++;
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const total = this.stats.hits + this.stats.misses;
    return {
      size: this.store.size,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate: total > 0 ? (this.stats.hits / total).toFixed(2) : 0,
      sets: this.stats.sets,
      evictions: this.stats.evictions,
    };
  }

  /**
   * Get keys matching pattern (for debugging)
   */
  getKeys(pattern) {
    const regex = pattern ? new RegExp(pattern) : null;
    const keys = [];
    for (const key of this.store.keys()) {
      if (!regex || regex.test(key)) keys.push(key);
    }
    return keys;
  }
}

const cacheService = new CacheService();

// Periodic cleanup
setInterval(() => {
  cacheService.evictExpired();
}, 60000); // Every minute

module.exports = cacheService;
