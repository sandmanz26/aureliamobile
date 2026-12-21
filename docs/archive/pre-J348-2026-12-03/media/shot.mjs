import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/media'
const src = fs.readFileSync('/home/user/aureliamobile/src/demo/siteLock.ts', 'utf8')
const cands = [...new Set([...src.matchAll(/['"`]([^'"`\n$]{4,40})['"`]/g)].map((m) => m[1]))]
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })

async function unlock(page) {
  const input = page.locator('input[type="password"], input').first()
  if (!(await input.count())) return true
  for (const c of cands) {
    await input.fill(c).catch(() => {})
    await input.press('Enter').catch(() => {})
    await page.waitForTimeout(250)
    if (!(await page.locator('input[type="password"]').count())) return true
  }
  return false
}

async function run(port, w, scheme, name, check) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(`http://localhost:${port}/admin/session-builder`)
  await page.waitForTimeout(1200)
  const ok = await unlock(page)
  await page.goto(`http://localhost:${port}/admin/session-builder`)
  await page.waitForTimeout(1500)
  // Detail tab if present
  const detail = page.getByRole('tab', { name: /detail/i })
  if (await detail.count()) { await detail.first().click(); await page.waitForTimeout(600) }
  const has = await page.getByText('After the script: Voice').count()
  const steps = await page.locator('[data-step]').count()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (check) {
    const sec = page.getByText('After the script: Voice').first()
    if (await sec.count()) { await sec.scrollIntoViewIfNeeded(); await page.locator('[data-media-step="music-4"]').click(); await page.getByRole('button', { name: 'JSON' }).click() }
  }
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  console.log(name, JSON.stringify({ unlocked: ok, mediaPanel: has, cascadeSteps: steps, overflow, errors: errors.slice(0, 3) }))
  await ctx.close()
}
await run(4760, 1440, 'light', 'staging-1440-light', true)
await run(4760, 1440, 'dark', 'staging-1440-dark', true)
await run(4760, 402, 'dark', 'staging-402-dark', false)
await run(4761, 1440, 'light', 'prod-1440-light', false)
await browser.close()
