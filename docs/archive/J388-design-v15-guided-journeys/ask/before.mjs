import { open, signIn, go, shot } from './lib.mjs'
const { browser, page } = await open(14)
await signIn(page)
console.log(page.url())
for (const [p, n] of [['/home','create'],['/explore','discover'],['/wellness','progress'],['/profile','me']]) {
  await go(page, p); await shot(page, 'pre14-' + n)
}
await go(page, '/home'); await page.mouse.wheel(0, 900); await page.waitForTimeout(600); await shot(page, 'pre14-create-scrolled')
await browser.close()
