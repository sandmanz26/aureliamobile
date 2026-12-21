import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const [,, path, w, out, ...rest] = process.argv
const opts = Object.fromEntries(rest.map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: Number(w), height: Number(opts.h ?? 900) }, deviceScaleFactor: 1 })
await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'j420-throwaway'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
const page = await ctx.newPage()
await page.goto('http://localhost:5743' + path, { waitUntil: 'networkidle' })
await page.waitForTimeout(Number(opts.wait ?? 900))
if (opts.open) await page.evaluate((sel) => document.querySelectorAll(sel).forEach((d) => (d.open = true)), opts.open)
if (opts.click) { for (const c of opts.click.split('|')) { await page.locator(c).first().click(); await page.waitForTimeout(400) } }
if (opts.eval) await page.evaluate(opts.eval)
if (opts.fscroll) for (const f of page.frames()) { if (f === page.mainFrame()) continue; await f.evaluate((y) => { for (const el of document.querySelectorAll('*')) { if (el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) el.scrollTop = Number(y) } window.scrollTo(0, Number(y)) }, opts.fscroll).catch(() => {}) }
await page.waitForTimeout(300)
if (opts.sel) { const el = page.locator(opts.sel).first(); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: out }) }
else await page.screenshot({ path: out, fullPage: opts.full === '1' })
await b.close()
