/**
 * J423 / U316: the standing naturalness gate (HANDOFF §2 rule 17). Every iteration's phone threads, built by the board's
 * own code, must pass every check in docs/simulation/board/series-b/audit/naturalness.mjs: at most two Aurelia bubbles
 * and one question per turn, one consent per chapter, the branch following the answer, the chapter's title and length
 * said once, no internal ids, times and day separators in order and in waking hours, the clock matching the newest
 * message, no opener or question worn out, no persona line repeated, no broken template grammar, every question the
 * person asks answered, no therapy-speak, every reply after a question.
 */
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import d1 from './seriesB-iteration1.json'
import d2 from './seriesB-iteration2.json'
import d3 from './seriesB-iteration3.json'
import d4 from './seriesB-iteration4.json'
import d5 from './seriesB-iteration5.json'
import d6 from './seriesB-iteration6.json'
import { thread, type SimData } from './simulation'
import { routineOf, stampChapter } from './timeline'
import { VALIDITY } from './validity'
import { clockAt, toItems, withBuilds } from './toThread'
import { akps } from '../akps'

interface Lint {
  counts: Record<string, number>
  examples: Record<string, string[]>
  turns: number
  aiBubbles: number
  failed: number
}
interface NLint {
  checks: Record<string, { value: number | string; n?: number; pass: boolean; info?: string }>
  examples: Record<string, string[]>
  failed: number
}
interface Gate {
  CHECKS: Record<string, string>
  NCHECKS: Record<string, string>
  NOT_MET: Record<string, string>
  lintRun: (d: SimData, h: unknown) => Lint
  lintNatural: (d: SimData, h: unknown) => NLint
}
const gatePath = pathToFileURL(resolve(__dirname, '../../../../docs/simulation/board/series-b/audit/naturalness.mjs')).href
const load = async () => (await import(/* @vite-ignore */ gatePath)) as Gate
const helpers = { thread, withBuilds, toItems, clockAt, stampChapter, routineOf, akpNames: [...new Set(akps().map((a) => a.name))] }
// J435: N31 reads the phrasebook review (every rewritten or deleted line may not return).
const auditFile = (f: string) => pathToFileURL(resolve(__dirname, `../../../../docs/simulation/board/series-b/${f}`)).href
const withPhrasebook = async () => {
  const PB = (await import(/* @vite-ignore */ auditFile('audit/phrasebook.mjs'))) as { extract: (d: SimData, h: unknown) => Map<string, unknown> }
  const CO = (await import(/* @vite-ignore */ auditFile('iteration1/coach.mjs'))) as { EVENT_GIST: unknown }
  const book = (await import(/* @vite-ignore */ auditFile('audit/phrasebook.json'), { with: { type: 'json' } })) as { default: unknown }
  return { ...helpers, phrasebook: book.default, phrasebookExtract: (d: SimData) => PB.extract(d, { ...helpers, eventGist: CO.EVENT_GIST }) }
}
const RUNS: [string, SimData][] = [
  ['Iteration 1st', d1 as unknown as SimData],
  ['Iteration 2nd', d2 as unknown as SimData],
  ['Iteration 3rd', d3 as unknown as SimData],
  ['Iteration 4th', d4 as unknown as SimData],
  ['Iteration 5th', d5 as unknown as SimData],
  ['Iteration 6th', d6 as unknown as SimData],
]

