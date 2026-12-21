// node shot.mjs <base> <persona name> <chapter> <out.png> [width] [mode: phone|page]
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const [base, who, chS, out, w = '1440', mode = 'phone'] = process.argv.slice(2)
const ch = Number(chS)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await b.newPage({ viewport: { width: Number(w), height: 1100 }, deviceScaleFactor: 2 })
await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-j429'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
await page.goto(`${base}/admin/simulation?it=series-b-iteration-4&tab=simulation`)
await page.waitForSelector('ul[aria-label="Personas"]', { timeout: 40000 })
await page.locator('ul[aria-label="Personas"] button').filter({ hasText: who }).first().click()
await page.waitForTimeout(700)
if (await page.locator('label:has-text("Autoplay") input').isChecked()) await page.locator('label:has-text("Autoplay")').first().click({ force: true })
await page.waitForTimeout(300)
for (let i = 1; i < ch; i++) { await page.getByRole('button', { name: 'Next chapter' }).click(); await page.waitForTimeout(120) }
if (await page.locator('label:has-text("Autoplay") input').isChecked()) await page.locator('label:has-text("Autoplay")').first().click({ force: true })
await page.getByRole('button', { name: 'Show all', exact: true }).click()
await page.waitForTimeout(1500)
const iframe = page.locator('iframe').first()
const frame = page.frames().find((f) => f.url().includes('/__sim/'))
if (mode === 'phone') {
  // Expand the chat so the whole chapter is in one picture (labels above the phone, and its clock, are left out).
  const h = await frame.evaluate(() => { const sc = [...document.querySelectorAll('div')].find((x) => getComputedStyle(x).overflowY === 'auto' && x.scrollHeight > x.clientHeight); if (sc) { sc.style.overflow = 'visible'; sc.style.flex = 'none'; sc.parentElement.style.height = 'auto' } return document.documentElement.scrollHeight })
  await iframe.evaluate((el, hh) => { el.style.height = `${hh}px`; el.parentElement && (el.parentElement.style.height = 'auto') }, h)
  await page.waitForTimeout(500)
  await iframe.screenshot({ path: out })
} else {
  const box = await iframe.boundingBox()
  await page.screenshot({ path: out, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 44), width: box.width + 16, height: box.height + 52 } })
}
await b.close()
console.log('ok', out)
