import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/landing3/'
const lock = JSON.parse(readFileSync(dir + '../lockinfo2.json', 'utf8'))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, serviceWorkers: 'block' })
const p = await ctx.newPage()
for (const c of lock.cands) { await p.goto('http://localhost:4650/'); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c]); await p.goto('http://localhost:4650/landing2'); await p.waitForTimeout(800); if (await p.locator('.lp').count()) break }
const r = await p.evaluate(() => { const n = document.querySelector('.lp-bar-note'); const s = getComputedStyle(n, '::before'); const range = n.getBoundingClientRect(); return { w: range.width } })
await p.screenshot({ path: dir + 'bar-402.png', clip: { x: 0, y: 0, width: 402, height: 70 } })
console.log(JSON.stringify(r)); await b.close()
