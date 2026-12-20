/**
 * A real first chapter in three minutes (U260, J349; What's next feature
 * "A real first chapter in three minutes"). Pure and deterministic: the model
 * side of the flow, with no generation called.
 *
 *   1. Three questions (`FIRST_QUESTIONS`): a sentence, how strong it feels,
 *      minutes tonight. No more than three before the first chapter.
 *   2. The sentence passes the safety screen first (safetyScreen.ts): crisis
 *      wording stops here with the helpline route and no chapter.
 *   3. The sentence is matched to a StateFlip by meaning (briefMatch.ts); a
 *      low-confidence match returns the clarifying question instead.
 *   4. Chapter 1 is the StateFlip's plan chapter 1 (flipPlans.ts), with any
 *      AKP the person's conditions rule out swapped for a safe alternate; a
 *      StateFlip with no plan takes its champions (champions.ts).
 *   5. Timing is the AI speed model's Fast preset (aiSpeedQuality.ts). The
 *      feature's budget is 40 seconds: when the Fast preset's P95 does not fit
 *      in it, or a given render time runs past it, the pre-made fallback
 *      chapter for the same StateFlip plays and says so (`FALLBACK_CHAPTERS`).
 *
 * The fallback chapters are a catalogue of what to record once per StateFlip
 * (3 minutes, the plan's or the champions' AKPs); none is recorded yet.
 */
import { akp3ByLegacy } from './akp3/akp3'
import { matchBrief, type FlipOption } from './briefMatch'
import { SLEEP_FLIP_ID } from './chapters'
import { championFor } from './champions'
import { buildPlan, flipChapterPlan, templateOf } from './flipPlans'
import { presetBudget, phi } from './aiSpeedQuality'
import { isContraindicated, screenBrief, type Condition, type Screen } from './safetyScreen'
import { stateFlipById, stateFlips } from './stateFlips'
import type { ChapterDriver } from './sleepChapterPlan'

/** The feature's wait budget before the ready-made chapter plays (acceptance criterion). */
export const FIRST_CHAPTER_BUDGET_SECONDS = 40
export const FIRST_CHAPTER_MINUTES = 3

export type Strength = 'mild' | 'moderate' | 'severe'
export const FIRST_QUESTIONS = [
  { id: 'sentence', question: 'How are you, in a sentence?', kind: 'text' as const },
  { id: 'strength', question: 'How strong does it feel?', kind: 'choice' as const, options: [{ id: 'mild', label: 'A little' }, { id: 'moderate', label: 'Quite a lot' }, { id: 'severe', label: 'A lot' }] },
  { id: 'minutes', question: 'Minutes tonight?', kind: 'choice' as const, options: [{ id: '3', label: '3' }, { id: '5', label: '5' }, { id: '10', label: '10' }, { id: '15', label: '15+' }] },
]

export interface FirstAnswers {
  sentence: string
  strength: Strength
  minutes: number
  /** ISO country for the helpline route. */
  country?: string
  /** Conditions the person shared (optional, never asked before chapter 1). */
  conditions?: Condition[]
  /** The StateFlip the person chose in the clarifying question. */
  chosenFlip?: string
}

export interface Timing {
  preset: 'fast'
  p50: number
  p95: number
  firstAudioP50: number
  budget: number
  /** Share of fresh renders past the budget: these play the ready-made chapter. */
  shareOverBudget: number
}

export interface FirstChapter {
  flip: { id: string; title: string; bad: string; good: string }
  minutes: number
  lead: ChapterDriver
  drivers: ChapterDriver[]
  /** What was left out for the person's conditions, and why. */
  adjusted: string[]
  source: 'generated' | 'ready-made'
  /** One line the player shows: what is playing and why. */
  line: string
}

export type FirstResult =
  | { kind: 'stop'; screen: Screen }
  | { kind: 'clarify'; screen: Screen; question: string; options: FlipOption[] }
  | { kind: 'chapter'; screen: Screen; chapter: FirstChapter; timing: Timing; matchedBy: 'meaning' | 'chosen' }

/** The Fast preset's timing against the 40-second budget (normal tail, as the speed model does for 60 s). */
export function firstChapterTiming(budget = FIRST_CHAPTER_BUDGET_SECONDS): Timing {
  const b = presetBudget('fast')
  const sigma = (b.p95 - b.p50) / 1.645 || 1e-9
  return { preset: 'fast', p50: b.p50, p95: b.p95, firstAudioP50: b.firstAudioP50, budget, shareOverBudget: Math.round((1 - phi((budget - b.p50) / sigma)) * 1000) / 1000 }
}

