import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const OUT = process.argv[2]
const b = await chromium.launch()
for (const w of [1280, 400]) {
const pg = await b.newPage({ viewport: { width: w, height: 1400 } })
await pg.goto('file://' + OUT + '/aurelia-simulation-board.html')
await pg.click('#pick button[data-p="arjun"]')
await pg.evaluate(() => document.getElementById('c-arjun-1').scrollIntoView())
await pg.screenshot({ path: `simboard/o-${w}.png` })
await pg.evaluate(() => document.getElementById('summary').scrollIntoView())
await pg.screenshot({ path: `simboard/s-${w}.png` })
}
await b.close()
