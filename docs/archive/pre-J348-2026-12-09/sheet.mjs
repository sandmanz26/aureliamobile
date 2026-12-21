import { open, signIn, SHOTS, hscroll } from './lib.mjs'
const still = '*,*::before,*::after{animation:none!important;transition:none!important}'
const sheet = (page) => page.getByText(/Did the session help/).count()
for (const v of [9, 5]) {
  const { browser, page } = await open(v)
  await signIn(page)
  await page.waitForTimeout(1500)
  console.log(`v${v} after sign-in: sheet`, await sheet(page), page.url())
  if (v === 9) await page.screenshot({ path: `${SHOTS}/v9b-signin-no-sheet.png` })
  await page.evaluate(() => { history.pushState({}, '', '/chat'); dispatchEvent(new PopStateEvent('popstate')) })
  await page.waitForTimeout(1500)
  console.log(`v${v} chat open: sheet`, await sheet(page))
  const box = page.locator('input[type=text], input:not([type])').last()
  await box.fill('I could not sleep last night')
  await box.press('Enter')
  await page.waitForTimeout(1500)
  console.log(`v${v} after one message: sheet`, await sheet(page), 'hscroll', await hscroll(page))
  await page.addStyleTag({ content: still })
  if (v === 9) await page.screenshot({ path: `${SHOTS}/v9b-sheet-after-message.png` })
  // Close it, send again: not again today.
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
  await box.fill('And again')
  await box.press('Enter')
  await page.waitForTimeout(1500)
  console.log(`v${v} second message: sheet`, await sheet(page))
  await browser.close()
}
