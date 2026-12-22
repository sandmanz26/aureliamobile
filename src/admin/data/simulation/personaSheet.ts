/**
 * J459 / U352: the persona character sheet (Admin → Simulation Board, staging only). Pure data: it reads the files that
 * already hold each persona and builds sections to render; it copies no number and changes none.
 *
 * Sources (one each, nothing duplicated):
 * - the persona as the selected iteration ran it (the iteration file: name, age, job, voice, engine dials, chapters, end)
 * - docs/simulation/board/series-b/lib/world/persona-psychology.json (A-psych: Big Five, MBTI, AI-interaction profile)
 * - docs/simulation/app-explore/natural-use/<id>.json (A-use: reading, deciding, errors, leaving, opening, device …)
 * - docs/simulation/board/series-b/audit/texting-norms.json (measured on the simulated text of iterations it covers)
 * - src/admin/data/simulation/seriesB-report.json (the series' cost line)
 * - timeline.ts ROUTINES (the assumed day)
 *
 * Natural-use fields are rendered generically: a new key appears on the sheet without code. A field written as
 * `{ value, unit?, description? }` shows its own unit and description; otherwise the glossary below gives a meaning, and
 * failing that the key name is the label.
 */
import PSYCH_FILE from '../../../../docs/simulation/board/series-b/lib/world/persona-psychology.json'
import NORMS_FILE from '../../../../docs/simulation/board/series-b/audit/texting-norms.json'
import REPORT from './seriesB-report.json'
import { routineOf } from './timeline'
import type { Outcome, Persona } from './simulation'

type Trait = 'O' | 'C' | 'E' | 'A' | 'N'
type Json = string | number | boolean | null | Json[] | { [k: string]: Json }
type Obj = { [k: string]: Json }

interface PsychProfile {
  mbti: string
  why: string
  flag?: string
  bigFive: Record<Trait, number>
  ai: Obj & { triggers: string[]; note: string }
  params: Obj
}
const PSYCH = PSYCH_FILE as unknown as { caveat: string; people: Record<string, PsychProfile> }
const NORMS = NORMS_FILE as unknown as { norms: Record<string, { band: [number, number]; src: string }>; files: Record<string, { people: Record<string, Obj> }> }

const USE_FILES = import.meta.glob('../../../../docs/simulation/app-explore/natural-use/*.json', { eager: true, import: 'default' }) as Record<string, Obj>
const USE: Record<string, Obj> = Object.fromEntries(Object.values(USE_FILES).map((f) => [String(f.id), f]))

/* ---------------------------------------------------------------- types */

export type StatusKind = 'active' | 'flipped' | 'paused' | 'dropped'
export interface Stat {
  key: string
  label: string
  value: string
  /** 0–1 when the value reads as a bar. */
  bar?: number
  meaning?: string
  /** An assumption id (A-psych, A-use, A-persona, A-voice, A-routine) or "measured · <iteration>". */
  source: string
  /** Human norm band, when one exists (texting). */
  norm?: string
  out?: boolean
}
export interface Panel { id: string; title: string; note?: string; stats: Stat[] }
export interface PersonaSheet {
  id: string
  name: string
  age: number
  job: string
  mbti: string | null
  why: string | null
  need: string
  status: { kind: StatusKind; label: string; rule: string }
  bigFive: { k: Trait; label: string; v: number; meaning: string }[]
  mood: number[]
  iteration: { id: string; label: string; key: string }
  panels: Panel[]
}

/* ---------------------------------------------------------------- glossary (meanings, not numbers) */

const TRAITS: [Trait, string, string][] = [
  ['O', 'Openness', 'Curious, tries new practices'],
  ['C', 'Conscientiousness', 'Keeps routines, finishes what starts'],
  ['E', 'Extraversion', 'Talks more, replies faster'],
  ['A', 'Agreeableness', 'Goes along with suggestions'],
  ['N', 'Neuroticism', 'Worries, sensitive to a bad day'],
]