describe('naturalness gate', () => {
  for (const [name, d] of RUNS) {
    it(`${name}: every check passes`, async () => {
      const { lintRun, CHECKS } = await load()
      const res = lintRun(d, helpers)
      const failing = Object.entries(res.counts).filter(([, n]) => n > 0).map(([k, n]) => `${k} (${CHECKS[k]}): ${n}\n  ${res.examples[k].join('\n  ')}`)
      expect(failing).toEqual([])
      expect(res.turns).toBeGreaterThan(300)
    }, 60_000)
  }

  // J429: N1–N28, a person texting a coach that listens (.claude/skills/natural-conversation/reference/research.md §8);
  // J435: N29–N33 (notation in a person's bubble, an unanswered feeling, the phrasebook's banned lines, near sleep,
  // paragraphs and early orders); J436: N34–N51 (a full read of 4th to 6th: hanging questions, unanchored questions,
  // answers passed over, catalogue names and notation on cards, the morning after a low check-in, and the rest).
  for (const [name, d] of RUNS) {
    it(`${name}: N1–N51 pass`, async () => {
      const { lintNatural, NCHECKS, NOT_MET } = await load()
      const res = lintNatural(d, await withPhrasebook())
      expect(res.checks.N31.value).not.toBe('n/a')
      // J429: N20, N21 and N25 are measured and reported as not met (NOT_MET, with the reason); every other check must pass.
      const failing = Object.entries(res.checks).filter(([k, v]) => !v.pass && !NOT_MET[k]).map(([k, v]) => `${k} (${NCHECKS[k]}): ${v.value}${v.info ? ` [${v.info}]` : ''}\n  ${res.examples[k].join('\n  ')}`)
      expect(failing).toEqual([])
    }, 120_000)
  }

  // J438 (the lead's decision on O83, as head of product): every seed an iteration shows or summarises passes the gate.
  // audit/seeds.mjs rebuilds each iteration's shown arm seed by seed (checked equal to the committed file at "iter1") and
  // lints it; its record, seeds.json, must show no finding, every rate check met on the cohort (or listed as not met with
  // its reason, never loosened), and be current: written on the engine and gate as they are now.
  it('every seed: the record shows the gate at 0 and is current', async () => {
    const { createHash } = await import('node:crypto')
    const { readFileSync } = await import('node:fs')
    const base = resolve(__dirname, '../../../..')
    const rec = JSON.parse(readFileSync(resolve(base, 'docs/simulation/board/series-b/audit/seeds.json'), 'utf8')) as { engine: string; gate: string; iterations: Record<string, { seeds: number; findings: Record<string, number>; failingSeeds: Record<string, unknown>; cohort: Record<string, { pass: boolean; notMet?: string }> }> }
    for (const n of ['1', '2', '3', '4', '5', '6']) expect(rec.iterations[n], `iteration ${n} in seeds.json`).toBeDefined()
    for (const [n, it] of Object.entries(rec.iterations)) {
      expect(it.seeds, `iteration ${n}`).toBeGreaterThanOrEqual(20)
      expect(it.findings, `iteration ${n}`).toEqual({})
      expect(it.failingSeeds, `iteration ${n}`).toEqual({})
      for (const [k, v] of Object.entries(it.cohort)) expect(v.pass || !!v.notMet, `iteration ${n} cohort ${k}`).toBe(true)
    }
    const sha = (f: string) => createHash('sha256').update(readFileSync(resolve(base, f))).digest('hex')
    const engine = JSON.parse(readFileSync(resolve(base, 'docs/simulation/board/series-b/prereg/ENGINE.json'), 'utf8')) as { files: Record<string, string> }
    expect(createHash('sha256').update(Object.keys(engine.files).sort().map((f) => `${f}:${sha(f)}`).join('\n')).digest('hex').slice(0, 16), 'seeds.json is stale: run audit/seeds.mjs --write').toBe(rec.engine)
    expect(createHash('sha256').update(['docs/simulation/board/series-b/audit/naturalness.mjs', 'docs/simulation/board/series-b/audit/phrasebook.json', 'src/admin/data/simulation/toThread.ts', 'src/admin/data/simulation/simulation.ts'].map(sha).join('\n')).digest('hex').slice(0, 16), 'seeds.json is stale: run audit/seeds.mjs --write').toBe(rec.gate)
  })

  it('the Loop & math validity line quotes the gate', async () => {
    const { CHECKS, lintRun } = await load()
    expect(VALIDITY.natural.checks).toBe(Object.keys(CHECKS).length)
    expect(VALIDITY.natural.iterations).toBe(RUNS.length)
    expect(RUNS.reduce((n, [, d]) => n + lintRun(d, helpers).failed, 0)).toBe(VALIDITY.natural.findings)
  }, 120_000)

  it('catches the screenshot (Iteration 4th, Maya, chapter 1, as it was before J423)', async () => {
    const { lintRun } = await load()
    // The chapter as the engine wrote it before the composer: consent first, a "Body" answer followed by the thought
    // script, three consent asks, the title and length three times, a late reply at 00:35 when Maya is asleep.
    const p = structuredClone((d4 as unknown as SimData).personas.find((x) => x.id === 'maya')!)
    const c = p.chapters[0]
    const base = { slot: 1, window: 'Before' as const, akps: [], sys: '' }
    const na = { t: null, kind: 'n/a' as const, rule: '' }
    const none = { t: null, kind: 'none' as const, rule: '' }
    c.play = { ...c.play, ok: false, attempts: [{ day: 1, p: 0.5, roll: 0.9, ok: false }] }
    c.log = [
      { ...base, id: '003', agent: 'Arc & Pacing', ui: 'confirm', text: 'Chapter 1 is ready: Sleep Optimization, 3 min. Start when you’re comfortable?', opts: ['Ready', 'Not now'], reply: none },
      { ...base, id: '006', agent: 'State & Context', ui: 'chips', text: 'When the evening winds you up, is it more in your body or your thoughts?', reply: { t: 'Body', kind: 'tap', rule: '', late: 194 } },
      { ...base, id: '007', agent: 'Front coach', ui: 'say', text: 'Tonight a slow out-breath is a brake for your body, not a test. Nothing to get right.', reply: na },
      { ...base, id: '008', agent: 'Arc & Pacing', ui: 'confirm', text: 'A gentle breath cue leads chapter 1 (Sleep Optimization, 3 min). Okay to start?', reply: none },
      { ...base, id: '011', agent: 'State & Context', ui: 'typed', text: 'Give the loudest thought loop a one-line label. Just the label.', reply: none },
      { ...base, id: '012', agent: 'Front coach', ui: 'say', text: 'Whatever isn’t solved can wait for daytime. For the next 3 minutes, it’s parked.', reply: na },
      { ...base, id: '013', agent: 'Arc & Pacing', ui: 'confirm', text: 'Ready to set the mental load aside for chapter 1, Sleep Optimization?', reply: none },
    ] as typeof c.log
    p.chapters = [c]
    p.end = { outcome: 'drop', ch: 1, rule: '' }
    const res = lintRun({ ...(d4 as unknown as SimData), personas: [p] }, helpers)
    expect(res.counts.bubbles).toBeGreaterThan(0)
    expect(res.counts.questions).toBeGreaterThan(0)
    expect(res.counts.consent).toBeGreaterThan(0)
    expect(res.counts.consentOrder).toBeGreaterThan(0)
    expect(res.counts.branch).toBeGreaterThan(0)
    expect(res.counts.title).toBeGreaterThan(0)
  })
})
