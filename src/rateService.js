// src/rateService.js
// Responsible for fetching NGN exchange rates from the public exchange API.
// Results are cached in memory for 10 minutes to avoid hammering the free API.
// This is the only file that talks to the external rate provider.

import fetch from 'node-fetch'

const EXCHANGE_API_BASE = process.env.EXCHANGE_API_BASE || 'https://open.er-api.com/v6/latest'

// ── BREAKPOINT #5: Break the upstream exchange API URL ───────────────────────
// Uncomment the line below to point at a dead URL.
// This tests the API's error handling and the 503 response the routes send back.
// Also lets you see if Brimble logs the fetch error in its dashboard.
//
// const EXCHANGE_API_BASE = 'https://exchange-api-that-does-not-exist.invalid/v6/latest'
// ─────────────────────────────────────────────────────────────────────────────

// Simple in-memory cache — resets on server restart
let cache = {
  rates: null,
  fetchedAt: null,
  TTL_MS: 10 * 60 * 1000, // 10 minutes
}

/**
 * Returns NGN exchange rates against USD and GBP.
 * Uses cached data if it's still fresh; otherwise fetches fresh data.
 * @returns {{ NGN_USD: number, NGN_GBP: number, fetchedAt: string, cached: boolean }}
 */
export async function getRates() {
  const now = Date.now()
  const isFresh = cache.rates && cache.fetchedAt && (now - cache.fetchedAt) < cache.TTL_MS

  if (isFresh) {
    return { ...cache.rates, cached: true }
  }

  // Fetch USD base rates (includes NGN)
  const res = await fetch(`${EXCHANGE_API_BASE}/USD`, {
    headers: { Accept: 'application/json' },
    timeout: 8000,
  })

  if (!res.ok) {
    throw new Error(`Exchange API returned status ${res.status}: ${res.statusText}`)
  }

  const data = await res.json()

  if (!data.rates?.NGN) {
    throw new Error('Exchange API response missing NGN rate')
  }

  // NGN/USD: how many NGN per 1 USD
  const NGN_per_USD = data.rates.NGN
  // NGN/GBP: cross-rate via GBP/USD
  const GBP_per_USD = data.rates.GBP
  const NGN_per_GBP = NGN_per_USD / GBP_per_USD

  const rates = {
    NGN_USD: parseFloat((1 / NGN_per_USD).toFixed(8)),  // 1 NGN in USD
    NGN_GBP: parseFloat((1 / NGN_per_GBP).toFixed(8)),  // 1 NGN in GBP
    USD_NGN: parseFloat(NGN_per_USD.toFixed(4)),         // 1 USD in NGN
    GBP_NGN: parseFloat(NGN_per_GBP.toFixed(4)),         // 1 GBP in NGN
    fetchedAt: new Date().toISOString(),
    cached: false,
  }

  // Update cache
  cache.rates = rates
  cache.fetchedAt = now

  return rates
}
