import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/landing4/'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const p = await b.newPage()
for (const n of ['1440-0', '1440-60', '1440-apply', '402-40', '402-100']) {
  const a = 'data:image/png;base64,' + readFileSync(`${dir}before-l1-${n}.png`).toString('base64')
  const c = 'data:image/png;base64,' + readFileSync(`${dir}after-l1-${n}.png`).toString('base64')
  const r = await p.evaluate(async ([a, c]) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s })
    const [x, y] = await Promise.all([load(a), load(c)])
    const get = (i) => { const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const g = cv.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data }
    const d1 = get(x), d2 = get(y); let diff = 0, total = 0
    for (let k = x.width * 4 * 64; k < d1.length; k += 4) { total++; if (Math.abs(d1[k] - d2[k]) + Math.abs(d1[k + 1] - d2[k + 1]) + Math.abs(d1[k + 2] - d2[k + 2]) > 30) diff++ }
    return (100 * diff / total).toFixed(2) + '%'
  }, [a, c])
  console.log(n, r)
}
await b.close()
