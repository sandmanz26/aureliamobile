// J453: board phone vs real v15 app, same moments, 402/375/1440. node shots.mjs <repo> <outDir> <url>
import { resolve } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
const [root, out, url] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const { createServer } = await import(resolve(root, 'node_modules/vite/dist/node/index.js'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const Sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const T = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const Lock = await server.ssrLoadModule('/src/demo/siteLock.ts')
const LOCK = Lock.SITE_PASSWORD
await server.close()
const { readFileSync } = await import('node:fs')
const data = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration8a1.json'), 'utf8'))
// Find one moment of each kind across personas/chapters.
const want = { offer: null, checkin: null, data: null, reminder: null, referral: null, composer: null }
for (const p of data.personas) for (const c of p.chapters) {
  let steps
  try { steps = T.withBuilds(c, Sim.thread(p, c)) } catch { continue }
  steps.forEach((s, i) => {
    const at = (k, playing) => { if (!want[k]) want[k] = T.toScreen(p, c, steps, i + 1, playing) }
    if (s.k === 'ai' && s.e.apply && s.e.offer) at('offer', false)
    if (s.k === 'ai' && s.e.hint) at('checkin', false)
    if (s.k === 'ai' && s.e.card && (s.e.card.brain?.length || s.e.card.sources?.length)) at('data', false)
    if (s.k === 'reminder') at('reminder', true)
    if (s.k === 'steer' && s.change === 'referral') at('referral', false)
    if (s.k === 'user' && s.kind === 'typed') at('composer', true)
  })
}
const found = Object.fromEntries(Object.entries(want).map(([k, v]) => [k, !!v]))
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const report = { found, shots: [], similarity: {} }
const init = (l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.ui.version', '15'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }
async function domSig(page, sel) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel); if (!el) return null
    const walk = (n, d) => d > 6 ? '' : `${n.tagName}.${[...n.classList].sort().join('.')}[${[...n.children].map((c) => walk(c, d + 1)).join(',')}]`
    return walk(el, 0)
  }, sel)
}
for (const w of [402, 375, 1440]) {
  const vp = { width: w, height: w === 1440 ? 900 : 874 }
  // Board phone: the frame at its own width (on the board it is always a 402px phone; 1440 shows the board page).
  const frame = await b.newPage({ viewport: w === 1440 ? { width: 402, height: 874 } : vp })
  await frame.addInitScript(init, LOCK)
  await frame.goto(`${url}/__sim/chat.html`); await frame.waitForSelector("header", { timeout: 60000 })
  for (const [k, sc] of Object.entries(want)) {
    if (!sc || w === 1440) continue
    await frame.evaluate((sc) => window.postMessage({ type: 'aurelia-sim:screen', screen: { ...sc, follow: true } }, location.origin), sc)
    await frame.waitForTimeout(k === 'composer' ? 300 : 700)
    const f = `j453-board-${k}-${w}.png`; await frame.screenshot({ path: `${out}/${f}` }); report.shots.push(f)
  }
  // Real app: v15 chat (header, coach opener, footer, composer) and Create's coach card.
  const app = await b.newPage({ viewport: vp })
  await app.addInitScript(init, LOCK)
  const go = async (path) => { await app.evaluate((path) => { history.pushState({ usr: null, key: 'j453' + path, idx: 1 }, '', path); dispatchEvent(new PopStateEvent('popstate', { state: history.state })) }, path); await app.waitForTimeout(4000) }
  await app.goto(`${url}/login`); await app.getByRole('button', { name: 'Continue with Google' }).click({ timeout: 60000 }); await app.waitForTimeout(2500)
  await go('/home')
  let f = `j453-app-home-${w}.png`; await app.screenshot({ path: `${out}/${f}` }); report.shots.push(f)
  await go('/chat')
  f = `j453-app-chat-${w}.png`; await app.screenshot({ path: `${out}/${f}` }); report.shots.push(f)
  if (w !== 1440) {
    // DOM structure of the shared pieces, app vs board (header, composer form, footer caveat).
    const sim = frame
    await sim.evaluate(() => window.postMessage({ type: 'aurelia-sim:screen', screen: { title: '', items: [], typing: false, typedLive: null, banner: null, follow: false, focus: null, sheet: null } }, location.origin)); await sim.waitForTimeout(500)
    for (const [name, sel] of [['header', 'header'], ['composer', 'form'], ['caveat', 'p.text-\\[\\#9D9D9D\\]']]) {
      const a = await domSig(app, sel), s = await domSig(sim, sel)
      const ba = await app.locator(sel).first().screenshot({ timeout: 5000 }).catch(() => null), bs = await sim.locator(sel).first().screenshot({ timeout: 5000 }).catch(() => null)
      report.similarity[`${name}-${w}`] = { domIdentical: !!a && a === s, appBytes: ba?.length ?? 0, boardBytes: bs?.length ?? 0, pixelIdentical: !!ba && !!bs && Buffer.compare(ba, bs) === 0 }
      if (ba) writeFileSync(`${out}/j453-cmp-${name}-app-${w}.png`, ba)
      if (bs) writeFileSync(`${out}/j453-cmp-${name}-board-${w}.png`, bs)
    }
  }
  await frame.close(); await app.close()
}
const board = await b.newPage({ viewport: { width: 1440, height: 900 } })
await board.addInitScript(init, LOCK)
await board.goto(`${url}/admin/simulation`); await board.waitForTimeout(20000)
await board.screenshot({ path: `${out}/j453-board-page-1440.png` }); report.shots.push('j453-board-page-1440.png')
await b.close()
console.log(JSON.stringify(report, null, 1))