/** Meanings for known keys (from NATURAL-USE.md and persona-psychology.json). A key not here falls back to its name. */
export const GLOSSARY: Record<string, { label?: string; meaning: string; unit?: string }> = {
  readWpm: { label: 'Reading speed', meaning: 'Words read per minute on screen', unit: 'wpm' },
  readShare: { label: 'Reads the text', meaning: 'Share of a screen’s words actually read', unit: '%' },
  skipOnboardingText: { label: 'Skips onboarding text', meaning: 'Chance the intro copy is skimmed past', unit: '%' },
  dwellMs: { label: 'Time on a screen', meaning: 'Formula for how long a screen holds them' },
  decideMs: { label: 'Time to decide', meaning: 'Hick’s law: longer with more choices' },
  minActionMs: { label: 'Fastest action', meaning: 'No tap comes sooner than this', unit: 'ms' },
  scrollBeforeTap: { label: 'Scrolls before tapping', meaning: 'Looks around before choosing', unit: '%' },
  backTapPerScreen: { label: 'Taps Back', meaning: 'Chance of going back on a screen', unit: '%' },
  misTapOnSmallTarget: { label: 'Mis-taps', meaning: 'Misses a target under 44 px', unit: '%' },
  'misTapMultipliers.oneHanded': { label: 'one-handed', meaning: 'Multiplier on mis-taps one-handed', unit: '×' },
  night: { label: 'at night', meaning: 'Multiplier on mis-taps at night', unit: '×' },
  oneHanded: { label: 'One-handed', meaning: 'Share of use with one hand', unit: '%' },
  smallTargetPx: { label: 'Small target', meaning: 'Below this a target counts as small', unit: 'px' },
  partialAnswer: { label: 'Partial answers', meaning: 'Answers only part of a question', unit: '%' },
  typesInFreeText: { label: 'Types in free text', meaning: 'Writes instead of tapping a chip', unit: '%' },
  typedTextSource: { label: 'Where typed words come from', meaning: 'The voice banks, never the explorer' },
  typedTextGate: { label: 'Typed text gate', meaning: 'Checks typed words must pass' },
  abandonPerFlowStep: { label: 'Leaves mid-flow', meaning: 'Chance of quitting at each step', unit: '%' },
  waitBudgetS: { label: 'Patience', meaning: 'Waits this long for a screen before leaving', unit: 's' },
  returnLaterSameDay: { label: 'Comes back same day', meaning: 'Returns after leaving', unit: '%' },
  triggers: { label: 'Drops off on', meaning: 'What makes them stop' },
  notificationOpen: { label: 'Opens a notification', meaning: 'Chance a reminder is opened', unit: '%' },
  chat: { label: 'Usual chat time', meaning: 'When they open the chat', unit: 'clock' },
  play: { label: 'Usual play time', meaning: 'When they play a chapter', unit: 'clock' },
  wake: { label: 'Wakes', meaning: 'Usual wake time', unit: 'clock' },
  bed: { label: 'Bed', meaning: 'Usual bed time', unit: 'clock' },
  busy: { label: 'Busy window', meaning: 'A block they cannot use the app' },
  nightUse: { label: 'Uses at night', meaning: 'On the phone late' },
  textScale: { label: 'Text size', meaning: 'System text scale', unit: '×' },
  darkRoom: { label: 'Dark room', meaning: 'Often in a dark room' },
  age: { label: 'Age', meaning: 'Years' },
  typingWpm: { label: 'Typing speed', meaning: 'Words typed per minute', unit: 'wpm' },
  thinkMedianMin: { label: 'Thinks before replying', meaning: 'Median minutes before an answer', unit: 'min' },
  trust: { label: 'Trust in AI', meaning: 'How much they believe the coach', unit: '%' },
  disclosure: { label: 'Shares', meaning: 'How much they tell about themselves', unit: '%' },
  longWords: { label: 'Long message', meaning: 'Above this many words a reply feels long', unit: 'words' },
  repetition: { label: 'Repetition sensitivity', meaning: 'Notices the coach repeating itself', unit: '%' },
  writesFirst: { label: 'Writes first', meaning: 'Chance per chapter of opening the chat', unit: '%' },
  note: { label: 'With AI', meaning: 'In a sentence' },
  replyLenMul: { label: 'Reply length', meaning: 'Multiplier on reply length', unit: '×' },
  latencyMul: { label: 'Reply delay', meaning: 'Multiplier on time to reply', unit: '×' },
  opensChapter: { label: 'Opens a chapter first', meaning: 'For future iterations', unit: '%' },
  talk: { label: 'Talk', meaning: 'Chance of answering a typed question', unit: '%' },
  tap: { label: 'Tap', meaning: 'Chance of tapping a chip', unit: '%' },
  maxMin: { label: 'Longest comfortable chapter', meaning: 'Above this a chapter feels long', unit: 'min' },
  mood0: { label: 'Starting mood', meaning: 'Check-in score at the start (0–10)' },
  gain: { label: 'Gain', meaning: 'Mood gained per played chapter' },
  lift: { label: 'Lift', meaning: 'How much a good chapter lifts the next' },
  wordsMedian: { label: 'Words per message', meaning: 'Median', unit: 'words' },
  wordsP90: { label: 'Long messages', meaning: '90th percentile of words', unit: 'words' },
  oneWordShare: { label: 'One-word messages', meaning: 'Share of messages of one word', unit: '%' },
  emojiShare: { label: 'Emoji', meaning: 'Share of messages with an emoji', unit: '%' },
  abbrShare: { label: 'Abbreviations', meaning: 'idk, tbh, u …', unit: '%' },
  apostropheDropShare: { label: 'Drops apostrophes', meaning: 'im, dont', unit: '%' },
  lowercaseStart: { label: 'Starts lowercase', meaning: 'Share of messages', unit: '%' },
  fullStopEnd: { label: 'Ends with a full stop', meaning: 'Share of messages', unit: '%' },
  questionShare: { label: 'Asks back', meaning: 'Share of messages that are questions', unit: '%' },
  repairs: { label: 'Typo repairs', meaning: '*fixes sent after a typo', unit: 'count' },
  doubleTexts: { label: 'Double texts', meaning: 'Two messages in a row', unit: 'count' },
  latencyMedianMin: { label: 'Reply delay', meaning: 'Median', unit: 'min' },
  latencyP90Min: { label: 'Slow replies', meaning: '90th percentile', unit: 'min' },
  coachQuestionsLeftUnanswered: { label: 'Leaves questions', meaning: 'Coach questions left unanswered', unit: '%' },
  typed: { label: 'Messages typed', meaning: 'In the whole run', unit: 'count' },
  chipTaps: { label: 'Chip taps', meaning: 'Taps on a suggested reply', unit: 'count' },
}

