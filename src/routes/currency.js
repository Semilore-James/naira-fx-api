// src/routes/currency.js
// Defines the three REST endpoints:
//   GET /rates          — returns current NGN/USD and NGN/GBP rates
//   GET /convert/usd    — converts an NGN amount to USD
//   GET /convert/gbp    — converts an NGN amount to GBP
//
// All routes follow the same response shape:
//   { success: true, data: { ... } }  on success
//   { success: false, error: "..." }  on failure

import { Router } from 'express'
import { getRates } from '../rateService.js'

const router = Router()

// ── GET /rates ────────────────────────────────────────────────────────────────
// Returns the current raw exchange rates.
// Used by Project 1 (AfriTech News) to power the currency sidebar.
//
// Example response:
// {
//   "success": true,
//   "data": {
//     "NGN_USD": 0.00063,
//     "NGN_GBP": 0.0005,
//     "USD_NGN": 1587.5,
//     "GBP_NGN": 1990.1,
//     "fetchedAt": "2025-01-12T10:00:00Z",
//     "cached": false
//   }
// }
router.get('/rates', async (req, res) => {
  try {
    const rates = await getRates()
    res.json({ success: true, data: rates })
  } catch (err) {
    console.error('[/rates] Error:', err.message)
    res.status(503).json({
      success: false,
      error: 'Exchange rate service unavailable. Please try again shortly.',
      detail: err.message,
    })
  }
})

// ── GET /convert/usd?amount=5000 ─────────────────────────────────────────────
// Converts an NGN amount to USD.
// Query param: amount (number, required) — the NGN amount to convert
//
// Example: GET /convert/usd?amount=50000
// Response: { "success": true, "data": { "NGN": 50000, "USD": 31.50, "rate": 0.00063 } }
router.get('/convert/usd', async (req, res) => {
  const amount = parseFloat(req.query.amount)

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Query param "amount" must be a positive number. Example: /convert/usd?amount=5000',
    })
  }

  // ── BREAKPOINT #6: Crash a specific endpoint ─────────────────────────────
  // Uncomment to throw inside a live route handler.
  // Tests whether Express catches unhandled errors and whether Brimble
  // logs them. The /convert/gbp and /rates endpoints stay functional.
  //
  // throw new Error('[BREAKPOINT-6] Intentional crash in /convert/usd handler')
  // ──────────────────────────────────────────────────────────────────────────

  try {
    const rates = await getRates()
    const usd = parseFloat((amount * rates.NGN_USD).toFixed(6))

    res.json({
      success: true,
      data: {
        NGN: amount,
        USD: usd,
        rate: rates.NGN_USD,
        fetchedAt: rates.fetchedAt,
      },
    })
  } catch (err) {
    console.error('[/convert/usd] Error:', err.message)
    res.status(503).json({
      success: false,
      error: 'Could not complete conversion. Exchange rate service unavailable.',
      detail: err.message,
    })
  }
})

// ── GET /convert/gbp?amount=5000 ─────────────────────────────────────────────
// Converts an NGN amount to GBP.
// Query param: amount (number, required)
//
// Example: GET /convert/gbp?amount=50000
// Response: { "success": true, "data": { "NGN": 50000, "GBP": 25.05, "rate": 0.0005 } }
router.get('/convert/gbp', async (req, res) => {
  const amount = parseFloat(req.query.amount)

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Query param "amount" must be a positive number. Example: /convert/gbp?amount=5000',
    })
  }

  try {
    const rates = await getRates()
    const gbp = parseFloat((amount * rates.NGN_GBP).toFixed(6))

    res.json({
      success: true,
      data: {
        NGN: amount,
        GBP: gbp,
        rate: rates.NGN_GBP,
        fetchedAt: rates.fetchedAt,
      },
    })
  } catch (err) {
    console.error('[/convert/gbp] Error:', err.message)
    res.status(503).json({
      success: false,
      error: 'Could not complete conversion. Exchange rate service unavailable.',
      detail: err.message,
    })
  }
})

export default router
