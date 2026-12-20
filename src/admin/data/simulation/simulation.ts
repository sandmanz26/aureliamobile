import type { VariantFile } from './learning'
import type { IterationRun } from './iterationCompare'
import type { Reading } from '../signals'
/**
 * Admin → Simulation Board (U292, J398): the typed shape of a simulation iteration's output and
 * the small selectors the page reads. The data is the real run in docs/simulation/board/v4/sim.json,
 * copied unchanged except for each chapter's `play.akps` (a duplicate of `chapter.akps`, dropped to
 * keep the chunk smaller). Nothing here re-runs or alters the simulation; every number on the page is
 * computed from the file.
 *
 * Iterations are a registry: iteration 2 is one more entry with its own JSON.
 */

export type Dim = 'Script' | 'Voice' | 'Music' | 'Image'
export type Outcome = 'flip' | 'care' | 'drop'
export type Goal = 'sleep' | 'stress' | 'anxiety' | 'low-mood'

export interface Akp { dim: Dim; id: string; name: string; src?: string }
export interface Reply {
  t: string | null; kind: 'none' | 'n/a' | 'tap' | 'typed'; rule: string; roll?: number; thr?: number
  /** Iteration 3rd (U311): how the answer reads: a non-answer, or something else going on (absent = an answer). */
  style?: 'deflect' | 'aside'
  /** Iteration 3rd: the line before a slip of the thumb (a typo was made in `t`). */
  base?: string
  /** Iteration 3rd: the reply came this many minutes later. */
  late?: number
  /** U313 (J420): a message that runs on: the short answer it starts with, and how long it is (lengths.mjs). */
  core?: string
  len?: 'medium' | 'long'
  /** J429 (MODE.natural): the bubbles the person sends for this reply (display only; `t` stays the one message), the
   * minutes from the question to the first bubble, and a yes to the consent (typed or tapped). */
  parts?: Bubble[]
  lat?: number
  consent?: boolean
  /** J436 (N34): a question left unanswered: the minutes the coach waits before its next bubble (display only). */
  wait?: number
}
/** J429: one bubble of a persona message: its text, minutes after the bubble before it, and whether it fixes a typo. */
export interface Bubble { t: string; gap: number; repair?: boolean }
/** Iteration 2's chips-with-say-more: the optional typed add-on, rolled after a chip was tapped. */
export interface SayMore { roll: number; thr: number; typed: boolean }
/** Iteration 3rd (U311): one signal of the weekly data card (simulated example readings). */
export interface WeekMetric { signal: string; source: string; label: string; value: string; change: string; spark: (number | null)[] }
export interface Card {
  /** U311 adds ranking ("What helps you most" bars), weekly (data-source week) and plan (the plan card). */
  kind: 'data' | 'insight' | 'ranking' | 'weekly' | 'plan'
  lines: string[]
  /** U311: the card's title, as the app's own cards have ("Open tasks, busy nights", "What helps you most"). */
  title?: string
  /** U311: a label such as “Example readings · simulated”. */
  label?: string
  metrics?: WeekMetric[]
  /** J429: `stage` marks a block that is one of the plan's stages (its `lead` is then the stage's plain name). */
  plan?: { from: string; to: string; chapters: number; stage: string | null; blocks: { from: number; to: number; lead: string; stage?: boolean }[]; more: number }
  series?: number[][]
  /** J436: `plain` is the practice's label on the phone; `name` (the catalogue's) stays for the admin's detail. */
  rows?: { id: string; name: string; plain?: string; avg: number; n: number }[]
  /** Series B: the brain's insights this card carries (rule id, the bad-state trigger it points at, the sources). */
  brain?: { rule: string; trigger: string | null; sources: string[] }[]
  /** Series B: the connected sources a data card's summary came from. */
  sources?: string[]
}
export interface LogEntry {
  id: string
  slot: number
  window: 'Before' | 'After'
  agent: string
  ui: string
  text: string
  akps: string[]
  reply?: Reply
  sys: string
  opts?: string[]
  offer?: { label: string; id: string; name: string; dim: Dim }[]
  swap?: { id: string; name: string; dim: Dim }
  /** From U311 a check-in may carry its format and, for a face or a word, what the person felt (the brain reads the band). */
  checkin?: { before: number; after: number; format?: CheckinFormat; felt?: { before: number; after: number } }
  card?: Card
  /** U311: how the check-in was asked, and the playbook check-ins folded into it in a merged chapter. */
  format?: CheckinFormat
  folded?: string[]
  /** U311: the change message shows the app's Apply / Review changes card. */
  apply?: boolean
  /** U311: the person wrote first (an unprompted message); `text` is the coach's answer to it. */
  said?: string
  userFirst?: boolean
  /** U311: the life event this message is about, and how the brain knew (told, or in the calendar). */
  event?: { type: string; what: string; label: string; from: number; to: number; known: 'told' | 'calendar' }
  /** Iteration 2: this was a typed question and is now chips with an optional “say more” field. */
  sayMore?: boolean
  more?: SayMore
  /** J423: the consent after an unanswered question when the turn is full: kept for the loop, not shown in the phone. */
  quiet?: boolean
  /** J423: this message opens with an answer to the question the person just asked (the composer's written bank). */
  answersBack?: boolean
  /** J423: playbook actions said in this message (merged by the composer). */
  merged?: string[]
  /** Series B: this message was added by a brain decision from data sources (`missing` ask, `already-ok` check; U310 Iteration 2nd: `insight`, a card after the chapter). */
  brain?: 'missing' | 'already-ok' | 'insight'
  /** J408: the change sheet this message opens, filled from the chapter's context. */
  sheet?: ChangeSheet
  /** J408: experiments the person added, tried in this build only. */
  trial?: Akp[]
  /** J429: the caption over a check-in's chips ("Tap a face for before and now"); the bubble keeps only the question. */
  hint?: string
  /** J429: the bubbles of a message the person wrote first, and its delay after the step above. */
  saidParts?: Bubble[]
  saidLat?: number
  /** J429: a one-word reply the person sends after this message ("ok"), and when. */
  bc?: { t: string; lat: number }
}
/** One row of the change sheet. `basis` / `from` say where in the brain it came from. */
export type CheckinFormat = 'number' | 'face' | 'word'
/** U311: an action of the Insight agent in a chapter. */
export interface AgentAction { action: 'card' | 'hold' | 'plan' | 'reminder'; rule?: string; event?: string; why: string; effect?: string }
export interface SheetItem { id: string; name: string; dim: Dim; label?: string; replaces?: { id: string; name: string } | null; basis?: string; from?: string }
/**
 * J408 (the business owner: the sheet lets the person choose from the AKPs our AI recommends, in the context of the
 * current chapter). Diagnosis = brain tweaks against what they replace in this chapter; experiments = AKPs serving
 * the StateFlip not yet in the chapter. `expected` is always null: the brain has no measured effect to show.
 */
export interface ChangeSheet {
  ch: number
  lead: string
  context: string
  diagnosis: SheetItem[]
  experiments: SheetItem[]
  expected: null
  opened: boolean
  added: { diagnosis: string[]; experiments: string[] }
  rolls: { id: string; roll: number; thr: number; added: boolean }[]
  rule: string
}
/** Series B: one decision of decideFromSignals (signalRules.ts) in a chapter, with the signal values that caused it. */
export type BrainDecisionType = 'insight' | 'dose-down' | 'reminder' | 'missing' | 'already-ok'
export interface BrainDecision {
  type: BrainDecisionType
  rule: string
  label: string
  text: string
  effect: string
  values: { signal: string; source: string; day: string; value: number; clock?: string }[]
  /** Whether the decision reached the person in this chapter (an insight only reaches them on an insight card). */
  shown: boolean
  trigger?: string | null
  stale?: string[]
  selfReport?: string
  /** U311: an insight held back because it was shown before and has not changed. */
  held?: boolean
}
export interface ChapterData { day: number; date: string; used: string[]; ignored: string[]; decisions: BrainDecision[] }
/** The business-owner chapter a brain chapter carries; `bos` when a short stage merges several into one (iteration 2). */
export interface BoMap { bo: number; repeat: boolean; why: string; bos?: number[] }
export interface Chapter {
  n: number
  brain: { lead: string; minutes: number; kind: string; day: number; layer: string; revisits: number }
  steered: { lead: string | null; minutes: number | null }
  bo: BoMap
  boTitle: string
  akps: Akp[]
  log: LogEntry[]
  /** J431 (Iteration 5th): `kind: 'wayback'` marks the way back sent instead of a second reminder, with its length. */
  reminders: { agent: string; text: string; day: number; n: number; kind?: 'wayback'; minutes?: number }[]
  /** J431: an attempt on a way-back day carries what the way back did; `built` lists every length the chapter was built
   *  at when the way back made a shorter version (both are priced). */
  play: { attempts: { day: number; p: number; roll: number; ok: boolean; wayBack?: { minutes: number; from: number; lift: number; was: number } }[]; ok: boolean; rule: string; p: number; minutes: number; built?: number[] }
  /** J431 (Iteration 5th): the way back this chapter got after two missed days. */
  wayBack?: { day: number; minutes: number; from: number; played: boolean; lift: number; p: number; was: number }
  steer: { change: string; sentence: string; rule: string; why?: string; say?: string } | null
  /** J429: the natural layer ran on this chapter (the timeline reads the persona's own timing), and the chapter's card label. */
  natural?: boolean
  label?: string
  asked: number
  answered: number
  cont: boolean
  /** Series B: the brain's data-source decisions before this chapter. */
  data?: ChapterData
  /** U311: life events on the day this chapter was offered (assumption A-life), and the Insight agent's actions. */
  life?: { type: string; what: string; label: string; from: number; to: number }[]
  agent?: AgentAction[]
  /** U312: the learner's choice of lead in an iteration that chooses (4th): the pick, and every candidate id. */
  choice?: { pick: string | null; playbook: string | null; pool?: string[]; explored?: boolean; rule: string }
}
export interface Persona {
  id: string
  name: string
  age: number
  job: string
  flip: Goal
  start: string
  traits: string[]
  clash?: boolean
  /** Minutes above which a chapter feels long to this person (−0.12 on the play chance). */
  maxMin?: number
  plan: { key: string; flip: string; title: string; flipChapter: number; planChapters: number; days: number; start?: number; difficulty?: string }
  chapters: Chapter[]
  end: { outcome: Outcome; ch: number; rule: string }
  tweaks: { label: string; id: string; name: string; dim: Dim; ch: number }[]
  /**
   * The bad state this person is paired with (option B, U296): StateFlip,
   * severity band and trigger, for iteration 2 on. Iteration 1 has none: it
   * was made with the previous brain model, where every plan was sleep's.
   */
  badState?: PersonaBadState
  /**
   * Data sources (U299): the registry ids this person has connected, and a
   * simulated series of daily signal summaries (personaSignals.ts). Optional;
   * iterations 1 and 2 have none. Always simulated, never real data.
   */
  sources?: string[]
  signals?: Reading[]
  /** Series B: consent per connected source, why we gave them these sources (an assumption), and a sync gap. */
  consent?: Record<string, string>
  sourcesWhy?: string
  syncGap?: string
  /** Series B (J411): how this persona types, one plain line plus the profile behind the ⓘ (voices.mjs). */
  voice?: {
    line: string
    profile: Record<string, string>
    /** J413 / U307: what they would never type, how they go quiet, and one example answer per question intent. */
    never?: string[]
    quiet?: string
    examples?: Record<string, string>
  }
}

