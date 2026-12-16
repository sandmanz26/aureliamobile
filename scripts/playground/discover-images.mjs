// Lists the cover-photo crops the playground's screens request (U288), into
// scripts/playground/images.json. Needs a playground build served locally and
// Playwright:  npx vite preview --outDir dist-playground --port 4890 &
//              node scripts/playground/discover-images.mjs http://localhost:4890
import { writeFileSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:4890'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright')
const ROUTES = ['/home', '/explore', '/wellness', '/profile', '/sessions', '/recent', '/wellness?demo=active', '/wellness?demo=rough', '/wellness?demo=new']
const names = new Set()
const browser = await chromium.launch()
for (const ui of [13, 14]) {
  const page = await browser.newPage({ viewport: { width: 402, height: 874 } })
  page.on('request', (r) => {
    const m = /\/pg-img\/([^?#]+)$/.exec(r.url())
    if (m) names.add(m[1])
  })
  for (const route of ROUTES) {
    await page.goto(`${base}/index.html?ui=${ui}#${route}`)
    await page.waitForTimeout(1500)
    // Lazy images below the fold.
    for (let y = 0; y < 6000; y += 600) {
      await page.evaluate((yy) => scrollTo(0, yy), y)
      await page.waitForTimeout(120)
    }
  }
  await page.close()
}
await browser.close()
const list = [...names].sort()
writeFileSync(new URL('./images.json', import.meta.url), JSON.stringify(list, null, 2) + '\n')
console.log(`${list.length} crops`)
