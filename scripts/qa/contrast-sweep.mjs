#!/usr/bin/env node
/*
 * Contrast sweep (U161, J216): checks the WCAG contrast of every visible text
 * node, SVG <text> included, against the background actually painted under it,
 * on every admin route (Summary and ?tab=detail) and every wiki document, in
 * light and dark, at 1440px wide. See scripts/qa/README.md.
 *
 *   npm run qa:contrast                       # build + preview + sweep
 *   npm run qa:contrast -- --base=http://localhost:4611   # sweep a running server
 *   npm run qa:contrast -- --only=reports --theme=dark
 *
 * Exit code 1 when any text fails. The full result is written as JSON to
 * --out (default: <os tmpdir>/aurelia-qa/contrast.json).
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=')
    return [k, v.length ? v.join('=') : 'true']
  }),
)

const PLAYWRIGHT = args.playwright ?? process.env.PLAYWRIGHT_MODULE ?? '/opt/node22/lib/node_modules/playwright/index.mjs'
const CHROMIUM = args.chromium ?? process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium'
const PORT = Number(args.port ?? 4611)
const OUT_DIR = args.outDir ?? path.join(os.tmpdir(), 'claude-0', 'sweep')
const OUT = args.out ?? path.join(os.tmpdir(), 'aurelia-qa', 'contrast.json')
const THEMES = args.theme ? [args.theme] : ['light', 'dark']
const WIDTH = Number(args.width ?? 1440)
const ONLY = args.only ?? ''

// The site lock: a JSON file {key, cands[]} of candidate unlock values. Never printed.
const LOCK_FILE = args.lock ?? process.env.SITE_LOCK_FILE
const lock = LOCK_FILE && fs.existsSync(LOCK_FILE) ? JSON.parse(fs.readFileSync(LOCK_FILE, 'utf8')) : null

/* ------------------------------------------------------------------ routes */

function adminRoutes() {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8')
  const start = app.indexOf('<Route path="/admin"')
  const block = app.slice(app.indexOf(">", start))
  const out = new Set(['/admin'])
  for (const m of block.matchAll(/<Route path="([^"]+)" element=\{\s*(<Navigate)?/g)) {
    const p = m[1]
    if (p.startsWith('/')) break // left the /admin block
    if (m[2] || p.includes(':')) continue
    out.add(`/admin/${p}`)
  }
  return [...out]
}

function wikiRoutes() {
  const src = fs.readFileSync(path.join(ROOT, 'src/guides/GuidePage.tsx'), 'utf8')
  const ids = [...src.matchAll(/^ {4}id: '([a-z0-9-]+)',/gm)].map((m) => m[1])
  return ['/wiki', ...ids.map((id) => `/wiki/${id}`)]
}

/* ------------------------------------------------------------ the in-page check */

