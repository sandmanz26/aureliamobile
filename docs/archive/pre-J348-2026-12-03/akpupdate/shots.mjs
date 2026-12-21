import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'fs'
const [base, out, tag] = process.argv.slice(2)
const lock = JSON.parse(fs.readFileSync(new URL('./lock.json', import.meta.url)))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const errs = []
const shots = [['akps-list','/admin/akps'],['akps-tree','/admin/akps?view=tree'],['akps-pipeline','/admin/akps?view=pipeline'],['session-builder','/admin/session-builder']]
for (const [w, scheme] of [[1440,'light'],[1440,'dark'],[402,'dark']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
  await p.goto(base + '/admin/akps')
  await p.waitForTimeout(800)
  for (const c of lock.cands) {
    const inp = p.locator('input[type="password"]')
    if (!(await inp.count())) break
    await inp.fill(c); await inp.press('Enter'); await p.waitForTimeout(700)
  }
  if (await p.locator('input[type="password"]').count()) { console.log('still locked'); process.exit(1) }
  for (const [name, path] of shots) {
    await p.goto(base + path); await p.waitForTimeout(1500)
    if (name === 'akps-tree') { const btn = p.locator('[data-akp-tree] [data-tree-depth="0"] > button'); if (await btn.count()) { await btn.nth(3).click(); await p.waitForTimeout(200); await p.locator('[data-tree-depth="1"] > button').first().click(); await p.waitForTimeout(200); await p.locator('[data-tree-depth="2"] > button').first().click(); await p.waitForTimeout(300) } }
    const info = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth, tree: document.querySelectorAll('[data-tree-depth="0"]').length, fn: [...document.querySelectorAll('[data-function]')].map(e=>e.textContent).join(' | '), pipe: document.querySelectorAll('[data-pipeline]').length, toggle: !!document.querySelector('[data-akp-view]') }))
    console.log(tag, w, scheme, name, JSON.stringify(info))
    await p.screenshot({ path: `${out}/${tag}-${name}-${w}-${scheme}.png`, fullPage: name !== 'akps-list' && name !== 'session-builder' })
  }
  if (w === 1440 && scheme === 'light') { await p.goto(base + '/admin/akps?view=tree'); await p.waitForTimeout(1200); await p.locator('[data-tree-depth="0"] > button').nth(3).click(); await p.locator('[data-tree-depth="1"] > button').first().click(); await p.locator('[data-tree-depth="2"] > button').first().click(); await p.locator('[data-tree-akp]').first().click(); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${tag}-tree-drawer.png` }) }
  await ctx.close()
}
console.log('errors', errs.length, errs.slice(0,3))
await b.close()
