/**
 * Wellness simulator: "if a person with these criteria comes, what will they
 * get from Aurelia". A pure, deterministic view over the one model: it reads
 * the StateFlips, the AKP 3.0 tiers, the chapter time model (trajectory,
 * chapter minutes, listens, the day schedule), the sleep chapter template and
 * persona set v5. It adds no model of its own; the only new things are the
 * criteria → StateFlip map, the AKP scoring and the safety rules below, all
 * ours and labelled as such on the page.
 *
 * Kept separate from the hidden explorer at /simulator (src/simulator), which
 * steps through four fixed cases; this one takes any criteria.
 */
import { baseAkps, type Akp } from './akps'
import { akp3ByLegacy, type Tier } from './akp3/akp3'
import { chapterMinutes, listensFor, PACING, REPLAN_RULES, scheduleListens, SLEEP_FLIP_ID, type TimeChapter, type TimeDay } from './chapters'
import { generatePersonasV5, type PersonaV5 } from './personasV5'
import { sleepChapterPlan } from './sleepChapterPlan'
import { repeatsByLead } from './chapterRepetition'
import { flipChapterPlan, isCuratedPlan, templateAkpIds, templateOf, UNFIT } from './flipPlans'
import { isContraindicated } from './safetyScreen'
import { flipProfile } from './badStates'
import { stateFlipById } from './stateFlips'
import { trajectory } from './stateFlipFormulas'
import { BAD_SCORE, GOOD_SCORE, layerAt, type Layer } from './stateFlipSleep'

/* ------------------------------------------------------------ Criteria */

export type AgeBand = '18-24' | '25-35' | '36-45' | '46-60' | '60+'
export const AGE_BANDS: AgeBand[] = ['18-24', '25-35', '36-45', '46-60', '60+']

export type LifeContext = 'everyday' | 'busy-work' | 'new-parent' | 'student' | 'big-change' | 'caring'
export const LIFE_CONTEXTS: { id: LifeContext; label: string }[] = [
  { id: 'everyday', label: 'Everyday life' },
  { id: 'busy-work', label: 'Busy work life' },
  { id: 'new-parent', label: 'New parent' },
  { id: 'student', label: 'Student' },
  { id: 'big-change', label: 'A big life change' },
  { id: 'caring', label: 'Caring for someone' },
]

export type Goal = 'sleep' | 'stress' | 'anxiety' | 'low-mood' | 'burnout' | 'focus' | 'tension' | 'loneliness' | 'purpose'
export interface GoalDef { id: Goal; label: string; primary: string; secondary: string; why: string }
/** Our map from a stated goal to the StateFlip that serves it, and the one that most often comes with it. */
export const GOALS: GoalDef[] = [
  { id: 'sleep', label: 'Sleep better', primary: 'SF-PHY-01', secondary: 'SF-MEN-01', why: 'racing thoughts at night are the most common thing keeping a poor sleeper awake' },
  { id: 'stress', label: 'Less stress', primary: 'SF-EMO-11', secondary: 'SF-PHY-07', why: 'persistent stress usually shows in the body first (racing heart, shallow breath)' },
  { id: 'anxiety', label: 'Feel less anxious', primary: 'SF-EMO-02', secondary: 'SF-EMO-12', why: 'feeling on edge often comes in waves that need their own calming skill' },
  { id: 'low-mood', label: 'Lift a low mood', primary: 'SF-EMO-01', secondary: 'SF-SPI-08', why: 'small daily joy and gratitude are the gentlest way to keep a lifted mood' },
  { id: 'burnout', label: 'Recover from burnout', primary: 'SF-MEN-03', secondary: 'SF-PHY-02', why: 'mental exhaustion and physical tiredness recover together' },
  { id: 'focus', label: 'Focus better', primary: 'SF-MEN-04', secondary: 'SF-MEN-09', why: 'late screens and scrolling are the most common drain on focus' },
  { id: 'tension', label: 'Release body tension', primary: 'SF-PHY-03', secondary: 'SF-PHY-07', why: 'held tension and a stressed body share the same calming practices' },
  { id: 'loneliness', label: 'Feel less lonely', primary: 'SF-REL-01', secondary: 'SF-REL-06', why: 'having someone to talk to is what makes new connection last' },
  { id: 'purpose', label: 'Find purpose', primary: 'SF-SPI-01', secondary: 'SF-SPI-02', why: 'purpose needs time for yourself, away from autopilot' },
]
export const goalDef = (g: Goal) => GOALS.find((x) => x.id === g)!

