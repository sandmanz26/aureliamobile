import fs from 'node:fs'
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const [dir, ...pairs] = process.argv.slice(2)
const b = await chromium.launch(); const p = await b.newPage()
for (const pair of pairs) {
  const [src, dst] = pair.split(':')
  const data = 'data:image/png;base64,' + fs.readFileSync(`${S}/${src}.png`).toString('base64')
  const out = await p.evaluate(async (data) => {
    const img = new Image(); img.src = data; await img.decode()
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    c.getContext('2d').drawImage(img, 0, 0)
    for (let q = 0.8; q >= 0.3; q -= 0.1) { const u = c.toDataURL('image/webp', q); if (u.length * 0.75 <= 140 * 1024) return u }
    return c.toDataURL('image/webp', 0.3)
  }, data)
  fs.writeFileSync(`${dir}/${dst}.webp`, Buffer.from(out.split(',')[1], 'base64'))
  console.log(dst, Math.round(fs.statSync(`${dir}/${dst}.webp`).size / 1024), 'KB')
}
await b.close()
