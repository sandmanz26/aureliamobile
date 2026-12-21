import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const DIR = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/chapters'
const lock = JSON.parse(fs.readFileSync(DIR + '/../lockinfo2.json', 'utf8'))
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const runs = [
  { name: 'light-1440', w: 1440, scheme: 'light' },
  { name: 'dark-1440', w: 1440, scheme: 'dark' },
  { name: 'dark-402', w: 402, scheme: 'dark' },
]
for (const r of runs) {
  const ctx = await browser.newContext({ viewport: { width: r.w, height: 900 }, colorScheme: r.scheme })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('http://localhost:4630/admin/chapters')
  for (const c of lock.cands) {
    if (!(await page.locator('input[type=password]').count())) break
    await page.fill('input[type=password]', c)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(400)
  }
  await page.goto('http://localhost:4630/admin/chapters')
  await page.waitForSelector('[data-chapter-journey]')
  await page.screenshot({ path: `${DIR}/${r.name}-top.png` })
  await page.locator('[data-chapter-tile="23"]').click()
  await page.locator('#ch-anatomy').scrollIntoViewIfNeeded()
  await page.locator('#ch-anatomy summary').click()
  await page.locator('#ch-anatomy').screenshot({ path: `${DIR}/${r.name}-anatomy.png` })
  await page.locator('#ch-cost').screenshot({ path: `${DIR}/${r.name}-cost.png` })
  await page.locator('[data-checkin="worse"]').click()
  await page.locator('#ch-planner').screenshot({ path: `${DIR}/${r.name}-planner.png` })
  const sw = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])
  const head = await page.locator('[data-plan-headline]').innerText()
  console.log(r.name, 'scrollWidth', sw, 'errors', errors.length, errors.slice(0, 2), head.replace(/\n/g, ' | '))
  await ctx.close()
}
await browser.close()
