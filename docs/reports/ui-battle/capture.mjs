// Captures the five surfaces in designs 8, 15, 18 and 21 from a local build, and measures each screen against the
// design tokens. Usage: node capture.mjs <port> <png-out-dir>   (the build is served by `vite preview` on <port>)
// Writes <png-out-dir>/v<N>-<surface>.png (with the staging bar), <png-out-dir>/judge/… (bar cropped, for the blind
// judges) and measure.json beside this file.
// J522: two more optional arguments, to measure other designs without touching the battle's record:
//   node capture.mjs <port> <png-out-dir> <versions, e.g. 8,23> <json-out>
// When design 15 is not in the list, the designs read a fixed stored journey of four check-ins instead of its sample.
// J524: a fifth optional argument adds screens to measure, e.g. welcome:/welcome,chapter:/play/dolphins-frequency
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const [PORT, OUT] = [process.argv[2], process.argv[3]]
const ORDER = process.argv[4] ? process.argv[4].split(',') : ['15', '8', '18', '21']
const JSON_OUT = process.argv[5] ? resolve(process.argv[5]) : resolve(here, 'measure.json')
const MORE = process.argv[6] ? process.argv[6].split(',').map((x) => x.split(':')) : []
mkdirSync(resolve(OUT, 'judge'), { recursive: true })
setTimeout(() => { console.log('TIMEOUT'); process.exit(2) }, 500000)

export const VERSIONS = ['8', '15', '18', '21']
export const SURFACES = [['home', '/home'], ['discover', '/explore'], ['progress', '/wellness'], ['me', '/profile'], ['chat', '/chat']]

/* The scales, read from the generated tokens (never typed here). */
const css = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8')
const figma = JSON.parse(readFileSync(resolve(root, 'design-tokens/figma-export.json'), 'utf8'))
const colours = [...new Set([...css.matchAll(/--color-[a-z0-9-]+:\s*(#[0-9A-Fa-f]{6})\b/g)].map((m) => m[1].toUpperCase())), '#FFE682', '#F2B705', '#FF881B']
const type = [...css.matchAll(/--text-(\d+)--line-height:\s*(\d+)px/g)].map((m) => `${m[1]}/${m[2]}`)
const radii = [...[...css.matchAll(/--radius-\d+:\s*(\d+)px/g)].map((m) => +m[1]), 20, 48]
const spacing = [0, ...Object.keys(Object.values(figma.collections).find((c) => c.spacing).spacing).map(Number)]
const SCALES = { colours, type, radii, spacing }

const init = ([v, journey]) => {
  if (localStorage.getItem('__init')) return
  localStorage.setItem('__init', '1'); localStorage.setItem('aurelia.site.unlocked', 'shot'); localStorage.setItem('aurelia.ui.version', v)
  localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
  localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: 1, skipped: true }))
  localStorage.setItem('aurelia.v18.sound', 'false')
  if (journey) localStorage.setItem('aurelia.journey', journey)
}

/* Runs in the page: what the screen is made of, compared with the scales. */
const measure = (S) => {
  const hex = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c); if (!m || m[4] === '0') return null; return '#' + [m[1], m[2], m[3]].map((n) => (+n).toString(16).padStart(2, '0')).join('').toUpperCase() }
  const out = { text: 0, textOn: 0, mulish: 0, col: 0, colOn: 0, rad: 0, radOn: 0, sp: 0, spOn: 0, taps: 0, small: 0, sizes: new Set(), cols: new Set(), offType: {}, offCol: {}, offRad: {}, offSp: {} }
  const bump = (o, k) => { o[k] = (o[k] || 0) + 1 }
  const vh = innerHeight
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName !== 'svg') continue
    const r = el.getBoundingClientRect()
    // The staging bar is the top 28 px (the attribute of that name sits on the root, so it cannot be used to find it).
    if (r.width < 1 || r.height < 1 || r.bottom <= 28 || r.top > vh) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    const colour = (v) => { const h = hex(v); if (!h) return; out.col++; out.cols.add(h); if (S.colours.includes(h)) out.colOn++; else bump(out.offCol, h) }
    if (ownText) {
      out.text++
      const fs = Math.round(parseFloat(cs.fontSize) * 100) / 100, lh = cs.lineHeight === 'normal' ? 'normal' : Math.round(parseFloat(cs.lineHeight) * 100) / 100
      out.sizes.add(fs)
      if (S.type.includes(`${fs}/${lh}`)) out.textOn++; else bump(out.offType, `${fs}/${lh}`)
      if (/^"?Mulish/.test(cs.fontFamily)) out.mulish++
      colour(cs.color)
    }
    const boxed = hex(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0
    colour(cs.backgroundColor)
    if (parseFloat(cs.borderTopWidth) > 0) colour(cs.borderTopColor)
    if (boxed) {
      const raw = cs.borderTopLeftRadius, px = raw.endsWith('%') ? 9999 : parseFloat(raw)
      const full = px >= Math.min(r.width, r.height) / 2 - 0.5 && px > 0
      out.rad++
      if (full || S.radii.includes(px)) out.radOn++; else bump(out.offRad, px)
    }
    for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'rowGap', 'columnGap', 'marginTop', 'marginBottom']) {
      const v = parseFloat(cs[k]); if (!v || Number.isNaN(v) || v < 0) continue
      out.sp++
      if (S.spacing.includes(v)) out.spOn++; else bump(out.offSp, v)
    }
    if (el.matches('a[href], button, [role="button"], input, select, textarea')) {
      out.taps++
      // .u-tap widens the hit area with a pseudo-element, so its box is not its target.
      if (Math.min(r.width, r.height) < 44 && !el.classList.contains('u-tap')) out.small++
    }
  }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5)
  return { ...out, sizes: [...out.sizes].sort((a, b) => a - b), cols: out.cols.size, offType: top(out.offType), offCol: top(out.offCol), offRad: top(out.offRad), offSp: top(out.offSp) }
}