export type Severity = 'mild' | 'moderate' | 'severe'
export const SEVERITIES: Severity[] = ['mild', 'moderate', 'severe']
/** Where the person starts on the 0–100 check-in score (85 = good). Severe is the model's worst start. Ours. */
export const SEVERITY_START: Record<Severity, number> = { mild: 55, moderate: 40, severe: BAD_SCORE }

export const MINUTES_OPTIONS = [5, 10, 15, 20, 30] as const

export type Modality = 'audio' | 'breath' | 'movement' | 'journaling'
export const MODALITIES: { id: Modality; label: string }[] = [
  { id: 'audio', label: 'Listening' },
  { id: 'breath', label: 'Breathing' },
  { id: 'movement', label: 'Movement' },
  { id: 'journaling', label: 'Journaling' },
]

export type SafetyFlag = 'pregnancy' | 'trauma' | 'asthma' | 'heart' | 'epilepsy' | 'bereavement' | 'depression'

export interface Criteria {
  age: AgeBand
  context: LifeContext
  goal: Goal
  severity: Severity
  minutes: number
  modality: Modality
  wearable: boolean
  flags: SafetyFlag[]
}

export const DEFAULT_CRITERIA: Criteria = { age: '25-35', context: 'busy-work', goal: 'sleep', severity: 'moderate', minutes: 15, modality: 'audio', wearable: false, flags: [] }

/* -------------------------------------------------------------- Safety */

export interface SafetyRule {
  flag: SafetyFlag
  label: string
  /** AKPs whose name or description match are not offered. */
  match: RegExp
  /** Media never offered with this flag. */
  media?: Akp['media'][]
  why: string
  note: string
}

/** Our conservative contraindication rules, to review with a wellness lead. */
export const SAFETY_RULES: SafetyRule[] = [
  { flag: 'pregnancy', label: 'Pregnancy', match: /breath (hold|retention)|inversion|fasting|cold exposure|vigorous|intense|abdominal|hot yoga/i, why: 'breath holds, inversions, fasting and strenuous practice', note: 'Gentle, seated or lying practices only; nothing that strains the abdomen or holds the breath.' },
  { flag: 'trauma', label: 'Trauma history', match: /paradoxical|exposure|regression|inner child|childhood|flooding|body scan|trauma/i, why: 'exposure-style, paradoxical and deep body-scan practices', note: 'Eyes-open options, choice at every step, and no practice that asks the person to stay with distress.' },
  { flag: 'asthma', label: 'Asthma', match: /breath (synchron|hold|retention|control)|breathwork|pranayama|hyperventil|holotropic|rapid breath/i, why: 'breath-pacing and breath-control practices', note: 'Breathing stays natural: awareness of the breath, never pacing or holding it.' },
  { flag: 'heart', label: 'Heart condition', match: /breath (hold|retention)|cold exposure|vigorous|intense|hiit|exertion/i, why: 'breath holds, cold and strenuous practice', note: 'Nothing strenuous; the person keeps any advice from their doctor.' },
  { flag: 'epilepsy', label: 'Epilepsy or light sensitivity', match: /flicker|strobe|flash|binaural/i, media: ['video'], why: 'video, flicker and binaural beats', note: 'Still images and steady audio only.' },
  { flag: 'bereavement', label: 'Recent loss', match: /paradoxical|exposure|future self|goal setting/i, why: 'paradoxical, exposure and goal-setting practices', note: 'A slower pace and compassion-first language; grief is not treated as a problem to fix.' },
  { flag: 'depression', label: 'Severe depression', match: /bliss|ecstasy|ecstatic|euphori|goal setting|future self/i, why: 'forced positivity, ecstatic states, goal pressure and long silences alone', note: 'Small, kind steps and a clear line to see a doctor or therapist alongside the plan.' },
]
export const safetyRule = (f: SafetyFlag) => SAFETY_RULES.find((r) => r.flag === f)!

