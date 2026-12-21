import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const [url, selector, name, width = '1280', scheme = 'dark'] = process.argv.slice(2)
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: Number(width), height: 900 }, colorScheme: scheme })
const page = await ctx.newPage()
await page.goto('http://localhost:5321/__demo')
await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
await page.goto(`http://localhost:5321${url}`)
await page.waitForSelector('h1', { timeout: 30000 })
await page.waitForTimeout(1200)
await page.locator(selector).first().screenshot({ path: `${OUT}/${name}.png` })
await browser.close()
