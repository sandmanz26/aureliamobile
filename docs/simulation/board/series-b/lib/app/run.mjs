// J457 / U350: the app layer of a run. From a config with `app` (lib/configs/app-dry.mjs), runs the app model on every app
// seed on worker threads (lib/parallel.mjs; output identical for any worker count), then writes into the repo:
//
//   <app.out>/run.json         per seed, per person: the policy, sessions, chat consistency
//   <app.out>/events.json      every app event of every seed (click-insights-like rows)
//   <app.out>/metrics.json     the APP_METRICS per seed and their mean over seeds
//   <app.out>/manifest.json    the formula manifest: every metric formula, every policy formula, the inputs' hashes
//   <app.out>/gate.json        the app-log gate (gate.mjs) on every seed
//   <app.out>/held-notes.json  UI findings, never app changes (standing rule)
//   src/sim/app/samples/<key>.json  the board seed's events per person (what the Simulation Board replays)
//
//   node docs/simulation/board/series-b/lib/app/run.mjs app-dry [--check] [--workers N]
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mapSeeds, defaultWorkers } from '../parallel.mjs'
import { APP_METRICS } from '../metrics/app/index.mjs'
import { FORMULAS, NATURAL_USE_DIR, NATURAL_USE_FIELDS, PSYCH_FILE, naturalUseFile } from './policy.mjs'
import { loadAppWorld, FEATURES, ambiguityOf, adLikeOf, sizeOf } from './world.mjs'
import { appGate } from './gate.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../../../..')
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)
const round = (x) => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, round(v)])) : x)

