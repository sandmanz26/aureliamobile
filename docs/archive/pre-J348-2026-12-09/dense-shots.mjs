import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5461'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const pages = [['dashboard', '/admin/brain-dashboard'], ['apihub', '/admin/api-hub'], ['dictionary', '/admin/dictionary']]
for (const scheme of ['light', 'dark']) for (const w of [1280, 402]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme })
  const page = await ctx.newPage()
  await page.goto(base + '/admin'); await page.waitForTimeout(3000)
  await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  for (const [name, path] of pages) {
    await page.goto(base + path); await page.waitForSelector('main h1', { timeout: 30000 }); await page.waitForTimeout(1500)
    await page.screenshot({ path: `${out}/dense-${name}-${w}-${scheme}.png`, fullPage: true })
  }
  await page.goto(base + '/admin/brain-dashboard'); await page.waitForSelector('main h1'); await page.waitForTimeout(800)
  if (w < 1024) { const b = page.getByRole('button', { name: /menu/i }).first(); if (await b.count()) await b.click(); await page.waitForTimeout(800) }
  await page.screenshot({ path: `${out}/dense-sidebar-${w}-${scheme}.png` })
  await ctx.close()
}
await browser.close()