/* ---------------------------------------------------------- AKP fit */

const MODALITY_RE: Record<Exclude<Modality, 'audio'>, RegExp> = {
  breath: /breath|respirat|lung|exhal|inhal/i,
  movement: /movement|stretch|walk|yoga|posture|exercise|body|muscle|physical|tai chi|qigong/i,
  journaling: /journal|writ|gratitude|good things|reflect|diary|letter|list/i,
}

/** The modality a practice AKP reads as (ours, from its name and description); voice, music and image are listening. */
export function modalityOf(a: Pick<Akp, 'name' | 'description' | 'media'>): Modality {
  if (a.media && a.media !== 'script') return 'audio'
  const text = `${a.name} ${a.description}`
  for (const m of ['breath', 'journaling', 'movement'] as const) if (MODALITY_RE[m].test(text)) return m
  return 'audio'
}

/** Minutes a practice takes in one sitting, by its AKP layer (ours, in line with the chapter minutes rule: 3 / 4–6 / 8). Media run with the session: 0. */
export function practiceMinutes(a: Pick<Akp, 'uLayer' | 'media'>): number {
  if (a.media && a.media !== 'script') return 0
  return a.uLayer === 'Technique' ? 3 : a.uLayer === 'Skill' ? 8 : 5
}

/** The phase a practice AKP fits best: techniques calm (mood), methods build routine (habit), skills consolidate (skill). */
export function phaseOfAkp(a: Pick<Akp, 'uLayer'>): Layer {
  return a.uLayer === 'Technique' ? 'mood' : a.uLayer === 'Skill' ? 'skill' : 'habit'
}

const TIER_SCORE: Record<Tier, number> = { core: 300, extended: 200, dormant: 0 }
const SLEEP_TEMPLATE_IDS = new Set(sleepChapterPlan().flatMap((c) => c.drivers.map((d) => d.id)))
/** The chapter template's AKPs for a StateFlip: sleep's, or a U260 plan's (flipPlans.ts); empty when it has none. */
const templateIds = (flip: string): Set<string> => (flip === SLEEP_FLIP_ID ? SLEEP_TEMPLATE_IDS : new Set(templateOf(flip) ? templateAkpIds(templateOf(flip)!) : []))

export type Slot = 'practice' | 'voice' | 'music' | 'image'

export interface PickedAkp {
  id: string
  legacyId: string
  name: string
  tier: Tier
  slot: Slot
  modality: Modality
  minutes: number
  phase: Layer
  flip: string
  score: number
  reasons: string[]
}

export interface ExcludedAkp {
  id: string
  legacyId: string
  name: string
  flip: string
  because: string
}

const slotOf = (a: Akp): Slot | null => (!a.media ? null : a.media === 'script' ? 'practice' : a.media === 'video' ? null : a.media)

interface Candidate { a: Akp; tier: Tier; id: string; name: string }

function candidates(flip: string, list: readonly Akp[]): Candidate[] {
  const out: Candidate[] = []
  const tpl = flip === SLEEP_FLIP_ID ? new Set<string>() : templateIds(flip)
  for (const a of list) {
    if (!(a.flips.includes(flip) || tpl.has(a.id)) || a.uFunction !== 'Wellness' || !a.media) continue
    const r = akp3ByLegacy(a.id)
    out.push({ a, tier: r?.tier ?? 'extended', id: r?.id ?? a.uId ?? a.id, name: r?.name ?? a.name })
  }
  return out
}

