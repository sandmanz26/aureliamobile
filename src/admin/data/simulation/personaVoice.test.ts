// Standing rule (J411 / U305): persona messages read like a real person typing in a chat app: short, casual,
// neutral. This lints the measurable part, for the voice banks and for every persona text in Series B · Iteration 1.
// The checklist that needs a human eye is in docs/simulation/board/README.md "Persona voice".
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'
import type { SimData } from './simulation'

type Bank = Record<'pos' | 'neu' | 'neg', string[]>
type Voice = { line: string; profile: Record<string, string>; noteRate: number; typed: Bank; note: Bank }

// U310: every run on the board is linted, Iteration 1st and Iteration 2nd.
const RUNS: [string, SimData][] = [['Iteration 1st', 'seriesB-iteration1.json'], ['Iteration 2nd', 'seriesB-iteration2.json']].map(([n, f]) => [n, JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData])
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
const MAX_CHARS = 60
const MAX_REPEAT = 2

/** Every free text a persona sent in the run: typed answers, and the words after a mood chip. */
function personaTexts(d: SimData) {
  const out: { id: string; text: string }[] = []
  for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
    const t = e.reply?.t
    if (!t) continue
    if (e.reply!.kind === 'typed') out.push({ id: p.id, text: t })
    if (e.ui === 'rating' && t.includes(' · ')) out.push({ id: p.id, text: t.split(' · ').slice(1).join(' · ') })
  }
  return out
}
const hasWord = (text: string, w: string) => new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}`, 'i').test(text)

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
      expect(text.length).toBeLessThanOrEqual(MAX_CHARS)
      for (const w of BANNED) expect(hasWord(text, w), `${id}: “${text}”`).toBe(false)
      count.set(`${id}|${text}`, (count.get(`${id}|${text}`) ?? 0) + 1)
    }
    for (const [k, n] of count) expect(n, k).toBeLessThanOrEqual(MAX_REPEAT)
  })

  it('answers a number question with the chip alone, a note only sometimes', () => {
    const ratings = d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((e) => e.ui === 'rating' && e.reply?.t).map((e) => e.reply!.t!)))
    for (const t of ratings) expect(t).toMatch(/^\d+ → \d+( · \D+)?$/)
    const bare = ratings.filter((t) => !t.includes(' · ')).length
    expect(bare / ratings.length).toBeGreaterThan(0.4)
  })

  it('answers what was asked: every typed reply comes from the bank of its question’s intent (J413 / U307)', async () => {
    const m = await loadMod()
    let n = 0
    for (const p of d.personas) for (const c of p.chapters) for (const e of c.log) {
      if (e.ui !== 'typed' || !e.reply?.t) continue
      const intent = m.INTENT_OF[e.id]
      expect(intent, `${p.id} ${e.id} has no intent`).toBeTruthy()
      const bank = intent === 'feel' ? m.VOICES[p.id].typed : m.ANSWERS[p.id][intent]
      expect(Object.values(bank).flat(), `${p.id} answered ${e.id} (${intent}) with “${e.reply.t}”`).toContain(e.reply.t)
      n++
    }
    expect(n).toBeGreaterThanOrEqual(10)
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
