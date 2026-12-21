// J449 (app exploration, prepare only): shared browser plumbing for map.mjs and dry-run.mjs.
// Starts this repo's Vite dev server in-process on a free port and opens a 402 × 874 Chromium page
// (the frozen mobile frame) on design v15, site lock passed by the init script. The lock value is
// read from src/demo/siteLock.ts and never printed or written to a file.
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

export const here = dirname(fileURLToPath(import.meta.url))
export const root = resolve(here, '../../..')
export const PW = process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright/index.mjs'
export const EXE = process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium'
export const VIEWPORT = { width: 402, height: 874 }
export const UI_VERSION = 15
export const CLOCK = '2026-12-21T20:30:00Z'

export async function startApp() {
  const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { port: 0, host: '127.0.0.1', hmr: false } })
  await server.listen()
  const lockMod = await server.ssrLoadModule('/src/demo/siteLock.ts')
  const lock = lockMod.SITE_PASSWORD
  const addr = server.httpServer.address()
  const url = `http://127.0.0.1:${addr.port}`
  const { chromium } = await import(PW)
  const browser = await chromium.launch({ executablePath: EXE })
  async function newPage(extraStorage = {}) {
    const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, timezoneId: 'UTC', locale: 'en-GB', reducedMotion: 'reduce' })
    await ctx.addInitScript(({ l, ui, extra }) => {
      let n = 0x2f6b1
      Math.random = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648 }
      if (!sessionStorage.getItem('__ae_init')) {
        sessionStorage.setItem('__ae_init', '1')
        localStorage.setItem('aurelia.site.unlocked', l)
        localStorage.setItem('aurelia.ui.version', String(ui))
        localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
        for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v)
      }
    }, { l: lock, ui: UI_VERSION, extra: extraStorage })
    // Fixed clock so dates, "tonight" and greetings are the same on every run (time still runs).
    await ctx.clock.install({ time: new Date(CLOCK) })
    // Offline from the outside world: covers fall back to their gradients (the floor), runs stay deterministic.
    await ctx.route((u) => !u.href.startsWith(url), (r) => r.abort())
    const page = await ctx.newPage()
    page.setDefaultTimeout(5000)
    page.setDefaultNavigationTimeout(60000)
    return { ctx, page }
  }
  async function close() { await browser.close(); await server.close() }
  return { url, newPage, close }
}

/** In-app navigation (React Router listens to popstate), so a signed-in page is not a "typed address" (RequireAuth's 404). */
export async function softGo(page, path) {
  await page.evaluate((p) => { window.history.pushState({ usr: null, key: 'ae' + Math.floor(Math.random() * 1e6), idx: 1 }, '', p); window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state })) }, path)
  await settle(page)
}

export async function settle(page, ms = 700) {
  // Settled = the app has rendered and its text has not changed for 400 ms (lazy chunks, Suspense, sheets animating).
  try {
    await page.waitForFunction(() => {
      const w = window, t = (document.querySelector('#root')?.innerText || '').length
      if (t > 0 && t === w.__aeLen) { w.__aeStable = (w.__aeStable || 0) + 1 } else { w.__aeStable = 0; w.__aeLen = t }
      return w.__aeStable >= 4
    }, null, { timeout: 30000, polling: 100 })
  } catch { /* an empty or ever-changing screen is recorded as it is */ }
  await page.waitForTimeout(ms)
}

/** Signs in the way a person does: /login → Continue with Google. */
export async function signIn(page, url) {
  await go(page, `${url}/login`)
  await settle(page)
  await page.getByRole('button', { name: /Continue with Google/i }).first().click()
  await settle(page)
}

/** What a persona can "see": the interactive elements on screen, from the DOM's accessible names. */
export async function readScreen(page) {
  return page.evaluate(() => {
    const sel = 'a[href], button, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="slider"], input, textarea, select, summary'
    const out = []
    let i = 0
    for (const old of document.querySelectorAll('[data-ae]')) old.removeAttribute('data-ae')
    for (const el of document.querySelectorAll(sel)) {
      // The staging bar (design picker) is not part of the product; StagingBar.tsx's fixed 28px strip.
      if (el.closest('.fixed.inset-x-0.top-0.h-28, [aria-hidden="true"], [inert]')) continue
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') continue
      const role = el.getAttribute('role') || ({ A: 'link', BUTTON: 'button', TEXTAREA: 'textbox', SELECT: 'combobox', SUMMARY: 'button' }[el.tagName]) || (el.tagName === 'INPUT' ? ({ checkbox: 'checkbox', radio: 'radio', range: 'slider' }[el.type] || 'textbox') : 'button')
      let name = (el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.innerText || el.textContent || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 80)
      const href = el.tagName === 'A' ? new URL(el.href, location.href) : null
      const state = el.disabled || el.getAttribute('aria-disabled') === 'true' ? 'disabled' : el.getAttribute('aria-checked') === 'true' || el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true' || el.checked ? 'on' : undefined
      const selectable = el.hasAttribute('aria-pressed') || el.hasAttribute('aria-checked') || undefined
      // A handle for the tap that follows (an attribute on the live DOM only; nothing in the app reads it).
      el.setAttribute('data-ae', String(++i))
      out.push({ i, role, name, state, selectable, href: href && href.origin === location.origin ? href.pathname + href.search : href ? 'external' : undefined, x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2 + window.scrollY), w: Math.round(r.width), h: Math.round(r.height), section: el.closest('[data-pg-section]')?.getAttribute('data-pg-section') || undefined })
    }
    return { path: location.pathname, title: document.title, h1: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() || null, docH: document.documentElement.scrollHeight, elements: out }
  })
}

/** A typed address (a first visit, a reload, a shared link). Waits for the DOM, not the load event. */
export async function go(page, href) {
  await page.goto(href, { waitUntil: 'domcontentloaded' })
  await settle(page)
}

/** Taps an element the way a finger does: scrolled to the middle of the screen, then a touch at its centre. Whatever is drawn on top gets the tap. */
export async function tap(page, i) {
  const h = await page.$(`[data-ae="${i}"]`)
  if (!h) return { ok: false, covered: false }
  await h.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center' }))
  await page.waitForTimeout(150)
  const box = await h.boundingBox()
  if (!box) return { ok: false, covered: false }
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2
  const covered = await h.evaluate((el, [x, y]) => { const t = document.elementFromPoint(x, y); return !(t && (el === t || el.contains(t))) }, [cx, cy])
  await page.mouse.click(cx, cy)
  return { ok: true, covered }
}
