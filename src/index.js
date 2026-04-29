// src/index.js
// Entry point for the Naira FX API (Project 2).
// Starts an Express server, registers all routes, and adds global error handling.
// Brimble reads the PORT environment variable automatically.

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import currencyRoutes from './routes/currency.js'

const app = express()
const PORT = process.env.PORT || 3001

// ── BREAKPOINT #7: Crash the server at startup ────────────────────────────────
// Uncomment the line below to make the server exit immediately on start.
// Tests Brimble's behaviour when a deployment starts but the process crashes.
// Expected: Brimble should mark the deployment as failed and keep the previous
// deployment live. Check if the dashboard shows an exit code.
//
// process.exit(1) // [BREAKPOINT-7] Intentional startup crash
// ─────────────────────────────────────────────────────────────────────────────

// ── Middleware ────────────────────────────────────────────────────────────────

// CORS — allow requests from any origin (required for Project 1 to call this API)
// In a real production app you'd restrict this to your frontend domain.
app.use(cors({
  origin: '*',
  methods: ['GET'],
  allowedHeaders: ['Content-Type'],
}))

// Parse JSON bodies (not required for GET-only API, but good practice)
app.use(express.json())

// Request logger — logs every incoming request with method, path, and timestamp
app.use((req, res, next) => {
  const ts = new Date().toISOString()
  console.log(`[${ts}] ${req.method} ${req.path}`)
  next()
})

// ── Routes ────────────────────────────────────────────────────────────────────

// Health check — Brimble (and any uptime monitor) can ping this
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'naira-fx-api',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
})

// Root info endpoint — describes the API for anyone who visits the base URL
app.get('/', (req, res) => {
  res.json({
    name: 'Naira FX API',
    version: '1.0.0',
    description: 'NGN currency conversion API. Part of the Brimble stress test suite.',
    endpoints: {
      'GET /rates': 'Current NGN/USD and NGN/GBP rates',
      'GET /convert/usd?amount=5000': 'Convert NGN to USD',
      'GET /convert/gbp?amount=5000': 'Convert NGN to GBP',
      'GET /health': 'Health check',
    },
  })
})

// Currency endpoints (defined in src/routes/currency.js)
app.use('/', currencyRoutes)

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.path}`,
    hint: 'Valid routes: GET /rates, GET /convert/usd, GET /convert/gbp, GET /health',
  })
})

// ── Global error handler ──────────────────────────────────────────────────────
// Catches any unhandled errors thrown in route handlers
app.use((err, req, res, next) => {
  console.error('[UNHANDLED ERROR]', err.message, err.stack)
  res.status(500).json({
    success: false,
    error: 'An unexpected server error occurred.',
    detail: err.message,
  })
})

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[naira-fx-api] Server running on port ${PORT}`)
  console.log(`[naira-fx-api] Health check: http://localhost:${PORT}/health`)
  console.log(`[naira-fx-api] Rates:        http://localhost:${PORT}/rates`)
})
