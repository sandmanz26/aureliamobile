import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync, readdirSync } from 'node:fs'
const D = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const pre = process.argv[2] || 'slim'
const b = await chromium.launch(); const p = await b.newPage()
for (const f of readdirSync(D).filter((f) => f.startsWith('base2-')).sort()) {
  const A = 'data:image/png;base64,' + readFileSync(D + f).toString('base64')
  const B = 'data:image/png;base64,' + readFileSync(D + f.replace('base2-', pre + '-')).toString('base64')
  const r = await p.evaluate(async ([A, B]) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s })
    const [a, b] = await Promise.all([load(A), load(B)])
    if (a.width !== b.width || a.height !== b.height) return 'SIZE'
    const g = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data }
    const da = g(a), db = g(b); let n = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0
    for (let y = 28; y < a.height; y++) for (let x = 0; x < a.width; x++) { const k = (y * a.width + x) * 4; if (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2]) > 30) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) } }
    return n ? `${n}px in [${x0},${y0}]-[${x1},${y1}]` : 'identical'
  }, [A, B])
  console.log(f.slice(6), r)
}
await b.close()
