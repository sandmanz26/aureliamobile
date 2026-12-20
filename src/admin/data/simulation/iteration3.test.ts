import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { akps } from '../akps'
import { assertNoDiagnosis } from '../signalRules'
import { COMPARE_ROWS, ablationDiff, changedPeople, seedDiff } from './iterationCompare'
import { expectedVsActual, nextFor, NEXT_EXPECT_3, IMPROVEMENT_4 } from './nextIteration'
import { ITERATIONS, thread, type LogEntry, type SimData } from './simulation'

// Iteration 3rd (J418 / U311): the product owner's plan, five changes at once, against Iteration 2nd under the same
// reality. These pin what makes it honest: people answer like people and still answer what was asked, the new replies
// carry only numbers from the run and pass the safety guard, an insight repeats only when it changed, and the run
// reproduces byte for byte.
const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d3 = read('seriesB-iteration3.json')
const run = d3.iteration!
const docs = resolve(__dirname, '../../../../docs/simulation/board/series-b')
type Bank = Record<'pos' | 'neu' | 'neg', string[]>
type V1 = { VOICES: Record<string, { typed: Bank; note: Bank }>; ANSWERS: Record<string, Record<string, Bank>>; INTENT_OF: Record<string, string> }
type V3 = { DEFLECT: Record<string, string[]>; ASIDE: Record<string, Record<string, string[]>>; EVENT_MSG: Record<string, Record<string, string[]>>; FACES: string[]; WORDS: string[]; READING: number[]; bandOf: (v: number) => number }
const load = async () => ({
  v1: (await import(/* @vite-ignore */ pathToFileURL(resolve(docs, 'iteration1/voices.mjs')).href)) as V1,
  v3: (await import(/* @vite-ignore */ pathToFileURL(resolve(docs, 'iteration3/voices3.mjs')).href)) as V3,
})
const entries = (d: SimData) => d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.map((e) => ({ p, c, e }))))

