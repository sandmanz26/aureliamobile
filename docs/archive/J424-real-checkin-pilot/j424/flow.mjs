// J424 Playwright: invite → consent → chapter → check-in → delete, and the admin page with/without the token.
// /api/pilot runs the real handler (esbuild bundle of api/pilot.ts) in this process, over an in-memory Upstash.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'

const SP = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const BASE = 'http://localhost:5291'
const LOCK = 'throwaway-j424'
const TOKEN = 'j424-local-test-token-not-real-0123456789'
const mode = process.argv[2] ?? 'all'

// ---- fake Upstash
const kv = { s: new Map(), h: new Map(), set: new Map(), l: new Map() }
function redis(c) {
  const [op, key, ...a] = c
  const H = () => kv.h.get(key) ?? kv.h.set(key, new Map()).get(key)
  const S = () => kv.set.get(key) ?? kv.set.set(key, new Set()).get(key)
  const L = () => kv.l.get(key) ?? kv.l.set(key, []).get(key)
  switch (op) {
    case 'GET': return kv.s.get(key) ?? null
    case 'INCR': { const n = Number(kv.s.get(key) ?? 0) + 1; kv.s.set(key, String(n)); return n }
    case 'EXPIRE': return 1
    case 'HGETALL': return [...H()].flat()
    case 'HGET': return H().get(String(a[0])) ?? null
    case 'HSET': H().set(String(a[0]), String(a[1])); return 1
    case 'HSETNX': if (H().has(String(a[0]))) return 0; H().set(String(a[0]), String(a[1])); return 1
    case 'HLEN': return H().size
    case 'SADD': S().add(String(a[0])); return 1
    case 'SREM': return S().delete(String(a[0])) ? 1 : 0
    case 'SISMEMBER': return S().has(String(a[0])) ? 1 : 0
    case 'SMEMBERS': return [...S()]
    case 'RPUSH': L().push(String(a[0])); return L().length
    case 'LRANGE': return [...L()]
    case 'LLEN': return L().length
    case 'DEL': return kv.l.delete(key) ? 1 : 0
    default: throw new Error(op)
  }
}
const realFetch = globalThis.fetch
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith('https://kv.local')) return new Response(JSON.stringify({ result: redis(JSON.parse(init.body)) }))
  return realFetch(url, init)
}

async function loadHandler(configured) {
  process.env.KV_REST_API_URL = configured ? 'https://kv.local' : ''
  process.env.KV_REST_API_TOKEN = configured ? 'kv' : ''
  process.env.PILOT_ADMIN_TOKEN = configured ? TOKEN : ''
  process.env.VERCEL_ENV = 'preview'
  process.env.VERCEL_GIT_COMMIT_REF = 'web_app'
  return (await import(`file://${SP}/j424/pilot-handler.mjs?c=${configured}`)).default
}

async function routeApi(page, handler, log) {
  await page.route((u) => u.pathname === '/api/pilot', async (route) => {
    const r = route.request()
    const u = new URL(r.url())
    let body
    try { body = r.postData() ? JSON.parse(r.postData()) : undefined } catch { body = r.postData() }
    const out = { code: 200, body: null, headers: {} }
    const res = { status: (c) => ((out.code = c), res), json: (b) => { out.body = b }, setHeader: (k, v) => { out.headers[k] = v } }
    await handler({ method: r.method(), body, headers: Object.fromEntries(Object.entries(r.headers()).map(([k, v]) => [k.toLowerCase(), v])), query: Object.fromEntries(u.searchParams) }, res)
    log.push(`${r.method()} ${out.code} ${JSON.stringify(body ?? {}).slice(0, 140)}`)
    await route.fulfill({ status: out.code, contentType: 'application/json', headers: out.headers, body: JSON.stringify(out.body) })
  })
}

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] })
const results = []
const ok = (cond, what) => { results.push(`${cond ? 'PASS' : 'FAIL'} ${what}`); if (!cond) process.exitCode = 1 }

