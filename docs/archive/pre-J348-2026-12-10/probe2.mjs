import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const pw = readFileSync(S + '/pw.txt', 'utf8').trim()
const v = process.argv[2] ?? '9'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 402, height: 874 } })
await p.addInitScript(([pw, v]) => { if (!sessionStorage.getItem('x')) { localStorage.setItem('aurelia.site.unlocked', pw); localStorage.setItem('aurelia.ui.version', v); sessionStorage.setItem('x', '1') } }, [pw, v])
await p.goto('http://localhost:5671/login', { waitUntil: 'networkidle' })
await p.getByText('Continue with Google').click()
await p.waitForTimeout(2500)
console.log('URL', p.url())
console.log((await p.locator('body').innerText()).slice(0, 800))
await p.screenshot({ path: S + '/p1.png' })
for (const t of process.argv.slice(3)) {
  await p.getByText(t, { exact: true }).first().click()
  await p.waitForTimeout(2000)
  console.log('-- after', t, p.url())
  console.log((await p.locator('body').innerText()).slice(0, 900))
}
await p.screenshot({ path: S + '/p2.png' })
await b.close()
