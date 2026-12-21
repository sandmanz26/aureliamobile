import { open, signIn, go, shot } from './lib.mjs'
const tag = process.argv[2] // before|after
const sizes = [[402, 874], [375, 812], [1280, 900]]
for (const v of (process.argv[3] ? process.argv[3].split(",").map(Number) : [14, 15])) for (const [w, h] of sizes) {
  const { browser, page } = await open({ w, h, version: v })
  await signIn(page)
  for (const [name, url] of [['create', '/home'], ['discover', '/explore'], ['progress', '/wellness'], ['me', '/profile']]) {
    await go(page, url)
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForTimeout(600)
    await shot(page, `base-v${v}-${w}-${name}-${tag}`)
    if (name === 'create') { await page.evaluate(() => scrollTo(0, 1400)); await page.waitForTimeout(900); await shot(page, `base-v${v}-${w}-${name}-scrolled-${tag}`) }
  }
  if (w === 402) { await go(page, '/progress/dolphins-frequency?tab=social'); await shot(page, `base-v${v}-${w}-about-social-${tag}`) }
  await browser.close()
}
