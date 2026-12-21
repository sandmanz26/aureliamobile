// node shots.mjs <base> <prefix> <outdir> <spec...>  spec = it:Name:ch
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const [base, prefix, out, ...specs] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const spec of specs) {
  const [it, who, chS] = spec.split(':'); const ch = Number(chS)
  const page = await b.newPage({ viewport: { width: 375, height: 900 }, deviceScaleFactor: 2 })
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-j435'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  await page.goto(`${base}/admin/simulation?it=series-b-iteration-${it}&tab=simulation`)
  await page.waitForSelector('ul[aria-label="Personas"]', { timeout: 60000 })
  await page.locator('ul[aria-label="Personas"] button').filter({ hasText: who }).first().click()
  await page.waitForTimeout(700)
  const stopAuto = async () => { const cb = page.locator('label:has-text("Autoplay") input').first(); if (await cb.count() && await cb.isChecked()) await page.locator('label:has-text("Autoplay")').first().click({ force: true }) }
  await stopAuto()
  for (let i = 1; i < ch; i++) { await page.getByRole('button', { name: 'Next chapter' }).click(); await page.waitForTimeout(100) }
  await stopAuto()
  await page.getByRole('button', { name: 'Show all', exact: true }).click().catch(() => {})
  await page.waitForTimeout(1500)
  const iframe = page.locator('iframe').first()
  const frame = page.frames().find((f) => f.url().includes('/__sim/'))
  const h = await frame.evaluate(() => { const sc = [...document.querySelectorAll('div')].find((x) => getComputedStyle(x).overflowY === 'auto' && x.scrollHeight > x.clientHeight); if (sc) { sc.style.overflow = 'visible'; sc.style.flex = 'none'; sc.parentElement.style.height = 'auto' } return document.documentElement.scrollHeight })
  await iframe.evaluate((el, hh) => { el.style.height = `${hh}px`; el.parentElement && (el.parentElement.style.height = 'auto') }, h)
  await page.waitForTimeout(500)
  const file = `${out}/${prefix}-it${it}-${who.toLowerCase().replace('á', 'a')}-ch${ch}.png`
  await iframe.screenshot({ path: file })
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  console.log('ok', file, 'page overflow', over)
  await page.close()
}
await b.close()
