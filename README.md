# Naira FX API — Project 2 (Backend)

A lightweight REST API that converts Nigerian Naira (NGN) to USD and GBP.  
Built with **Node.js + Express**. Pulls live rates from [open.er-api.com](https://open.er-api.com) (free, no signup).  
Deployable independently on Brimble as a standalone project.

---

## File Map

```
naira-fx-api/
├── src/
│   ├── index.js            # Express server entry point — starts the API, registers routes and middleware
│   ├── rateService.js      # Fetches rates from external API; 10-min in-memory cache
│   └── routes/
│       └── currency.js     # Route handlers for /rates, /convert/usd, /convert/gbp
├── .env.example            # Environment variable template
├── .gitignore
└── package.json
```

---

## API Endpoints

### `GET /`
Returns a directory of all available endpoints.

### `GET /health`
Health check — returns server status and uptime.
```json
{ "status": "ok", "uptime": 42.3, "timestamp": "..." }
```

### `GET /rates`
Returns current NGN exchange rates (used by Project 1).
```json
{
  "success": true,
  "data": {
    "NGN_USD": 0.00063,
    "NGN_GBP": 0.0005,
    "USD_NGN": 1587.5,
    "GBP_NGN": 1990.1,
    "fetchedAt": "2025-01-12T10:00:00Z",
    "cached": false
  }
}
```

### `GET /convert/usd?amount=50000`
Converts an NGN amount to USD.
```json
{
  "success": true,
  "data": { "NGN": 50000, "USD": 31.50, "rate": 0.00063 }
}
```

### `GET /convert/gbp?amount=50000`
Converts an NGN amount to GBP.
```json
{
  "success": true,
  "data": { "NGN": 50000, "GBP": 25.05, "rate": 0.0005 }
}
```

---

## Breakpoints (Stress Test Triggers)

Search for `BREAKPOINT` across the codebase to locate all test points.

| # | File | What it tests |
|---|------|---------------|
| 5 | `src/rateService.js` | External API unreachable → 503 response |
| 6 | `src/routes/currency.js` | Single-endpoint crash; others stay live |
| 7 | `src/index.js` | Server startup crash → Brimble deployment failure |

---

## Local Setup

### Prerequisites
- Node.js 18+

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env

# 3. Start the dev server (auto-restarts on file changes)
npm run dev

# 4. Test it
curl http://localhost:3001/health
curl http://localhost:3001/rates
curl "http://localhost:3001/convert/usd?amount=50000"
curl "http://localhost:3001/convert/gbp?amount=50000"
```

---

## Deploying to Brimble

1. Push this folder to a **separate GitHub repository** (e.g. `naira-fx-api`)
2. Log in to [brimble.io](https://brimble.io) → **New Project** → connect the repo
3. Brimble auto-detects Node.js
4. Set **Start Command** to: `npm start`
5. Under **Environment Variables**, add:
   ```
   PORT=3001
   EXCHANGE_API_BASE=https://open.er-api.com/v6/latest
   ```
6. Click **Deploy**
7. Copy your deployed URL (e.g. `https://naira-fx-api.brimble.app`)
8. Paste that URL into Project 1's `NAIRA_FX_API_URL` environment variable

---

## How It Works

- `index.js` starts Express and wires up middleware (CORS, logger, error handler)
- `rateService.js` calls `open.er-api.com` for fresh rates and caches the result in memory for 10 minutes — this avoids hitting the free API limit during testing
- `routes/currency.js` handles validation, calls the rate service, and formats the JSON response
- All errors return a consistent `{ success: false, error: "..." }` shape so the frontend always knows what to expect

---

## Free API Note

This project uses [open.er-api.com](https://open.er-api.com) — no API key needed.  
Rate: updated every 24 hours on the free tier. Good enough for stress testing.  
If you hit rate limits, the in-memory cache means your API keeps serving cached data for 10 minutes.