/** A flag's rule fires on the AKP, or the AI-labelled contraindication list (safetyScreen.ts, U260) rules it out for that condition. */
function safetyHit(a: Akp, flags: SafetyFlag[]): SafetyRule | undefined {
  const own = flags.map(safetyRule).find((r) => r.match.test(`${a.name} ${a.description}`) || (r.media ?? []).includes(a.media))
  if (own) return own
  const c = isContraindicated(a.id, flags)
  return c ? { ...safetyRule(c.condition), why: `${safetyRule(c.condition).why} (contraindication list: ${c.because})` } : undefined
}

export interface FlipPicks { flip: string; picked: PickedAkp[]; excluded: ExcludedAkp[] }

/** How many practices a flip gets: one per 5 minutes a day, 2 to 6. */
export const practiceCount = (minutes: number) => Math.max(2, Math.min(6, Math.floor(minutes / 5)))

/**
 * The AKPs for one StateFlip: dormant AKPs are never offered and safety-flagged
 * ones are excluded; the rest are ranked core first, then modality match, then
 * a fit to the time budget, then the sleep chapter template, then id.
 */
export function pickAkps(flip: string, c: Criteria, list: readonly Akp[] = baseAkps()): FlipPicks {
  const picked: PickedAkp[] = []
  const excluded: ExcludedAkp[] = []
  const flipTitle = stateFlipById(flip)?.title ?? flip
  const ranked: PickedAkp[] = []
  const TEMPLATE_IDS = templateIds(flip)
  const tplName = flip === SLEEP_FLIP_ID ? 'sleep' : (templateOf(flip)?.goal ?? '').replace('-', ' ')
  for (const k of candidates(flip, list)) {
    const slot = slotOf(k.a)
    if (!slot || k.tier === 'dormant') continue
    const unfit = UNFIT[flip]?.[k.a.id]
    if (unfit) {
      excluded.push({ id: k.id, legacyId: k.a.id, name: k.name, flip, because: `Not for this StateFlip: ${unfit}` })
      continue
    }
    const hit = safetyHit(k.a, c.flags)
    if (hit) {
      excluded.push({ id: k.id, legacyId: k.a.id, name: k.name, flip, because: `${hit.label}: avoids ${hit.why}` })
      continue
    }
    const minutes = practiceMinutes(k.a)
    if (minutes > c.minutes) {
      excluded.push({ id: k.id, legacyId: k.a.id, name: k.name, flip, because: `Takes ${minutes} min, more than ${c.minutes} a day` })
      continue
    }
    const modality = modalityOf(k.a)
    const reasons = [k.tier === 'core' ? 'Core AKP' : 'Extended AKP (no core one left for this slot)', `Serves ${flipTitle}`]
    let score = TIER_SCORE[k.tier]
    if (slot === 'practice') {
      if (modality === c.modality) {
        score += 40
        reasons.push(`Matches the preferred ${MODALITIES.find((m) => m.id === modality)!.label.toLowerCase()}`)
      }
      score += 20 - minutes
      reasons.push(`${minutes} min a sitting fits ${c.minutes} a day`)
    } else reasons.push(`Sets the ${slot} for every session`)
    if (TEMPLATE_IDS.has(k.a.id)) {
      score += 30
      reasons.push(`In the ${tplName} chapter template`)
    }
    ranked.push({ id: k.id, legacyId: k.a.id, name: k.name, tier: k.tier, slot, modality, minutes, phase: phaseOfAkp(k.a), flip, score, reasons })
  }
  ranked.sort((p, q) => q.score - p.score || p.legacyId.localeCompare(q.legacyId))
  // A planned StateFlip keeps every safe practice its chapter template uses (the plan uses them); other practices fill up to the count.
  const practices = ranked.filter((r) => r.slot === 'practice')
  const fromTemplate = practices.filter((r) => TEMPLATE_IDS.has(r.legacyId))
  picked.push(...fromTemplate, ...practices.filter((r) => !TEMPLATE_IDS.has(r.legacyId)).slice(0, Math.max(0, practiceCount(c.minutes) - fromTemplate.length)))
  for (const s of ['voice', 'music', 'image'] as Slot[]) {
    const best = ranked.find((r) => r.slot === s)
    if (best) picked.push(best)
  }
  return { flip, picked, excluded }
}

