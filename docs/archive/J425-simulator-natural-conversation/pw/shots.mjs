import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const b = await chromium.launch()
async function open(w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-sim2') })
  const pg = await ctx.newPage()
  pg.on('pageerror', (e) => console.log('pageerror', e.message))
  await pg.goto('http://localhost:5191/admin/simulation', { waitUntil: 'networkidle', timeout: 90000 })
  await pg.selectOption('#sim-iteration', 'iteration-2')
  await pg.waitForSelector('[data-sim-compare]', { timeout: 60000 })
  return pg
}
for (const [w, h, tag] of [[1440, 1000, '1440'], [402, 874, '402']]) {
  const pg = await open(w, h)
  const pause = pg.getByRole('button', { name: 'Pause' }); if (await pause.count()) await pause.first().click()
  await pg.screenshot({ path: `${OUT}iter2-${tag}-summary.png`, fullPage: false })
  await pg.locator('[data-sim-compare]').screenshot({ path: `${OUT}iter2-${tag}-compare.png` })
  // Persona at a chips question: Grace chapter 1 (001 as chips + say more), show all.
  const list = pg.getByRole('list', { name: 'Personas' })
  await list.getByText('Grace', { exact: true }).click()
  await pg.waitForTimeout(500)
  const pz = pg.getByRole('button', { name: 'Pause' }); if (await pz.count()) await pz.first().click()
  const all = pg.getByRole('button', { name: /Show all/ }); if (await all.count()) await all.first().click()
  await pg.waitForTimeout(1500)
  await pg.locator('[data-sim-badstate]').scrollIntoViewIfNeeded()
  await pg.screenshot({ path: `${OUT}iter2-${tag}-grace-header.png`, fullPage: false })
  const frame = pg.locator('iframe[data-sim-frame]').first()
  await frame.scrollIntoViewIfNeeded(); await pg.waitForTimeout(800)
  await pg.screenshot({ path: `${OUT}iter2-${tag}-grace-all-chapters.png`, fullPage: false })
  // Short plan: Sofia, stress mild (12 chapters).
  await list.getByText('Sofia', { exact: true }).click()
  await pg.waitForTimeout(800)
  await pg.locator('[data-sim-badstate]').scrollIntoViewIfNeeded()
  await pg.screenshot({ path: `${OUT}iter2-${tag}-sofia-short-plan.png`, fullPage: false })
  const sw = await pg.evaluate(() => document.documentElement.scrollWidth)
  console.log(tag, 'scrollWidth', sw)
}
await b.close()