// Runs inside the page. Scrolls the document a viewport at a time and, for each
// text node whose middle is on screen, composes the backgrounds painted under
// that point (elementsFromPoint, top to bottom) into one opaque colour.
function sweepPage() {
  const parse = (s) => {
    const m = s && s.match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }
  }
  // color(srgb r g b / a) from modern Chromium for some computed values
  const parseAny = (s) => {
    if (!s) return null
    if (s.startsWith('color(srgb')) {
      const p = s.replace(/color\(srgb|\)/g, '').split(/[ /]+/).filter(Boolean).map(Number)
      return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }
    }
    if (s.startsWith('oklch') || s.startsWith('oklab') || s.startsWith('lab') || s.startsWith('lch')) {
      const c = document.createElement('canvas').getContext('2d')
      c.fillStyle = s
      c.fillRect(0, 0, 1, 1)
      const d = c.getImageData(0, 0, 1, 1).data
      return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }
    }
    return parse(s)
  }
  const over = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  })
  const lum = (c) => {
    const f = (v) => {
      v /= 255
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b)
  }
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
    return (x + 0.05) / (y + 0.05)
  }
  const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
  const opacityOf = (el) => {
    let o = 1
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= Number(getComputedStyle(e).opacity || 1)
    return o
  }
  const sel = (el) => {
    const parts = []
    for (let e = el; e && e.nodeType === 1 && parts.length < 4; e = e.parentElement) {
      let s = e.tagName.toLowerCase()
      const data = [...e.attributes].find((a) => a.name.startsWith('data-') && a.name !== 'data-theme')
      if (e.id) s += `#${e.id}`
      else if (data) s += `[${data.name}${data.value ? `="${data.value.slice(0, 24)}"` : ''}]`
      parts.unshift(s)
    }
    return parts.join(' > ')
  }
  const SHAPES = new Set(['rect', 'circle', 'ellipse', 'path', 'polygon'])

  function backgroundAt(x, y, textEl) {
    const stack = document.elementsFromPoint(x, y)
    const layers = []
    let unknown = null
    for (const el of stack) {
      if (el === textEl && el.namespaceURI === 'http://www.w3.org/2000/svg') continue
      const cs = getComputedStyle(el)
      if (el.namespaceURI === 'http://www.w3.org/2000/svg') {
        if (!SHAPES.has(el.tagName)) continue
        const fill = parseAny(cs.fill)
        if (!fill || cs.fill === 'none' || fill.a === 0) continue
        const a = fill.a * Number(cs.fillOpacity || 1) * opacityOf(el)
        layers.push({ ...fill, a })
        if (a >= 0.999) break
        continue
      }
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        unknown = cs.backgroundImage.startsWith('url') ? 'image' : 'gradient'
        break
      }
      if (el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'CANVAS') {
        unknown = 'image'
        break
      }
      const bg = parseAny(cs.backgroundColor)
      if (bg && bg.a > 0) {
        const a = bg.a * opacityOf(el)
        layers.push({ ...bg, a })
        if (a >= 0.999) break
      }
    }
    if (unknown) return { unknown }
    let c = { r: 255, g: 255, b: 255, a: 1 } // the canvas
    const rootBg = parseAny(getComputedStyle(document.documentElement).backgroundColor)
    const bodyBg = parseAny(getComputedStyle(document.body).backgroundColor)
    if (rootBg && rootBg.a > 0) c = over(rootBg, c)
    if (bodyBg && bodyBg.a > 0) c = over(bodyBg, c)
    for (let i = layers.length - 1; i >= 0; i--) c = over(layers[i], c)
    return { color: c, top: stack[0] }
  }

  const results = []
  const unknowns = []
  const seen = new Set()
  const H = window.innerHeight
  const W = window.innerWidth
  const maxY = Math.min(document.documentElement.scrollHeight, 60000)
  let checked = 0

  const walker = () => document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue && n.nodeValue.trim().length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  })

  for (let y = 0; y < maxY; y += Math.floor(H * 0.9)) {
    window.scrollTo(0, y)
    const w = walker()
    let n
    while ((n = w.nextNode())) {
      if (seen.has(n)) continue
      const el = n.parentElement
      if (!el || el.closest('script,style,noscript,title,[hidden],template')) continue
      // Inactive controls are exempt (WCAG 1.4.3); live specimens of the consumer
      // app's components on the wiki's Design system page carry its Figma colours.
      if (el.closest('[disabled],[aria-disabled="true"],[data-qa-specimen]')) continue
      if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
        seen.add(n)
        continue
      }
      const range = document.createRange()
      range.selectNodeContents(n)
      const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1)
      if (!rects.length) continue
      const r = rects[0]
      const cx = r.left + Math.min(r.width / 2, 6)
      const cy = r.top + r.height / 2
      if (cy < 0 || cy >= H || cx < 0 || cx >= W) continue
      const top = document.elementFromPoint(cx, cy)
      // Covered (sticky header, an open panel) or clipped by a scroller: try again on another scroll step.
      if (!top || !(top === el || el.contains(top) || top.contains(el))) continue
      seen.add(n)
      const cs = getComputedStyle(el)
      const isSvg = el.namespaceURI === 'http://www.w3.org/2000/svg'
      const fg0 = parseAny(isSvg ? cs.fill : cs.color)
      if (!fg0 || (isSvg && cs.fill === 'none')) continue
      const fgA = fg0.a * (isSvg ? Number(cs.fillOpacity || 1) : 1) * opacityOf(el)
      if (fgA < 0.05) continue
      const bg = backgroundAt(cx, cy, el)
      const text = n.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 60)
      if (bg.unknown) {
        unknowns.push({ text, why: bg.unknown, selector: sel(el) })
        continue
      }
      checked++
      const fg = over({ ...fg0, a: fgA }, bg.color)
      const size = parseFloat(cs.fontSize)
      const weight = Number(cs.fontWeight) || 400
      const large = size >= 24 || (size >= 18.66 && weight >= 700)
      const need = large ? 3 : 4.5
      const cr = ratio(fg, bg.color)
      if (cr + 0.005 < need) {
        results.push({ text, ratio: Math.round(cr * 100) / 100, need, fg: hex(fg), bg: hex(bg.color), size, weight, selector: sel(el), svg: isSvg })
      }
    }
  }
  window.scrollTo(0, 0)
  return { failures: results, unknowns, checked }
}

