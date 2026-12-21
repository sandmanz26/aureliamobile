import { createRequire } from 'module'
const require = createRequire('/usr/local/lib/node_modules/')
const { chromium } = require(process.env.PW)
const D = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: 900, height: 940 } })
const fails = []
const q = await b.newPage(); await q.addInitScript(() => localStorage.setItem('aurelia.site.unlocked', 'simpw'))
q.on('response', (r) => { if (r.status() === 404) fails.push(r.url()) })
await q.goto('http://localhost:5173/admin/simulation', { waitUntil: 'networkidle' }); await q.waitForTimeout(2000)
console.log('404s', fails)
const fs = await import('fs')
const img = (f) => 'data:image/png;base64,' + fs.readFileSync(D + f).toString('base64')
await p.setContent(`<body style="margin:0;display:flex;gap:24px;padding:20px;font:600 14px sans-serif;background:#eee"><div><p>Real /chat · v14 · 402px</p><img src="${img('admin-sim3-consumer-chat-v14-after.png')}" width="402"></div><div><p>Simulation Board phone (iframe, 402px)</p><img src="${img('admin-sim3-sim-phone-only.png')}" width="416"></div></body>`)
await p.screenshot({ path: D + 'admin-sim3-side-by-side.png', fullPage: true })
await b.close()
