import { open, signIn, go, shot } from './lib.mjs'
const { browser, page } = await open()
await shot(page, 'probe-0')
await signIn(page)
console.log(page.url())
await go(page, '/home')
await shot(page, 'probe-1')
console.log(await page.locator('[data-v15-coach]').count(), await page.locator('[data-ask-dock]').count())
await browser.close()
