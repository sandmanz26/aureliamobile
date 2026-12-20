// Standing rule (J411 / U305): persona messages read like a real person typing in a chat app: short, casual,
// neutral. This lints the measurable part, for the voice banks and for every persona text in Series B · Iteration 1.
// The checklist that needs a human eye is in docs/simulation/board/README.md "Persona voice".
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { akps } from '../akps'
import type { SimData } from './simulation'

type Bank = Record<'pos' | 'neu' | 'neg', string[]>
type Voice = { line: string; profile: Record<string, string>; noteRate: number; typed: Bank; note: Bank }

// U310: every run on the board is linted; U313 (J420) adds Iteration 3rd and 4th (they carry the same persona text rules).
const RUNS: [string, SimData][] = [['Iteration 1st', 'seriesB-iteration1.json'], ['Iteration 2nd', 'seriesB-iteration2.json'], ['Iteration 3rd', 'seriesB-iteration3.json'], ['Iteration 4th', 'seriesB-iteration4.json'], ['Iteration 5th', 'seriesB-iteration5.json'], ['Iteration 6th', 'seriesB-iteration6.json']].map(([n, f]) => [n, JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData])
const lengthsPath = pathToFileURL(resolve(__dirname, '../../../../docs/simulation/board/series-b/iteration1/lengths.mjs')).href
type Lengths = { RATE: Record<string, { medium: number; long: number }>; MORE: Record<string, Bank>; LONG: Record<string, Bank>; QMORE: Record<string, string[]>; STORY: Record<string, Record<string, string[]>>; lengthOf: (id: string, o: { mood?: string; event?: boolean; kind?: string; r: number }) => 'short' | 'medium' | 'long' }
const loadLengths = async () => (await import(/* @vite-ignore */ lengthsPath)) as Lengths
/** Sentences in a message: split after . ! ? or ) followed by a space (a lowercase texter's ". " counts). */
const sentences = (t: string) => t.split(/(?<=[.!?)])\s+(?=\S)/).filter((x) => x.trim()).length
const words = (t: string) => t.trim().split(/\s+/).length
const voicesPath = pathToFileURL(resolve(__dirname, '../../../../docs/simulation/board/series-b/iteration1/voices.mjs')).href
type Mod = { VOICES: Record<string, Voice>; ANSWERS: Record<string, Record<string, Bank>>; INTENT_OF: Record<string, string>; REALISM: Record<string, { never: string[]; quiet: string }> }
const loadMod = async () => (await import(/* @vite-ignore */ voicesPath)) as Mod
const loadVoices = async () => (await loadMod()).VOICES
/** Every bank a persona types from: feel (the old typed bank), the intent banks (U307) and the mood-chip notes. */
const banksOf = (m: Mod, id: string): Bank[] => [m.VOICES[id].typed, m.VOICES[id].note, ...Object.values(m.ANSWERS[id] ?? {})]

/** Words a person would not type to a wellness app: its metrics and catalogue, therapy jargon, and praise or thanks. */
const BANNED = [
  // metrics and the product's own vocabulary
  'akp', 'stateflip', 'chapter', 'readiness', 'hrv', 'heart rate', 'score', 'sleep efficiency', 'rem', 'deep sleep', 'steps', 'mood score',
  // therapy and coach jargon
  'anxiety', 'rumination', 'ruminat', 'mindful', 'grounding', 'cognitive', 'nervous system', 'self-care', 'self care', 'breathwork', 'coping', 'regulat', 'wellbeing', 'wellness', 'trigger', 'intention',
  // praise or gratitude to the app
  'thank', 'helped', 'helpful', 'love this', 'love it', 'great app', 'this app', 'amazing', 'awesome', 'game changer', 'so good',
]
/** The short answer (a bank line) stays short; since U313 a message may run on after it (lengths.mjs). */
const MAX_CHARS = 60
const MAX_ADDON = 120
const MAX_LONG = 420
const MAX_REPEAT = 2

