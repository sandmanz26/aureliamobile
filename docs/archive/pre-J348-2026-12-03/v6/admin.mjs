import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const S = process.argv[2]
const lock = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/lockinfo2.json', 'utf8'))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const [w, theme, open] of [[1440, 'light', false], [1440, 'dark', false], [1440, 'light', true], [402, "light", false]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme })
  const p = await ctx.newPage()
  await p.goto('http://localhost:4690/__demo')
  for (const c of lock.cands) { await p.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c]); await p.goto('http://localhost:4690/admin/versions/v6'); await p.waitForTimeout(800); if (await p.locator('text=v6 before / after').count()) break }
  await p.waitForTimeout(800)
  if (open) await p.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
  const ov = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, wide: [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !e.closest('.overflow-x-auto')).slice(0, 5).map((e) => e.tagName + '.' + e.className.toString().slice(0, 60)) }))
  const f = `${S}/v6admin-${w}-${theme}${open ? '-open' : ''}.png`
  await p.screenshot({ path: f, fullPage: true })
  console.log(f, JSON.stringify(ov))
  await ctx.close()
}
await b.close()
