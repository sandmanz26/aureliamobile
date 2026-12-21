import { open, signIn, go, shot } from './lib.mjs'
const w = Number(process.argv[2] || 402), h = w < 1024 ? 874 : 900
const { browser, page } = await open({ w, h })
await signIn(page)
for (const [name, url] of [['discover', '/explore'], ['progress', '/wellness'], ['me', '/profile'], ['create', '/home']]) {
  await go(page, url)
  if (name === 'create') { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500); console.log('create top on?', await page.locator('[data-ask-fab][data-on]').count()); await page.evaluate(() => scrollTo(0, 1500)); await page.waitForTimeout(800) }
  const on = await page.locator('[data-ask-fab][data-on]').count()
  const fab = page.locator('.u-ask-fab-button')
  const box = await fab.boundingBox()
  console.log(name, 'on', on, 'box', JSON.stringify(box), 'label', await fab.getAttribute('aria-label'), 'expanded', await fab.getAttribute('aria-expanded'))
  await shot(page, `v15fab-${w}-${name}-closed`)
  await fab.click()
  await page.waitForTimeout(500)
  console.log('  focused', await page.evaluate(() => document.activeElement?.getAttribute('placeholder')), 'expanded', await fab.getAttribute('aria-expanded'))
  await shot(page, `v15fab-${w}-${name}-open`)
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  console.log('  after esc open?', await page.locator('[data-ask-fab][data-open]').count(), 'focus on fab', await page.evaluate(() => document.activeElement?.classList.contains('u-ask-fab-button')))
  // tap outside
  await fab.click(); await page.waitForTimeout(300)
  await page.mouse.click(30, 300); await page.waitForTimeout(400)
  console.log('  after outside open?', await page.locator('[data-ask-fab][data-open]').count())
}
// send from progress
await go(page, '/wellness')
await page.locator('.u-ask-fab-button').click(); await page.waitForTimeout(300)
await page.keyboard.type('Why was Tuesday harder?')
await shot(page, `v15fab-${w}-progress-typed`)
await page.keyboard.press('Enter'); await page.waitForTimeout(2500)
console.log('url', page.url())
console.log('user msg present', await page.getByText('Why was Tuesday harder?').count())
await shot(page, `v15fab-${w}-chat-sent`)
await browser.close()