const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const results = {}
let journey = ORDER.includes('15') ? null : JSON.stringify({ goal: 'sleep', name: 'Sleep better', slug: 'dolphins-frequency', href: '/play/dolphins-frequency', checkIns: [2, 3, 3, 4].map((mood, i) => ({ at: Date.parse('2026-12-23T21:30:00') + i * 86_400_000, mood })) })
const run = async (ver) => {
  const c = await b.newContext({ viewport: { width: 402, height: 874 }, serviceWorkers: 'block', deviceScaleFactor: 2 })
  await c.addInitScript(init, [ver, journey])
  const p = await c.newPage(); p.setDefaultTimeout(9000); await p.clock.install({ time: new Date('2026-12-27T21:30:00') })
  p.on('pageerror', (e) => console.log('PAGEERR', ver, e.message))
  const go = async (x) => { for (const u of ['/notifications', x]) { await p.evaluate((x) => { history.pushState({}, '', x); dispatchEvent(new PopStateEvent('popstate')) }, u); await p.waitForTimeout(u === x ? 4500 : 400) } }
  await p.goto(`http://localhost:${PORT}/login`); await p.waitForTimeout(1500)
  await p.locator('button', { hasText: /continue with/i }).first().click(); await p.waitForTimeout(1500)
  // Designs 15 and later have a labelled review sample of a plan in progress; design 8 reads the same stored journey.
  const q = ver === '8' || ver === '23' || ver === '24' ? '' : '?journey=streak'
  for (const [name, path] of [...SURFACES, ...MORE]) {
    await go(path + q)
    // The sample opens with its milestone moment over the screen. The screen itself is what is compared, so the
    // moment is closed first, the way a person closes it.
    const keep = p.locator('button', { hasText: /^keep going$/i }).first()
    if (await keep.count()) { await keep.click(); await p.waitForTimeout(2500); console.log(ver, name, 'moment closed') }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500)
    const style = '*{caret-color:transparent!important}'
    await p.screenshot({ path: `${OUT}/v${ver}-${name}.png`, style })
    await p.screenshot({ path: `${OUT}/judge/v${ver}-${name}.png`, clip: { x: 0, y: 28, width: 402, height: 846 }, style })
    results[`v${ver}-${name}`] = await p.evaluate(measure, SCALES)
    console.log(ver, name, await p.evaluate(() => document.documentElement.getAttribute('data-ui-version')), await p.evaluate(() => location.pathname))
  }
  if (ver === '15') journey = await p.evaluate(() => localStorage.getItem('aurelia.journey'))
  await c.close()
}
for (const v of ORDER) await run(v)
writeFileSync(JSON_OUT, JSON.stringify({ scales: { colours: colours.length, type, radii, spacing }, screens: results }, null, 1))
process.exit(0)
