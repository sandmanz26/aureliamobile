import { open, signIn, go, shot } from './lib.mjs'
const { browser, page } = await open(124)
await signIn(page)
await go(page, '/home'); await page.mouse.wheel(0, 700); await page.waitForTimeout(900); await shot(page, 'ref124-create-scrolled')
await browser.close()
