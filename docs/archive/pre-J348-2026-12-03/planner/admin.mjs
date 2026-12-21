import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/planner/shots'
const lock = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/lockinfo2.json', 'utf8'))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const errors = []
const pages = [['chapters', '/admin/chapters', '#ch-time'], ['stateflips', '/admin/stateflips?tab=all', '[data-flips-table]'], ['v7', '/admin/versions/v7', null]]
for (const [w, theme] of [[1440, 'light'], [1440, 'dark'], [402, 'light']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto('http://localhost:4720/__demo')
  for (const c of lock.cands) { await p.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c]); await p.goto('http://localhost:4720/admin/chapters'); await p.waitForTimeout(1500); if (await p.locator('#ch-time').count()) break }
  for (const [name, url, el] of pages) {
    await p.goto(`http://localhost:4720${url}`)
    await p.waitForTimeout(2500)
    const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !e.closest('.overflow-x-auto')).length }))
    const f = `${S}/admin-${name}-${w}-${theme}.png`
    if (el && (await p.locator(el).count())) await p.locator(el).first().screenshot({ path: f })
    else await p.screenshot({ path: f, fullPage: true })
    console.log(f, JSON.stringify(ov))
  }
  await ctx.close()
}
console.log('errors', JSON.stringify(errors))
await b.close()
