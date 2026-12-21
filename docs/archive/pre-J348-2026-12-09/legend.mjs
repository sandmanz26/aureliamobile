import { open, signIn } from './lib.mjs'
const { browser, page } = await open(9, 402)
await signIn(page)
await page.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
await page.waitForTimeout(2500)
console.log(await page.evaluate(() => {
  const li = [...document.querySelectorAll('li')].find((l) => l.textContent.includes('Likely range'))
  if (!li) return 'none'
  const cs = getComputedStyle(li); const ul = getComputedStyle(li.parentElement)
  return JSON.stringify({ d: cs.display, v: cs.visibility, o: cs.opacity, c: cs.color, uld: ul.display, r: li.getBoundingClientRect() })
}))
await browser.close()