/** A persona's bad state for planForBadState (src/admin/data/badStatePlan.ts). */
export interface PersonaBadState { flipId: string; severity: 'mild' | 'moderate' | 'severe'; trigger?: string; triggerLabel?: string | null; why?: string }
export interface CoverageRow {
  id: string
  chapter: number
  stage: string
  window: string
  action: string
  rationale: string
  uiux: string
  agent: string
  ui: string
  /** Brain chapters each action lands on, per plan shape (a StateFlip in iteration 1, a bad state from iteration 2). */
  planned: Record<string, number[]>
  reached: string[]
}
export interface PlanShape {
  key: string
  flip: string
  title: string
  flipChapter: number
  planChapters?: number
  days?: number
  map: Record<string, BoMap>
  kit: Akp[]
  /** Iteration 2 on: the bad state the plan is for, and the layer of each chapter on the repetition schedule. */
  goal?: Goal
  severity?: string
  trigger?: string
  triggerLabel?: string | null
  difficulty?: string
  deloads?: number[]
  layers?: string[]
}
export type UiTally = Record<string, [number, number]>
export interface ControlRun { label: string; personas: { id: string; end: Persona['end']; played: number; asked: number; answered: number }[]; byUi: UiTally }
export interface SimData {
  generated: string
  brainSources: Record<string, string>
  plans: Record<string, PlanShape>
  coverage: CoverageRow[]
  personas: Persona[]
  /** Iteration 2 on: the playbook change tested, the control run (new plans, previous playbook) and answer tallies. */
  proposal?: { title: string; actions: string[]; chips: Record<string, string[]>; source: string }
  control?: ControlRun
  byUi?: UiTally
  /** Series B on: which series the run belongs to, and the data-source assumption table. */
  series?: 'B'
  dataSources?: { note: string; table: Record<string, { sources: string[]; consent: Record<string, string>; why: string; syncGap?: string }> }
  /** U310 on: the one change against the baseline iteration, its assumption, both arms and 20 seeds (iterationCompare.ts). */
  iteration?: IterationRun
}

/* ------------------------------------------------------------ the iteration registry (U309, J415) */

/**
 * Extensible iterations (the product owner, J415): an iteration declares what it measures and the board renders from
 * that, so a later iteration that adds a value, a metric, a section or a whole tab plugs in by adding an entry (and, for
 * something new, one line in MODULES / iterationValues.ts and its component) without rewriting the board. A section an
 * iteration does not declare shows "Not measured in this iteration". How to add one: docs/simulation/board/README.md.
 */
export type SimTab = 'results' | 'simulation' | 'learning' | 'data' | 'next' | 'math'
export const TAB_ORDER: SimTab[] = ['results', 'simulation', 'learning', 'data', 'next', 'math']

/** Every section the board knows how to draw, the tab it lives on and the update that added it. */
export const MODULES = {
  changes: { label: 'Changes', tab: 'results', since: 'U310' },
  outcomes: { label: 'Outcome and what we learnt', tab: 'results', since: 'U292' },
  values: { label: 'Iteration values', tab: 'results', since: 'U309' },
  goals: { label: 'Goals vs simulated', tab: 'results', since: 'U306' },
  scoreCost: { label: 'Goal score and AI cost', tab: 'results', since: 'U307' },
  velocity: { label: 'Velocity & density', tab: 'results', since: 'U308' },
  predictions: { label: 'What the brain predicted', tab: 'results', since: 'U306' },
  dataSources: { label: 'Data sources', tab: 'results', since: 'U300' },
  replay: { label: 'Personas, phone and behind the scenes', tab: 'simulation', since: 'U292' },
  realtimeLog: { label: 'Real-time log, both ways', tab: 'simulation', since: 'U306' },
  agentGraph: { label: 'Agent graph', tab: 'simulation', since: 'U306' },
  wellnessMap: { label: 'Wellness map per session', tab: 'simulation', since: 'U307' },
  aiIdeas: { label: 'The AI’s own ideas and reasoning plans', tab: 'simulation', since: 'U307' },
  learningVariant: { label: 'Learned-weights variant vs control', tab: 'learning', since: 'U308' },
  multiSeed: { label: 'Many seeds', tab: 'learning', since: 'U309' },
  ranking: { label: 'Ranking of AKPs and agents', tab: 'learning', since: 'U308' },
  causalNetwork: { label: 'Causal network', tab: 'learning', since: 'U308' },
  dataUsed: { label: 'Personas, sources, plans, rules', tab: 'data', since: 'U306' },
  personaVoice: { label: 'Persona voice', tab: 'data', since: 'U307' },
  metricRegistry: { label: 'Metrics in the AI brain', tab: 'data', since: 'U307' },
  nextPlan: { label: 'What we expect and plan', tab: 'next', since: 'U307' },
  vsBaseline: { label: 'Against the previous iteration', tab: 'results', since: 'U310' },
  expectedActual: { label: 'Expected vs actual', tab: 'results', since: 'U310' },
  loopMath: { label: 'Loop & math', tab: 'math', since: 'U308' },
  safety: { label: 'Safety line', tab: 'results', since: 'U311' },
  replyVariety: { label: 'How the exchanges read', tab: 'results', since: 'U311' },
  ablations: { label: 'Each change alone', tab: 'results', since: 'U311' },
  insightAgent: { label: 'Insight agent', tab: 'results', since: 'U311' },
  lifeEvents: { label: 'Life events', tab: 'data', since: 'U311' },
  improvement: { label: 'Improvement test', tab: 'results', since: 'U312' },
  poolDiagnosis: { label: 'AKP pool and diagnosis', tab: 'results', since: 'U312' },
  featureNeeds: { label: 'Feature needs', tab: 'results', since: 'U314' },
  uiNeeds: { label: 'UI to work on', tab: 'next', since: 'U321' },
  wayBack: { label: 'Way back after missed days', tab: 'results', since: 'U324' },
  lifeView: { label: 'A known life event in view', tab: 'results', since: 'U325' },
  why: { label: 'Why', tab: 'results', since: 'U338' },
  coverage: { label: 'Coverage', tab: 'results', since: 'U338' },
  headroom: { label: 'Headroom to the ceiling', tab: 'results', since: 'U338' },
} as const satisfies Record<string, { label: string; tab: SimTab; since: string }>
export type ModuleId = keyof typeof MODULES
export const MODULE_IDS = Object.keys(MODULES) as ModuleId[]

/**
 * The picker's registry. The product owner restarted the iterations on 18 Dec 2026 (data sources as the new input)
 * and, on the same day, had the old Series A runs deleted so they cannot confuse anyone. The first entry is the
 * default. Labels are what people read ("Iteration 1st", J415); ids and file names stay stable (the id
 * `series-b-iteration-1` and `seriesB-iteration1*.json` are the same run).
 */
export interface IterationEntry {
  id: string
  label: string
  ran: string
  /** One short line on what the run is. */
  model?: string
  /** The longer description, behind the ⓘ. */
  detail?: string
  /** The sections this iteration has data for; any other section reads "Not measured in this iteration". */
  modules: ModuleId[]
  /** Ids of the AI brain's metrics (src/brain/metrics.ts METRICS) this iteration measures. */
  metrics: string[]
  /** Ids of iteration values (iterationValues.ts VALUES) this iteration reports. */
  values: string[]
  load: () => Promise<SimData>
  /** The learned-weights variant file, if the iteration ran one (lazy). */
  variant?: () => Promise<VariantFile>
  /**
   * Standing rule (product owner, J417 / U310): every iteration from 2nd on says what changed against the previous one,
   * what was added to the board (modules, values, metrics) and what stayed the same. The first run says `baseline`.
   */
  changes: IterationChanges
}
export type ChangeIcon = 'change' | 'module' | 'value' | 'metric' | 'assumption' | 'engine' | 'same'
export interface ChangeLine { icon: ChangeIcon; text: string; tip: string }
export type IterationChanges = { baseline: true; note: string } | { baseline?: false; against: string; changed: ChangeLine[]; added: ChangeLine[]; same: string[] }

/** Sections only an iteration run against a baseline has (U310): Iteration 1st was the baseline, so it reads "not measured". */
const AGAINST_BASELINE: ModuleId[] = ['vsBaseline', 'expectedActual']
/** Sections Iteration 3rd added (U311) and the one Iteration 4th added (U312): earlier iterations read "not measured". */
const NEW_IN_3: ModuleId[] = ['safety', 'replyVariety', 'ablations', 'insightAgent', 'lifeEvents']
const NEW_IN_4: ModuleId[] = ['improvement', 'poolDiagnosis']
/**
 * U314 (J421, the product owner): from Iteration 4th on, every iteration says which features the run shows are needed
 * (featureNeeds.ts, a pure analysis of the iteration's own file). Any later entry built as `MODULE_IDS.filter(...)` gets
 * it; 1st to 3rd read "not measured" (tested in iterationRegistry.test.ts). J428 (U321): the UI issues the run shows
 * (uiNeeds.ts, on the Next iteration tab) join it on the same terms.
 */
