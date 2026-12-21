import { readFileSync } from 'node:fs'
const D = process.argv[2]
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage()
const out = {}
for (const n of ['header', 'composer', 'caveat']) for (const w of [402, 375]) {
  const a = readFileSync(`${D}/j453-cmp-${n}-app-${w}.png`).toString('base64'), c = readFileSync(`${D}/j453-cmp-${n}-board-${w}.png`).toString('base64')
  out[`${n}-${w}`] = await p.evaluate(async ([a, c]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s })
    const [A, C] = await Promise.all([load(a), load(c)])
    if (A.width !== C.width || A.height !== C.height) return `size ${A.width}x${A.height} vs ${C.width}x${C.height}`
    const px = (I) => { const cv = document.createElement('canvas'); cv.width = I.width; cv.height = I.height; const x = cv.getContext('2d'); x.drawImage(I, 0, 0); return x.getImageData(0, 0, I.width, I.height).data }
    const da = px(A), dc = px(C); let diff = 0
    for (let k = 0; k < da.length; k += 4) if (Math.abs(da[k] - dc[k]) + Math.abs(da[k + 1] - dc[k + 1]) + Math.abs(da[k + 2] - dc[k + 2]) > 48) diff++
    const tot = A.width * A.height
    return `${A.width}x${A.height}: ${diff} px differ, ${(100 * (1 - diff / tot)).toFixed(2)}% identical`
  }, [a, c])
}
console.log(JSON.stringify(out, null, 1)); await b.close()