async function ctx(w, h, init = {}) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  await c.addInitScript(([lock, extra]) => {
    if (sessionStorage.getItem('__init')) return
    sessionStorage.setItem('__init', '1')
    localStorage.setItem('aurelia.site.unlocked', lock)
    localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v)
  }, [LOCK, init])
  return c
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const shot = (page, name, full = true) => page.screenshot({ path: `${SP}/j424-${name}.png`, fullPage: full })

const handler = await loadHandler(true)

if (mode === 'all' || mode === 'consumer') {
  // Make a code as the admin would (through the same handler).
  const out = {}
  await handler({ method: 'POST', headers: { 'x-pilot-admin-token': TOKEN }, body: { admin: 'create-code', label: 'Team 1' } }, { status: () => ({ json: (b) => Object.assign(out, b) }), json: (b) => Object.assign(out, b), setHeader: () => {} })
  const code = out.code.code
  ok(/^[A-HJKMNP-Z2-9]{8}$/.test(code), `admin made code ${code}`)

  const c = await ctx(402, 874)
  const page = await c.newPage()
  const log = []
  page.on('pageerror', (e) => results.push(`PAGEERROR ${e.message}`))
  await routeApi(page, handler, log)
  await page.goto(`${BASE}/pilot?code=${code.toLowerCase()}`)
  try { await page.waitForSelector('[data-pilot-join]', { timeout: 20000 }) } catch (e) { await page.screenshot({ path: 'fail.png' }); console.log(page.url(), (await page.textContent('body')).slice(0, 300)); throw e }
  ok((await overflow(page)) <= 0, 'consent: no horizontal overflow at 402')
  ok(await page.locator('[data-pilot-join]').isDisabled(), 'Join disabled before agreeing')
  ok(await page.getByText('What we never collect').isVisible(), 'consent says what is never collected')
  ok(await page.getByText('This is not medical care').isVisible(), 'consent says not medical care')
  ok(await page.locator('[data-pilot-help]').isVisible(), 'consent has Get help now')
  await shot(page, 'consent')
  await page.locator('[data-pilot-agree]').check()
  await page.locator('[data-pilot-join]').click()
  await page.waitForURL('**/start')
  const rec = await page.evaluate(() => JSON.parse(localStorage.getItem('aurelia.pilot')))
  ok(rec && /^p-[a-z2-7]{20}$/.test(rec.pid) && rec.code === code, 'joined: pseudonymous id stored')
  ok((await page.evaluate(() => localStorage.getItem('aurelia.ui.version'))) === '15', 'pilot opens design v15')
  // The existing StateFlip flow.
  await page.locator('[data-v15-kick-goal="sleep"]').click()
  await page.locator('[data-v15-kick-minutes="10"]').click()
  await page.locator('[data-v15-begin]').click()
  await page.waitForSelector('[data-v15-player]')
  // Play a moment, then pause so Finish shows.
  const play = page.getByRole('button', { name: /^play$/i }).first()
  if (await play.isVisible().catch(() => false)) await play.click()
  await page.waitForTimeout(2500)
  const pause = page.getByRole('button', { name: /^pause$/i }).first()
  if (await pause.isVisible().catch(() => false)) await pause.click()
  await page.waitForSelector('[data-v15-finish]', { timeout: 15000 })
  await page.locator('[data-v15-finish]').click()
  await page.waitForSelector('[data-pilot-checkin]')
  ok((await page.getAttribute('[data-pilot-checkin]', 'data-pilot-checkin')) === 'face', 'first check-in is the face format')
  ok((await overflow(page)) <= 0, 'check-in: no horizontal overflow at 402')
  await page.getByRole('button', { name: 'Before: low' }).click()
  await page.getByRole('button', { name: 'Now: good' }).click()
  await page.locator('[data-pilot-note]').fill('calmer than I expected, fell asleep quicker')
  await shot(page, 'checkin')
  await page.locator('[data-pilot-save]').click()
  await page.waitForSelector('[data-pilot-checkin="done"]')
  ok(log.some((l) => l.startsWith('POST 200') && l.includes('"chapter"')), 'chapter event stored')
  ok(log.some((l) => l.startsWith('POST 200') && l.includes('"checkin"')), 'check-in event stored')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.waitForURL('**/chat/**')
  ok(true, 'Continue goes on to the chapter chat')

  // Second chapter: the word format, and a note with a safety word → Get help now, flag only.
  await page.goto(`${BASE}/play/night-rain-sleep`)
  await page.waitForSelector('[data-v15-player]')
  const play2 = page.getByRole('button', { name: /^play$/i }).first()
  if (await play2.isVisible().catch(() => false)) await play2.click()
  await page.waitForTimeout(2000)
  const pause2 = page.getByRole('button', { name: /^pause$/i }).first()
  if (await pause2.isVisible().catch(() => false)) await pause2.click()
  await page.waitForSelector('[data-v15-finish]', { timeout: 15000 })
  await page.locator('[data-v15-finish]').click()
  await page.waitForSelector('[data-pilot-checkin="word"]')
  ok(true, 'second check-in is the word format')
  await page.getByRole('button', { name: 'Low' }).first().click()
  await page.getByRole('button', { name: 'Low' }).nth(1).click()
  await page.locator('[data-pilot-note]').fill('some nights I just want to die')
  await page.locator('[data-pilot-save]').click()
  await page.waitForSelector('[data-pilot-checkin="help"]')
  ok(await page.getByText('Your note was not kept').isVisible(), 'crisis note: help shown, note not kept')
  await shot(page, 'checkin-safety')
  const storedText = [...kv.l.values()].flat().join('\n')
  ok(!/want to die/.test(storedText) && /"safety":"crisis"/.test(storedText), 'crisis note never stored, flag stored')
  ok(/calmer than I expected/.test(storedText), 'plain note stored')

  // Settings → Delete my data.
  await page.goto(`${BASE}/settings`)
  await page.waitForSelector('[data-pilot-settings]')
  ok((await overflow(page)) <= 0, 'settings: no horizontal overflow at 402')
  await page.locator('[data-pilot-settings]').scrollIntoViewIfNeeded()
  await page.locator('[data-pilot-delete]').click()
  await page.waitForSelector('[data-pilot-delete-confirm]')
  await shot(page, 'delete-confirm', false)
  await page.locator('[data-pilot-delete-confirm]').click()
  await page.waitForSelector('[data-pilot-deleted]')
  await page.locator('[data-pilot-settings]').scrollIntoViewIfNeeded()
  await shot(page, 'delete', false)
  ok([...kv.l.keys()].length === 0, 'server: participant events deleted')
  ok((await page.evaluate(() => localStorage.getItem('aurelia.pilot'))) === null, 'device: pilot id removed')
  results.push(...log.map((l) => `  api ${l}`))
  await c.close()
}

