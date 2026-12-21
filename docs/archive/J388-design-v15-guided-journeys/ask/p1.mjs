import { open, signIn, go, shot } from './lib.mjs'
const W = Number(process.argv[2] ?? 402)
const tag = W === 402 ? '' : '-' + W
const { browser, page } = await open(14, W)
await signIn(page)
for (const [p, n] of [['/home','create'],['/explore','discover'],['/wellness','progress'],['/profile','me']]) {
  await go(page, p); await page.waitForTimeout(500); await shot(page, 'v14ask-' + n + tag)
  const info = await page.evaluate(() => { const d = document.querySelector('[data-ask-dock]'); return d ? { on: d.hasAttribute('data-on'), rect: d.querySelector('.u-ask-dock-pill').getBoundingClientRect().toJSON(), overlay: [...document.querySelectorAll('[role="dialog"], [aria-modal="true"], [data-v13-feeling-cta], [data-ask-dock-hide]')].map(e => e.outerHTML.slice(0, 120)) } : null })
  console.log(n, JSON.stringify(info))
}
await go(page, '/home'); await page.mouse.wheel(0, 700); await page.waitForTimeout(900); await shot(page, 'v14ask-create-scrolled' + tag)
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(700); await shot(page, 'v14ask-create-end' + tag)
await go(page, '/wellness'); await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500); await shot(page, 'v14ask-progress-end' + tag)
await go(page, '/profile'); await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500); await shot(page, 'v14ask-me-end' + tag)
await go(page, '/explore'); await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(500); await shot(page, 'v14ask-discover-end' + tag)
// tap
await go(page, '/wellness'); await page.waitForTimeout(400)
await page.locator('[data-ask-dock] .u-ask-dock-text').click(); await page.waitForTimeout(1200)
console.log('after tap', page.url())
await shot(page, 'v14ask-chat-from-progress' + tag)
console.log('dock in chat', await page.evaluate(() => !!document.querySelector('[data-ask-dock]')))
await browser.close()
