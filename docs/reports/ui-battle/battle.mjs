// The blind battle (J519): design 8 against designs 15, 18 and 21, on five surfaces, judged by four separate AI
// judges with a clean context. Pre-registered in PREREG.md before any judging.
//
//   cd / && SCRATCH_9D=<scratch> node <this file> <judge-png-dir> <out.json> [parallel]
//   (run from `/` so the judge's own working folder is the only project it can see)
//
// A judge is one headless agent process with its own system prompt, an empty environment and a fresh home (the 9d
// set-up, `cleanEnv` below is the simulation's own). The simulation's `callAgent` gives a role no tools, so it cannot
// see a picture. Here the judge gets ONE tool, Read, and a working folder that holds only two files, A.png and B.png.
// It never sees a version number, a file name that names a version, or the staging bar (cropped from its copies).
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanEnv } from '../../simulation/board/series-b/ai-coach/9d/llm.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const SEED = 519
export const REFERENCE = '8'
export const RIVALS = ['15', '18', '21']
export const SURFACES = ['home', 'discover', 'progress', 'me', 'chat']
export const CRITERIA = ['next_action', 'hierarchy', 'brand_fit', 'calm', 'consistency', 'readability']
export const CRITERIA_WORDS = { next_action: 'Clear next action', hierarchy: 'Visual hierarchy', brand_fit: 'Brand fit', calm: 'Calm', consistency: 'Consistency', readability: 'Readability' }

export const JUDGES = {
  designer: 'You are a senior product designer with fifteen years of mobile app work. You judge composition, hierarchy, spacing, type and the craft of the interface.',
  brand: 'You are the brand lead of a wellness company. The brand is: white and off-white grounds, espresso brown text, one gold gradient (pale yellow to gold to orange) used with restraint, the Mulish typeface, and a calm, warm, grown-up feeling. You judge how well a screen carries that brand.',
  user: 'You are a tired person who has just opened this wellness app for the first time, late at night, after a long day. You are not a designer and you use no design terms. You say plainly what you see, what you would tap, and how the screen makes you feel.',
  access: 'You are an accessibility reviewer. You judge text size, contrast between text and its ground, the size and spacing of things to tap, and whether the reading order is clear.',
}

export const TASK = `Two screens of the same wellness app are in your working folder: A.png and B.png. They show the same part of the app in two different designs. Read both pictures with the Read tool, then compare them.

Judge these six things, each on its own:
- next_action: is it clear what the one next thing to do is?
- hierarchy: does the eye know where to go first, second, third?
- brand_fit: white or off-white ground, espresso brown, a gold gradient used with restraint, calm and warm.
- calm: does the screen feel restful for a tired person, or busy?
- consistency: do the parts of the screen look like they belong to one system?
- readability: can the text be read easily at phone size?

For each, say which screen is better: "A", "B" or "tie" (use "tie" only when you truly cannot tell them apart on that point), and give one short sentence of reason that names something you can see.

Answer with ONE JSON object and nothing else, in this exact shape:
{"next_action":{"winner":"A","reason":"..."},"hierarchy":{"winner":"B","reason":"..."},"brand_fit":{"winner":"tie","reason":"..."},"calm":{"winner":"A","reason":"..."},"consistency":{"winner":"A","reason":"..."},"readability":{"winner":"B","reason":"..."},"overall":{"winner":"A","reason":"..."}}`

