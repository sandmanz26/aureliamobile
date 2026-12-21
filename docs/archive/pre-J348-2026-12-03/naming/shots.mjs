import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const D = process.argv[2]
const lock = JSON.parse(fs.readFileSync(`${D}/lock.json`, 'utf8'))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const errs = []
async function run(w, theme, tag) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.push(`${tag}: ${e.message}`))
  p.on('console', (m) => m.type() === 'error' && errs.push(`${tag} console: ${m.text().slice(0, 160)}`))
  let ok = false
  for (const c of lock.cands) {
    await p.goto('http://localhost:4710/admin/akps')
    await p.evaluate(([k, v]) => { localStorage.setItem(k, v); localStorage.setItem('aurelia.admin.theme', '') }, [lock.key, c])
    await p.reload(); await p.waitForTimeout(1500)
    if (await p.locator('[data-akp-catalogue]').count()) { ok = true; break }
  }
  if (!ok) { errs.push(`${tag}: could not open page`); await ctx.close(); return }
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  await p.screenshot({ path: `${D}/${tag}-top.png` })
  const tiles = await p.locator('[data-function]').allInnerTexts()
  await p.locator('[data-akp-functions]').scrollIntoViewIfNeeded()
  await p.screenshot({ path: `${D}/${tag}-filters.png` })
  await p.getByRole('button', { name: 'Brand', exact: true }).first().click()
  await p.locator('[data-akp-filters] select').nth(1).selectOption('Method')
  const count1 = await p.locator('[aria-live=polite]').last().innerText()
  await p.locator('input[placeholder^="e.g. breath"]').fill('WL-MET-012')
  await p.getByRole('button', { name: 'All functions' }).click()
  await p.locator('[data-akp-filters] select').nth(1).selectOption('all')
  await p.waitForTimeout(300)
  const first = await p.locator('[data-akp-list] [data-akp-uid]').first().innerText()
  await p.locator('input[placeholder^="e.g. breath"]').fill('WS-C1-12')
  await p.waitForTimeout(300)
  const first2 = await p.locator('[data-akp-list] [data-akp-uid]').first().innerText()
  await p.locator('[data-akp-old-names]').click()
  const oldShown = await p.locator('[data-akp-old-filters]').count()
  await p.locator('[data-akp-list] button').first().click()
  await p.waitForTimeout(600)
  await p.screenshot({ path: `${D}/${tag}-drawer.png` })
  await p.keyboard.press('Escape')
  await p.locator('[data-akp-download]').scrollIntoViewIfNeeded()
  await p.screenshot({ path: `${D}/${tag}-export.png` })
  const ov2 = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  console.log(tag, JSON.stringify({ ov, ov2, tiles: tiles.map((t) => t.replace(/\n/g, ' ')), brandMethod: count1, first, first2, oldShown }))
  await ctx.close()
}
await run(1440, 'light', 'd1440-light')
await run(1440, 'dark', 'd1440-dark')
await run(402, 'dark', 'm402-dark')
console.log('errors', errs.length, errs.slice(0, 8).join('\n'))
await b.close()