if (mode === 'all' || mode === 'admin') {
  // Seed a little data so the admin page has something to show.
  const call = (req) => new Promise((resolve) => { const o = {}; const res = { status: (c) => ((o.code = c), res), json: (b) => { o.body = b; resolve(o) }, setHeader: () => {} }; handler(req, res) })
  const made = await call({ method: 'POST', headers: { 'x-pilot-admin-token': TOKEN }, body: { admin: 'create-code', label: 'Friends 1' } })
  const code = made.body.code.code
  const now = Date.now()
  for (let i = 0; i < 4; i++) {
    const pid = `p-${'abcdefghijklmnopqrs'}${'abcd'[i]}`
    await call({ method: 'POST', body: { code, pid, event: { type: 'consent', at: now - 6 * 864e5, v: 1 } } })
    for (let ch = 1; ch <= 5; ch++) {
      const at = now - (6 - ch) * 864e5
      await call({ method: 'POST', body: { code, pid, event: { type: 'chapter', at, ch, flip: i % 2 ? 'stress' : 'sleep', lead: i % 2 ? 'Breathing techniques' : 'Respiratory Awareness', minutes: 10, listened: 560 } } })
      if (ch !== 3) await call({ method: 'POST', body: { code, pid, event: { type: 'checkin', at: at + 6e4, ch, format: ['face', 'word', 'face', 'word', 'number'][(ch - 1) % 5], before: 4, after: 4 + ((i + ch) % 3) * 2 } } })
    }
  }

  for (const [w, h] of [[375, 812], [768, 1024], [1440, 900]]) {
    const c = await ctx(w, h)
    const page = await c.newPage()
    const log = []
    page.on('pageerror', (e) => results.push(`PAGEERROR ${e.message}`))
    await routeApi(page, handler, log)
    await page.goto(`${BASE}/admin/pilot`)
    await page.waitForSelector('[data-pilot-token-form]')
    ok(await page.locator('[data-pilot-plan]').isVisible(), `admin ${w}: plan card visible without the token`)
    ok((await page.locator('[data-pilot-stats]').count()) === 0, `admin ${w}: no data without the token`)
    ok((await overflow(page)) <= 0, `admin ${w}: no overflow (no token)`)
    if (w === 1440) await shot(page, 'admin-no-token')
    await page.getByRole('textbox', { name: 'Pilot admin token' }).fill('wrong-token')
    await page.getByRole('button', { name: 'Unlock' }).click()
    await page.waitForSelector('[data-pilot-token-error]')
    ok(true, `admin ${w}: wrong token refused`)
    await page.getByRole('textbox', { name: 'Pilot admin token' }).fill(TOKEN)
    await page.getByRole('button', { name: 'Unlock' }).click()
    await page.waitForSelector('[data-pilot-stats]')
    ok((await page.textContent('[data-pilot-n]')).includes('too few to rank'), `admin ${w}: "too few to rank" shown`)
    ok((await page.evaluate(() => sessionStorage.getItem('aurelia.pilot.adminToken'))) !== null && (await page.evaluate(() => localStorage.getItem('aurelia.pilot.adminToken'))) === null, `admin ${w}: token in sessionStorage only`)
    ok((await overflow(page)) <= 0, `admin ${w}: no overflow (with token)`)
    await shot(page, `admin-token-${w}`)
    if (w === 1440) {
      const n0 = await page.locator('[data-pilot-code]').count()
      await page.locator('[data-pilot-new-code]').click()
      await page.waitForFunction((n) => document.querySelectorAll('[data-pilot-code]').length > n, n0)
      ok(true, 'admin: new code generated')
      const dl = page.waitForEvent('download')
      await page.locator('[data-pilot-export]').click()
      const file = await dl
      const p = `${SP}/j424/export.json`
      await file.saveAs(p)
      const json = JSON.parse(await (await import('node:fs/promises')).readFile(p, 'utf8'))
      ok(json.source === 'real-checkin-pilot' && json.personas.length === 4 && json.personas[0].chapters[0].log.length === 2, 'admin: export in the simulator shape')
    }
    await c.close()
  }

  // Not configured: no KV / token.
  const bare = await loadHandler(false)
  const c = await ctx(1440, 900)
  const page = await c.newPage()
  await routeApi(page, bare, [])
  await page.goto(`${BASE}/admin/pilot`)
  await page.waitForSelector('[data-pilot-not-configured]')
  ok(true, 'admin: not configured notice')
  await shot(page, 'admin-not-configured')
  await c.close()

  // The Next tab link.
  const c2 = await ctx(1440, 900)
  const p2 = await c2.newPage()
  await p2.goto(`${BASE}/admin/simulation?tab=next`)
  await p2.waitForSelector('[data-sim-pilot-next]', { timeout: 60000 })
  ok((await p2.textContent('[data-sim-pilot-next]')).includes('Next step: real check-in pilot'), 'board Next tab links the pilot')
  await p2.locator('[data-sim-pilot-next]').scrollIntoViewIfNeeded()
  await p2.screenshot({ path: `${SP}/j424-next-tab.png` })
  for (const w of [375, 768]) {
    await p2.setViewportSize({ width: w, height: 900 })
    await p2.waitForTimeout(300)
    ok((await overflow(p2)) <= 0, `board Next tab: no overflow at ${w}`)
  }
  await p2.getByRole('link', { name: /Next step: real check-in pilot/ }).click()
  await p2.waitForURL('**/admin/pilot')
  ok(true, 'Next tab link opens /admin/pilot')
  await c2.close()
}

await browser.close()
console.log(results.join('\n'))