/* ------------------------------------------------------------------ servers */

async function waitFor(url, ms = 60000) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    try {
      const r = await fetch(url)
      if (r.ok) return true
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  return false
}

function run(cmd, cmdArgs, env) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, cmdArgs, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] })
    p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${cmdArgs.join(' ')} exited ${code}`))))
  })
}

/* --------------------------------------------------------------------- main */

let server = null
let base = args.base
if (!base) {
  if (args['no-build'] !== 'true') {
    console.log(`Building a preview (staging flags) into ${OUT_DIR} ...`)
    await run('npx', ['vite', 'build', '--outDir', OUT_DIR], { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'web_app' })
  }
  server = spawn('npx', ['vite', 'preview', '--outDir', OUT_DIR, '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true })
  base = `http://localhost:${PORT}`
  if (!(await waitFor(base))) throw new Error('preview did not start')
}

const stop = () => {
  if (server) {
    try {
      process.kill(-server.pid)
    } catch {
      /* already gone */
    }
  }
}
process.on('exit', stop)
process.on('SIGINT', () => process.exit(130))

const { chromium } = await import(PLAYWRIGHT)
const browser = await chromium.launch({ executablePath: CHROMIUM })

const targets = []
for (const r of adminRoutes()) {
  targets.push({ route: r, url: r })
  targets.push({ route: `${r}?tab=detail`, url: `${r}?tab=detail` })
}
for (const r of wikiRoutes()) targets.push({ route: r, url: r })
const selected = targets.filter((t) => !ONLY || t.route.includes(ONLY))

const report = { base, width: WIDTH, at: new Date().toISOString(), themes: {} }
let total = 0

for (const theme of THEMES) {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 }, colorScheme: theme, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto(`${base}/__demo`)
  // Unlock: try each candidate until an admin page renders its shell.
  if (lock) {
    for (const c of lock.cands) {
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c])
      await page.goto(`${base}/admin`)
      await page.waitForTimeout(1200)
      if (await page.locator('.adm-root').count()) break
    }
  }
  const rows = []
  for (const t of selected) {
    await page.goto(`${base}${t.url}`, { waitUntil: 'networkidle' }).catch(() => {})
    await page.waitForTimeout(500)
    // A page with no Summary | Detail tabs shows the same thing under ?tab=detail: skip the repeat.
    if (t.url.endsWith('?tab=detail')) {
      const hasTabs = await page.locator('[data-page-tab]').first().waitFor({ timeout: 4000 }).then(() => true, () => false)
      if (!hasTabs) continue
    }
    // Animations off and every element hit-testable, so text under a
    // pointer-events:none overlay is still measured.
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;pointer-events:auto!important}' })
    const res = await page.evaluate(sweepPage)
    rows.push({ route: t.route, ...res })
    total += res.failures.length
    const flag = res.failures.length ? `FAIL ${res.failures.length}` : 'ok'
    console.log(`[${theme}] ${t.route.padEnd(44)} ${String(res.checked).padStart(5)} texts  ${flag}`)
    for (const f of res.failures.slice(0, Number(args.show ?? 8))) {
      console.log(`    ${f.ratio}:1 < ${f.need}  ${f.fg} on ${f.bg}  ${f.size}px/${f.weight}  "${f.text}"  ${f.selector}`)
    }
  }
  report.themes[theme] = { failures: rows.reduce((t, r) => t + r.failures.length, 0), pages: rows }
  await ctx.close()
}

await browser.close()
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(report, null, 2))
console.log('')
for (const theme of THEMES) console.log(`${theme}: ${report.themes[theme].failures} failing text nodes`)
console.log(`Full result: ${OUT}`)
stop()
process.exit(total ? 1 : 0)
