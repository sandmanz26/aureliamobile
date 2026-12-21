import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5431'
const only = process.argv[2]
const b = await chromium.launch()
for (const w of [402, 1280]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: w, height: w === 402 ? 874 : 800 }, colorScheme: scheme })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(base + '/__demo')
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  const tag = `${w}-${scheme}`
  const shot = async (name, full) => { await p.screenshot({ path: `${dir}/type-${name}-${tag}.png`, fullPage: !!full }) }
  const close = async () => { await p.click('[data-drawer-close]'); await p.waitForTimeout(200) }
  if (!only || only === 'hub') {
    await p.goto(base + '/admin/api-hub', { waitUntil: 'networkidle' }); await p.waitForSelector('main h1', { timeout: 30000 }); await p.waitForTimeout(800)
    await shot('apihub'); await shot('apihub-full', true)
    const sw = await p.evaluate(() => document.documentElement.scrollWidth)
    if (sw > w) console.log('OVERFLOW hub', tag, sw)
    await p.click('[data-task-tile="embeddings"]'); await p.waitForTimeout(300); await shot('apihub-drawer-task'); await close()
    await p.click('[data-supplier-row="eleven-flash"]'); await p.waitForTimeout(300); await shot('apihub-drawer-supplier'); await close()
  }
  if (!only || only === 'dict') {
    await p.goto(base + '/admin/dictionary', { waitUntil: 'networkidle' }); await p.waitForSelector('main h1', { timeout: 30000 }); await p.waitForTimeout(800)
    await shot('dictionary'); await shot('dictionary-full', true)
    await p.click('[data-scan-row="phase"] button'); await p.waitForTimeout(300); await shot('dictionary-drawer'); await close()
    await p.mouse.wheel(0, 1600); await p.waitForTimeout(300); await shot('dictionary-scrolled')
  }
  if (!only || only === 'dash') {
    await p.goto(base + '/admin/brain-dashboard', { waitUntil: 'networkidle' }); await p.waitForSelector('main h1', { timeout: 30000 }); await p.waitForTimeout(800)
    await shot('dashboard'); await shot('dashboard-full', true)
    await p.click('[data-real-explain]'); await p.waitForTimeout(300); await shot('dashboard-real-drawer'); await close()
    await p.click('[data-open-akp]'); await p.waitForTimeout(300); await shot('dashboard-akp-drawer'); await close()
    await p.locator('[data-akp-readiness]').scrollIntoViewIfNeeded(); await shot('dashboard-akp')
    if (w === 402) { await p.click('[aria-label="Open admin menu"]'); await p.waitForTimeout(300); await shot('sidebar') }
    const small = await p.evaluate(() => {
      const out = []
      for (const el of document.querySelectorAll('.adm-root *')) {
        if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
        const cs = getComputedStyle(el)
        if (parseFloat(cs.fontSize) < 13 && cs.textTransform !== 'uppercase' && el.getBoundingClientRect().width > 0) out.push(`${cs.fontSize} ${el.textContent.trim().slice(0, 30)}`)
      }
      return out.slice(0, 15)
    })
    if (small.length) console.log('SMALL', tag, JSON.stringify(small))
  }
  await ctx.close()
}
await b.close()
