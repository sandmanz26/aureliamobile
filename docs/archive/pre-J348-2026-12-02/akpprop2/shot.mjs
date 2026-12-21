import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'fs'
const D = process.argv[2]
const lock = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/lockinfo2.json', 'utf8'))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const [w, scheme] of [[1440, 'light'], [1440, 'dark'], [402, 'dark']]) {
  let ok = false
  for (const c of lock.cands) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme })
    await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v) } catch {} }, [lock.key, c])
    const p = await ctx.newPage()
    await p.goto('http://localhost:4680/admin/akp-proposal', { waitUntil: 'networkidle' })
    await p.waitForTimeout(1500)
    if (await p.getByText('Proposal · not built').count()) {
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      await p.screenshot({ path: `${D}/akp-${w}-${scheme}.png`, fullPage: true })
      console.log(w, scheme, 'overflow', ov); ok = true
      if (w === 1440 && scheme === 'light') { await p.click('summary'); await p.screenshot({ path: `${D}/akp-1440-details.png`, fullPage: true }) }
      await ctx.close(); break
    }
    await ctx.close()
  }
  if (!ok) console.log(w, scheme, 'not reached')
}
await b.close()