/* ---------------------------------------------------------- StateFlips */

export interface ChosenFlip { id: string; title: string; bad: string; good: string; role: 'primary' | 'secondary'; why: string }

const CONTEXT_WHY: Record<LifeContext, string> = {
  everyday: '',
  'busy-work': 'With a busy work life, sessions stay short and fit the evening.',
  'new-parent': 'As a new parent, sleep is broken by design, so the plan aims at settling back quickly.',
  student: 'As a student, evenings carry exam and screen pressure.',
  'big-change': 'A big life change unsettles routines, so the routine phase gets weight.',
  caring: 'Caring for someone leaves little time; the plan keeps every session optional to repeat.',
}

/** The primary StateFlip always; the secondary when there is time for it (20+ min a day, or 15+ when severe). Up to two: the Coach Planner allows three, a first plan starts smaller. */
export function chooseFlips(c: Criteria): ChosenFlip[] {
  const g = goalDef(c.goal)
  const f = stateFlipById(g.primary)!
  const ctx = CONTEXT_WHY[c.context]
  const out: ChosenFlip[] = [
    { id: f.id, title: f.title, bad: f.bad, good: f.good, role: 'primary', why: `"${g.label}" maps to this StateFlip: from “${f.bad}” to “${f.good}”.${ctx ? ` ${ctx}` : ''}` },
  ]
  const roomFor2 = c.minutes >= 20 || (c.severity === 'severe' && c.minutes >= 15)
  if (roomFor2) {
    const s = stateFlipById(g.secondary)!
    out.push({ id: s.id, title: s.title, bad: s.bad, good: s.good, role: 'secondary', why: `Added after the first, because ${g.why}, and ${c.minutes} min a day leaves room for it.` })
  }
  return out
}

/* --------------------------------------------------------------- Plan */

export interface PlanChapter extends TimeChapter {
  flip: string
  lead: { id: string; name: string }
}

export interface FlipPlan {
  flip: string
  title: string
  /** True when this StateFlip has no chapter plan in the model yet (sleep, stress, anxiety and low mood have one since U260). */
  draft: boolean
  start: number
  chapters: PlanChapter[]
  schedule: TimeDay[]
  /** The day of the overall plan this StateFlip starts on. */
  firstDay: number
  days: number
  phases: { phase: Layer; chapters: number; minutes: number; leads: string[] }[]
  /** Spaced revisits per practice name under the chapter repetition schedule (A76), for the plan's repeat markers. */
  repeats: Record<string, number>
}

const PHASES: Layer[] = ['mood', 'habit', 'skill']
export const PHASE_LABEL: Record<Layer, string> = { mood: 'Mood', habit: 'Habit', skill: 'Skill' }

function leadsFor(phase: Layer, picks: PickedAkp[]): { id: string; name: string }[] {
  const practice = picks.filter((p) => p.slot === 'practice')
  const own = practice.filter((p) => p.phase === phase)
  const use = own.length ? own : practice
  return use.map((p) => ({ id: p.id, name: p.name }))
}

