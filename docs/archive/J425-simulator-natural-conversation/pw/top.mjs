import { open, signIn, go, shot } from './lib.mjs'
for (const w of [402, 375, 1280]) {
  const h = w < 1024 ? 874 : 900
  const { browser, page } = await open({ w, h })
  await signIn(page)
  await go(page, '/home'); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(600)
  await shot(page, `v15top-${w}-create-first-after`)
  console.log(w, 'start link', await page.locator('[data-v15-start-link]').count(), 'coach', await page.locator('[data-v15-coach]').count(), 'hint', await page.locator('[data-v13-identity-hint]').innerText().catch(() => '-'))
  await go(page, '/wellness'); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500)
  await shot(page, `v15top-${w}-progress-first-after`)
  await browser.close()
  // returning: a plan begun (review sample)
  const r = await open({ w, h })
  await signIn(r.page)
  await r.page.evaluate(() => { history.pushState({}, '', '/home?journey=tonight'); dispatchEvent(new PopStateEvent('popstate')) }); await r.page.waitForTimeout(1500)
  await r.page.evaluate(() => scrollTo(0, 0)); await r.page.waitForTimeout(400)
  await shot(r.page, `v15top-${w}-create-returning-after`)
  console.log(w, 'returning: start link', await r.page.locator('[data-v15-start-link]').count(), 'coach', await r.page.locator('[data-v15-coach]').count())
  await r.browser.close()
}