export const FROM_4_ON: ModuleId[] = ['featureNeeds', 'uiNeeds']
/** J431 (U324): the section Iteration 5th added (its way backs); earlier iterations read "not measured". */
const NEW_IN_5: ModuleId[] = ['wayBack']
/** J432 (U325): the section Iteration 6th added (told life events kept in view); earlier iterations read "not measured". */
const NEW_IN_6: ModuleId[] = ['lifeView']
/** Sections that read a learned-weights variant file (the Learning tab); 5th on runs none (its change does not touch the lead). */
const LEARNING_TAB: ModuleId[] = ['learningVariant', 'multiSeed', 'ranking', 'causalNetwork']
/** Sections only Iteration 3rd's own changes fill (its ablations, replies, agent and safety line). */
const ONLY_3: ModuleId[] = ['ablations', 'replyVariety', 'insightAgent', 'safety']
const variant3 = () => import('./seriesB-iteration3-variant.json?raw').then((m) => JSON.parse(m.default) as VariantFile)
/** What Iteration 4th keeps the same as Iteration 3rd. */
const SAME_4 = ['10 personas, voices, answer banks and ways of answering', 'Life events (A-life)', 'Iteration 3rd’s five changes', 'Data sources and signals', 'Plans and playbook', 'Persona rules', 'Learner: the same in both arms (L-v1 in attempts 1 and 2, L-v2 in the J430 re-run)', 'Hidden responsiveness rule (A-resp)', 'Scoring and cost model (cost: chapter builds only, chat not priced)', 'Seeds: iter1 + 19 (attempts), it4r-001 … 020 (re-run, fresh)']
const ALL_METRICS = ['felt', 'stateflip', 'mood-change', 'goal-score', 'activation', 'd7', 'd30', 'chapters-week', 'cost-chapter', 'cost-flip', 'right-calls', 'brier', 'velocity-goal', 'velocity-accuracy', 'velocity-weights', 'density-interaction', 'density-dollar']
const ALL_VALUES = ['stateflips', 'goal-score', 'mood-uplift', 'typed-answered', 'cost-chapter', 'uplift-dollar', 'prediction', 'insights-seen']
/** U311 / U312: values readable from any run's data, first reported by Iteration 3rd and 4th. */
const VALUES_3 = [...ALL_VALUES, 'felt-uplift', 'distinct-akps']
/** U313 (J420): the simulator realism fix, the same in every iteration's Changes. */
const REALISM_TIP = 'U313: persona replies vary in length (mostly short, sometimes two or three sentences, now and then a long one: a vent, some context, a question back, a small story), by person, mood and life events, from their own new rolls. Applied to every iteration so comparisons stay fair; text only: every play, answer, check-in, outcome and seed row is unchanged (checked against the files before the fix).'
/**
 * J423 / U316 (the product owner: "completely unreasonable and not natural"): every iteration regenerated with the
 * coach's turn composer (docs/simulation/board/series-b/iteration1/compose.mjs) in both arms, every seed and the power
 * check. Verdicts recomputed by the same rule, not chosen; before → after per iteration below.
 */
const NATURAL = 'Natural coach turns (all iterations, J423)'
const NATURAL_HOW = 'One consent ask per chapter, last; at most two bubbles and one question per turn; the branch follows the answer (“Body” no longer gets the thought-loop script); nothing more asked after a question goes unanswered; a question the person answered is not asked again; the chapter named naturally (“tonight’s 3-minute wind-down”), its title never said; a question back answered; one check-in per chapter. Roll keys and persona rules unchanged. Gate: docs/simulation/board/series-b/audit/naturalness.mjs, 0 findings.'
/**
 * J429 (the product owner: "a simulation should be like a person talking with an agent"): every iteration regenerated
 * with the natural layer (docs/simulation/board/series-b/iteration1/coach.mjs, natural.mjs, reflect.mjs) in both arms,
 * every seed and the power check. Phase A is words and timing only (proved by strip-compare); Phase B's four changes
 * were switched on one at a time and every verdict recomputed after each.
 */
const TALK = 'A person talking with a coach that listens (all iterations, J429)'
const TALK_HOW = 'The coach says back what the person wrote, remembers one thing they told it, asks one neutral check-in question (the format is the caption over the chips), and never sends the next chapter’s teaser alone at dawn or names a practice’s catalogue title (the chapter card says “Tonight · 3 min wind-down”). People type like themselves: their own case and punctuation, longer messages in two or three bubbles, a typo fixed in the next one, replies that take as long as thinking and typing do, a message of their own now and then (only where the outcome was already decided). Then, one at a time: chips each person would pick (B1), a typed “ok go” instead of the Ready button at each person’s rate (B2), chapter 1 answered with a memory (B3), and a short conversation in words on days the person feels like talking (B4).'
const TALK_EFFECT = 'Phase A (words and timing) left every outcome, seed row, variant and power number byte-identical. B1 changed 12 chip picks and no outcome; B2 turned about half the “Ready” taps into typed yeses; B3 changed answer words only; B4 added 72 conversation turns (not playbook steps, not scored). Every verdict and the power check are the same as before the change.'
const NATURAL_1 = `${NATURAL_HOW} This file before → after: chapters played 97 → 107; outcomes 2/4/4 → 2/4/4 (Ken care at ch 7 → ch 17); typed answered 13 of 42 → 7 of 24; mood uplift +57 → +60; goal score −24.53 → −2.06 (fewer questions, so fewer unanswered moments: compare iterations only on the same composer); Brier 0.197 → 0.183; AI cost $38.48 → $41.03; outcomes changed by data sources 0 → 1 (Siti: the reminder moved out of the kids’ bedtime now decides her third try).`
/**
 * J430 (the product owner: "iterasi 4 sempurnakan"): the adversarial review's nine fixes, pre-registered in
 * docs/simulation/board/series-b/prereg/J430.json before any run. Verdict rule version 2 for every iteration (mood per
 * person decides; end outcome and chapters played guard under Holm; goal score a diagnostic), re-read from the same
 * seed rows (new fields only, every earlier number unchanged by strip-compare).
 */
const RULE2 = 'Verdict rule version 2 (all iterations, J430)'
const RULE2_HOW = 'Mood per person decides: each person’s mean felt change per check-in, averaged over people, better in more seeds with a sign test p < 0.05. Two guards, Holm-corrected: the end outcome on one scale (StateFlip 2, stopped 1, safety pause 0; it replaces StateFlips and safety pauses, which counted one event twice) and chapters played. Goal score, uplift sums, Brier and cost are shown, never judged. Pre-registered before any run; the power check was re-run on 400 fresh seeds with a heterogeneous plant and Iteration 4th’s own mechanism, and kept 20 seeds.'
const variant1 = () => import('./seriesB-iteration1-variant.json?raw').then((m) => JSON.parse(m.default) as VariantFile)

