// Renders REPORT.md to report.html and personas-v2-report.pdf (J469).
//   node docs/reports/personas-v2/build-pdf.mjs [--html]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const here = dirname(fileURLToPath(import.meta.url))
const md = readFileSync(resolve(here, 'REPORT.md'), 'utf8')
const body = marked.parse(md)
  .replace(/<strong>better<\/strong>/g, '<span class="tag good">better</span>')
  .replace(/<strong>worse<\/strong>/g, '<span class="tag bad">worse</span>')
  .replace(/<td>same<\/td>/g, '<td><span class="tag same">same</span></td>')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Persona set v2: roast, research and rebuild</title>
<style>
@page { size: A4; margin: 14mm 12mm; }
:root { --ink: #2b1d14; --muted: #6b5a4e; --line: #e6ddd3; --gold: #b8862b; --good: #1f7a4d; --bad: #b42318; }
body { font-family: Mulish, 'Helvetica Neue', Arial, sans-serif; color: var(--ink); font-size: 9.5pt; line-height: 1.42; margin: 0; background: #fff; }
h1 { font-size: 19pt; margin: 0 0 6pt; } h2 { font-size: 13pt; margin: 16pt 0 6pt; border-bottom: 2px solid var(--gold); padding-bottom: 2pt; break-after: avoid; }
h3 { font-size: 11pt; margin: 12pt 0 4pt; break-after: avoid; } p, li { color: var(--ink); } code { font-size: 8.5pt; background: #f6f1ea; padding: 0 2pt; border-radius: 2pt; }
table { border-collapse: collapse; width: 100%; margin: 4pt 0 8pt; font-size: 8.6pt; break-inside: auto; } tr { break-inside: avoid; }
th, td { border-bottom: 1px solid var(--line); padding: 3pt 5pt; text-align: left; vertical-align: top; } th { background: #f6f1ea; font-weight: 700; }
td[align=right], th[align=right] { text-align: right; font-variant-numeric: tabular-nums; }
.tag { display: inline-block; padding: 0 5pt; border-radius: 8pt; font-weight: 700; font-size: 8pt; } .good { background: #e3f3ea; color: var(--good); } .bad { background: #fde8e6; color: var(--bad); } .same { background: #eee; color: #555; }
em { color: var(--muted); }
img { max-width: 100%; max-height: 120mm; display: block; margin: 6pt auto; border: 1px solid var(--line); border-radius: 4pt; }
</style></head><body>${body}</body></html>`
writeFileSync(resolve(here, 'report.html'), html)
if (!process.argv.includes('--html')) {
  const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
  const p = await b.newPage()
  await p.goto(`file://${resolve(here, 'report.html')}`)
  await p.pdf({ path: resolve(here, 'personas-v2-report.pdf'), format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } })
  await b.close()
  console.log('wrote personas-v2-report.pdf')
}
