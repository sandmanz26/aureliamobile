import fs from 'node:fs'
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const DIR = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/akpprop'
const lock = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/lockinfo2.json', 'utf8'))
const base = 'http://localhost:4670'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const [w, theme] of [[1440, 'light'], [1440, 'dark'], [402, 'dark']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(`${base}/__demo`)
  for (const c of lock.cands) {
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c])
    await page.goto(`${base}/admin`)
    await page.waitForTimeout(1200)
    if (await page.locator('.adm-root').count()) break
  }
  await page.goto(`${base}/admin/akp-proposal`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h1: document.querySelector('h1')?.textContent, rail: !!document.querySelector('a[href="/admin/akp-proposal"]') }))
  const f = `${DIR}/akp-proposal-${w}-${theme}.png`
  await page.screenshot({ path: f, fullPage: true })
  console.log(w, theme, JSON.stringify(r), 'errors:', errors.length, errors.slice(0, 3).join(' | '), f)
  await ctx.close()
}
await browser.close()
