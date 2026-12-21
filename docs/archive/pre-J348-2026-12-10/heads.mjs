import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const pw = readFileSync(S + '/pw.txt', 'utf8').trim()
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1280, height: 900 } })
await p.addInitScript(([pw]) => { localStorage.setItem('aurelia.site.unlocked', pw) }, [pw])
for (const path of process.argv.slice(2)) {
  await p.goto('http://localhost:5671' + path, { waitUntil: 'networkidle' })
  await p.waitForTimeout(4000)
  const hs = await p.$$eval('main h1, main h2, main h3, main [role=tab], main button', (els) => els.map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 70)).filter((t) => t.length > 3))
  console.log('==', path, '\n' + [...new Set(hs)].slice(0, 70).join(' | '))
}
await b.close()
