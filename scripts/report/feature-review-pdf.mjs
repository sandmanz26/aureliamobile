#!/usr/bin/env node
/**
 * Feature review report → PDF. Prints the app's own report view
 * (/admin/feature-review/print, the same view "Export PDF" opens) to
 * docs/reports/ with Playwright's chromium, the same pattern as the AKP 2.1
 * report build.
 *
 *   npx vite --port 5631            # in another shell, with VITE_SITE_PASSWORD set
 *   SITE_PASSWORD=… node scripts/report/feature-review-pdf.mjs
 *
 * Env: BASE_URL (default http://localhost:5631), SITE_PASSWORD (the dev
 * server's site-lock password; written to the browser's storage, never
 * printed), OUT (default docs/reports/2026-12-10-feature-review.pdf).
 */
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const BASE = process.env.BASE_URL ?? 'http://localhost:5631'
const OUT = resolve(root, process.env.OUT ?? 'docs/reports/2026-12-10-feature-review.pdf')

let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch {
  ;({ chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs'))
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1000, height: 1400 } })
const pass = process.env.SITE_PASSWORD ?? ''
await page.addInitScript((p) => {
  try {
    if (p) localStorage.setItem('aurelia.site.unlocked', p)
  } catch {
    /* storage refused: the lock shows and the wait below fails loudly */
  }
}, pass)
await page.goto(`${BASE}/admin/feature-review/print`, { waitUntil: 'networkidle' })
await page.waitForSelector('[data-print-report]', { timeout: 30000 })
await page.evaluate(() => document.fonts.ready)
await page.emulateMedia({ media: 'print' })
mkdirSync(dirname(OUT), { recursive: true })
await page.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true })
await browser.close()
console.log(`Wrote ${OUT.replace(root + '/', '')}`)