export const ITERATIONS: IterationEntry[] = [
  {
    id: 'series-b-iteration-8a1',
    label: 'Iteration 8th, attempt 1',
    ran: '20 Dec 2026 · 30 + 30 fresh seeds · rule v3.1 under A-resp',
    model: 'A population prior: the coach starts each person from what 30 earlier people with the same needs taught it. Better than the 7th’s attempt 1 on discovery and on fresh confirmation seeds (mood up, retention held or up), under A-resp; as our rules are, the same by construction.',
    detail: 'The 7th’s learner reached a lead practice worth 0.12–0.13 of a possible 0.37. Development seeds showed why: a finer or more frequent check-in barely moved mood (each person has about four choices per stage among about three practices, too few to tell them apart from their own check-ins), while knowing what works for people in general (each practice’s shared part under A-resp) would lift mood by about +0.23. Attempt 1’s one change: before the measured ten, three earlier cohorts of the same ten needs go through the same product (their own days, answers and responses, the same world), and the same learner (L-v3, unchanged) carries what they taught it. Baseline: the 7th’s attempt 1. Pre-registered and pushed before any run, after step 0 (the 7th’s A/A null explained: a finite-pool artifact; its verdict stands) and the assumption A-cohort, each in its own commit. Its own power check on 200 fresh seeds adopted 30 (92% Better; the exact A/A null 1.5%). Judged by rule v3.1 under A-resp (O84, decided: the primary reading from the 8th); as our rules are every outcome is identical on all 60 seeds (checked). Discovery (30 seeds): Better: mood per person better in 27, worse in 3 (median +0.133, Holm p < 0.001), retention held (12 / 14, p 0.85), end outcome 15 / 12, pause rate 15 lower / 13 higher. Confirmation (30 fresh seeds, run after): Better again: mood 26 / 4 (+0.135), retention 20 / 7 (p 0.019). Sensitivity (A-cohort at zero: earlier people whose practices share nothing with this world, reported, not judged): Not better (mood 16 / 14, +0.011). So the 8th is good at its first attempt and is carried to the 9th.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration8a1.json?raw').then((m) => JSON.parse(m.default) as SimData),
    changes: {
      against: 'series-b-iteration-7a1',
      changed: [
        { icon: 'change', text: 'A population prior: start from what worked for others', tip: 'The one change (docs/simulation/board/series-b/iteration8/attempts.mjs). Before the measured ten, three earlier cohorts of the same ten needs (30 earlier people) go through the 7th’s product under their own seeds, in the same world; one learner (L-v3, unchanged) carries what they taught it, under their own ids, so it reaches the measured people only through the part shared across people. In product terms: personalisation pooled across users with the same need, each person’s own check-ins moving them from there.' },
        { icon: 'engine', text: 'Judged under A-resp (O84, decided)', tip: 'Decided 20 Dec 2026 by the lead as head of product (O84): from the 8th each step is judged primarily under A-resp (each person responds differently to each practice), because as our rules are no product change can move mood by construction and per-person difference between practices is what personalisation rests on. Our rules are reported beside it as the null check: every outcome identical on all 60 seeds. A-resp is an assumption the real pilot must verify (it logs which practice each check-in follows).' },
        { icon: 'engine', text: 'New assumption A-cohort, and its zero reading', tip: 'Registered in its own commit before the pre-registration: the earlier people are like these ten (the same needs and profiles, their own responses re-rolled) and live in the same world (a practice’s shared part of A-resp is the same for them). At zero (earlier people whose practices share nothing with this world), the same 30 discovery seeds: Not better (mood 16 / 14, +0.011): pooling pays only when what worked for others carries.' },
        { icon: 'engine', text: 'Its own power check (pw8a1, 200 seeds)', tip: 'Attempt 1 called Better in 71% of resamples at 20 seeds, 92% at 30, 98% at 40. The A/A null read with the test’s exact null (step 0: N seeds without replacement, each pair’s arms swapped at random) 1.1% to 1.9% at every N; the 7th’s bootstrap null, reported beside it, 0.4% to 1.0%. Adopted N = 30.' },
        { icon: 'engine', text: 'Step 0: the 7th’s A/A null explained; engine re-frozen (words only)', tip: 'The 7th’s A/A null (24% at 100 seeds) was a finite-pool artifact: its power check resampled one pool of 200 seeds whose A/A arm happened to play more. On 1,000 fresh seeds the A/A difference centres on 0 and the test’s exact null is 1.9%; the 7th’s verdict stands. Words, outcome-identical: no filler bridge before a referral (the referral alone), a stilted line rewritten, and a bridge shown the morning after says “About last night.” (the referral and its timing unchanged).' },
      ],
      added: [
        { icon: 'value', text: 'Confirmation on fresh seeds', tip: 'The same comparison on it8a1c-001 … 030, run after discovery: Better (mood 26 / 4, median +0.135; retention 20 / 7, p 0.019; end outcome 14 / 10; pause rate 16 lower / 12 higher).' },
        { icon: 'value', text: 'Why it moved', tip: 'Under A-resp, the lead practice’s hidden response averaged 0.131 → 0.202 (discovery) and 0.115 → 0.189 (confirmation); the best of the plan’s own leads was picked in 46% → 54% and 46% → 56% of choices; the lead changed between played chapters 35% → 23% of the time. Mean mood per person 0.690 → 0.842 and 0.725 → 0.868.' },
      ],
      same: ['10 personas, voices, answer banks and ways of answering', 'Life events (A-life), how people answer (A-voice) and A-resp', 'The 7th’s product: the way back, pace by routine, one chapter a day, learner L-v3', 'Data sources and signals', 'Plans and playbook; the plan’s own leads', 'Scoring and cost model (cost: chapter builds only, chat not priced; the measured people only)', 'UI and UX feedback: held as notes', 'Seeds: it8a1d-001 … 030 (discovery), it8a1c-001 … 030 (confirmation), fresh'],
    },
  },
  {
    id: 'series-b-iteration-7a1',
    label: 'Iteration 7th, attempt 1',
    ran: '20 Dec 2026 · 100 + 100 fresh seeds · rule v3.1 under A-resp',
    model: 'A learner that keeps what works: the coach keeps the practice doing best for the person (learner L-v3). Better than 5th attempt 2 on discovery and on fresh confirmation seeds (mood up, retention held), under A-resp; as our rules are, the same by construction.',
    detail: 'The first step aimed at mood (0 of 6 before). As our rules are, nothing the product does can move mood: a check-in’s change is the person’s own lift plus noise, and only A-resp (each person reacts to each practice) lets the practice that leads a chapter matter. Under A-resp the board’s learner L-v2 picked close to chance (the lead’s hidden response 0.064 on average against about 0.37 for the best of the plan’s own leads): a Thompson draw that kept the last practice two chapters whatever it showed. Attempt 1’s one change, learner L-v3: the same evidence and estimate, but the coach keeps the practice with the best posterior mean (plus a small optimism bonus, 0.25 × sd) and drops the stay rule. Baseline: 5th attempt 2 (the current best product). Pre-registered and pushed before any run; its own power check on 200 fresh seeds adopted 100 (labelled underpowered: its A/A bar was not met; the attempt itself 99% at 100). Judged by rule v3.1 under A-resp (as J430 did for a selection change); as our rules are every outcome is identical on all 200 seeds (checked). Discovery (100 seeds): Better: mood per person better in 76, worse in 24 (median +0.089, Holm p < 0.001), retention held (55 / 38, median +2.5), end outcome 36 / 32, pause rate 52 lower / 37 higher. Confirmation (100 fresh seeds, run after): Better again: mood 69 / 31 (+0.084), retention 58 / 34 (p 0.016). So the 7th is good at its first attempt and is carried to the 8th. The lead’s hidden response rose 0.064 → 0.121; it is still far from the best possible (0.37): the learner is limited by what a face or word check-in tells it.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration7a1.json?raw').then((m) => JSON.parse(m.default) as SimData),
    changes: {
      against: 'series-b-iteration-5b',
      changed: [
        { icon: 'change', text: 'Learner L-v3: keep what works', tip: 'The one change (src/admin/data/simulation/personLearner3.ts). L-v2’s own estimate (the same reward, model and priors: shared across people plus the person’s own), but the coach picks the practice with the best posterior mean plus 0.25 × sd and keeps it while it does best; no stay rule. Ties are broken by the same Thompson uniforms, so no new roll. In product terms: the coach keeps the practice that is doing best for this person and tries another when the evidence says so.' },
        { icon: 'engine', text: 'Judged under A-resp (pre-registered)', tip: 'As our rules are no rule reads which practice leads a chapter, so the two arms end identically by construction: checked on all 200 seeds (every play, check-in value and end equal). Only A-resp (18 Dec 2026, U308, untouched) lets a practice matter, so the verdict reads it, as J430 did for the 4th re-run. A Better here says the coach’s choosing works if practices differ the way A-resp says; which practice helps whom needs real check-ins.' },
        { icon: 'engine', text: 'Discovery and confirmation', tip: 'The product owner: repeat with different parameters until the result is good. Read by the lead: good = Better under rule v3.1 on fresh discovery seeds AND on fresh confirmation seeds of the same size; each attempt a new pre-registered hypothesis, three at most. A change with no effect passes both about 0.05 × 0.05 of the time per attempt.' },
        { icon: 'engine', text: 'Its own power check (pw7a1, 200 seeds)', tip: 'Attempt 1 called Better in 34% of resamples at 20 seeds, 82% at 50, 99% at 100. The A/A null (5th attempt 2 against itself, another Thompson stream) was over its 5% bar at every N (6% at 20, 24% at 100): on those 200 seeds the A/A arm happened to play about 3 more chapters a run, and resampling carries that. By the pre-registered rule, N = 100, labelled underpowered.' },
        { icon: 'engine', text: 'Engine re-frozen (J439, words only)', tip: 'Step 0, from the read of 5th attempt 2: a plan change is said with the next offer, never alone the next morning (N53); a word back before a statement after a chip answer (N36 widened); a chapter named by a time of day that fits the hour (N54); the 086 question no longer presumes a rough day; N18 (a no takes longer than a yes) met on every cohort after a rendering fix. Outcome-identical (strip-compare).' },
      ],
      added: [
        { icon: 'value', text: 'Confirmation on fresh seeds', tip: 'The same comparison on it7a1c-001 … 100, run after discovery: Better (mood 69 / 31, median +0.084; retention 58 / 34, p 0.016; end outcome 44 / 36; pause rate 53 lower / 38 higher).' },
        { icon: 'value', text: 'Why it moved', tip: 'Under A-resp, the lead practice’s hidden response averaged 0.064 → 0.121 (discovery) and 0.069 → 0.130 (confirmation); the best of the plan’s own leads was picked in 40% → 47% of choices; the lead changed between played chapters 40% → 33% of the time. The best possible with these leads is about 0.37: what a face or word check-in tells the learner is the limit.' },
      ],
      same: ['10 personas, voices, answer banks and ways of answering', 'Life events (A-life), how people answer (A-voice) and A-resp', '5th attempt 2’s product: the way back, pace by routine, one chapter a day', 'Data sources and signals', 'Plans and playbook; the plan’s own leads', 'Scoring and cost model (cost: chapter builds only, chat not priced)', 'UI and UX feedback: held as notes', 'Seeds: it7a1d-001 … 100 (discovery), it7a1c-001 … 100 (confirmation), fresh'],
    },
  },
  {
    id: 'series-b-iteration-5b',
    label: 'Iteration 5th, attempt 2',
    ran: '20 Dec 2026 · 20 fresh seeds · rule v3.1',
    model: 'The 5th’s way back plus the chat-engine feedback (pace by routine, one chapter a day). Better than the 5th’s control under rule v3.1 (retention up, mood held); not better than the 5th itself.',
    detail: 'A new, pre-registered iteration, not a re-judgement of the 5th: the 5th’s way back after missed days plus the chat-engine feedback from the 4th to 6th runs that our rules can read. Pace by routine: no reminder or way back inside a person’s busy window (Lina’s night shift: before it; Siti’s kids’ bedtime: just after it). One chapter a day: the plan no longer offers two on one day (it did 262 times over the 20 seeds in the control). Control: the 5th’s control (Iteration 3rd’s product, learner L-v2). Judged by rule v3.1 (mood and retention; the safety-pause guard as a rate per chapter played, O81 decided 20 Dec 2026), 20 fresh seeds as its power check adopted. Better: retention (chapters played per person) better in 14 seeds, worse in none (median +7.5 chapters over the 10 people, Holm p < 0.001); mood per person 7 / 7 (median 0, held); end outcome better in 11, worse in 2; pause rate lower in 11, higher in 3. Against the 5th on the same seeds (secondary): Not better (retention 8 / 2, p 0.11). The ablations say where it came from: pace changed no play (Siti’s reminders were already outside her kids’ bedtime), one chapter a day carried the gain beyond the way back, through rules that read the calendar (life events and the brain’s day-by-day signals). Under A-resp: Not better.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration5b.json?raw').then((m) => JSON.parse(m.default) as SimData),
    changes: {
      against: 'series-b-iteration-3',
      changed: [
        { icon: 'change', text: 'The 5th’s way back, unchanged', tip: 'After two missed days in a row: no second reminder; one line with no question and the 3-minute version (iteration5/wayback.mjs).' },
        { icon: 'change', text: 'Pace by routine', tip: 'Chat-engine feedback (J436’s MVP table: flexible pacing; open item O83, Lina). A reminder or way back that would land in the person’s busy window goes five minutes after it (Siti: 21:35, after the kids’ bedtime) or, for a window past midnight, five minutes before it (Lina: 18:55, “Before your shift, if you want it.”). Our rules read it only through Siti’s clash term (A-pace: the existing −0.10, undone); it changed no play in these seeds. 91 reminders moved over the 20 seeds.' },
        { icon: 'change', text: 'One chapter a day', tip: 'Chat-engine feedback (J436 gap 7: the plan offered two chapters on one day 12 to 17 times a run). A chapter planned for the day the last one was played, or earlier, is offered the next day (A-day). No term of the play rule reads the calendar; days move which life events and day-by-day signals a chapter meets. 286 chapters moved a day over the 20 seeds; no second chapter on one day is left.' },
        { icon: 'engine', text: 'Rule v3.1: the safety-pause guard as a rate', tip: 'O81, decided 20 Dec 2026 (the lead as head of product, delegated by the product owner; the clinical lead to confirm under O79): safety pauses per chapter played, the count shown beside it. A count penalised a retention gain. Power-checked again: 20 seeds adopted, every bar held (a 5th-like retention gain called Better in 82% at 20 seeds; the null in 1%; a gain bought with worse mood never). With the count, the same comparison is also Better.' },
        { icon: 'engine', text: 'Same frozen engine, two more hook points', tip: 'The engine’s files are unchanged by this iteration (re-frozen J438 for words only, outcome-identical). Two hook points (a chapter’s start; no early chapter) act only with the hooks on; the control reproduces the 5th’s committed control row, and the way-back arm the 5th’s change row, at seed it5-001.' },
        { icon: 'engine', text: 'Amendment 1 (dated): Lina’s reminder before her shift', tip: 'Found by the gate on every seed after the first run printed its verdict: moving Lina’s reminder to after her overnight shift put the chapter on the next morning on the phone. Fixed (before the shift, the same day); no rule reads her reminder time; the repeated run’s rows are identical.' },
      ],
      added: [
        { icon: 'value', text: 'Secondary: against the 5th, same seeds', tip: 'Attempt 2 vs the 5th (the way back alone), rule v3.1: Not better (retention 8 / 2, mood 5 / 4). What the feedback added beyond the 5th is not detectable at 20 seeds.' },
        { icon: 'value', text: 'Ablations and a sensitivity arm', tip: 'The 5th alone on these seeds is Better under rule v3.1 too (retention 10 / 0, median +1). Way back + pace: the same as the 5th (pace changed no play). Way back + one a day: the same as attempt 2. A-pace at zero (reminder moved, clash term kept): the same as attempt 2.' },
        { icon: 'value', text: 'Measured, not judged: time to the first chapter, chat turns', tip: 'From the board’s own thread: about 132 minutes from the first message to the first chapter (median, the same in every arm: nothing changes before it); about 696 coach bubbles and 385 person messages a run in attempt 2 (646 and 361 in the control; counted, not priced: there is no agreed price for a chat turn).' },
      ],
      same: ['10 personas, voices, answer banks and ways of answering', 'Life events (A-life) and how people answer (A-voice)', 'Iteration 3rd’s five changes and the 5th’s way back', 'Data sources and signals', 'Plans and playbook (the calendar moves; the chapters do not)', 'Learner L-v2 in all arms, the plan’s own leads', 'Scoring and cost model (cost: chapter builds only, chat not priced)', 'UI and UX feedback: held as notes', 'Seeds: it5b-001 … 020 (fresh)'],
    },
  },
  {
    id: 'series-b-iteration-6',
    label: 'Iteration 6th',
    ran: '20 Dec 2026 · 20 fresh seeds',
    model: 'One change on 5th: a known life event stays in view. Not better: almost nothing moved.',
    detail: 'Iteration 5th with one change: when a person has told the coach about something going on (a deadline week, travel, a sick child, a cold, a rota change, bad news, a good day), every later chapter offered while it lasts is shorter (unless it is a good day), its reminder after a miss moves to the morning, and the coach says one line that it knows, with no question; once it is due to end the coach asks how it went, once; it is never brought up again. Control: Iteration 5th as committed. Pre-registered before any run; the mechanism’s own power check found it underpowered at every seed count (those chapters are mostly played anyway), so 20 fresh seeds, as the rule says. Judged as our rules are: Not better. Mood per person better in 1 seed, worse in 2; end outcome 1 / 0; chapters played 2 / 1 (p 1 each). Over 20 seeds: 176 told events, 105 chapters kept in view (all played), 146 end-of-event questions, 78 answered. Under A-resp: Same (no seed moved). The feature need “keep a known life event in view” falls from 17.7 to 0.6.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && m !== 'wayBack').concat('safety'),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration6.json?raw').then((m) => JSON.parse(m.default) as SimData),
    changes: {
      against: 'series-b-iteration-5',
      changed: [
        { icon: 'change', text: 'A known life event stays in view', tip: 'The one change (the product owner’s, built on 5th). Told events only (one only in a calendar keeps today’s behaviour). While it lasts, every later chapter is half as long (at least 3 minutes) unless it is a good day, the reminder after a miss comes in the morning unless it is a deadline, and one line says the coach knows (“With the quarter-end close still going, I’ve kept this one short.”), with no question. When it is due to end, the next chapter asks how it went, once (“How did the conference go?” “Good talks, bad sleep”). The natural layer no longer brings a told event up by itself (it once said “Hope the rota change went alright” while the rota change was still on).' },
        { icon: 'engine', text: 'Our rules read it in two places', tip: 'No new assumption. While an event is on: the play rule (no −0.12 when the half-length chapter fits the person’s limit; no −0.10 kids’ bedtime clash with a morning reminder). When it ends: a typed question before the chapter, under the existing rules (answered at the person’s talk rate; unanswered, −0.10 on that chapter and nothing more asked). Measured before the run: +0.02 on those chapters’ chance on average, 18% of them lifted.' },
        { icon: 'engine', text: 'Same frozen engine and hook points as 5th', tip: 'The engine’s files and hash (37ddcf2) are unchanged. 6th adds its own hooks (iteration6/lifeview.mjs) beside 5th’s way back through the same hook points; the control reproduces 5th’s committed row at seed it5-001 field for field.' },
        { icon: 'engine', text: 'Three words fixed in the check (dated)', tip: 'J432 check, 20 Dec 2026, words only, every number unchanged: a while-on line named the event in a chapter that already named the person’s cue (two memories in one chapter, N5), so it drops the event’s name there; end-of-event answers are picked by the event’s type for people with two busy events (a conference no longer gets an on-call answer); after an answer that is not good news the echo is “X, then.”, never “X. Good.”.' },
      ],
      added: [
        { icon: 'module', text: 'A known life event in view', tip: 'Results: told events, chapters kept in view and played, end-of-event questions asked and answered over every seed, and every told event of seed iter1 with what the coach said while it lasted and after.' },
        { icon: 'module', text: 'Power check for this mechanism (J432)', tip: 'Loop & math: plants of +0.1 to +0.3 on chapters offered while a told event is on, 400 fresh seeds. Chapters played sees them in 1% to 17% of resamples up to 100 seeds: underpowered, so 20 seeds as pre-registered.' },
        { icon: 'value', text: 'Rows: told events, kept chapters, end questions', tip: 'In the seed rows: life events told, chapters kept in view and played, end-of-event questions asked and answered. The control has none of the last three.' },
      ],
      same: ['Everything in Iteration 5th, the way back included', 'Life events (A-life) and how people answer (A-voice)', 'Calendar-only events (the told day only, as before)', 'Persona rules (no new assumption)', 'Learner L-v2 in both arms, the plan’s own leads', 'Verdict rule version 2', 'Scoring and cost model (cost: chapter builds only, chat not priced)', 'Seeds: it6-001 … 020 (fresh)'],
    },
  },
  {
    id: 'series-b-iteration-5',
    label: 'Iteration 5th',
    ran: '19 Dec 2026 · 20 fresh seeds',
    model: 'One change: a way back after missed days. Not better: more chapters played, mood per person the same.',
    detail: 'Iteration 3rd’s product with one change: after two missed days in a row the coach sends no second reminder; it sends one warm line that refers to where the person left off, with no question, and one tap starts the 3-minute version of that chapter. Control: Iteration 3rd’s product on the frozen engine with the fixed learner (L-v2) among the plan’s own leads, the control of 4th’s re-run (4th itself was not adopted: Not better, its end outcome leaning worse). Pre-registered before any run; the mechanism’s own power check kept 20 fresh seeds. Judged as our rules are (no new assumption): Not better. Mood per person better in 7 seeds, worse in 6 (p 1); end outcome better in 7, worse in 2 (p 0.18); chapters played better in 13 seeds, worse in none (p < 0.001). Over the 20 seeds people stopped 66 → 54 times, reached their goal 69 → 78, safety pauses 65 → 68; cost up in every seed (the 3-minute builds). Rule version 2 decides on mood per person, which no rule ties to a way back: a change that keeps people going can only be Not better or Worse under it.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration5.json?raw').then((m) => JSON.parse(m.default) as SimData),
    changes: {
      against: 'series-b-iteration-3',
      changed: [
        { icon: 'change', text: 'A way back after missed days', tip: 'The one change (the product owner’s choice for 5th). After two missed days in a row: no second reminder; one line that refers to where the person left off (“Picking up where you left off, with a short one: 3 minutes.”, “The first one is ready whenever you are, and it’s only 3 minutes.”), no question and no guilt, and one tap starts the 3-minute version of that chapter (or its own length if shorter). The day-1 reminder is unchanged, so nothing repeats. 191 way backs over 20 seeds, 137 played.' },
        { icon: 'change', text: 'Compared with Iteration 3rd, not 4th', tip: 'Iteration 4th (the wide pool) was Not better than 3rd and its end outcome leaned worse (better in 4 seeds, worse in 11), so it was not adopted. As our rules are, 3rd and 4th end identically. The control is 3rd’s product on the frozen engine with the fixed learner L-v2 among the plan’s own leads: exactly 4th’s re-run control, which the control reproduces field for field at seed it4r-001.' },
        { icon: 'engine', text: 'Frozen engine, loaded with hook points', tip: 'The engine’s files and hash (37ddcf2) are unchanged and 1st to 4th still run on them. A generator that needs to act inside a chapter loads the same file with named insertions (docs/simulation/board/series-b/hooks/), which do nothing without a hook: the engine’s Iteration 1st self-check passes through them on every import.' },
        { icon: 'engine', text: 'Our rules read it on that day only', tip: 'No new assumption. On the way-back day the play rule’s −0.10 per unanswered question before the chapter and −0.12 for a chapter longer than the person’s limit do not apply (nothing is asked; 3 minutes is within everyone’s limit); the base, +0.05 after a miss, the kids’ bedtime clash, the life event and the roll are the engine’s own. Measured on the control before the run: +0.11 on a third-day chance on average, 79% of third days lifted.' },
        { icon: 'engine', text: 'Cost: the 3-minute version is a second build', tip: 'Priced by the same cost model (each length built is priced; chapter builds only, chat not priced). Cost per chapter played is up in all 20 seeds.' },
      ],
      added: [
        { icon: 'module', text: 'Way back after missed days', tip: 'Results: way backs offered and played, third days played before → after, who stopped, and every way back of seed iter1 with its line and the chance it changed.' },
        { icon: 'module', text: 'Power check for this mechanism (J431)', tip: 'Loop & math: plants of +0.1, +0.2 and +0.3 on the third day’s chance, 400 fresh seeds. Chapters played sees +0.1 in 99% of resamples at 20 seeds, so 20 seeds were kept; the verdict calls such a plant Better in under 1% at every count, because mood per person does not read it.' },
        { icon: 'value', text: 'Rows: third days, way backs, extra builds', tip: 'In the seed rows: third days offered and played, way backs offered and played, chapters built twice. The control has no way back.' },
      ],
      same: ['10 personas, voices, answer banks and ways of answering', 'Life events (A-life) and how people answer (A-voice)', 'Iteration 3rd’s five changes', 'Data sources and signals', 'Plans and playbook', 'Persona rules (no new assumption)', 'Learner L-v2 in both arms, the plan’s own leads', 'Verdict rule version 2', 'Scoring and cost model (cost: chapter builds only, chat not priced)', 'Seeds: it5-001 … 020 (fresh)'],
    },
  },
  {
    id: 'series-b-iteration-4',
    label: 'Iteration 4th',
    ran: '19 Dec 2026 · re-run · 20 fresh seeds',
    model: 'One change: far more AKPs to choose from. Re-run with a fixed learner and rule v2: Not better, no detectable difference.',
    detail: 'Iteration 3rd with one change: the lead practice of each chapter is chosen by the learning loop from Wellness practices of the 4,058-AKP catalogue that serve the person’s StateFlip area and the chapter’s stage, instead of the plan’s own two to four leads. Control: Iteration 3rd’s choosing arm, same reality. Attempt 1 (the wide pool, 152 AKPs, 5 to 71 per stage) and attempt 2 (a shortlist of 7, which tested a slightly larger pool, not far more AKPs) used a learner biased toward untried practices and 20 seeds; their “Worse” came from more safety referrals when the lead switched often, a model artefact pending the clinical lead. J430 re-ran the original question once, as pre-registered: the wide pool against the plan’s own leads, the fixed learner (L-v2) in both arms, verdict rule version 2, 20 fresh seeds. Result under A-resp: Not better (mood per person better in 7 seeds, worse in 13, p 0.26; end outcome 4 / 11, Holm p 0.24). As our rules are: Same. Results show the re-run; attempts 1 and 2 are in Changes.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration4.json?raw').then((m) => JSON.parse(m.default) as SimData),
    variant: () => import('./seriesB-iteration4-variant.json?raw').then((m) => JSON.parse(m.default) as VariantFile),
    changes: {
      against: 'series-b-iteration-3',
      changed: [
        { icon: 'change', text: 'Far more AKPs to choose from', tip: 'The one change. Candidates per chapter: Wellness practices (script) of the catalogue, not dormant (AKP 3.0), not unfit for the StateFlip, serving its area (SF-PHY for sleep, SF-EMO for the others) and the chapter’s stage (practice layers), plus the plan’s own leads, ranked by the learning loop. Attempt 1 and the J430 re-run: 5 to 71 per stage, 152 distinct. Attempt 2 (the fix): a shortlist of 7 per stage, which tested a slightly larger pool.' },
        { icon: 'engine', text: 'Re-run with the fixed learner (J430): Worse → Not better', tip: 'The old learner (L-v1) credited the lead against the brain’s own adaptive forecast and counted a minus twice, so 74% to 82% of tried practices sat below the prior and it kept preferring practices it had never tried; one table served 10 people; it switched the lead in most chapters. L-v2 (personLearner.ts), the same in both arms: the recorded mood change against the person’s own average, plus and minus counted the same, a shared and a per-person effect, and a lead kept for two chapters of a stage unless it was followed by a clear drop. Learner test on 100 fresh seeds: no pull toward untried practices (56% below the prior, first tries 34% instead of 50%, lead changed in 48% of chapters instead of 90%), but a planted better practice was not picked more often than before (26% of later choices in a shortlist of 7 against 26%; chance 13%): the pre-registered bar was missed. Re-run, 20 fresh seeds, rule v2, A-resp: Not better (mood per person 7 / 13, p 0.26; end outcome 4 / 11, Holm p 0.24; played 9 / 11). As our rules are: Same.' },
        { icon: 'engine', text: `${RULE2}: attempts Worse → Not better / Worse`, tip: `${RULE2_HOW} Attempt 1 (20 seeds, L-v1): Worse → Not better (mood per person 11 / 9; end outcome 4 / 10, p 0.18). Attempt 2: Worse → Worse (end outcome 3 / 14, Holm p 0.026: more safety referrals when the lead switches often).` },
        { icon: 'assumption', text: 'Reality for a choice to matter: A-resp', tip: 'Each person’s hidden response to each AKP, from the same seeded rule as since U308, defined for every AKP id before the pool was looked at. As our rules are nothing reads the lead AKP, so that reality is reported too (nothing moves).' },
        { icon: 'engine', text: 'Shared engine: a pool for the chooser', tip: '`lab({ pool })` and `buildVariant(ref, { pool })`; the run sees a lead from outside the plan as one of its own (`planC`). Off for 1st to 3rd (byte-identical). One generator runs both attempts and writes one file.' },
        { icon: 'engine', text: 'Simulator realism: reply length (all iterations)', tip: REALISM_TIP },
        { icon: 'engine', text: `${TALK}: verdict unchanged`, tip: `${TALK_HOW} ${TALK_EFFECT}` },
        { icon: 'engine', text: `${NATURAL}: verdict Not better → Worse`, tip: `${NATURAL_HOW} Verdict under A-resp, before → after: Not better → Worse. Goal score better in 10 / worse in 10 → 9 / 11; felt uplift 9 / 11 → 8 / 11; StateFlips more in 4, fewer in 11 (p 0.118) → more in 2, fewer in 11 (p 0.022); safety pauses fewer in 5, more in 9 (p 0.424) → fewer in 3, more in 12 (p 0.035). Attempt 1: Not better → Worse. As our rules are: Same (unchanged). Pool and shortlist unchanged. Seed iter1 (as our rules are): goal −3.85 → 3.33, typed 16 of 43 → 7 of 22, Brier 0.198 → 0.186, cost $39.99 → $38.85.` },
      ],
      added: [
        { icon: 'module', text: 'Improvement test (written before)', tip: 'Results: the four checks, each with seeds and the sign test, and the verdict.' },
        { icon: 'module', text: 'AKP pool and diagnosis', tip: 'Results: how many AKPs, and what the learner did: explored, first tries, weights barely learnt, pick vs random.' },
        { icon: 'value', text: 'Rows: distinct AKPs, picks’ hidden response, picked the best', tip: 'In the comparison table; earlier iterations do not measure them.' },
        { icon: 'module', text: 'Feature needs over every seed (J430)', tip: 'Each need’s reach and priority are now the means over every seed of the run (computed per seed with the same analyser, 0 where a seed did not show it), with “seen in k of 20 seeds”. Evidence, quotes and confidence stay seed iter1’s.' },
        { icon: 'module', text: 'Learner test and extended power check (J430)', tip: 'Loop & math: the rule on 400 fresh seeds with a plant for 3 of 10 people and Iteration 4th’s own mechanism (a better practice the learner has to find), and the learner test on 100 fresh seeds.' },
        { icon: 'module', text: 'Feature needs (U314)', tip: 'Results and Next iteration: which features the run shows are needed or must be built, each with its status in the code, the run’s evidence and real persona lines, the metric it would move, a priority from a formula written before the ranking, a confidence and a next step. A pure analysis of this iteration’s own file: no number changed. Every later iteration gets it; 1st to 3rd read “not measured”.' },
      ],
      same: SAME_4,
    },
  },
  {
    id: 'series-b-iteration-3',
    label: 'Iteration 3rd',
    ran: '18 Dec 2026 · 20 seeds',
    model: 'Five changes at once: real exchanges, varied AI replies, life events, insight once, an Insight agent.',
    detail: 'The product owner’s plan for Iteration 3rd, approved to run all at once. Control: Iteration 2nd’s product under Iteration 3rd’s reality (the same people, life events, ways of answering, sources, plans, rules, scoring, cost model, learning loop and 20 seeds). Each change is also run alone against the control, because five changes at once make attribution unclear. Two realities: our rules plus life events (A-life), and the same with A-card. The learned-weights variant was re-run under it and now differs, so it has its own file.',
    modules: MODULE_IDS.filter((m) => !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration3.json?raw').then((m) => JSON.parse(m.default) as SimData),
    variant: variant3,
    changes: {
      against: 'series-b-iteration-2',
      changed: [
        { icon: 'change', text: 'a · Real exchanges', tip: 'People answer like people: “idk”, “pass”, something else going on instead of the answer (on life-event days), a rare typo, a reply hours later, an unprompted “kid has a fever, not tonight”. And the coach asks the check-in like a real coach, in rotating formats (a face, a word, now and then a number) instead of “Mood 0–10, before and after” every chapter; the brain reads a face or a word as a band. Persona answers still fit the question and the voice (tests).' },
        { icon: 'change', text: 'b · AI replies as varied as the app’s chat', tip: 'A plan card (Maya: “From bad sleep to good sleep, 32 short chapters; Ch. 1 Respiratory Awareness …”), a weekly data card with the app’s own sparkline chips and an “Example readings · simulated” label, “What helps you most” bars from the person’s own check-ins, titled insight cards (“Open tasks, busy nights”) and the app’s Apply / Review changes card. Numbers only from the run; every text passed the brain’s diagnosis guard.' },
        { icon: 'change', text: 'c · Life events', tip: 'The business owner’s idea: 2 or 3 events per person from their story (deadline week, travel, a sick child, a cold, a rota change, bad news, a good day), placed by the seed. Their effects are assumption A-life, set before looking; the control lives through the same events.' },
        { icon: 'change', text: 'd · An insight once, again only when it changes', tip: 'Iteration 2nd’s lesson: Maya saw the same insight in most chapters. Now an insight shows once, and again only when its number moved by 2 or more.' },
        { icon: 'change', text: 'e · Insight agent', tip: 'One agent owns turning insights and known life events into actions: show or hold a card, a shorter chapter on a hard day, a morning reminder after a miss. Scored like the other agents, on what follows each action.' },
        { icon: 'assumption', text: 'Two new labelled assumptions', tip: 'A-life (life events and their effects) and A-voice (how people answer: content and timing only, proven by a null check under all 20 seeds). A-card from Iteration 2nd is kept as the second reality.' },
        { icon: 'engine', text: 'Shared engine: six more switches', tip: 'All off for Iterations 1st and 2nd, whose files stay byte-identical (checked by both generators).' },
        { icon: 'engine', text: 'Simulator realism: reply length (all iterations)', tip: REALISM_TIP },
        { icon: 'engine', text: `${TALK}: verdict unchanged`, tip: `${TALK_HOW} ${TALK_EFFECT}` },
        { icon: 'engine', text: `${RULE2}: verdict unchanged`, tip: `${RULE2_HOW} Before → after: Not better → Not better in both realities. Our rules + life events: mood per person better in 5 seeds, worse in 12 (p 0.14); end outcome better in 13, worse in 4 (a guard: only “worse” counts); chapters played 13 / 5. Under A-card: mood 8 / 10; end outcome 14 / 4.` },
        { icon: 'engine', text: `${NATURAL}: verdict unchanged`, tip: `${NATURAL_HOW} Verdict, before → after: Not better → Not better (both realities). Goal score better in 8 / worse in 12 → 8 / 12; felt uplift 10 / 10 → 12 / 6 (p 0.238); StateFlips more in 12 / fewer in 3 → 12 / 4; safety pauses fewer in 13 / more in 4 → 13 / 3. Under A-card: goal 11 / 9 → 10 / 10, felt 11 / 9 → 14 / 5 (p 0.064), still Not better. Seed iter1: goal −3.85 → 3.33, typed 16 of 43 → 7 of 22, Brier 0.198 → 0.186, cost $39.99 → $38.85.` },
      ],
      added: [
        { icon: 'module', text: 'Each change alone (ablations)', tip: 'Results: each change alone vs the control over 20 seeds, so the five changes can be told apart.' },
        { icon: 'module', text: 'How the exchanges read', tip: 'Results: check-in formats, card kinds, real answers, late replies and unprompted messages.' },
        { icon: 'module', text: 'Insight agent score', tip: 'Results: the agent’s actions (card, hold, shorter chapter, reminder) with their ± points.' },
        { icon: 'module', text: 'Safety line · Life events', tip: 'Results: guard passed, referral intact. Data used: each person’s events on the journey’s days.' },
        { icon: 'value', text: 'Felt uplift · Different practices leading', tip: 'Felt uplift: the mood people felt (the brain may read a band). Distinct AKPs: lead practices played. Readable from any run.' },
        { icon: 'module', text: 'Phone: plan, weekly, ranking, insight, Apply cards', tip: 'The phone renders the new replies with the app’s own parts where they exist (ChapterCard, ProactiveMessage’s MetricChip, Progress insight card) and the person’s unprompted and late messages.' },
      ],
      same: ['10 personas, voices and answer banks', 'Data sources and signals', 'Plans and playbook', 'Persona play and answer rules', 'Scoring and cost model', 'Learning loop', 'Seeds: iter1 + 19', '52-AKP pool'],
    },
  },
  {
    id: 'series-b-iteration-2',
    label: 'Iteration 2nd',
    ran: '18 Dec 2026 · 20 seeds',
    model: 'One change: every new insight on a card.',
    detail: 'Iteration 1st with one change: when the brain has a new insight, the chapter’s After window shows it on an insight card, in every chapter it fires, instead of only in the playbook’s few insight-card chapters. Same personas, voices, sources, seeds, plans, rules, scoring, cost model and learning loop. No persona rule reads a card, so it is reported twice: as our rules are (outcomes cannot move) and under a labelled assumption set before looking (A-card). The learned-weights variant re-run under it is identical to Iteration 1st’s (checked), so the Learning tab shows that file.',
    modules: MODULE_IDS.filter((m) => !NEW_IN_3.includes(m) && !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),
    metrics: ALL_METRICS,
    values: ALL_VALUES,
    load: () => import('./seriesB-iteration2.json?raw').then((m) => JSON.parse(m.default) as SimData),
    variant: variant1,
    changes: {
      against: 'series-b-iteration-1',
      changed: [
        { icon: 'change', text: 'Every new insight on a card', tip: 'The one change: when the brain has insights in a chapter and no playbook card carries them, the chapter’s After window opens with an insight card that does, in every chapter it fires. 37 new cards; insights seen 5 → 42 of 44.' },
        { icon: 'assumption', text: 'A second reality: assumption A-card', tip: 'No persona rule reads a card, so the run is also shown under a labelled assumption set before looking and hidden from the brain: +0.04 next play chance after a new insight, −0.02 after a repeat. The control (Iteration 1st) gets it too.' },
        { icon: 'engine', text: 'Shared generator engine', tip: 'Iteration 1st’s generator is the engine with two switches, both off for Iteration 1st, whose files stay byte-identical.' },
        { icon: 'engine', text: 'Simulator realism: reply length (all iterations)', tip: REALISM_TIP },
        { icon: 'engine', text: `${TALK}: verdict unchanged`, tip: `${TALK_HOW} ${TALK_EFFECT}` },
        { icon: 'engine', text: `${RULE2}: A-card verdict Worse → Not better`, tip: `${RULE2_HOW} As our rules are: Same → Same. Under A-card: Worse → Not better (mood per person better in 1 seed, worse in 2; end outcome 0 / 3, p 0.25; chapters played 0 / 4, Holm p 0.25): the old “Worse” rested on goal score, which is now a diagnostic.` },
        { icon: 'engine', text: `${NATURAL}: A-card verdict Not better → Worse`, tip: `${NATURAL_HOW} As our rules are: Same → Same (insights seen 5 → 42 of 44, unchanged). Under A-card, before → after: Not better → Worse (goal score better in 4 / worse in 10, p 0.18 → 2 / 11, p 0.022); seed iter1 2/4/4 → 2/3/5 (Maya) became 2/4/4 → 2/4/4 (Hana moves). Seed iter1 as our rules are: played 97 → 107, goal −24.53 → −2.06.` },
      ],
      added: [
        { icon: 'module', text: 'Iteration 2nd vs 1st', tip: 'Results: reality switch, big tiles, attribution table against the control, a 20-seed dot strip with a sign test per row, who moved, the learning-variant check.' },
        { icon: 'module', text: 'Expected vs actual', tip: 'Results: Iteration 1st’s expectations, written before, against what happened.' },
        { icon: 'module', text: 'Changes (this block)', tip: 'Standing rule from the product owner: every iteration from 2nd on lists what changed, what was added and what stayed.' },
        { icon: 'module', text: 'The AI’s ideas vs Iteration 1st', tip: 'Next iteration: ideas gone, kept and new against the previous run.' },
        { icon: 'value', text: 'Mood uplift · Typed questions answered · Prediction error', tip: 'Three new headline values. They read any run’s data, so Iteration 1st shows them too.' },
      ],
      same: ['10 personas, voices and answer banks', 'Data sources and signals', 'Plans and playbook', 'Persona rules', 'Scoring and cost model', 'Learning loop and variant', 'Seeds: iter1 + 19'],
    },
  },
  {
    id: 'series-b-iteration-1',
    label: 'Iteration 1st',
    ran: '18 Dec 2026 · seed “iter1”',
    model: 'First run with data sources (watch, calendar, to-dos).',
    detail: 'Baseline: the bad-state brain (planForBadState), the business owner’s original playbook (slot 1 typed), and data sources as the new input: each persona’s connected sources (our assumption), simulated signals, and decideFromSignals every chapter. Recorded until 18 Dec 2026 as “Series B · Iteration 1” (same run, same id and files).',
    modules: MODULE_IDS.filter((m) => !AGAINST_BASELINE.includes(m) && !NEW_IN_3.includes(m) && !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),
    metrics: ALL_METRICS,
    values: ALL_VALUES,
    load: () => import('./seriesB-iteration1.json?raw').then((m) => JSON.parse(m.default) as SimData),
    variant: variant1,
    changes: { baseline: true, note: `The first run with data sources: the baseline every later iteration is compared with. Since U313 persona replies vary in length (text only, every number unchanged), as in every iteration. Since J423, natural coach turns, as in every iteration: ${NATURAL_1} Since J429, a person talking with a coach that listens, as in every iteration: ${TALK_HOW} ${TALK_EFFECT} Since J430, every later iteration is judged by verdict rule version 2: ${RULE2_HOW}` },
  },
]

