// The step cache and the run log of run.mjs (J463). The product owner approved: "cache unchanged results" and "save the
// results in a log / file so the next run is easier to read".
//
// Content-addressed: a step's key is the sha-256 of everything it can read: the step's name, the run's key and mode
// (check, dry), the config, the frozen engine's hash, the Node version, and the content of every file in the step's
// input universe: the simulation code and data (docs/simulation/**: configs, personas, world, the engine, seeds,
// phrasebook, prereg; src/admin/data/**, src/brain/**, src/v14/proto/**, src/sim/**, the app-explore JSON outputs,
// package-lock.json, vite.config.ts), and for the browser steps (probe, shots, panel) the whole consumer and admin
// source too (src/**, index.html, public/**). Committed outputs a step compares with (--check) are inputs, so a reused
// "identical" is the same comparison on the same bytes. Broad on purpose: a reuse is only ever claimed on inputs that
// are byte for byte the same; anything else runs.
//
// A step whose key is in the index is reused: its recorded outputs are checked against the files on disk (and restored
// from blobs/ when they differ), its log lines are printed again, and its ok / failed result stands. A step that did not
// really run (no dev server) is never stored. --no-cache runs everything and still records.
//
//   series-b/cache/index.json   the index (in git): key → step, run, mode, result, seconds, input hash, outputs, log
//   series-b/cache/blobs/<sha>  output contents for restoring (git-ignored; large)
//   series-b/runlogs/<run>-<timestamp>.{json,md}  one run log per run (in git)
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const ROOT = resolve(here, '../../../../..')
export const SERIES = resolve(here, '..')
export const CACHE_DIR = resolve(SERIES, 'cache')
export const INDEX = resolve(CACHE_DIR, 'index.json')
export const BLOBS = resolve(CACHE_DIR, 'blobs')
export const RUNLOGS = resolve(SERIES, 'runlogs')
export const SCHEMA = 'aurelia.simulation.step-cache/1'
const MAX_ENTRIES = 400

const SIM_INPUTS = ['docs/simulation', 'src/admin/data', 'src/brain', 'src/v14/proto', 'src/sim', 'package-lock.json', 'vite.config.ts', 'docs/reports/app-explore']
const UI_INPUTS = ['src', 'index.html', 'public']
export const BROWSER_STEPS = new Set(['probe', 'shots', 'panel'])
/** Never in a key: what the pipeline itself writes about a run, logs, scratch, and the map's UI-hash sidecar. */
const EXCLUDED = (rel) => rel.includes('node_modules/') || rel.startsWith('docs/simulation/board/series-b/cache/') || rel.startsWith('docs/simulation/board/series-b/runlogs/') ||
  rel.startsWith('docs/simulation/board/series-b/lib/drafts/') || rel.endsWith('.log') || rel.endsWith('.DS_Store') || rel === 'docs/simulation/app-explore/app-map.uihash.json' ||
  (rel.startsWith('docs/reports/app-explore/') && !rel.endsWith('.json'))

const sha = (buf) => createHash('sha256').update(buf).digest('hex')
const memo = new Map() // rel → { m, s, h }: a file is re-read only when its mtime or size moved
function fileHash(abs, rel) {
  let st
  try { st = statSync(abs) } catch { return null }
  const m = memo.get(rel)
  if (m && m.m === st.mtimeMs && m.s === st.size) return m.h
  const h = sha(readFileSync(abs))
  memo.set(rel, { m: st.mtimeMs, s: st.size, h })
  return h
}
function walk(rel, out, filter) {
  const abs = resolve(ROOT, rel)
  let st
  try { st = statSync(abs) } catch { return }
  if (st.isFile()) { if (filter(rel)) out.push(rel); return }
  if (!st.isDirectory() || rel.endsWith('node_modules')) return
  for (const n of readdirSync(abs).sort()) walk(rel ? `${rel}/${n}` : n, out, filter)
}
/** { rel: sha } of every file under the given roots that passes `filter`. */
export function snapshot(roots, filter = (r) => !EXCLUDED(r)) {
  const files = []
  for (const r of roots) walk(r, files, filter)
  const out = {}
  for (const f of [...new Set(files)].sort()) { const h = fileHash(resolve(ROOT, f), f); if (h) out[f] = h }
  return out
}
export const inputRoots = (step) => (BROWSER_STEPS.has(step) ? [...SIM_INPUTS, ...UI_INPUTS] : SIM_INPUTS)

/** The step's key. `exclude` lists files written by steps that may run at the same time and that this step does not read. */
export function stepKey(step, { cfg, mode, engine, exclude = [] }) {
  const ex = new Set(exclude)
  // No simulation step reads a Markdown file (checked J463: the .md files under docs/simulation are written or read
  // by people, never by a step's code), so notes and docs can change without invalidating a step. The browser steps
  // keep them: the app can import a document as text.
  const md = BROWSER_STEPS.has(step) ? () => false : (r) => r.endsWith('.md')
  const snap = snapshot(inputRoots(step), (r) => !EXCLUDED(r) && !ex.has(r) && !md(r))
  const inputHash = sha(Object.entries(snap).map(([f, h]) => `${f}\u0000${h}`).join('\n'))
  const key = sha(JSON.stringify({ schema: SCHEMA, step, run: cfg.key, mode, engine, node: process.version, cfg: JSON.stringify(cfg), inputHash }))
  return { key, inputHash: inputHash.slice(0, 16), files: Object.keys(snap).length }
}

