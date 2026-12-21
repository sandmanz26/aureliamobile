import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const base = 'http://localhost:5301'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('ERR', e.message))
await page.goto(base + '/__demo')
await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
const path = process.argv[2] ?? '/admin/akp-explorer'
await page.goto(base + path)
await page.waitForSelector('[data-graph-svg] [data-node-id]', { timeout: 30000 })
await page.locator('[data-graph-svg]').scrollIntoViewIfNeeded()
await page.waitForTimeout(500)
const svg = await page.$('[data-graph-svg]')
const box = await svg.boundingBox()
const ids = await page.$$eval('[data-graph-svg] [data-node-id]', (els) => els.map((e) => e.getAttribute('data-node-id')))
const pts = []
for (const id of ids) {
  const el = await page.$(`[data-graph-svg] [data-node-id="${id}"] path`)
  const bb = await el.boundingBox()
  if (bb && bb.y > box.y + 10 && bb.y + 20 < Math.min(box.y + box.height, 900) && bb.x > box.x + 10 && bb.x < box.x + box.width - 220) pts.push({ id, x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 })
}
console.log('visible', pts.length, 'of', ids.length)
const a = pts[0]
const b = pts[pts.length - 1]
console.log('from', a.id, 'to', b.id, await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-node-id]')?.getAttribute('data-node-id'), [b.x, b.y]))
await page.mouse.move(a.x, a.y)
await page.mouse.down()
await page.mouse.move(b.x, b.y, { steps: 10 })
await page.mouse.up()
await page.waitForTimeout(400)
console.log('status:', await page.$eval('[role=status]', (e) => e.innerText))
console.log('edits:', await page.evaluate(() => localStorage.getItem('aurelia.admin.akpEdits')?.slice(0, 200)))
for (let i = 0; i < 5; i++) {
  await page.mouse.move(box.x + 30, box.y + 30)
  await page.mouse.down()
  await page.mouse.move(box.x + 130, box.y + 90, { steps: 3 })
  await page.mouse.up()
}
console.log('after pans graph present:', !!(await page.$('[data-graph-svg]')), 'transform', await page.$eval('[data-graph-view]', (e) => e.getAttribute('transform')))
await page.screenshot({ path: '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/drag.png' })
await browser.close()