/** One StateFlip's chapters, from the start score to good, at the person's minutes a day. A planned StateFlip (sleep, stress, anxiety, low mood) follows its chapter template; a template AKP that is excluded is replaced by a picked one. */
export function planFlip(flip: string, c: Criteria, picks: FlipPicks, firstDay = 1): FlipPlan {
  const start = SEVERITY_START[c.severity]
  // Option B (U296): the StateFlip moves at its own calibrated speed (1 for the uncalibrated ones).
  const path = trajectory(start, { speed: flipProfile(flip).speed })
  const curated = isCuratedPlan(flip)
  const allowed = new Set(picks.picked.map((p) => p.legacyId))
  const template = curated ? flipChapterPlan(flip) : []
  const chapters: PlanChapter[] = []
  const counters: Record<Layer, number> = { mood: 0, habit: 0, skill: 0 }
  const perPhase: Record<Layer, number> = { mood: 0, habit: 0, skill: 0 }
  for (let i = 0; i < path.length - 1; i++) perPhase[layerAt(path[i])] += 1
  for (let i = 0; i < path.length - 1; i++) {
    const before = path[i]
    const layer = layerAt(before)
    const n = i + 1
    const minutes = Math.min(chapterMinutes(layer, n), c.minutes)
    const listens = listensFor(layer, before)
    let lead: { id: string; name: string } | undefined
    if (curated) {
      const t = template.find((r) => r.layer === layer && r.before >= before - 0.01) ?? template.filter((r) => r.layer === layer).at(-1)
      const d = t?.drivers.find((x) => x.role === 'Leads')
      if (d && allowed.has(d.id)) lead = { id: akp3ByLegacy(d.id)?.id ?? d.id, name: akp3ByLegacy(d.id)?.name ?? d.name }
    }
    if (!lead) {
      const leads = leadsFor(layer, picks.picked)
      const k = counters[layer]
      lead = leads[Math.min(leads.length - 1, Math.floor((k * leads.length) / Math.max(1, perPhase[layer])))] ?? { id: '—', name: 'No safe practice found' }
    }
    counters[layer] += 1
    chapters.push({ chapter: n, layer, scoreBefore: before, scoreAfter: path[i + 1], minutes, listens, listenMinutes: minutes * listens, flip, lead })
  }
  const schedule = scheduleListens(chapters, c.minutes)
  const byId = repeatsByLead(chapters, start, c.minutes)
  const repeats: Record<string, number> = {}
  for (const r of chapters) repeats[r.lead.name] = byId.get(r.lead.id) ?? 0
  return {
    flip,
    title: stateFlipById(flip)?.title ?? flip,
    draft: !curated,
    start,
    chapters,
    schedule,
    firstDay,
    days: schedule.length,
    phases: PHASES.map((phase) => {
      const mine = chapters.filter((r) => r.layer === phase)
      return { phase, chapters: mine.length, minutes: mine.reduce((s, r) => s + r.listenMinutes, 0), leads: [...new Set(mine.map((r) => r.lead.name))] }
    }).filter((p) => p.chapters > 0),
    repeats,
  }
}

/* ------------------------------------------------------------ Outcome */

/** Pace bounds from the Coach Planner's actuals rule: a person runs at 0.6× to 1.5× the model. */
export const PACE_RANGE = [0.6, 1.5] as const

/** The score reached by a given day of a StateFlip's own schedule (a chapter counts on its first listen). */
export function scoreByDay(p: FlipPlan, day: number): number {
  let s = p.start
  for (const d of p.schedule) {
    if (d.day > day) break
    for (const x of d.sittings) if (x.listen === 1) s = Math.max(s, p.chapters[x.chapter - 1].scoreAfter)
  }
  return Math.round(Math.min(s, 100))
}

export interface Outcome {
  start: number
  target: number
  /** Days to good: the model, the fastest and the slowest pace. */
  days: { model: number; fast: number; slow: number }
  /** Score after four weeks: slow pace, model, fast pace. */
  week4: { slow: number; model: number; fast: number }
  basis: string
}

export function outcomeOf(p: FlipPlan): Outcome {
  const [slow, fast] = PACE_RANGE
  return {
    start: p.start,
    target: GOOD_SCORE,
    days: { model: p.days, fast: Math.ceil(p.days / fast), slow: Math.ceil(p.days / slow) },
    week4: { slow: scoreByDay(p, Math.round(28 * slow)), model: scoreByDay(p, 28), fast: scoreByDay(p, Math.round(28 * fast)) },
    basis: 'Simulated with the chapter model and the 0.6×–1.5× pace range; not measured on real people.',
  }
}

