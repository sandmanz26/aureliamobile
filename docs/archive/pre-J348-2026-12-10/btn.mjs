import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const S = process.argv[2]
const pass = readFileSync(`${S}/.pw`, 'utf8').trim()
const b = await chromium.launch()
for (const [w, h, name, view] of [[1280, 800, 'rmpdf-button.png', 'timeline'], [1280, 800, 'rmpdf-csv.png', 'milestones'], [402, 800, 'rmpdf-button-402.png', 'timeline']]) {
  const page = await b.newPage({ viewport: { width: w, height: h } })
  await page.addInitScript((p) => { try { localStorage.setItem('aurelia.site.unlocked', p) } catch {} }, pass)
  await page.goto(`http://localhost:5661/admin/roadmap?view=${view}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-export-pdf]')
  if (view === 'milestones') await page.locator('[data-csv="milestones"]').scrollIntoViewIfNeeded()
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  console.log(name, 'horizontal overflow px:', over)
  await page.screenshot({ path: `${S}/shots/${name}` })
  if (view === 'milestones') {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('[data-csv="milestones"]').click()])
    console.log('download', dl.suggestedFilename())
  }
  await page.close()
}
await b.close()