const drv = (id: string, role: ChapterDriver['role']): ChapterDriver => ({ id, role, name: akp3ByLegacy(id)?.name ?? id })

/** Chapter 1's drivers for a StateFlip and the person's conditions: the plan's (contraindicated ones swapped), else the champions. */
export function chapterOneDrivers(flip: string, conditions: readonly Condition[] = []): { drivers: ChapterDriver[]; adjusted: string[] } {
  const avoid = (id: string) => Boolean(isContraindicated(id, conditions))
  const adjusted: string[] = []
  const t = templateOf(flip)
  let drivers: ChapterDriver[]
  if (t || flip === SLEEP_FLIP_ID) {
    const plan = t ? buildPlan(t, avoid) : flipChapterPlan(flip)
    const original = flipChapterPlan(flip)[0].drivers
    drivers = plan[0].drivers.filter((d) => !avoid(d.id))
    for (const d of original) if (avoid(d.id)) adjusted.push(`${d.name} left out: ${isContraindicated(d.id, conditions)!.condition} (${isContraindicated(d.id, conditions)!.because})`)
  } else {
    drivers = []
    for (const [slot, role] of [['practice', 'Leads'], ['voice', 'Voice'], ['music', 'Music'], ['image', 'Image']] as const) {
      const c = championFor(flip, slot)
      if (!c) continue
      const pick = [c, ...c.challengers].find((x) => !avoid(x.legacyId))
      if (pick !== c) adjusted.push(`${c.name} left out for your safety`)
      if (pick) drivers.push(drv(pick.legacyId, role))
    }
  }
  return { drivers, adjusted }
}

export interface FallbackChapter { flip: string; title: string; minutes: number; drivers: ChapterDriver[]; file: string; recorded: false }

let FALLBACKS: FallbackChapter[] | null = null

/** One ready-made 3-minute chapter per StateFlip (the catalogue to record). */
export function fallbackChapters(): FallbackChapter[] {
  if (FALLBACKS) return FALLBACKS
  FALLBACKS = stateFlips().map((f) => ({ flip: f.id, title: `${f.title}: a first three minutes`, minutes: FIRST_CHAPTER_MINUTES, drivers: chapterOneDrivers(f.id).drivers, file: `fallback/${f.id}.m4a`, recorded: false as const }))
  return FALLBACKS
}
export const fallbackChapter = (flip: string) => fallbackChapters().find((c) => c.flip === flip)

/**
 * The three answers → a first chapter, a clarifying question, or a stop.
 * `renderSeconds` simulates how long this render took; by default the Fast
 * preset's P95 decides (ready-made when it does not fit the budget).
 */
export function buildFirstChapter(a: FirstAnswers, opts: { renderSeconds?: number } = {}): FirstResult {
  const screen = screenBrief(a.sentence, a.country)
  if (!screen.allowSession) return { kind: 'stop', screen }
  let flipId = a.chosenFlip
  let matchedBy: 'meaning' | 'chosen' = 'chosen'
  if (!flipId) {
    const m = matchBrief(a.sentence)
    if (m.how === 'meaning' && m.flip) {
      flipId = m.flip.id
      matchedBy = 'meaning'
    } else {
      const options = m.how === 'clarify' ? m.options : [SLEEP_FLIP_ID, 'SF-EMO-11'].map((id) => { const f = stateFlipById(id)!; return { id, title: f.title, bad: f.bad, good: f.good, area: 'PHY' as const, score: 0 } })
      return { kind: 'clarify', screen, question: 'Which one is closer to how it feels?', options }
    }
  }
  const f = stateFlipById(flipId)
  if (!f) throw new Error(`Unknown StateFlip ${flipId}`)
  const timing = firstChapterTiming()
  const seconds = opts.renderSeconds ?? timing.p95
  const source = seconds > FIRST_CHAPTER_BUDGET_SECONDS ? 'ready-made' : 'generated'
  const { drivers, adjusted } = chapterOneDrivers(f.id, a.conditions ?? [])
  const lead = drivers.find((d) => d.role === 'Leads') ?? drivers[0]
  const minutes = Math.min(FIRST_CHAPTER_MINUTES, Math.max(1, a.minutes))
  const line = source === 'ready-made'
    ? `A ready-made three minutes for “${f.bad.toLowerCase()}” while yours finishes; yours plays next time.`
    : `Made for you: ${minutes} minutes of ${lead.name.toLowerCase()}.`
  return { kind: 'chapter', screen, matchedBy, timing, chapter: { flip: { id: f.id, title: f.title, bad: f.bad, good: f.good }, minutes, lead, drivers, adjusted, source, line } }
}