/** Tabs any iteration has something on, in board order (a tab only an older iteration lacks still shows, with the note). */
export const boardTabs = (its: IterationEntry[] = ITERATIONS): SimTab[] => TAB_ORDER.filter((t) => its.some((it) => it.modules.some((m) => MODULES[m].tab === t)))
export const hasModule = (it: IterationEntry, m: ModuleId) => it.modules.includes(m)
export const tabMeasured = (it: IterationEntry, t: SimTab) => it.modules.some((m) => MODULES[m].tab === t)

/** U313 (J420): old ids that still resolve. "Iteration 4th (rerun)" is now Iteration 4th's second attempt. */
export const ITERATION_ALIASES: Record<string, string> = { 'series-b-iteration-4-rerun': 'series-b-iteration-4' }
export const resolveIterationId = (id: string) => ITERATION_ALIASES[id] ?? id
export const loadIteration = (id: string) => (ITERATIONS.find((x) => x.id === resolveIterationId(id)) ?? ITERATIONS[0]).load()
export const iterationById = (id: string) => ITERATIONS.find((x) => x.id === resolveIterationId(id))
/** The default when the board opens. */
export const DEFAULT_ITERATION = ITERATIONS[0]

/** Iteration 1's flip chapter: the previous brain model gave every StateFlip 40 (U296 changed that for later iterations). */
export const FLIP_CHAPTER = 40
export const STAGES = [
  { id: 'mood', label: 'Mood', from: 1, to: 9 },
  { id: 'habit', label: 'Habit', from: 10, to: 22 },
  { id: 'skill', label: 'Skill', from: 23, to: 40 },
] as const
export const stageOf = (n: number) => STAGES.find((s) => n >= s.from && n <= s.to) ?? STAGES[2]