export async function runApp(cfg, { check = false, workers = defaultWorkers(), log = console.log } = {}) {
  const A = cfg.app
  if (!A || !Array.isArray(A.seeds)) return { skipped: true, why: 'no runnable app layer in this config' }
  const t0 = Date.now()
  const exportFile = resolve(ROOT, A.chatExport)
  const chatBefore = hash(readFileSync(exportFile, 'utf8'))
  const items = A.seeds.flatMap((seed) => A.personas.map((pid) => ({ seed, pid })))
  const rows = await mapSeeds({ task: 'app/runner.mjs', fn: 'appTask', items, args: { days: A.days, exportFile }, workers })
  const seconds = (Date.now() - t0) / 1000
  const W = loadAppWorld()
  const bySeed = Object.fromEntries(A.seeds.map((s) => [s, rows.filter((r) => r.seed === s)]))
  const metrics = {}
  for (const [seed, P] of Object.entries(bySeed)) metrics[seed] = Object.fromEntries(Object.values(APP_METRICS).map((m) => [m.id, round(m.compute(P, { days: A.days }))]))
  const meanOf = (id) => { const xs = Object.values(metrics).map((m) => m[id]); if (typeof xs[0] === 'number') return round(xs.reduce((a, b) => a + b, 0) / xs.length); if (xs[0] && 'effect' in xs[0]) return round({ chat: xs.reduce((a, b) => a + b.chat, 0) / xs.length, merged: xs.reduce((a, b) => a + b.merged, 0) / xs.length, effect: xs.reduce((a, b) => a + b.effect, 0) / xs.length }); return xs }
  const summary = Object.fromEntries(Object.keys(APP_METRICS).map((id) => [id, meanOf(id)]))
  // J463: the chat export parsed once and shared read-only by every seed's gate (was parsed once per seed).
  const chatData = JSON.parse(readFileSync(exportFile, 'utf8'))
  const gate = Object.fromEntries(Object.entries(bySeed).map(([seed, P]) => [seed, appGate(P, W, chatData)]))
  const gateBad = Object.values(gate).reduce((a, g) => a + g.findings, 0)
  // Held notes: UI findings from the model (never app changes).
  const dead = {}, edgeOnly = {}, reached = new Set(), confusedBy = {}, unmetBy = {}, slipBy = {}, hardBy = {}, overlooked = {}
  for (const r of rows) for (const e of r.events) {
    // J461: slips by screen, targets tapped in the hard zone one-handed, goals overlooked as banners (held notes).
    if (e.type === 'tap' && /^slip/.test(e.why ?? '')) slipBy[e.page] = (slipBy[e.page] ?? 0) + 1
    if (e.type === 'tap' && e.zone === 'hard') hardBy[`${e.page} · ${e.label}`] = (hardBy[`${e.page} · ${e.label}`] ?? 0) + 1
    if (e.type === 'skip') overlooked[`${e.page} · ${e.label}`] = (overlooked[`${e.page} · ${e.label}`] ?? 0) + 1
    if (e.type === 'view') reached.add(e.page)
    if (e.type === 'tap' && e.fx === 'nothing' && e.why !== 'rage') dead[e.page] = (dead[e.page] ?? 0) + 1
    if (e.type === 'tap' && e.confused) confusedBy[e.page] = (confusedBy[e.page] ?? 0) + 1
    if (e.type === 'tap' && e.match === false && e.why !== 'rage') unmetBy[e.page] = (unmetBy[e.page] ?? 0) + 1
    if (e.edgeOnly) edgeOnly[`${e.page} · ${e.role}:${e.label}`] = (edgeOnly[`${e.page} · ${e.role}:${e.label}`] ?? 0) + 1
  }
  const held = {
    about: 'UI findings from the app model, written as held notes, never as changes to the consumer app (standing rule). Dead taps here are mis-taps by the policy (a finger beside its target), so they say which screens crowd small targets, not that an element is broken.',
    deadTapsByScreen: dead,
    edgeOnly: { about: 'Edges map.mjs recorded whose element the screen read did not list (map coverage, READINESS item 8).', taps: edgeOnly },
    neverReached: W.patterns.filter((p) => !reached.has(p)),
    // J459 / U352: what the human model saw (natural-app-use skill §8: findings are held notes, never changes).
    ambiguousLabels: { about: 'Labels the map makes ambiguous (an unnamed control, one name for two places on a screen, or one word without its object): where a person may hesitate or tap a lookalike. Read from app-map.json.', screens: Object.fromEntries(W.patterns.map((p) => [p, (W.screens.get(p)?.elements ?? []).filter((e) => e.role !== 'textbox' && ambiguityOf(W, p, e) > 0).map((e) => `${e.role}:${e.name || '(no name)'}`)]).filter(([, xs]) => xs.length)) },
    confusedTapsByScreen: confusedBy,
    unmetExpectationsByScreen: unmetBy,
    // J461 (natural-app-use skill §3.7–3.11, §8): notes, never changes.
    adLikeElements: { about: 'Elements the map makes ad-like (a lone card spanning the frame, promotional words, a floating ask bar): people skip them at adLike × bannerBlind. Read from app-map.json.', screens: Object.fromEntries(W.patterns.map((p) => [p, (W.screens.get(p)?.elements ?? []).filter((e) => adLikeOf(p, e) > 0).map((e) => `${e.role}:${e.name} (${adLikeOf(p, e)})`)]).filter(([, xs]) => xs.length)) },
    goalsOverlookedAsBanners: overlooked,
    smallTargets: { about: 'Tappable elements under 44 px on their smaller side, measured on the map at 402 px (slips rise as they shrink).', screens: Object.fromEntries(W.patterns.map((p) => [p, (W.screens.get(p)?.elements ?? []).filter((e) => e.role !== 'textbox' && sizeOf(e) != null && sizeOf(e) < 44).length]).filter(([, n]) => n)) },
    slipsByScreen: slipBy,
    hardToReachTaps: { about: 'One-handed taps on targets in the hard zone (top and far side for the thumb).', taps: hardBy },
  }
  const board = Object.fromEntries(bySeed[A.boardSeed].map((r) => [r.pid, { policy: r.policy, sessions: r.sessions, events: r.events }]))
  const nuFiles = A.personas.filter((p) => naturalUseFile(p))
  const manifest = {
    schema: 'aurelia.simulation.app-manifest/1', key: cfg.key, label: cfg.label, request: cfg.request,
    inputs: {
      appMap: { file: 'docs/simulation/app-explore/app-map.json', version: W.version, uiVersion: W.uiVersion, counts: W.counts },
      psychology: { file: 'docs/simulation/board/series-b/lib/world/persona-psychology.json', hash: hash(readFileSync(PSYCH_FILE, 'utf8')) },
      naturalUse: { dir: 'docs/simulation/app-explore/natural-use/', assumption: 'A-use (J456)', fields: NATURAL_USE_FIELDS, persons: Object.fromEntries(nuFiles.map((p) => [p, hash(readFileSync(resolve(NATURAL_USE_DIR, `${p}.json`), 'utf8'))])), missing: A.personas.filter((p) => !naturalUseFile(p)) },
      chatExport: { file: A.chatExport, hash: chatBefore, note: 'read only; the chat side of the run' },
    },
    seeds: A.seeds, boardSeed: A.boardSeed, personas: A.personas, days: A.days,
    policy: FORMULAS,
    features: FEATURES.map((f) => ({ id: f.id, title: f.title, screens: f.screens })),
    metrics: Object.values(APP_METRICS).map((m) => ({ id: m.id, title: m.title, formula: m.formula, expr: m.expr, role: m.role, better: m.up == null ? null : m.up ? 'higher' : 'lower', value: summary[m.id] })),
    bridge: 'With the app layer off the merged timeline is the chat thread alone (src/sim/app/merged.ts, tested), and the chat export is read only (its hash is the same before and after the run).',
  }
  const out = resolve(ROOT, A.out)
  const files = {
    [resolve(out, 'run.json')]: { key: cfg.key, label: cfg.label, seeds: Object.fromEntries(Object.entries(bySeed).map(([s, P]) => [s, P.map((r) => ({ pid: r.pid, policy: r.policy, sessions: r.sessions, chat: r.chat }))])) },
    [resolve(out, 'events.json')]: Object.fromEntries(Object.entries(bySeed).map(([s, P]) => [s, Object.fromEntries(P.map((r) => [r.pid, r.events]))])),
    [resolve(out, 'metrics.json')]: { key: cfg.key, label: cfg.label, days: A.days, personas: A.personas.length, seeds: metrics, mean: summary },
    [resolve(out, 'manifest.json')]: manifest,
    [resolve(out, 'gate.json')]: { findings: gateBad, seeds: gate },
    [resolve(out, 'held-notes.json')]: held,
    [resolve(ROOT, `src/sim/app/samples/${cfg.key}.json`)]: { about: `${cfg.label}: the board seed (${A.boardSeed}) of the app layer, per person. Written by lib/app/run.mjs; never hand-edited.`, key: cfg.key, label: cfg.label, seed: A.boardSeed, days: A.days, chatIteration: 'series-b-iteration-8a1', persons: board, heldNotes: held },
  }
  let same = true
  for (const [f, v] of Object.entries(files)) {
    const s = `${JSON.stringify(v)}\n`
    if (check) { const ok = existsSync(f) && readFileSync(f, 'utf8') === s; if (!ok) { same = false; log(`DIFFERS ${f.replace(ROOT + '/', '')}`) } }
    else { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s) }
  }
  const chatAfter = hash(readFileSync(exportFile, 'utf8'))
  if (chatAfter !== chatBefore) throw new Error('the chat export changed during the app run (bridge broken)')
  log(`app: ${A.personas.length} people × ${A.days} days × ${A.seeds.length} seeds in ${seconds.toFixed(2)} s (${workers} workers); gate ${gateBad} findings; ${check ? (same ? 'identical' : 'DIFFERS') : 'written'}`)
  return { same, gateBad, seconds, summary, metrics }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const key = process.argv[2]
  const { configOf } = await import('../configs/index.mjs')
  const i = process.argv.indexOf('--workers')
  const r = await runApp(configOf(key), { check: process.argv.includes('--check'), workers: i > 0 ? Number(process.argv[i + 1]) : defaultWorkers() })
  process.exit(r.skipped || (r.same && !r.gateBad) ? 0 : 1)
}
