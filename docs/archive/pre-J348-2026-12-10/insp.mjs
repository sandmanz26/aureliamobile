import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const pw = readFileSync(S + '/pw.txt', 'utf8').trim()
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 402, height: 874 } })
await p.addInitScript(([pw]) => { if (!sessionStorage.getItem('x')) { localStorage.setItem('aurelia.site.unlocked', pw); localStorage.setItem('aurelia.ui.version', '9'); sessionStorage.setItem('x', '1') } }, [pw])
await p.goto('http://localhost:5671/login', { waitUntil: 'networkidle' })
await p.getByText('Continue with Google').click(); await p.waitForTimeout(1500)
await p.getByText('Skip', { exact: true }).click(); await p.waitForTimeout(2000)
console.log(await p.evaluate(() => [...document.querySelectorAll('a')].filter(a => a.getBoundingClientRect().top > 780).map(a => a.getAttribute('href') + ' ' + a.textContent.trim()).join('\n')))
console.log(await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.position === 'fixed' && r.left < 40 && r.top > 780 }).map(e => e.tagName + ' ' + e.className + ' ' + (e.getAttribute('aria-label') || '')).join('\n')))
await b.close()
