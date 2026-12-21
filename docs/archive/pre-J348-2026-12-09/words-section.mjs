import { open, signIn } from './lib.mjs'
for (const w of [402, 1280]) for (const v of [8, 9]) {
  const { browser, page } = await open(v, w)
  await signIn(page)
  await page.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) }); await page.waitForTimeout(2500)
  const n = await page.evaluate(() => {
    const W = window.innerWidth
    const skip = (el) => el.closest('nav, aside, [data-staging-bar], header[role=banner]') || /staging/i.test(el.closest('[class*=fixed]')?.className ?? '') && el.closest('[class*=fixed]')?.getBoundingClientRect().top < 30
    let words = 0
    const walker = document.createTreeWalker(document.querySelector('section[aria-label="Your progress"]') ?? document.createElement('i'), NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const t = walker.currentNode
      const el = t.parentElement
      if (!el || !t.textContent.trim()) continue
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0 || r.left >= W || r.right <= 0) continue
      if (el.closest('nav, aside') || r.bottom <= 28) continue

      words += t.textContent.trim().split(/\s+/).length
    }
    return words
  })
  console.log(w, 'v' + v, n)
  await browser.close()
}