/** Natural-use groups and the panel they belong to; a group not listed gets its own panel. */
const USE_GROUP_PANEL: Record<string, string> = { inputs: 'use', reading: 'use', deciding: 'use', errors: 'use', answering: 'use', leaving: 'use', opening: 'life', device: 'life' }
const USE_META = new Set(['id', 'assumption', 'request', 'status'])
/** Natural-use inputs already shown from their own source (persona-psychology.json or the iteration file). */
const USE_INPUT_ELSEWHERE = new Set(['age', 'bigFive', 'mbti', 'aiTrust', 'writesFirst', 'longWords'])

/* ---------------------------------------------------------------- formatting */

const humanKey = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`
const round = (x: number) => (Math.abs(x) >= 100 ? String(Math.round(x)) : String(Math.round(x * 1000) / 1000))

export function formatValue(v: Json, unit?: string): string {
  if (v === null) return 'none'
  if (typeof v === 'boolean') return v ? 'yes' : 'no'
  if (Array.isArray(v)) return v.map((x) => formatValue(x)).join(' · ')
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `${k} ${formatValue(x)}`).join(' · ')
  if (typeof v === 'string') return v
  if (unit === '%') return `${Math.round(v * 1000) / 10}%`
  if (unit === 'clock') return clock(v)
  if (unit === '×') return `×${round(v)}`
  if (unit && unit !== 'count') return `${round(v)} ${unit}`
  return round(v)
}
const barOf = (v: Json, unit?: string) => (typeof v === 'number' && unit === '%' && v >= 0 && v <= 1 ? v : undefined)

/** Flatten a JSON group into stats, generically. `{ value, unit?, description? }` is a leaf with its own words. */
export function statsFrom(obj: Obj, source: string, prefix = ''): Stat[] {
  const out: Stat[] = []
  for (const [k, raw] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'value' in raw) {
      const unit = typeof raw.unit === 'string' ? raw.unit : typeof raw.units === 'string' ? raw.units : GLOSSARY[k]?.unit
      const desc = typeof raw.description === 'string' ? raw.description : GLOSSARY[k]?.meaning
      const label = typeof raw.label === 'string' ? raw.label : GLOSSARY[k]?.label ?? humanKey(k)
      out.push({ key, label, value: formatValue(raw.value as Json, unit), bar: barOf(raw.value as Json, unit), meaning: desc, source })
      continue
    }
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      const head = GLOSSARY[k]?.label ?? humanKey(k)
      out.push(...statsFrom(raw as Obj, source, key).map((x) => ({ ...x, label: `${head}: ${x.label}` })))
      continue
    }
    const g = GLOSSARY[`${prefix.split('.').pop()}.${k}`] ?? GLOSSARY[k]
    out.push({ key, label: g?.label ?? humanKey(k), value: formatValue(raw, g?.unit), bar: barOf(raw, g?.unit), meaning: g?.meaning, source })
  }
  return out
}

/* ---------------------------------------------------------------- attribute rows (primary, from J459's natural-use files) */

export interface AttributeRow { group: string; key: string; label?: string; value: Json; unit?: string; description?: string; source?: string }

/** One natural-use `attributes` row as a stat: its own label, unit, description and source. Shares and chances read as %. */
export function statFromRow(r: AttributeRow): Stat {
  const u = r.unit ?? ''
  const v = r.value
  let value: string
  let bar: number | undefined
  if (typeof v === 'number' && /share|chance/.test(u) && v >= 0 && v <= 1) { value = `${Math.round(v * 1000) / 10}%`; bar = v }
  else if (typeof v === 'number' && /0–100/.test(u)) { value = `${v} / 100`; bar = v / 100 }
  else if (typeof v === 'number' && u.startsWith('×')) value = `×${round(v)}${u.length > 1 ? ` ${u.slice(1).trim()}` : ''}`
  else if (typeof v === 'number') value = `${round(v)}${u && !/^(type|yes)/.test(u) ? ` ${u}` : ''}`
  else value = formatValue(v)
  const label = r.label ?? GLOSSARY[r.key]?.label ?? humanKey(r.key)
  return { key: `${r.group}.${r.key}`, label, value, bar, meaning: r.description ?? GLOSSARY[r.key]?.meaning, source: r.source ?? 'A-use' }
}

const ROW_PANEL: Record<string, string> = { reading: 'use', deciding: 'use', errors: 'use', answering: 'use', leaving: 'use', opening: 'life', device: 'life', personality: 'personality', identity: 'skip' }

/* ---------------------------------------------------------------- per-run state */

const STATUS: Record<Outcome, { kind: StatusKind; label: string }> = {
  flip: { kind: 'flipped', label: 'Flipped' },
  care: { kind: 'paused', label: 'Paused for safety' },
  drop: { kind: 'dropped', label: 'Dropped' },
}

/** The after-chapter check-in mood, one per chapter that had one. */
export function moodPath(p: Persona): number[] {
  const out: number[] = []
  for (const c of p.chapters) {
    const ck = [...c.log].reverse().find((e) => e.checkin)
    if (ck?.checkin) out.push(ck.checkin.after)
  }
  return out
}

/** Played chapters, missed attempts and the longest run of chapters played on the first attempt. */
export function playStats(p: Persona) {
  let played = 0
  let missed = 0
  let streak = 0
  let best = 0
  for (const c of p.chapters) {
    if (c.play?.ok) played++
    const fails = (c.play?.attempts ?? []).filter((a) => !a.ok).length
    missed += fails
    if (c.play?.ok && fails === 0) { streak++; best = Math.max(best, streak) } else streak = 0
  }
  return { played, missed, bestStreak: best }
}

export const iterationKey = (id: string) => id.replace(/^series-b-iteration-/, '')

/* ---------------------------------------------------------------- the sheet */

export function buildPersonaSheet(p: Persona, it: { id: string; label: string }): PersonaSheet {
  const psych = PSYCH.people[p.id] ?? null
  const use = USE[p.id] ?? null
  const key = iterationKey(it.id)
  const measured = `measured · ${it.label}`
  const engine = p as unknown as Obj
  const panels: Panel[] = []

  // Personality (A-psych)
  if (psych) {
    const derived = (psych.params.derived ?? {}) as Obj
    panels.push({
      id: 'personality',
      title: 'Personality',
      note: PSYCH.caveat,
      stats: [
        { key: 'mbti', label: 'MBTI', value: psych.mbti, meaning: 'A label for people reading the board; Big Five drives the model', source: 'A-psych' },
        { key: 'why', label: 'Why this profile', value: psych.why, source: 'A-psych' },
        ...(psych.flag ? [{ key: 'flag', label: 'Flag', value: psych.flag, source: 'A-psych' }] : []),
        ...TRAITS.map(([k, label, meaning]) => ({ key: `bigFive.${k}`, label, value: `${psych.bigFive[k]} / 100`, bar: psych.bigFive[k] / 100, meaning, source: 'A-psych' })),
        ...statsFrom({ replyLenMul: derived.replyLenMul ?? null, latencyMul: derived.latencyMul ?? null }, 'A-psych'),
      ],
    })
    const { triggers, note, ...ai } = psych.ai
    panels.push({
      id: 'ai',
      title: 'AI interaction',
      stats: [
        { key: 'note', label: 'With AI', value: note, source: 'A-psych' },
        ...statsFrom(ai, 'A-psych'),
        { key: 'triggers', label: 'Drops off on', value: triggers.join(' · '), meaning: 'What makes them stop talking to the coach', source: 'A-psych' },
        ...statsFrom({ disclosure: derived.disclosure ?? null, opensChapter: derived.opensChapter ?? null }, 'A-psych').map((s) => ({ ...s, key: `derived.${s.key}`, label: `${s.label} (after traits)` })),
      ],
    })
  }

  // App use and Life (A-use), generic
  const groups: Record<string, Stat[]> = { use: [], life: [] }
  const extra: Panel[] = []
  const rows = Array.isArray(use?.attributes) ? (use.attributes as unknown as AttributeRow[]) : null
  const personalityRows: Stat[] = []
  if (rows) {
    for (const r of rows) {
      const panel = ROW_PANEL[r.group]
      const st = statFromRow(r)
      if (panel === 'skip') continue
      if (panel === 'personality') personalityRows.push(st)
      else if (panel) groups[panel].push(st)
      else {
        let x = extra.find((p) => p.id === `use-${r.group}`)
        if (!x) { x = { id: `use-${r.group}`, title: r.group === 'human' ? 'Human model' : humanKey(r.group), stats: [] }; extra.push(x) }
        x.stats.push(st)
      }
    }
  } else if (use) {
    for (const [g, v] of Object.entries(use)) {
      if (USE_META.has(g) || g === 'attributes' || !v || typeof v !== 'object' || Array.isArray(v)) continue
      const body = g === 'inputs' ? Object.fromEntries(Object.entries(v).filter(([k]) => !USE_INPUT_ELSEWHERE.has(k))) : (v as Obj)
      const stats = statsFrom(body, String(use.assumption ?? 'A-use'), g)
      const panel = USE_GROUP_PANEL[g]
      if (panel) groups[panel].push(...stats)
      else extra.push({ id: `use-${g}`, title: humanKey(g), stats })
    }
  }
  if (personalityRows.length) {
    const pers = panels.find((p) => p.id === 'personality')
    if (pers) pers.stats = [...pers.stats.filter((x) => x.key === 'mbti' || x.key === 'why' || x.key === 'flag'), ...personalityRows, ...pers.stats.filter((x) => !/^(mbti|why|flag|bigFive\.)/.test(x.key))]
    const ai = panels.find((p) => p.id === 'ai')
    if (ai) ai.stats = ai.stats.filter((x) => x.key !== 'trust' && x.key !== 'writesFirst')
  }
  const rowFive = (k: Trait) => rows?.find((r) => r.key === `bigFive.${k}` && typeof r.value === 'number')?.value as number | undefined
  panels.push({
    id: 'use',
    title: 'App use',
    note: rows ? `From the natural-use attribute rows (${String(use?.assumption ?? 'A-use')}); engine dials from the iteration file.` : use ? `Natural-use parameters (${String(use.assumption ?? 'A-use')}, ${String(use.status ?? '')}).` : 'No natural-use file for this persona.',
    stats: [
      ...statsFrom({ talk: engine.talk ?? null, tap: engine.tap ?? null, maxMin: engine.maxMin ?? null }, 'A-persona'),
      ...groups.use,
    ],
  })

  // Texting style (voice A-voice; stats measured where the iteration has them)
  const tn = NORMS.files[key]?.people[p.id]
  const texting: Stat[] = []
  if (p.voice) {
    texting.push({ key: 'voice.line', label: 'Voice', value: p.voice.line, source: 'A-voice' })
    for (const [k, v] of Object.entries(p.voice.profile)) texting.push({ key: `voice.${k}`, label: humanKey(k), value: v, source: 'A-voice' })
    if (p.voice.never?.length) texting.push({ key: 'voice.never', label: 'Never types', value: p.voice.never.join(' · '), source: 'A-voice' })
    if (p.voice.quiet) texting.push({ key: 'voice.quiet', label: 'Goes quiet', value: p.voice.quiet, source: 'A-voice' })
  }
  if (tn) {
    for (const s of statsFrom(Object.fromEntries(Object.entries(tn).filter(([k]) => k !== 'flags')), measured, 'texting')) {
      const n = NORMS.norms[s.key.replace('texting.', '')]
      const raw = tn[s.key.replace('texting.', '')]
      const unit = GLOSSARY[s.key.replace('texting.', '')]?.unit
      const out = n && typeof raw === 'number' ? raw < n.band[0] || raw > n.band[1] : false
      texting.push({ ...s, ...(n ? { norm: `human ${formatValue(n.band[0], unit)}–${formatValue(n.band[1], unit)}`, out } : {}) })
    }
  }
  panels.push({ id: 'texting', title: 'Texting style', note: tn ? undefined : `Texting statistics not measured for ${it.label} (texting-norms.json covers ${Object.keys(NORMS.files).join(', ')}).`, stats: texting })

  // Life and routine
  const r = routineOf(p)
  panels.push({
    id: 'life',
    title: 'Life and routine',
    stats: [
      { key: 'job', label: 'Work', value: p.job, source: 'A-persona' },
      { key: 'start', label: 'Where they start', value: p.start, source: 'A-persona' },
      { key: 'routine', label: 'A usual day', value: r.summary, source: 'A-routine' },
      ...(p.sources?.length ? [{ key: 'sources', label: 'Connected data', value: p.sources.map((s) => `${s}${p.consent?.[s] ? ` (${p.consent[s]})` : ''}`).join(' · '), meaning: p.sourcesWhy, source: 'A-data' }] : []),
      ...groups.life,
    ],
  })
  panels.push(...extra)

  // Current status in the selected iteration (measured in the run)
  const ps = playStats(p)
  const mood = moodPath(p)
  const last = [...p.chapters].reverse().find((c) => c.choice?.pool)
  const cost = (REPORT as unknown as { costReport?: Obj }).costReport
  panels.push({
    id: 'status',
    title: `Status · ${it.label}`,
    stats: [
      { key: 'outcome', label: 'Outcome', value: STATUS[p.end.outcome].label, meaning: p.end.rule, source: measured },
      { key: 'reached', label: 'Reached chapter', value: `${p.end.ch} of ${p.plan.flipChapter}`, bar: Math.min(1, p.end.ch / Math.max(1, p.plan.flipChapter)), source: measured },
      { key: 'played', label: 'Chapters played', value: String(ps.played), source: measured },
      { key: 'missed', label: 'Missed attempts', value: String(ps.missed), meaning: 'Days a chapter was offered and not played', source: measured },
      { key: 'streak', label: 'Best streak', value: `${ps.bestStreak} chapters`, meaning: 'Played in a row, each on the first day offered', source: measured },
      { key: 'mood', label: 'Mood', value: mood.length ? `${mood[0]} → ${mood[mood.length - 1]} (${mood.length} check-ins)` : 'no check-ins', meaning: 'After-chapter check-in, 0–10', source: measured },
      { key: 'safety', label: 'Safety pause', value: p.end.outcome === 'care' ? `yes, chapter ${p.end.ch}` : 'none', source: measured },
      { key: 'need', label: 'Need', value: p.badState ? `${p.badState.flipId} · ${p.badState.severity}${p.badState.triggerLabel ? ` · ${p.badState.triggerLabel}` : ''}` : p.plan.title, meaning: p.badState?.why, source: measured },
      { key: 'plan', label: 'Plan', value: `${p.plan.title} · ${p.plan.flipChapter} chapters${p.plan.difficulty ? ` · ${p.plan.difficulty}` : ''}`, source: measured },
      ...(last?.choice?.pool ? [{ key: 'pool', label: 'Practice pool', value: `${last.choice.pool.length} candidates`, meaning: 'Leads the learner chose from at the last chapter', source: measured }] : []),
      ...(cost ? [{ key: 'cost', label: 'Cost per StateFlip (series)', value: `$${String(cost.planPerFlip)} planned · $${String(cost.perFlipToday)} today`, meaning: 'Series-wide line from the report, not per persona', source: 'seriesB-report' }] : []),
    ],
  })

  return {
    id: p.id,
    name: p.name,
    age: p.age,
    job: p.job,
    mbti: psych?.mbti ?? null,
    why: psych?.why ?? null,
    need: p.badState?.triggerLabel ?? p.plan.title,
    status: { ...STATUS[p.end.outcome], rule: p.end.rule },
    bigFive: psych || rows ? TRAITS.map(([k, label, meaning]) => ({ k, label, v: rowFive(k) ?? psych?.bigFive[k] ?? 50, meaning })) : [],
    mood,
    iteration: { id: it.id, label: it.label, key },
    panels,
  }
}

/** Rows for compare-two: every stat key both sheets carry, side by side. */
export function compareRows(a: PersonaSheet, b: PersonaSheet) {
  const bMap = new Map(b.panels.flatMap((p) => p.stats.map((s) => [`${p.id}:${s.key}`, s] as const)))
  return a.panels.flatMap((p) => p.stats.filter((s) => bMap.has(`${p.id}:${s.key}`)).map((s) => ({ panel: p.title.replace(/ · .*/, ''), label: s.label, a: s.value, b: bMap.get(`${p.id}:${s.key}`)!.value, aBar: s.bar, bBar: bMap.get(`${p.id}:${s.key}`)!.bar })))
}
