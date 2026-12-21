import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5561'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const w of [1280, 402]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('ERR', e.message))
  await page.goto(base + '/admin'); await page.waitForTimeout(3000)
  await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  await page.goto(base + '/admin/wellness-simulator'); await page.waitForSelector('main h1', { timeout: 60000 }); await page.waitForTimeout(2000)
  await page.screenshot({ path: `${out}/wsim2-persona1-${w}.png`, fullPage: true })
  await page.locator('section[aria-label="What each session would sound and look like"]').screenshot({ path: `${out}/wsim2-persona1-media-${w}.png` })
  // second persona: the burnout preset, plus asthma and trauma flags
  const sel = page.getByLabel('Persona')
  const opts = await sel.locator('option').allTextContents()
  const burn = opts.find((o) => /burnout/i.test(o))
  await sel.selectOption({ label: burn })
  await page.getByRole('button', { name: /Asthma/ }).click()
  await page.getByRole('button', { name: /Trauma/ }).click()
  await page.getByRole('radio', { name: 'Breathing' }).click(); await page.waitForTimeout(800)
  await page.screenshot({ path: `${out}/wsim2-persona2-asthma-trauma-${w}.png`, fullPage: true })
  await page.locator('section[aria-label="What each session would sound and look like"]').screenshot({ path: `${out}/wsim2-persona2-asthma-trauma-media-${w}.png` })
  const sw = await page.evaluate(() => document.documentElement.scrollWidth)
  console.log(w, 'scrollWidth', sw, opts)
  await ctx.close()
}
await browser.close()