export function readIndex() {
  try { return JSON.parse(readFileSync(INDEX, 'utf8')) } catch { return { schema: SCHEMA, about: 'run.mjs step cache (lib/cache.mjs): key → a step result. Reused only when every input is byte for byte the same.', entries: {} } }
}
/** Merge entries into the index (child processes each add their own; last writer wins per key). */
export function writeEntries(entries) {
  mkdirSync(CACHE_DIR, { recursive: true })
  const ix = readIndex()
  for (const e of entries) ix.entries[e.key] = e
  const keys = Object.keys(ix.entries).sort((a, b) => (ix.entries[b].at ?? '').localeCompare(ix.entries[a].at ?? ''))
  for (const k of keys.slice(MAX_ENTRIES)) delete ix.entries[k]
  const sorted = Object.fromEntries(Object.keys(ix.entries).sort().map((k) => [k, ix.entries[k]]))
  writeFileSync(INDEX, `${JSON.stringify({ ...ix, entries: sorted }, null, 1)}\n`)
}

/** Files a step wrote: the input universe (as keyed) and the folders it writes outside it (drafts, screenshots),
 *  before → after. Another step's folders are not watched, so a step running beside it is never credited with them. */
export function watchSnapshot(step, dirs = []) {
  const own = (r) => !r.includes('node_modules/') && !r.endsWith('.log')
  return { ...snapshot(inputRoots(step)), ...snapshot(dirs, own) }
}
export function changedFiles(before, after) {
  const out = {}
  for (const [f, h] of Object.entries(after)) if (before[f] !== h) out[f] = h
  return out
}
export function storeBlobs(outputs) {
  mkdirSync(BLOBS, { recursive: true })
  for (const [f, h] of Object.entries(outputs)) { const b = resolve(BLOBS, h); if (!existsSync(b)) copyFileSync(resolve(ROOT, f), b) }
}
/** Bring a reused step's outputs back: true when every output is on disk with its recorded bytes. */
export function restoreOutputs(outputs) {
  for (const [f, h] of Object.entries(outputs ?? {})) {
    const abs = resolve(ROOT, f)
    if (existsSync(abs) && sha(readFileSync(abs)) === h) continue
    const b = resolve(BLOBS, h)
    if (!existsSync(b)) return false
    mkdirSync(dirname(abs), { recursive: true })
    copyFileSync(b, abs)
  }
  return true
}

/** The run log: one JSON and a short Markdown file per run under series-b/runlogs/. */
export function writeRunLog(log) {
  mkdirSync(RUNLOGS, { recursive: true })
  const stamp = log.started.replace(/[:.]/g, '-').replace(/-\d{3}Z$/, 'Z')
  const base = resolve(RUNLOGS, `${log.run}-${stamp}`)
  writeFileSync(`${base}.json`, `${JSON.stringify(log, null, 1)}\n`)
  const fmt = (s) => (s == null ? '' : `${s.toFixed(1)}`)
  const rows = log.steps.map((s) => `| ${s.step} | ${s.status} | ${s.why.replace(/\|/g, '/')} | ${s.inputHash ?? ''} | ${fmt(s.seconds)} | ${s.gate ?? ''} | ${(Object.keys(s.outputs ?? {}).join(', ') || '').replace(/\|/g, '/')} |`)
  const md = [
    `# Run log · ${log.label} · ${log.started}`,
    '',
    `\`${log.command}\` · commit ${log.commit} · ${log.workers} worker(s)${log.workersWhy ? ` (${log.workersWhy})` : ''} · cache ${log.cache ? 'on' : 'off (--no-cache)'} · ${log.parallel ? 'independent checks in parallel' : 'serial'}`,
    '',
    `**Result: ${log.ok ? 'every step passed' : `stopped: ${log.failed.join(', ')}`}** · wall ${log.wallSeconds.toFixed(1)} s · peak memory (this process tree) ${log.peakRssMb ?? '?'} MB · ${log.steps.filter((s) => s.status === 'reused').length} of ${log.steps.length} steps reused`,
    '',
    '| Step | Ran or reused | Why | Input hash | Seconds | Gate | Output files |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
    'Reused = the same inputs byte for byte as a stored run of that step (lib/cache.mjs); its outputs were checked on disk. Read the JSON beside this file for each step\'s printed lines.',
    '',
  ].join('\n')
  writeFileSync(`${base}.md`, md)
  return { json: relative(ROOT, `${base}.json`), md: relative(ROOT, `${base}.md`) }
}