/** A small seeded generator (mulberry32), so the sides are the same on every run. */
function rng(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** The 15 pairs, each judged twice: once with the seeded side, once swapped. 30 line-ups × 4 judges = 120 calls. */
export function lineups() {
  const r = rng(SEED)
  const out = []
  for (const surface of SURFACES) for (const rival of RIVALS) {
    const refIsA = r() < 0.5
    for (const pass of [1, 2]) {
      const a = (pass === 1) === refIsA ? REFERENCE : rival
      out.push({ id: `${surface}-v${rival}-p${pass}`, surface, rival, pass, A: a, B: a === REFERENCE ? rival : REFERENCE })
    }
  }
  return out
}

function callJudge({ system, dir, timeoutMs = 420000 }) {
  const args = ['-p', '--tools', 'Read', '--allowedTools', 'Read', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--effort', 'medium', '--system-prompt', system]
  if (process.env.MODEL_9D) args.push('--model', process.env.MODEL_9D)
  return new Promise((res, rej) => {
    const t0 = Date.now()
    const ch = spawn(process.env.CLAUDE_BIN || 'claude', args, { cwd: dir, env: cleanEnv(), stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = ''
    const timer = setTimeout(() => { ch.kill('SIGKILL'); rej(new Error('timeout')) }, timeoutMs)
    ch.stdout.on('data', (d) => { out += d }); ch.stderr.on('data', (d) => { err += d })
    ch.on('close', () => {
      clearTimeout(timer)
      try {
        const j = JSON.parse(out.trim().split('\n').reverse().find((l) => l.startsWith('{')))
        if (j.is_error) return rej(new Error(`agent error: ${String(j.result).slice(0, 200)}`))
        const u = j.usage || {}
        res({ text: String(j.result ?? ''), ms: Date.now() - t0, turns: j.num_turns ?? 1, usage: { in: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), out: u.output_tokens || 0 } })
      } catch { rej(new Error(`bad agent output: ${(out || err).slice(0, 300)}`)) }
    })
    ch.stdin.end(TASK)
  })
}

export function parseVerdict(text) {
  const m = /\{[\s\S]*\}/.exec(text)
  if (!m) return null
  try {
    const j = JSON.parse(m[0])
    for (const c of [...CRITERIA, 'overall']) if (!j[c] || !['A', 'B', 'tie'].includes(j[c].winner) || typeof j[c].reason !== 'string') return null
    return j
  } catch { return null }
}

async function main() {
  const [png, outFile, par = '4', limit] = process.argv.slice(2)
  const scratch = process.env.SCRATCH_9D
  if (!png || !outFile || !scratch) throw new Error('usage: SCRATCH_9D=<scratch> node battle.mjs <judge-png-dir> <out.json> [parallel]')
  const store = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf8')) : { seed: SEED, calls: 0, retries: 0, verdicts: {} }
  const jobs = []
  for (const l of lineups()) for (const judge of Object.keys(JUDGES)) if (!store.verdicts[`${l.id}-${judge}`]) jobs.push({ l, judge })
  if (limit) jobs.length = Math.min(jobs.length, +limit) // a trial of the set-up; the full run takes no limit
  console.log(`${jobs.length} judgements to make`)
  let next = 0
  const worker = async () => {
    while (next < jobs.length) {
      const { l, judge } = jobs[next++]
      const key = `${l.id}-${judge}`
      const dir = resolve(scratch, 'pairs', key)
      mkdirSync(dir, { recursive: true })
      copyFileSync(resolve(png, `v${l.A}-${l.surface}.png`), resolve(dir, 'A.png'))
      copyFileSync(resolve(png, `v${l.B}-${l.surface}.png`), resolve(dir, 'B.png'))
      // One retry when the answer is not the JSON asked for or the process fails; after that the judgement is recorded as missing.
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          store.calls++
          const r = await callJudge({ system: JUDGES[judge], dir })
          const v = parseVerdict(r.text)
          if (v && r.turns >= 2) { store.verdicts[key] = { ...l, judge, verdict: v, turns: r.turns, ms: r.ms, usage: r.usage }; break }
          store.retries++
          if (attempt === 2) store.verdicts[key] = { ...l, judge, verdict: null, note: r.turns < 2 ? 'did not read the pictures' : 'not the JSON asked for' }
        } catch (e) {
          store.retries++
          if (attempt === 2) store.verdicts[key] = { ...l, judge, verdict: null, note: String(e.message).slice(0, 80) }
        }
      }
      writeFileSync(outFile, JSON.stringify(store, null, 1))
      console.log(key, store.verdicts[key]?.verdict ? store.verdicts[key].verdict.overall.winner : 'MISSING')
    }
  }
  await Promise.all(Array.from({ length: +par }, worker))
  console.log(`done: ${store.calls} calls, ${store.retries} retries`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1) })
export { here }
