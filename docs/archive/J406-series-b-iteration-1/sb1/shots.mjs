import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/seriesB-iter1-'
const b = await chromium.launch()
const pause = async (pg) => { const z = pg.getByRole('button', { name: 'Pause' }); if (await z.count()) await z.first().click() }
for (const [w, h, tag] of [[1440, 1000, '1440'], [402, 874, '402']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-sb1') })
  const pg = await ctx.newPage()
  pg.on('pageerror', (e) => console.log('pageerror', e.message))
  await pg.goto('http://localhost:5193/admin/simulation', { waitUntil: 'networkidle', timeout: 120000 })
  await pg.waitForSelector('[data-sim-seriesb]', { timeout: 90000 })
  console.log(tag, 'default value', await pg.locator('#sim-iteration').inputValue())
  await pause(pg)
  await pg.screenshot({ path: `${OUT}${tag}-summary.png`, fullPage: false })
  await pg.locator('[data-sim-seriesb]').screenshot({ path: `${OUT}${tag}-summary-panel.png` })
  // Maya chapter 14: the insight card from her data.
  await pg.getByRole('button', { name: 'Maya · ch 14' }).first().click()
  await pg.waitForTimeout(800); await pause(pg)
  await pg.getByRole('button', { name: 'Replay to message 4' }).first().click({ force: true })
  await pg.waitForTimeout(1500)
  const frame = pg.locator('iframe[data-sim-frame]').first()
  await frame.scrollIntoViewIfNeeded(); await pg.waitForTimeout(800)
  const fr = pg.frameLocator('iframe[data-sim-frame]').first()
  console.log(tag, 'insight cards in phone', await fr.locator('[data-sim-datacard="insight"]').count())
  await fr.locator('[data-sim-datacard="insight"]').first().scrollIntoViewIfNeeded().catch(() => {})
  await pg.waitForTimeout(500)
  await pg.screenshot({ path: `${OUT}${tag}-maya-ch14-insight.png`, fullPage: false })
  await pg.locator('[data-sim-sources]').first().scrollIntoViewIfNeeded()
  await pg.screenshot({ path: `${OUT}${tag}-maya-header-sources.png`, fullPage: false })
  // Lina chapter 2: the dose-down, in Behind the scenes.
  await pg.getByRole('list', { name: 'Personas' }).getByText('Lina', { exact: true }).click()
  await pg.waitForTimeout(800); await pause(pg)
  await pg.getByRole('button', { name: /Chapter 2\b|^2$/ }).first().click().catch(() => {})
  await pg.waitForTimeout(800); await pause(pg)
  if (w < 1000) { const all = pg.getByRole('button', { name: /^All \d+ steps/ }); if (await all.count()) await all.first().click() }
  const dec = pg.locator('[data-sim-decision="dose-down"]').first()
  console.log(tag, 'dose-down entries', await pg.locator('[data-sim-decision="dose-down"]').count())
  if (await dec.count()) { await dec.locator('button').first().click(); await dec.scrollIntoViewIfNeeded(); await pg.waitForTimeout(400) }
  await pg.screenshot({ path: `${OUT}${tag}-lina-bts-brain-decision.png`, fullPage: false })
  console.log(tag, "after bts", await pg.evaluate(() => { const W = document.documentElement.clientWidth; return [document.documentElement.scrollWidth, [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 1).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 60))] }))
  // The archived picker.
  const opts = await pg.locator('#sim-iteration optgroup').evaluateAll((gs) => gs.map((g) => g.label + ': ' + [...g.children].map((o) => o.textContent).join(' | ')))
  console.log(tag, opts)
  await pg.selectOption('#sim-iteration', 'iteration-2')
  await pg.waitForSelector('[data-sim-archived]', { timeout: 60000 })
  await pg.evaluate(() => window.scrollTo(0, 0)); await pause(pg)
  await pg.screenshot({ path: `${OUT}${tag}-archived-picker.png`, fullPage: false })
  console.log(tag, "scrollWidth", await pg.evaluate(() => { const W = document.documentElement.clientWidth; return [document.documentElement.scrollWidth, [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > W + 1).slice(0, 4).map((e) => e.tagName + "." + String(e.className).slice(0, 60))] }))
  await ctx.close()
}
await b.close()
