#!/usr/bin/env node
/**
 * Roadmap report → PDF. Prints the app's own report view
 * (/admin/roadmap/print, the same view "Export PDF" opens) to docs/reports/
 * with Playwright's chromium, the same pattern as scripts/report/feature-review-pdf.mjs.
 *
 *   npx vite --port 5661            # in another shell, with VITE_SITE_PASSWORD set
 *   SITE_PASSWORD=… node scripts/report/roadmap-pdf.mjs
 *
 * Env: BASE_URL (default http://localhost:5661), SITE_PASSWORD (the dev
 * server's site-lock password; written to the browser's storage, never
 * printed), OUT (default docs/reports/2026-12-10-roadmap.pdf), PNG_DIR (if
 * set, also writes a PNG of the pages listed in PNG_PAGES, default 1,3,5,
 * rendered from the PDF with pdftoppm when it is installed).
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const BASE = process.env.BASE_URL ?? 'http://localhost:5661'
const OUT = resolve(root, process.env.OUT ?? 'docs/reports/2026-12-10-roadmap.pdf')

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
await page.goto(`${BASE}/admin/roadmap/print`, { waitUntil: 'networkidle' })
await page.waitForSelector('[data-print-report]', { timeout: 30000 })
await page.evaluate(() => document.fonts.ready)
await page.emulateMedia({ media: 'print' })
mkdirSync(dirname(OUT), { recursive: true })
await page.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true })
await browser.close()

const pages = (readFileSync(OUT, 'latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
console.log(`Wrote ${OUT.replace(root + '/', '')} (${pages} pages)`)

if (process.env.PNG_DIR) {
  mkdirSync(process.env.PNG_DIR, { recursive: true })
  for (const n of (process.env.PNG_PAGES ?? '1,3,5').split(',')) {
    execFileSync('pdftoppm', ['-png', '-r', '70', '-f', n, '-l', n, '-singlefile', OUT, resolve(process.env.PNG_DIR, `rmpdf-page-${n}`)])
  }
}