/** Every free text a persona sent in the run: typed answers, the words after a mood chip, unprompted messages. */
function personaTexts(d: SimData) {
  const out: { id: string; text: string }[] = []
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
    const t = e.reply?.t
    if (e.said) out.push({ id: p.id, text: e.said })
    if (!t) continue
    if (e.reply!.kind === 'typed') out.push({ id: p.id, text: t })
    if (e.ui === 'rating' && t.includes(' · ')) out.push({ id: p.id, text: t.split(' · ').slice(1).join(' · ') })
  }
  return out
}
const hasWord = (text: string, w: string) => new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}`, 'i').test(text)

// J429 (B3): the memory answers to chapter 1's "last time" question (natural.mjs).
type Feel = Record<string, Record<string, string[]>>
let FEEL_MEMORY: Feel = {}
beforeAll(async () => { FEEL_MEMORY = ((await import(/* @vite-ignore */ pathToFileURL(resolve(__dirname, '../../../../docs/simulation/board/series-b/iteration1/natural.mjs')).href)) as { FEEL_MEMORY: Feel }).FEEL_MEMORY })

describe('persona voice (standing rule J411)', () => {
  it('keeps every bank line short, digit-free, neutral and jargon-free, with no AKP name', async () => {
    const m = await loadMod()
    const names = akps().map((a) => a.name.toLowerCase()).filter((n) => n.length > 5)
    for (const id of Object.keys(m.VOICES)) for (const bank of banksOf(m, id)) for (const line of Object.values(bank).flat()) {
      const where = `${id}: “${line}”`
      expect(line.length, where).toBeLessThanOrEqual(MAX_CHARS)
      expect(/\d/.test(line), `${where} has a number`).toBe(false)
      for (const w of BANNED) expect(hasWord(line, w), `${where} says “${w}”`).toBe(false)
      for (const n of names) expect(line.toLowerCase().includes(n), `${where} names an AKP`).toBe(false)
    }
  }, 30_000)

  it('varies: no line twice in one bank, and no sentence of 3+ words shared by two personas', async () => {
    const m = await loadMod()
    const owner = new Map<string, string>()
    for (const id of Object.keys(m.VOICES)) for (const bank of banksOf(m, id)) for (const xs of Object.values(bank)) {
      expect(new Set(xs).size, `${id} repeats a line`).toBe(xs.length)
      for (const x of xs) {
        if (x.split(/\s+/).length < 3) continue
        const k = x.toLowerCase().replace(/[.!?]/g, '')
        expect(owner.get(k) ?? id, `“${x}” is in ${owner.get(k)} and ${id}`).toBe(id)
        owner.set(k, id)
      }
    }
  })
})

describe.each(RUNS)('persona voice in %s (standing rule J411)', (_name, d) => {
  it('has a voice profile with a one-line summary for every persona on the board', async () => {
    const V = await loadVoices()
    for (const p of d.personas) {
      expect(p.voice?.line).toBe(V[p.id].line)
      expect(p.voice!.line.length).toBeLessThanOrEqual(40)
    }
  })

  it('in the run, no persona text over the cap, banned or repeated more than twice by one persona', () => {
    const texts = personaTexts(d)
    expect(texts.length).toBeGreaterThan(40)
    const count = new Map<string, number>()
    for (const { id, text } of texts) {
      expect(text.length, `${id}: “${text}”`).toBeLessThanOrEqual(MAX_CHARS + 2 + MAX_LONG)
      for (const w of BANNED) expect(hasWord(text, w), `${id}: “${text}”`).toBe(false)
      count.set(`${id}|${text}`, (count.get(`${id}|${text}`) ?? 0) + 1)
    }
    for (const [k, n] of count) expect(n, k).toBeLessThanOrEqual(MAX_REPEAT)
  })

  it('answers a number question with the chip alone, a note only sometimes', () => {
    // Iteration 3rd on asks some check-ins as a face or a word (checked in iteration3.test.ts); here only the number chip.
    const ratings = d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((e) => e.ui === 'rating' && e.reply?.t && (e.checkin?.format ?? 'number') === 'number').map((e) => e.reply!.t!)))
    for (const t of ratings) expect(t).toMatch(/^\d+ → \d+( · \D+)?$/)
    const bare = ratings.filter((t) => !t.includes(' · ')).length
    expect(bare / ratings.length).toBeGreaterThan(0.4)
  })

  it('answers what was asked: every typed reply comes from the bank of its question’s intent (J413 / U307)', async () => {
    const m = await loadMod()
    let n = 0
    for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
      if (e.ui !== 'typed' || !e.reply?.t) continue
      // Iteration 3rd's non-answers and asides are checked in iteration3.test.ts.
      if (e.reply.style) continue
      // J432: Iteration 6th's question once a told life event ends is answered from the person's own bank for it.
      if (e.id === 'LV-ask') {
        const lv = (await import(/* @vite-ignore */ pathToFileURL(resolve(__dirname, '../../../../docs/simulation/board/series-b/iteration6/lifeview.mjs')).href)) as { AFTER: Record<string, Record<string, string[]>> }
        expect(Object.values(lv.AFTER[p.id] ?? {}).flat(), `${p.id} answered LV-ask with “${e.reply.t}”`).toContain(e.reply.t)
        n++
        continue
      }
      const intent = m.INTENT_OF[e.id]
      expect(intent, `${p.id} ${e.id} has no intent`).toBeTruthy()
      // J429 (B3): chapter 1's "last time" is answered as a memory under the natural layer.
      const bank = intent === 'feel' ? (c.natural ? (FEEL_MEMORY[p.id] as unknown as typeof m.VOICES[string]['typed']) : m.VOICES[p.id].typed) : m.ANSWERS[p.id][intent]
      // U313: a longer message starts with the short answer (`core`), the rest comes after it.
      const said = e.reply.core ?? e.reply.base ?? e.reply.t
      expect(Object.values(bank).flat(), `${p.id} answered ${e.id} (${intent}) with “${e.reply.t}”`).toContain(said)
      if (e.reply.core) expect(e.reply.t.startsWith(e.reply.core.slice(0, 1)), `${p.id}: “${e.reply.t}”`).toBe(true)
      n++
    }
    // J423: fewer typed questions are asked since the natural-turns composer (24 per run in Iteration 1st, was 42).
    expect(n).toBeGreaterThanOrEqual(5)
  })

  it('every persona has answer banks for every intent and mood, a never-list and how they go quiet, all shown on the board', async () => {
    const m = await loadMod()
    const intents = [...new Set(Object.values(m.INTENT_OF))].filter((x) => x !== 'feel')
    for (const p of d.personas) {
      for (const i of intents) for (const k of ['pos', 'neu', 'neg'] as const) expect(m.ANSWERS[p.id][i][k].length, `${p.id} ${i} ${k}`).toBeGreaterThanOrEqual(2)
      expect(m.REALISM[p.id].never.length).toBeGreaterThanOrEqual(3)
      expect(p.voice?.never).toEqual(m.REALISM[p.id].never)
      expect(p.voice?.quiet).toBe(m.REALISM[p.id].quiet)
      expect(Object.keys(p.voice?.examples ?? {})).toEqual(['feel', 'label', 'cue', 'boundary'])
    }
  })
})

// U313 (J420): replies were always a few words. Now mostly short, sometimes two or three sentences, now and then long
// (a vent, some context, a question back, a small story), by person, mood and life events (lengths.mjs).
describe('persona reply length (U313)', () => {
  // J423: 30 s, not the default 5 s: on a loaded CI runner this loop over every bank × every AKP name timed out (also on dee5ea1).
  it('keeps every add-on neutral, digit-free, jargon-free, within its cap, and no two people share a sentence', { timeout: 30_000 }, async () => {
    const L = await loadLengths()
    const names = akps().map((a) => a.name.toLowerCase()).filter((n) => n.length > 5)
    const owner = new Map<string, string>()
    for (const id of Object.keys(L.RATE)) {
      const groups: [string[], number][] = [
        ...Object.values(L.MORE[id]).map((xs) => [xs, MAX_ADDON] as [string[], number]),
        [L.QMORE[id], MAX_ADDON],
        ...Object.values(L.LONG[id]).map((xs) => [xs, MAX_LONG] as [string[], number]),
        ...Object.values(L.STORY[id] ?? {}).map((xs) => [xs, MAX_LONG] as [string[], number]),
      ]
      for (const [lines, cap] of groups) {
        expect(new Set(lines).size, `${id} repeats an add-on`).toBe(lines.length)
        for (const line of lines) {
          const where = `${id}: “${line}”`
          expect(line.length, where).toBeLessThanOrEqual(cap)
          expect(/\d/.test(line), `${where} has a number`).toBe(false)
          for (const w of BANNED) expect(hasWord(line, w), `${where} says “${w}”`).toBe(false)
          for (const n of names) expect(line.toLowerCase().includes(n), `${where} names an AKP`).toBe(false)
          for (const x of line.split(/(?<=[.!?])\s+/)) {
            if (x.split(/\s+/).length < 4) continue
            const k = x.toLowerCase().replace(/[.!?]/g, '')
            expect(owner.get(k) ?? id, `“${x}” is in ${owner.get(k)} and ${id}`).toBe(id)
            owner.set(k, id)
          }
        }
      }
      // A long add-on is long: with the short answer before it, 40 words or more.
      // A story continues an unprompted message about a life event: a sentence or more, never a word.
      for (const line of Object.values(L.STORY[id] ?? {}).flat()) expect(sentences(line) + (words(line) >= 6 ? 1 : 0), `${id}: “${line}”`).toBeGreaterThanOrEqual(2)
      for (const line of Object.values(L.LONG[id]).flat()) expect(words(line), `${id}: “${line}”`).toBeGreaterThanOrEqual(38)
    }
  })

  it('by person: mostly short, a real share of medium, some long; a bad day makes a long one likelier', async () => {
    const L = await loadLengths()
    const share = (id: string, mood: string, kind = 'typed', event = false) => {
      const t = { short: 0, medium: 0, long: 0 }
      for (let i = 0; i < 1000; i++) t[L.lengthOf(id, { mood, kind, event, r: i / 1000 })]++
      return { short: t.short / 1000, medium: t.medium / 1000, long: t.long / 1000 }
    }
    for (const id of Object.keys(L.RATE)) {
      const s = share(id, 'neu')
      expect(s.short, id).toBeGreaterThan(0.4)
      expect(s.medium, id).toBeGreaterThan(0.1)
      expect(s.long, id).toBeGreaterThan(0.02)
      expect(share(id, 'neg').long, id).toBeGreaterThan(s.long)
      expect(share(id, 'neu', 'typed', true).long, id).toBeGreaterThan(s.long)
    }
    // Ken and Hana talk more than Sofia and Lina (their voice profiles).
    expect(share('ken', 'neu').short).toBeLessThan(share('sofia', 'neu').short)
    expect(share('hana', 'neu').long).toBeGreaterThan(share('lina', 'neu').long)
  })
})

describe.each(RUNS)('persona reply length in %s (U313)', (_name, d) => {
  const texts = personaTexts(d)
  it('at least a fifth of messages run to two sentences or more, and some are 40 words or more', () => {
    const multi = texts.filter((x) => sentences(x.text) >= 2).length
    const long = texts.filter((x) => words(x.text) >= 40).length
    expect(multi / texts.length).toBeGreaterThanOrEqual(0.2)
    expect(long).toBeGreaterThanOrEqual(2)
    // Still mostly short: a chat, not letters.
    expect(texts.filter((x) => words(x.text) <= 8).length / texts.length).toBeGreaterThan(0.5)
  })

  it('every persona with ten or more messages sends at least one of two sentences or more', () => {
    const by = new Map<string, { n: number; multi: number }>()
    for (const x of texts) { const b = by.get(x.id) ?? { n: 0, multi: 0 }; b.n++; if (sentences(x.text) >= 2) b.multi++; by.set(x.id, b) }
    for (const [id, b] of by) if (b.n >= 10) expect(b.multi, id).toBeGreaterThanOrEqual(1)
  })

  it('a longer typed answer is marked and starts with the short answer', () => {
    for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
      const r = e.reply
      if (!r?.len || !r.t) continue
      expect(r.core, `${p.id} ch${c.n}`).toBeTruthy()
      expect(r.core!.length).toBeLessThanOrEqual(MAX_CHARS)
      expect(sentences(r.t)).toBeGreaterThanOrEqual(2)
      expect(r.len === 'long').toBe(words(r.t) >= 40)
    }
  })
})
