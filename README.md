# Fragpedia 2 Backend

> **Olfactory Publication & Personal Archive** — A fragrance encyclopedia, research platform, and personal fragrance management system.

[![Node.js](https://img.shields.io/badge/Node.js-22+-green)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-black)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-blue)](https://github.com/WiseLibs/better-sqlite3)
[![Tests](https://img.shields.io/badge/Tests-58%20passing-brightgreen)](#testing)
[![License](https://img.shields.io/badge/License-ISC-yellow)](LICENSE)

---

## Features

### 🔍 Fragrance Research
- **Fragrantica Integration** — 8-stage verified data pipeline (notes, descriptions, seasons, occasions, weather)
- **Fuzzy Search** — Levenshtein distance + token similarity for typo-tolerant matching
- **Relevance Scoring** — Brand/name/concentration/variant weighted ranking
- **Source Integrity** — Every field tagged: Fragrantica / AI / User — never confused

### 👤 Personal Archive
- **Four-Status Collections** — Wishlist / Owned / Tested / Sampled with favourites & ratings
- **Four-Stage Journal** — First spray → Dry down → Final thoughts → Purchase intent
- **Multi-Fragrance Comparison** — Side-by-side with AI-generated summaries
- **CSV Export** — Collection & journal data portable

### 🛒 Price Tracking (India)
- **8 Retailers** — Nykaa, Purplle, FragranceNet India, ScentKart, PerfumeBooth, ThePerfumeShop, FragranceX India, Amazon India
- **Price History** — Track changes over time
- **Availability Monitoring** — In stock / sold out / unavailable

### 🔐 Authentication & Security
- **JWT Authentication** — Secure, stateless auth
- **bcrypt (12 rounds)** — Industry-standard password hashing
- **Rate Limiting** — 200 req/15min per IP
- **Helmet + CORS** — Security headers configured

### 🏗️ Architecture
- **Repository Pattern** — Clean data access layer
- **Service Layer** — Business logic separated from HTTP
- **Middleware Pipeline** — Validation, auth, logging, errors
- **SQLite (WAL mode)** — Zero-config, production-ready
- **In-Memory TTL Cache** — Fast repeated lookups

---

## Quick Start

### Prerequisites
- Node.js 22+
- npm 10+

### Installation

```bash
# Clone and enter directory
git clone <repo-url> fragpedia-backend
cd fragpedia-backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Run migrations
npm run migrate

# Start development server
npm run dev
```

Server runs at `http://localhost:3001`

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Environment mode |
| `PORT` | `3001` | Server port |
| `DB_PATH` | `./data/fragpedia.db` | SQLite database path |
| `JWT_SECRET` | **required in prod** | JWT signing secret |
| `JWT_EXPIRES_IN` | `7d` | Token expiry |
| `BCRYPT_ROUNDS` | `12` | Password hash rounds |
| `AI_PROVIDER` | `disabled` | `anthropic` \| `openai` \| `disabled` |
| `AI_API_KEY` | | API key for AI provider |
| `AI_MODEL` | `claude-3-haiku-20240307` | Model name |
| `AI_TIMEOUT_MS` | `30000` | AI request timeout |
| `CACHE_TTL_SECONDS` | `3600` | Cache TTL (1 hour) |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (15 min) |
| `RATE_LIMIT_MAX` | `200` | Max requests per window |
| `FRAGRANTICA_BASE_URL` | `https://www.fragrantica.com` | Fragrantica base URL |
| `LOG_LEVEL` | `info` | Log level |

---

## Testing

```bash
# Run all tests (58 tests)
npm test

# Run specific test suites
npm test -- src/__tests__/utils.test.js
npm test -- src/__tests__/repositories.test.js
npm test -- src/__tests__/api.test.js

# Watch mode
npm run test:watch
```

**Test Coverage:**
- **13 Unit Tests** — Normalization, Levenshtein, token similarity
- **25 Repository Tests** — All 5 repositories (CRUD, search, relationships)
- **20 API Tests** — All 7 route groups (auth, fragrance, collection, journal, compare, retailer, export)

---

## API Documentation

See [BACKEND_API_DOCUMENTATION.md](BACKEND_API_DOCUMENTATION.md) for complete endpoint specifications, request/response formats, and example workflows.

### Quick Reference

| Category | Endpoints |
|----------|-----------|
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| **Fragrance** | `POST /search-candidates`, `POST /research-fragrance`, `GET /fragrances`, `GET /fragrances/:id` |
| **Collection** | `POST /collection`, `GET /collection`, `PUT /collection/:id`, `DELETE /collection/:id` |
| **Journal** | `POST /journal`, `GET /journal`, `PUT /journal/:id`, `DELETE /journal/:id` |
| **Compare** | `POST /compare` |
| **Retailer** | `POST /retailer/price`, `GET /retailer/prices/:id`, `POST /retailer/research`, `GET /retailer/history/:id` |
| **Export** | `GET /export/collection`, `GET /export/journal` |

---

## Project Structure

```
src/
├── config/           # Configuration & database
├── db/               # Schema & migrations
├── middleware/       # Auth, validation, logging, errors
├── repositories/     # Data access layer (5 repos)
├── routes/           # API endpoints (7 route groups)
├── services/         # Business logic (6 services)
├── utils/            # Normalization, levenshtein, logger, CSV
├── __tests__/        # Unit + integration tests (58 tests)
└── index.js          # Express app entry point
```

---

## Data Integrity Principles

> **Core Philosophy:** Never confuse verified external information, AI-generated interpretation, and personal user data.

- **Fragrantica Verified** → `fragranticaVerified: true`, `noteSourceLabel: "Fragrantica"`
- **AI Generated** → `noteSourceLabel: "AI"`, clearly labeled in comparison output
- **User Personal** → Stored in `collections` / `journals` tables, never mixed with fragrance records

---

## Development

### Database Commands

```bash
# Run migrations
npm run migrate

# Reset database (drop all tables + re-run migrations)
npm run migrate:reset
```

### Adding a Migration

1. Create `src/db/migrations/002_migration_name.sql`
2. Add migration to `migrate.js` MIGRATIONS array
3. Run `npm run migrate`

---

## Production Deployment

### Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Generate strong `JWT_SECRET` (32+ chars)
- [ ] Configure `AI_PROVIDER` and `AI_API_KEY` if using AI
- [ ] Use PostgreSQL for production (update `db.js`)
- [ ] Set up reverse proxy (nginx) with HTTPS
- [ ] Configure process manager (PM2)
- [ ] Set up log rotation
- [ ] Configure database backups
- [ ] Run `npm run migrate` on deploy

### Docker (Example)

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run migrate
EXPOSE 3001
CMD ["npm", "start"]
```

---

## Roadmap

- [ ] Live Fragrantica scraping (currently scaffolded)
- [ ] Retailer price scrapers (8 retailers scaffolded)
- [ ] AI comparison summaries (provider configured, needs API key)
- [ ] PostgreSQL support for production
- [ ] Fragrance image storage
- [ ] Price drop notifications (webhooks/email)
- [ ] Admin panel for data quality
- [ ] OpenAPI/Swagger documentation

---

## License

ISC License — See [LICENSE](LICENSE) for details.

---

## Acknowledgments

- **Fragrantica** — Fragrance data source (used respectfully per robots.txt)
- **Indian Retailers** — Price tracking targets
- **Open Source** — Built on Express, better-sqlite3, and the Node.js ecosystem