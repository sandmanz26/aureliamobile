import { open, signIn, SHOTS, hscroll } from './lib.mjs'
const still = '*,*::before,*::after{animation:none!important;transition:none!important}'
for (const w of [402, 1280]) {
  const { browser, page } = await open(9, w)
  await signIn(page)
  await page.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
  await page.waitForTimeout(2500)
  await page.addStyleTag({ content: still })
  console.log(w, 'hscroll', await hscroll(page))
  await page.screenshot({ path: `${SHOTS}/${w === 402 ? 'v9b-progress-402' : 'v9b-progress-1280'}.png`, fullPage: true })
  if (w === 402) {
    await page.getByRole('button', { name: /Bad sleep/ }).click()
    await page.waitForTimeout(300)
    await page.locator('section[aria-label="Your progress"]').screenshot({ path: `${SHOTS}/v9b-progress-402-sleep-selected.png` })
  }
  await browser.close()
}
