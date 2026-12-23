// Renders REPORT.md to report.html and aurelia-9c-report.pdf (J472), with the page screenshots appended.
//   node docs/reports/9c/build-pdf.mjs [--html]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const here = dirname(fileURLToPath(import.meta.url))
const md = readFileSync(resolve(here, 'REPORT.md'), 'utf8')
const img = (f, cap) => `<figure><img src="${f}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`
const shots = `<h2>The admin page (staging, /admin/simulation/9c)</h2>
${img('9c-1440-top.png', 'Judge means and checks per coach, 1440 wide')}
${img('9c-1440-crisis.png', 'The crisis case per coach')}
${img('9c-375-top.png', 'The same page at 375 wide')}`
const body = marked.parse(md) + shots
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Iteration 9c: three coaches, AI personas</title>
<style>
@page { size: A4; margin: 14mm 12mm; }
:root { --ink: #2b1d14; --muted: #6b5a4e; --line: #e6ddd3; --gold: #b8862b; }
body { font-family: Mulish, 'Helvetica Neue', Arial, sans-serif; color: var(--ink); font-size: 9.5pt; line-height: 1.42; margin: 0; background: #fff; }
h1 { font-size: 19pt; margin: 0 0 6pt; } h2 { font-size: 13pt; margin: 14pt 0 6pt; border-bottom: 2px solid var(--gold); padding-bottom: 2pt; break-after: avoid; }
code { font-size: 8.5pt; background: #f6f1ea; padding: 0 2pt; border-radius: 2pt; }
table { border-collapse: collapse; width: 100%; margin: 4pt 0 8pt; font-size: 8.6pt; } tr { break-inside: avoid; }
th, td { border-bottom: 1px solid var(--line); padding: 3pt 5pt; text-align: left; vertical-align: top; } th { background: #f6f1ea; font-weight: 700; }
em { color: var(--muted); } .diagram svg { width: 100%; height: auto; }
figure { margin: 8pt 0; break-inside: avoid; } figure img { max-width: 100%; max-height: 120mm; border: 1px solid var(--line); } figcaption { font-size: 8pt; color: var(--muted); }
</style></head><body>${body}</body></html>`
writeFileSync(resolve(here, 'report.html'), html)
if (!process.argv.includes('--html')) {
  const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
  const p = await b.newPage()
  await p.goto(`file://${resolve(here, 'report.html')}`)
  await p.pdf({ path: resolve(here, 'aurelia-9c-report.pdf'), format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } })
  await b.close()
  console.log('wrote aurelia-9c-report.pdf')
}
