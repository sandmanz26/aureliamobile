import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const [src, dst, h] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage()
const data = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64')
const out = await p.evaluate(async ([data, h]) => {
  const img = new Image(); img.src = data; await img.decode()
  const c = document.createElement('canvas'); c.width = img.width; c.height = Math.min(img.height, Number(h) || img.height)
  c.getContext('2d').drawImage(img, 0, 0)
  return c.toDataURL('image/webp', 0.8).split(',')[1]
}, [data, h])
fs.writeFileSync(dst, Buffer.from(out, 'base64')); await b.close()
