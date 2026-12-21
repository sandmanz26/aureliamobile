import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const pairs = (process.argv[2] ? [process.argv[2].split(',')] : null) || [13,14].flatMap(ui=>['create','discover','progress','me'].map(k=>[`pg2-staging-v${ui}-${k}`,`pg2-phone-v${ui}-${k}`,`pg2-cmp-v${ui}-${k}`]))
const b = await chromium.launch(); const p = await b.newPage()
for (const [a, c, out] of pairs) {
  const A = 'data:image/png;base64,' + readFileSync(`${S}/${a}.png`).toString('base64')
  const C = 'data:image/png;base64,' + readFileSync(`${S}/${c}.png`).toString('base64')
  const r = await p.evaluate(async ([A, C]) => {
    const load = (u) => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = u })
    const [ia, ic] = await Promise.all([load(A), load(C)])
    const w = ia.width, h = ia.height
    const cv = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h) }
    const da = cv(ia), dc = cv(ic)
    let n = 0, minY = 1e9, maxY = -1, minX = 1e9, maxX = -1
    const out = document.createElement('canvas'); out.width = w * 3 + 16; out.height = h; const o = out.getContext('2d')
    o.fillStyle = '#fff'; o.fillRect(0, 0, out.width, h); o.drawImage(ia, 0, 0); o.drawImage(ic, w + 8, 0)
    const m = o.createImageData(w, h)
    for (let i = 0; i < da.data.length; i += 4) {
      const d = Math.max(Math.abs(da.data[i] - dc.data[i]), Math.abs(da.data[i+1] - dc.data[i+1]), Math.abs(da.data[i+2] - dc.data[i+2]))
      const px = i / 4, x = px % w, y = (px / w) | 0
      if (d > 8) { n++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); m.data[i] = 230; m.data[i+1] = 30; m.data[i+2] = 30; m.data[i+3] = 255 }
      else { const g = (da.data[i] + da.data[i+1] + da.data[i+2]) / 3; m.data[i] = m.data[i+1] = m.data[i+2] = 200 + g / 5; m.data[i+3] = 255 }
    }
    o.putImageData(m, 2 * w + 16, 0)
    return { size: [ia.width, ia.height, ic.width, ic.height], n, box: n ? [minX, minY, maxX, maxY] : null, png: out.toDataURL('image/png') }
  }, [A, C])
  writeFileSync(`${S}/${out}.png`, Buffer.from(r.png.split(',')[1], 'base64'))
  console.log(out, r.size.join('x'), 'differing px:', r.n, r.box ? 'box ' + r.box.join(',') : '')
}
await b.close()
