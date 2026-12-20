// Phase A proof (J429): the naturalness layer changes words and timing only. Every simulation file is reduced to what
// is NOT text or time (plays, check-in values, answers taken or not, chip picks, swaps, outcomes, uplift, goal score,
// Brier, seeds, verdict inputs, power, cost) and compared byte for byte with a saved copy of the files before.
// The J420 method (strip and compare), written before the naturalness layer was built.
//
//   node docs/simulation/board/series-b/audit/strip-compare.mjs <dir with the files before> [--paths]
//
// Stripped: every message text (Aurelia's and the person's), the person's display parts, latency and typing stamps,
// chip captions, reminder bodies, card intros and labels, statements (messages nobody answers: they carry no roll),
// the coach's wait after a question left unanswered (J436: `reply.wait`, a time like `lat`),
// the composer's merge bookkeeping, and the persona voice brief. Kept: every log entry that asks something (its id,
// kind, roll, threshold, answer kind, check-in, swap, trial, sheet picks), every chapter's play, steer change, data
// decisions, life events, agent actions, choice, and every number in the iteration, variant and power files.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const DROP = new Set(['text', 'said', 'parts', 'lat', 'bc', 'hint', 'say', 'label', 'voice', 'merged', 'folded', 'nx', 'natural', 'saidParts', 'saidLat', 'tease', 'quiet', 'sys', 'core', 'len', 'base', 'consent', 'wait'])
const ASK_KEYS = ['id', 'ui', 'slot', 'window', 'reply', 'checkin', 'swap', 'trial', 'sheet', 'offer', 'brain', 'format']
function strip(x, key = '') {
  if (Array.isArray(x)) {
    if (key === 'log') return x.filter((e) => e && e.reply && e.reply.kind !== 'n/a').map((e) => strip(Object.fromEntries(ASK_KEYS.filter((k) => k in e).map((k) => [k, e[k]])), 'entry'))
    if (key === 'reminders') return x.map((r) => ({ day: r.day, n: r.n, agent: r.agent, at: /sent at ([\d:]+)/.exec(r.text)?.[1] ?? null }))
    return x.map((v) => strip(v))
  }
  if (x && typeof x === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(x)) {
      if (DROP.has(k)) continue
      // A chip or change-sheet pick is a decision (it can steer the branch), so its label is kept; typed words are not.
      if (k === 'reply' && v && typeof v === 'object') { const { t, late, ...rest } = v; out.reply = strip({ ...rest, answered: t !== null && t !== undefined, ...(x.ui === 'chips' || x.ui === 'change' ? { pick: t } : {}) }); continue }
      if (k === 'steer' && v && typeof v === 'object') { const { sentence, ...rest } = v; out.steer = strip({ ...rest, referral: v.change === 'referral' ? sentence : undefined }); continue }
      out[k] = strip(v, k)
    }
    return out
  }
  return x
}
const before = process.argv[2]
if (!before) { console.error('usage: strip-compare.mjs <dir with the files before>'); process.exit(2) }
const dir = resolve(root, 'src/admin/data/simulation')
const files = readdirSync(before).filter((f) => /^seriesB-.*\.json$/.test(f))
let bad = 0
for (const f of files) {
  const a = JSON.stringify(strip(JSON.parse(readFileSync(resolve(before, f), 'utf8'))))
  const b = JSON.stringify(strip(JSON.parse(readFileSync(resolve(dir, f), 'utf8'))))
  if (a === b) { console.log(`identical  ${f}  (${a.length} bytes after stripping)`); continue }
  bad++
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  console.log(`DIFFERS    ${f}  at byte ${i}:\n  before …${a.slice(Math.max(0, i - 160), i + 120)}\n  after  …${b.slice(Math.max(0, i - 160), i + 120)}`)
  // J435: `--paths` lists every differing path, so a reader can see that only text-derived counts moved.
  if (process.argv.includes('--paths')) for (const d of diffPaths(JSON.parse(a), JSON.parse(b)).slice(0, 80)) console.log(`    ${d}`)
}
function diffPaths(x, y, at = '') {
  if (JSON.stringify(x) === JSON.stringify(y)) return []
  if (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y)) {
    const keys = [...new Set([...Object.keys(x), ...Object.keys(y)])]
    return keys.flatMap((k) => diffPaths(x[k], y[k], `${at}.${k}`))
  }
  return [`${at}: ${JSON.stringify(x)?.slice(0, 80)} → ${JSON.stringify(y)?.slice(0, 80)}`]
}
process.exit(bad ? 1 : 0)