// The same lint as personaVoice.test.ts (standing rule J411).
const BANNED = ['akp', 'stateflip', 'chapter', 'readiness', 'hrv', 'heart rate', 'score', 'sleep efficiency', 'rem', 'deep sleep', 'steps', 'mood score', 'anxiety', 'rumination', 'ruminat', 'mindful', 'grounding', 'cognitive', 'nervous system', 'self-care', 'self care', 'breathwork', 'coping', 'regulat', 'wellbeing', 'wellness', 'trigger', 'intention', 'thank', 'helped', 'helpful', 'love this', 'love it', 'great app', 'this app', 'amazing', 'awesome', 'game changer', 'so good']
const hasWord = (text: string, w: string) => new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}`, 'i').test(text)

// J429 (B3): the memory answers to chapter 1's "last time" question (natural.mjs).
type Feel = Record<string, Record<string, string[]>>
let FEEL_MEMORY: Feel = {}
beforeAll(async () => { FEEL_MEMORY = ((await import(/* @vite-ignore */ pathToFileURL(resolve(__dirname, '../../../../docs/simulation/board/series-b/iteration1/natural.mjs')).href)) as { FEEL_MEMORY: Feel }).FEEL_MEMORY })

describe('Iteration 3rd (U311): real exchanges', () => {
  it('the new lines a person types are short, digit-free, neutral, jargon-free, and no two people share a sentence', async () => {
    const { v3 } = await load()
    const names = akps().map((a) => a.name.toLowerCase()).filter((n) => n.length > 5)
    const owner = new Map<string, string>()
    for (const [id, lines] of [...Object.entries(v3.DEFLECT), ...Object.entries(v3.ASIDE).flatMap(([id, b]) => Object.values(b).map((l) => [id, l] as const)), ...Object.entries(v3.EVENT_MSG).flatMap(([id, b]) => Object.values(b).map((l) => [id, l] as const))] as [string, string[]][]) {
      expect(new Set(lines).size).toBe(lines.length)
      for (const line of lines) {
        expect(line.length, line).toBeLessThanOrEqual(60)
        expect(/\d/.test(line), line).toBe(false)
        for (const w of BANNED) expect(hasWord(line, w), `${id}: “${line}” says ${w}`).toBe(false)
        for (const n of names) expect(line.toLowerCase().includes(n), `${id}: “${line}” names an AKP`).toBe(false)
        if (line.split(/\s+/).length >= 3) { const k = line.toLowerCase().replace(/[.!?]/g, ''); expect(owner.get(k) ?? id, line).toBe(id); owner.set(k, id) }
      }
    }
  })

  it('answers what was asked, or a real non-answer, or what is going on that day: never a line from another question', async () => {
    const { v1, v3 } = await load()
    let typed = 0, deflect = 0, aside = 0, typo = 0
    for (const { p, c, e } of entries(d3)) {
      if (e.ui !== 'typed' || !e.reply?.t) continue
      typed++
      // U313: a longer message starts with the short answer (`core`, before any typo); the add-on is linted in personaVoice.test.ts.
      const said = e.reply.core ?? e.reply.base ?? e.reply.t
      if (e.reply.base) { typo++; expect(e.reply.t).not.toBe(e.reply.base); expect(e.reply.t.length).toBe(e.reply.base.length) }
      if (e.reply.style === 'deflect') { deflect++; expect(v3.DEFLECT[p.id]).toContain(said); continue }
      if (e.reply.style === 'aside') { aside++; expect(c.life?.length, `${p.id} ch${c.n} aside with no event`).toBeGreaterThan(0); expect(c.life!.flatMap((x) => v3.ASIDE[p.id][x.type] ?? [])).toContain(said); continue }
      const intent = v1.INTENT_OF[e.id]
      // J429 (B3): chapter 1's "last time" is answered as a memory under the natural layer.
      const bank = intent === 'feel' ? (c.natural ? (FEEL_MEMORY[p.id] as unknown as typeof v1.VOICES[string]['typed']) : v1.VOICES[p.id].typed) : v1.ANSWERS[p.id][intent]
      expect(Object.values(bank).flat(), `${p.id} ${e.id}`).toContain(said)
    }
    // J423: the natural-turns composer asks fewer typed questions (at most two before a chapter, none after one goes
    // unanswered, none the person already answered), so fewer typed replies exist to check.
    expect(typed).toBeGreaterThanOrEqual(5)
    expect(deflect + aside).toBeGreaterThan(0)
    expect(typo).toBeLessThanOrEqual(Math.ceil(typed * 0.25))
  })

  it('asks the check-in in rotating formats; a reply is the chip of that format, the brain records the band', async () => {
    const { v3 } = await load()
    const seen = new Set<string>()
    for (const { e } of entries(d3)) {
      if (e.ui !== 'rating') continue
      expect(e.text).not.toMatch(/Mood 0–10, before and after/)
      expect(e.format).toBeTruthy()
      seen.add(e.format!)
      if (!e.reply?.t || !e.checkin) continue
      const [chip] = e.reply.t.split(' · ')
      const [b, a] = chip.split(' → ')
      const f = e.checkin.felt ?? e.checkin
      if (e.format === 'number') { expect([Number(b), Number(a)]).toEqual([f.before, f.after]); expect(e.checkin.before).toBe(f.before) }
      else {
        const scale = e.format === 'face' ? v3.FACES : v3.WORDS
        expect([b, a]).toEqual([scale[v3.bandOf(f.before)], scale[v3.bandOf(f.after)]])
        expect([e.checkin.before, e.checkin.after]).toEqual([v3.READING[v3.bandOf(f.before)], v3.READING[v3.bandOf(f.after)]])
      }
    }
    expect([...seen].sort()).toEqual(['face', 'number', 'word'])
    // A merged chapter asks once; the playbook's other check-ins fold into it instead of asking again.
    for (const p of d3.personas) for (const c of p.chapters) expect(c.log.filter((e) => e.ui === 'rating').length).toBeLessThanOrEqual(1)
  })

  it('shows unprompted messages before the coach’s answer, and late replies later in the phone', () => {
    const told = entries(d3).filter(({ e }) => e.said)
    expect(told.length).toBeGreaterThan(0)
    const { p, c, e } = told[0]
    const steps = thread(p, c)
    const i = steps.findIndex((s) => s.k === 'ai' && s.e === e)
    // J429: the message may arrive as bubbles (display only); together they are what the person said.
    const before = []
    for (let j = i - 1; j >= 0 && steps[j].k === 'user'; j--) before.unshift(steps[j])
    expect(before[0]).toMatchObject({ k: 'user', kind: 'typed' })
    expect(before.map((s) => (s.k === 'user' ? s.text : '')).join(' ').toLowerCase().replace(/[^a-z]/g, '').length).toBeGreaterThan(e.said!.replace(/[^a-z]/gi, '').length * 0.8)
    expect(entries(d3).some(({ e: x }) => (x.reply?.late ?? 0) >= 15)).toBe(true)
  })
})

describe('Iteration 3rd (U311): AI reply variety, correct and safe', () => {
  const cards = entries(d3).filter(({ e }) => e.card)
  it('has plan, weekly, ranking and titled insight cards, and Apply / Review on change messages', () => {
    const kinds = new Set(cards.map(({ e }) => e.card!.kind))
    for (const k of ['plan', 'weekly', 'ranking', 'insight']) expect(kinds.has(k as never)).toBe(true)
    expect(cards.some(({ e }) => e.card!.kind === 'insight' && e.card!.title)).toBe(true)
    expect(entries(d3).some(({ e }) => e.ui === 'change' && e.apply)).toBe(true)
  })

  it('a plan card is the plan itself; a ranking bar is the person’s own check-ins; a weekly card is labelled example readings', () => {
    for (const { p, e } of cards) {
      const c = e.card!
      if (c.kind === 'plan') {
        expect(c.plan!.chapters).toBe(p.plan.flipChapter)
        expect(c.plan!.blocks[0].from).toBeGreaterThanOrEqual(1)
      }
      if (c.kind === 'weekly') {
        expect(c.label).toMatch(/Example readings · simulated/)
        for (const m of c.metrics!) { expect(m.spark).toHaveLength(7); expect(p.sources).toContain(m.source) }
      }
      if (c.kind === 'ranking') {
        expect(c.rows!.length).toBeGreaterThanOrEqual(2)
        for (const r of c.rows!) expect(r.n).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('every coach text and card line passes the brain’s diagnosis guard; referral still pauses the plan', () => {
    for (const { e } of entries(d3)) for (const t of [e.text, ...(e.card?.lines ?? []), e.card?.title ?? '']) expect(() => assertNoDiagnosis(t)).not.toThrow()
    expect(run.safety?.referralsKept).toBe(true)
    for (const p of d3.personas) for (const c of p.chapters) if (c.steer?.change === 'referral') expect(p.end).toMatchObject({ outcome: 'care', ch: c.n })
  })
})

describe('Iteration 3rd (U311): insight once, Insight agent, life events, attribution', () => {
  it('shows an insight again only when its number moved by 2 or more', () => {
    for (const p of d3.personas) {
      const last = new Map<string, number | string>()
      for (const c of p.chapters) for (const e of c.log as LogEntry[]) if (e.id === 'DS-insight') for (const [k, b] of (e.card!.brain ?? []).entries()) {
        const t = e.card!.lines[k], n = /(\d+)/.exec(t)
        const now = n ? Number(n[1]) : t
        if (last.has(b.rule)) { const was = last.get(b.rule)!; if (typeof was === 'number' && typeof now === 'number') expect(Math.abs(now - was)).toBeGreaterThanOrEqual(2) }
        last.set(b.rule, now)
      }
    }
    expect(run.asIs.second.insightsHeld).toBeGreaterThan(0)
  })

  it('the Insight agent acts on known events and insights and is scored on what follows', () => {
    const acts = d3.personas.flatMap((p) => p.chapters.flatMap((c) => c.agent ?? []))
    expect(new Set(acts.map((a) => a.action))).toEqual(new Set(['card', 'hold', 'plan', 'reminder']))
    expect(run.insightAgent!.asIs.n).toBe(acts.length)
    for (const { e } of entries(d3)) if (e.event) expect(e.agent).toBe('Insight agent')
  })

  it('lives through the same life events as the control; the persona side of (a) is proven content only', () => {
    expect(Object.keys(run.life!)).toEqual(d3.personas.map((p) => p.id))
    expect(run.assumptions!.map((a) => a.id)).toEqual(['A-life', 'A-voice'])
    for (const p of d3.personas) for (const c of p.chapters) for (const ev of c.life ?? []) expect(run.life![p.id].some((x) => x.from === ev.from && x.type === ev.type)).toBe(true)
  })

  it('reports 20 seeds and each change alone; variety alone changes no outcome (no rule reads a card)', () => {
    expect(run.seeds.rows).toHaveLength(20)
    const flip = COMPARE_ROWS.find((r) => r.id === 'flip')!, goal = COMPARE_ROWS.find((r) => r.id === 'goal')!
    const v = ablationDiff(run, 'asIs', 'variety', goal)!
    expect([v.better, v.worse]).toEqual([0, 0])
    expect(seedDiff(run, 'asIs', flip).values).toHaveLength(20)
    expect(changedPeople(run, 'asIs').length).toBeGreaterThan(0)
  })

  it('checks Iteration 2nd’s expectations without rewriting them, and writes 4th’s improvement test before it runs', () => {
    const c = expectedVsActual(run)
    expect(c.map((x) => x.id)).toEqual(NEXT_EXPECT_3.map((x) => x.id))
    expect(nextFor('series-b-iteration-2').ran).toMatch(/Iteration 3rd/)
    expect(nextFor('series-b-iteration-3').target).toBe('Iteration 4th')
    expect(IMPROVEMENT_4.rule).toMatch(/p < 0\.1/)
    const it3 = ITERATIONS.find((x) => x.id === 'series-b-iteration-3')!
    if (it3.changes.baseline) throw new Error('3rd has no changes')
    expect(it3.changes.changed.slice(0, 5).map((l) => l.text[0])).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('reruns to byte-identical output (sim and variant)', () => {
    const root = resolve(__dirname, '../../../..')
    const out = execFileSync('node', ['docs/simulation/board/series-b/iteration3/simulate.mjs', '--check'], { cwd: root, encoding: 'utf8', timeout: 240_000 })
    expect(out).toContain('null check: how people answer is content only')
    expect(out).toContain('check: identical to seriesB-iteration3.json')
    expect(out).toContain('check: identical to seriesB-iteration3-variant.json')
  }, 260_000)
})
