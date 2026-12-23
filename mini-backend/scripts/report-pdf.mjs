#!/usr/bin/env node
// npm run mb:report-pdf — renders mini-backend/security/REPORT.md to REPORT.pdf with Playwright's Chromium
// (preinstalled on the machine; this script never installs a browser). Markdown via `marked`, already a dependency.
// Plain, printable A4: no network, no fonts fetched, no scripts in the page.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const here = dirname(fileURLToPath(import.meta.url))
const SRC = resolve(here, '../security/REPORT.md')
const OUT = resolve(here, '../security/REPORT.pdf')

let chromium
for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright/index.mjs', '/opt/node-tools/node_modules/playwright/index.mjs']) {
  try {
    ;({ chromium } = await import(p))
    break
  } catch {
    /* try the next location */
  }
}
if (!chromium) throw new Error('Playwright not found; it is expected preinstalled (do not install a browser from here)')

const body = marked.parse(readFileSync(SRC, 'utf8'))
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Mini backend security report</title>
<style>
  @page { size: A4; margin: 16mm 14mm 16mm 14mm; }
  body { font: 10.5px/1.45 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; color: #1d1b19; }
  h1 { font-size: 20px; margin: 0 0 6px; color: #3b2a1e; }
  h2 { font-size: 13.5px; margin: 16px 0 6px; padding-top: 6px; border-top: 1px solid #e3d9cf; color: #3b2a1e; }
  p, li { margin: 4px 0; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th, td { border: 1px solid #e3d9cf; padding: 3px 5px; vertical-align: top; text-align: left; }
  th { background: #f6f1eb; }
  code { font: 9.5px/1.3 ui-monospace, Menlo, Consolas, monospace; background: #f6f1eb; padding: 0 2px; border-radius: 2px; }
  strong { color: #2a1d14; }
</style></head><body>${body}</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage()
await page.route('**/*', (route) => (route.request().url().startsWith('data:') || route.request().url() === 'about:blank' ? route.continue() : route.abort()))
await page.setContent(html, { waitUntil: 'load' })
const pdf = await page.pdf({ format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#8a7f75">Aurelia mini backend · security report · <span class="pageNumber"></span>/<span class="totalPages"></span></div>', margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' } })
await browser.close()
writeFileSync(OUT, pdf)
const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
console.log(`Wrote mini-backend/security/REPORT.pdf (${pages} pages, ${Math.round(pdf.length / 1024)} KB)`)
