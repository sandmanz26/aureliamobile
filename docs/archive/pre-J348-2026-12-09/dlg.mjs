import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = process.argv[2]
const b = await chromium.launch()
for (const [w, h] of [[402, 874], [1280, 800]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => {
    localStorage.setItem('aurelia.site.unlocked', 'local-shot-pw')
    localStorage.setItem('aurelia.ui.version', '8')
  })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(String(e)))
  await p.goto('http://localhost:5571/home'); await p.waitForTimeout(2500)
  await p.locator('select').first().selectOption('9')
  await p.waitForTimeout(1500)
  await p.screenshot({ path: `${out}/vdialog-v8-to-v9-${w}.png` })
  const m = await p.evaluate(() => {
    const d = document.querySelector('[role=dialog]').getBoundingClientRect()
    const sw = [...document.querySelectorAll('[role=dialog] button')].find((x) => /Switch to/.test(x.textContent)).getBoundingClientRect()
    return { dialog: [d.top, d.bottom], switchBtn: [sw.top, sw.bottom], overflowX: document.documentElement.scrollWidth > innerWidth, imgs: [...document.querySelectorAll('[role=dialog] img')].map((i) => i.getAttribute('src') + ':' + i.complete + ':' + i.naturalWidth) }
  })
  console.log(w, JSON.stringify(m), errs)
  if (w === 402) {
    await p.getByRole('button', { name: /^Before/ }).click(); await p.waitForTimeout(400)
    await p.screenshot({ path: `${out}/vdialog-v8-to-v9-402-before.png` })
    await p.getByRole('button', { name: 'Next screen' }).click(); await p.waitForTimeout(800)
    await p.screenshot({ path: `${out}/vdialog-v8-to-v9-402-slide2.png` })
  }
  await ctx.close()
}
await b.close()