/** Chapters in a persona's journey to the StateFlip: 40 in iteration 1, the bad state's own plan from iteration 2. */
export const planLength = (p: Persona) => p.plan.flipChapter
/** The plan shape a persona ran on (iteration 1 keys plans by StateFlip, iteration 2 by bad state). */
export const planOf = (d: SimData, p: Persona): PlanShape | undefined => d.plans[p.plan.key] ?? d.plans[p.flip]

const STAGE_LABEL: Record<string, string> = { mood: 'Mood', habit: 'Habit', skill: 'Skill' }
/** The stage bands on a persona's timeline, read from its plan's chapter layers (iteration 1's fixed bands without them). */
export function stagesFor(d: SimData, p: Persona): { id: string; label: string; from: number; to: number }[] {
  const layers = planOf(d, p)?.layers
  if (!layers) return STAGES.map((s) => ({ ...s }))
  const out: { id: string; label: string; from: number; to: number }[] = []
  layers.slice(0, planLength(p)).forEach((l, i) => {
    const last = out[out.length - 1]
    if (last && last.id === l) last.to = i + 1
    else out.push({ id: l, label: STAGE_LABEL[l] ?? l, from: i + 1, to: i + 1 })
  })
  return out
}

export const OUTCOMES: Record<Outcome, { label: string; def: string }> = {
  flip: { label: 'Reached the goal', def: 'Played every chapter of the plan (its length comes from the bad state) and the StateFlip happened.' },
  care: { label: 'Paused for safety', def: 'Mood kept falling, so the safety rule stopped the plan and pointed to a professional.' },
  drop: { label: 'Stopped using the app', def: 'No chapter for 3 days in a row.' },
}
export const OUTCOME_ORDER: Outcome[] = ['flip', 'care', 'drop']

