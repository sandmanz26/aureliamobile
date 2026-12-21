import { open, signIn, go, OUT } from './lib.mjs'
const { browser, page } = await open({ w: 402, h: 874 })
await signIn(page)
await go(page, '/start'); await page.locator('[data-v15-kick-goal="sleep"]').click(); await page.waitForTimeout(400)
await page.locator('[data-v15-kick-minutes="10"]').click(); await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/prev-kick-plan.png` })
await go(page, '/home'); await go(page, '/wellness?journey=halfway'); await page.waitForTimeout(800)
await page.getByText('Keep going').click(); await page.waitForTimeout(800); 
await page.evaluate(() => scrollTo(0, 130)); await page.waitForTimeout(600)
await page.screenshot({ path: `${OUT}/prev-progress-path.png` })
console.log(await page.locator('[role="dialog"]').count())
await browser.close()