/* ------------------------------------------------------------ Journey */

export interface JourneyStep { when: string; what: string }

export function journeyOf(c: Criteria, plans: FlipPlan[], picks: FlipPicks[]): JourneyStep[] {
  const p = plans[0]
  const first = p.chapters[0]
  const media = picks[0].picked.filter((x) => x.slot !== 'practice')
  const style = media.map((m) => `${m.slot} “${m.name}”`).join(', ')
  const steps: JourneyStep[] = [
    { when: 'Day 1', what: `A ${first.minutes}-minute first session, led by “${first.lead.name}”${style ? `, with ${style}` : ''}.` },
    { when: 'After every session', what: `A one-tap check-in (five faces, worst to best)${c.wearable ? ', plus the night’s wearable readings' : ''}. The face moves the score.` },
    { when: 'Each check-in', what: `${REPLAN_RULES.better} ${REPLAN_RULES.same} ${REPLAN_RULES.worse}` },
    { when: 'Repeats', what: 'Habit chapters are heard twice, the second the next night; skill chapters two or three times. A repeat makes no new content.' },
  ]
  for (const ph of p.phases) {
    const d = p.schedule.find((x) => x.sittings.some((s) => s.layer === ph.phase))
    steps.push({ when: `From day ${d?.day ?? 1}`, what: `${PHASE_LABEL[ph.phase]} phase: ${ph.chapters} chapters, led by ${ph.leads.slice(0, 3).map((n) => `“${n}”`).join(', ')}.` })
  }
  if (plans[1]) steps.push({ when: `From day ${plans[1].firstDay}`, what: `When the first StateFlip reaches good, the second begins: ${plans[1].title}.` })
  steps.push({ when: `At most ${PACING.maxPerDay} sittings a day`, what: `Never more than ${c.minutes} minutes a day; on a busy day the plan waits rather than stacking.` })
  return steps
}

/* ------------------------------------------------------------- Safety */

export interface SafetyNote { tone: 'info' | 'warning' | 'stop'; text: string }

const CLINICAL_GOALS: Goal[] = ['anxiety', 'low-mood', 'burnout']

export function safetyNotesOf(c: Criteria): SafetyNote[] {
  const out: SafetyNote[] = [{ tone: 'info', text: 'Aurelia is a wellness product: it supports, it does not diagnose or treat.' }]
  for (const f of c.flags) out.push({ tone: 'warning', text: `${safetyRule(f).label}: ${safetyRule(f).note}` })
  if (c.severity === 'severe') out.push({ tone: 'warning', text: 'Severe at the start: suggest seeing a doctor or therapist alongside the plan.' })
  if (c.severity === 'severe' && CLINICAL_GOALS.includes(c.goal)) out.push({ tone: 'stop', text: 'Screen at onboarding with a short validated questionnaire; if it scores high, offer professional help first and the plan second.' })
  out.push({ tone: 'stop', text: 'Escalation: a check-in that falls two days running, or any mention of self-harm, pauses the plan and shows crisis lines and a way to reach a person.' })
  if (c.goal === 'sleep') out.push({ tone: 'info', text: 'Loud snoring, gasping at night or sleepiness while driving are signs to see a doctor, not to keep practising.' })
  return out
}

/* ---------------------------------------------------------------- Run */

export interface SimResult {
  criteria: Criteria
  flips: ChosenFlip[]
  picks: FlipPicks[]
  plans: FlipPlan[]
  outcomes: Outcome[]
  journey: JourneyStep[]
  safety: SafetyNote[]
  totals: { days: number; weeks: number; sessions: number; maxDayMinutes: number }
}