export const GOALS: Record<Goal, string> = { sleep: 'Sleep', stress: 'Stress', anxiety: 'Anxiety', 'low-mood': 'Low mood' }

export function outcomeCounts(d: SimData): Record<Outcome, number> {
  const t: Record<Outcome, number> = { flip: 0, care: 0, drop: 0 }
  for (const p of d.personas) t[p.end.outcome]++
  return t
}

const answeredOk = (r?: Reply) => !!r && r.kind !== 'none' && r.kind !== 'n/a'

/** The 1–3 word reason for a persona's outcome, read from the end rule and the persona's traits. */
export function reasonFor(p: Persona): string {
  if (p.end.outcome === 'flip') return 'Felt better'
  if (p.end.outcome === 'care') return /falling/.test(p.end.rule) ? 'Mood kept falling' : 'Mood stayed low'
  if (p.clash) return 'Reminder clash'
  const first = p.chapters[0]?.log.find((e) => e.ui === 'typed' || e.sayMore)
  if (p.end.ch === 1 && first && !answeredOk(first.reply)) return 'No reply to Q1'
  return 'Missed 3 days'
}

export type StepState = 'played' | 'low' | 'missed' | 'flip' | 'future'
export const STEP_LABEL: Record<StepState, string> = {
  played: 'Played',
  low: 'Played, few replies',
  missed: 'Not played · journey ended',
  flip: 'StateFlip',
  future: 'Not reached',
}

