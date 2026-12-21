import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const [src, dest] = process.argv.slice(2)
const b = await chromium.launch(); const p = await b.newPage()
const data = 'data:image/png;base64,' + readFileSync(src).toString('base64')
const out = await p.evaluate(async (s) => {
  const img = new Image(); img.src = s; await img.decode()
  const c = document.createElement('canvas'); c.width = 402; c.height = Math.min(874, img.height)
  c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/webp', 0.6)
}, data)
writeFileSync(dest, Buffer.from(out.split(',')[1], 'base64'))
await b.close()
