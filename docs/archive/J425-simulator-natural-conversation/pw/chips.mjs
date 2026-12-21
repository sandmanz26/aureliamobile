import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const b = await chromium.launch()
for (const [w, h, tag] of [[1440, 1000, '1440'], [402, 874, '402']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-sim2') })
  const pg = await ctx.newPage()
  await pg.goto('http://localhost:5191/admin/simulation', { waitUntil: 'networkidle', timeout: 90000 })
  await pg.selectOption('#sim-iteration', 'iteration-2')
  await pg.waitForSelector('[data-sim-compare]', { timeout: 60000 })
  await pg.getByRole('list', { name: 'Personas' }).getByText('Grace', { exact: true }).click()
  const fr = pg.frameLocator('iframe[data-sim-frame]')
  await fr.getByText('Mind racing').first().waitFor({ timeout: 30000 })
  await pg.getByRole('button', { name: 'Pause' }).first().click()
  await pg.locator('iframe[data-sim-frame]').first().scrollIntoViewIfNeeded()
  await pg.waitForTimeout(600)
  await pg.screenshot({ path: `${OUT}iter2-${tag}-grace-chips-question.png` })
  await ctx.close()
}
await b.close()
