import fs from 'node:fs'
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const lock = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
const base = process.argv[2]
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await b.newPage({ viewport: { width: 1440, height: 1000 } })
async function open(path) {
  for (const c of [null, ...lock.cands]) {
    await page.goto(base + '/')
    if (c) await page.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c])
    await page.goto(base + path)
    await page.waitForTimeout(1500)
    if (!(await page.locator('input[type=password]').count())) return true
    // try typing into the lock page too
    if (c) { await page.fill('input[type=password]', c); await page.keyboard.press('Enter'); await page.waitForTimeout(800); if (!(await page.locator('input[type=password]').count())) { await page.goto(base + path); await page.waitForTimeout(1500); return true } }
  }
  return false
}
const out = {}
out.unlocked = await open('/admin/akps')
const t = await page.locator('main').innerText().catch(() => page.locator('body').innerText())
out.akpsTotal = (t.match(/([\d,]+) building blocks/) || [])[1]
out.toggle = await page.getByRole('link', { name: /^Tree$/ }).count() + await page.getByText(/Media pipeline/).count()
await page.screenshot({ path: process.argv[4] + '-akps.png' })
await open('/admin/akp-proposal')
const one = await page.locator('[data-testid=p1-functions]').innerText()
await open('/admin/akp-proposal-2')
const two = await page.locator('[data-testid=p1-functions]').innerText()
out.sameFunctions = one === two
out.functions = one.replace(/\n/g, ' ')
out.p2snap = await page.locator('[data-testid=p2-snapshot]').innerText()
out.p2today = await page.locator('[data-testid=p2-today]').innerText()
out.biz = (await page.locator('[data-testid=p2-business]').innerText()).replace(/\n/g,' / ').slice(0,300); out.approval = (await page.locator('[data-testid=p2-approval]').innerText()).split('\n').length
await page.screenshot({ path: process.argv[4] + '-p2.png', fullPage: true })
await page.setViewportSize({ width: 402, height: 874 })
await page.waitForTimeout(500)
out.overflow402 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
console.log(JSON.stringify(out, null, 1))
await b.close()