export function simulate(c: Criteria): SimResult {
  const flips = chooseFlips(c)
  const picks = flips.map((f) => pickAkps(f.id, c))
  const plans: FlipPlan[] = []
  let day = 1
  flips.forEach((f, i) => {
    const p = planFlip(f.id, c, picks[i], day)
    plans.push(p)
    day += p.days
  })
  const days = day - 1
  return {
    criteria: c,
    flips,
    picks,
    plans,
    outcomes: plans.map(outcomeOf),
    journey: journeyOf(c, plans, picks),
    safety: safetyNotesOf(c),
    totals: {
      days,
      weeks: Math.ceil(days / 7),
      sessions: plans.reduce((s, p) => s + p.schedule.reduce((t, d) => t + d.sittings.length, 0), 0),
      maxDayMinutes: Math.max(...plans.flatMap((p) => p.schedule.map((d) => d.minutes))),
    },
  }
}

/* ------------------------------------------------------------ Presets */

export interface Preset { id: string; name: string; summary: string; criteria: Criteria }

const ageBand = (age: number): AgeBand => (age <= 24 ? '18-24' : age <= 35 ? '25-35' : age <= 45 ? '36-45' : age <= 60 ? '46-60' : '60+')
const AREA_GOAL: Record<string, Goal> = { PHY: 'sleep', EMO: 'stress', MEN: 'focus', REL: 'loneliness', SPI: 'purpose' }

/** A persona set v5 person read as criteria (ours: his onboarding answers give stress, work-life, life events, activity and style). */
export function criteriaFromPersona(p: PersonaV5): Criteria {
  const a = p.answers as Record<string, string>
  const id = p.primary.id
  const goal = GOALS.find((g) => g.primary === id || g.secondary === id)?.id ?? AREA_GOAL[p.primary.area] ?? 'stress'
  const text = `${p.cluster.name} ${p.cluster.description}`
  const flags: SafetyFlag[] = []
  if (/pregnan|postpartum|maternal/i.test(text)) flags.push('pregnancy')
  if (/trauma|abuse|ptsd/i.test(text)) flags.push('trauma')
  if (/grief|bereave|loss of/i.test(text)) flags.push('bereavement')
  if (/asthma|respirat/i.test(text)) flags.push('asthma')
  if (/cardio|heart/i.test(text)) flags.push('heart')
  const stress = a.O004
  return {
    age: ageBand(p.age),
    context: a.O013 === 'New parent' ? 'new-parent' : a.O013 === 'Relocation' ? 'big-change' : p.age <= 24 ? 'student' : a.O011 === 'Struggling' ? 'busy-work' : 'everyday',
    goal,
    severity: stress === 'Overwhelming' ? 'severe' : stress === 'High' || stress === 'Moderate' ? 'moderate' : 'mild',
    minutes: a.O011 === 'Struggling' ? 10 : a.O014 === 'Meditation' ? 20 : 15,
    modality: a.O005 === 'Highly active' ? 'movement' : a.O014 === 'Stress relief' ? 'breath' : a.O015 === 'Data-driven' ? 'journaling' : 'audio',
    wearable: a.O015 === 'Data-driven' || a.O005 === 'Highly active',
    flags,
  }
}

let PRESETS: Preset[] | undefined
const PRESET_GOALS: Goal[] = ['sleep', 'stress', 'anxiety', 'burnout', 'low-mood', 'loneliness']

/** One persona set v5 person per common goal, the first in set order. */
export function personaPresets(): Preset[] {
  if (PRESETS) return PRESETS
  const people = generatePersonasV5()
  const out: Preset[] = []
  for (const g of PRESET_GOALS) {
    const p = people.find((x) => criteriaFromPersona(x).goal === g)
    if (!p) continue
    const c = criteriaFromPersona(p)
    out.push({ id: p.id, name: p.name, summary: `${p.age}, ${p.country} · ${p.cluster.name}`, criteria: c })
  }
  return (PRESETS = out)
}