/** One state per brain chapter of the persona's plan (1–40 in iteration 1). "Few replies" = under half of the chapter's questions answered. */
export function timeline(p: Persona): StepState[] {
  const len = planLength(p)
  return Array.from({ length: len }, (_, i) => {
    const c = p.chapters.find((x) => x.n === i + 1)
    if (!c) return 'future'
    if (!c.play.ok) return 'missed'
    if (c.n === len && p.end.outcome === 'flip') return 'flip'
    return c.asked > 0 && c.answered / c.asked < 0.5 ? 'low' : 'played'
  })
}

export const isAsk = (e: LogEntry) => !!e.reply && e.reply.kind !== 'n/a'
export const rescued = (c: Chapter) => c.play.ok && c.play.attempts.length > 1

/** A finding: the big number, a few plain words under it, and the full sentence behind the ⓘ. */
export interface Finding { value: string; short: string; line: string; cites: { persona: string; name: string; ch: number }[] }

export function akpCounts(akps: Akp[]): Record<Dim, number> {
  const t: Record<Dim, number> = { Script: 0, Voice: 0, Music: 0, Image: 0 }
  for (const a of akps) t[a.dim]++
  return t
}

/** Distinct AKPs a persona received over the chapters played. */
export function akpsReceived(p: Persona): number {
  const s = new Set<string>()
  for (const c of p.chapters) if (c.play.ok) for (const a of c.akps) s.add(a.id)
  return s.size
}

/* ------------------------------------------------------------ the thread */

export type Step =
  | { k: 'ai'; n: number; e: LogEntry }
  | { k: 'user'; text: string; kind: 'tap' | 'typed'; late?: number; lat?: number; part?: number; gap?: number; repair?: boolean; bc?: boolean; consent?: boolean }
  /** J436: `wait` = the minutes the coach waits after a question left unanswered before it speaks again (display only). */
  | { k: 'silent'; wait?: number }
  | { k: 'reminder'; text: string; wayBack?: number }
  | { k: 'player'; lead: string; minutes: number; ok: boolean; day: number; tries: number; label?: string }
  | { k: 'steer'; text: string; change: string }
  | { k: 'end'; outcome: Outcome; text: string }

/**
 * One chapter as the chat a person would see, in order: each Aurelia message (numbered, so the
 * Behind-the-scenes list can match it), the reply or its absence, reminders and the player between
 * the Before and After windows, the brain's steer, and the journey's end on its last chapter.
 */
export function thread(p: Persona, c: Chapter): Step[] {
  const out: Step[] = []
  let n = 0
  const pushReply = (e: LogEntry) => {
    if (!isAsk(e)) return
    const r = e.reply!
    if (answeredOk(r) && r.parts?.length) {
      // J429: the reply as the person sent it, one bubble at a time (the first one a check-in's chip is a tap).
      r.parts.forEach((b, i) => out.push({ k: 'user', text: b.t, kind: i === 0 ? (r.kind as 'tap' | 'typed') : 'typed', part: i, ...(i === 0 ? { lat: r.lat, ...(r.late ? { late: r.late } : {}), ...(r.consent ? { consent: true } : {}) } : { gap: b.gap }), ...(b.repair ? { repair: true } : {}) }))
    } else if (answeredOk(r)) out.push({ k: 'user', text: r.t ?? '', kind: r.kind as 'tap' | 'typed', ...(r.late ? { late: r.late } : {}) })
    else out.push({ k: 'silent', ...(r.wait ? { wait: r.wait } : {}) })
  }
  const pushSaid = (e: LogEntry) => {
    if (e.saidParts?.length) e.saidParts.forEach((b, i) => out.push({ k: 'user', text: b.t, kind: 'typed', part: i, ...(i === 0 ? { lat: e.saidLat ?? 0 } : { gap: b.gap }), ...(b.repair ? { repair: true } : {}) }))
    else out.push({ k: 'user', text: e.said!, kind: 'typed' })
  }
  const pushBc = (e: LogEntry) => { if (e.bc) out.push({ k: 'user', text: e.bc.t, kind: 'typed', lat: e.bc.lat, bc: true }) }
  // J423: a quiet entry (a consent the composer did not send) is not in the chat.
  const before = c.log.filter((e) => e.window === 'Before' && !e.quiet)
  const after = c.log.filter((e) => e.window === 'After' && !e.quiet)
  for (const e of before) {
    // U311: the person wrote first; the coach's message answers it.
    if (e.userFirst && e.said) pushSaid(e)
    out.push({ k: 'ai', n: ++n, e }); pushReply(e); pushBc(e)
  }
  for (const r of c.reminders) out.push({ k: 'reminder', text: r.text, ...(r.kind === 'wayback' ? { wayBack: r.minutes } : {}) })
  const lastTry = c.play.attempts[c.play.attempts.length - 1]
  out.push({ k: 'player', lead: c.steered.lead ?? c.brain.lead, minutes: c.play.minutes, ok: c.play.ok, day: lastTry?.day ?? c.brain.day, tries: c.play.attempts.length, ...(c.label ? { label: c.label } : {}) })
  if (c.play.ok) for (const e of after) { out.push({ k: 'ai', n: ++n, e }); pushReply(e); pushBc(e) }
  // J429: the person hears the steer in plain words (no practice names); the referral's text is never reworded.
  // J439 (step 0): in a natural chapter a plan change (swap, shorter) is told with the next offer, never alone the morning
  // after; its words stay in the steer for the admin's detail.
  const carried = !!c.natural && (c.steer?.change === 'swap' || c.steer?.change === 'dose-down')
  if (c.steer && c.steer.change !== 'none' && c.steer.change !== 'keep' && !carried) out.push({ k: 'steer', text: c.steer.change === 'referral' ? c.steer.sentence : c.steer.say ?? c.steer.sentence, change: c.steer.change })
  if (c.n === p.end.ch && p.end.outcome !== 'flip') {
    out.push({ k: 'end', outcome: p.end.outcome, text: p.end.outcome === 'care' ? 'Plan paused by the safety rule.' : 'No chapter for 3 days in a row: the journey ends here.' })
  }
  return out
}

/**
 * J415 (product owner): "Series B · Iteration 1" is shown as "Iteration 1st". The committed JSON keeps its old strings
 * (so the generator's --check stays byte-identical); text read from it passes through here before it is shown.
 */
export const displayRunName = (s: string) => s.replace(/Series B · Iteration 1(?!\d)/g, 'Iteration 1st').replace(/Series B · Iteration 2(?!\d)/g, 'Iteration 2nd')

/** U311: how a check-in reply reads in the format it was asked in (the chip itself). */
export const FORMAT_LABEL: Record<CheckinFormat, string> = { number: 'Number 0–10', face: 'Face scale', word: 'A word' }
