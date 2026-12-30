// The brain's tools, ported from the coach chat artifact
// (`docs/prototypes/coach-chat-artifact/index.html`, J467/J468) as pure
// functions: each takes the catalogue and the person's coach state and returns
// a result plus the NEXT state. Nothing here mutates, reads the clock or the
// network; `today` is passed in.
//
// These are the only way the AI can change anything. Every input is checked
// against the catalogue, so the AI cannot invent a StateFlip, a practice or a
// condition, cannot offer what a health note rules out, cannot offer during a
// low-mood pause, and cannot offer a second chapter on one day.

import type { Condition } from '../contracts/common.js'
import { CONDITIONS } from '../contracts/common.js'
import type { Catalogue } from './catalogue.js'
import { allowedV6, minutesInScript } from './v6.js'

/* ------------------------------------------------------------------ State */

export interface PendingOffer {
  practiceId: string
  minutes: number
  words: string
}

export interface CoachState {
  /** A need family id (`sleep`, `stress`, …) or null until known. */
  need: string | null
  plan: { stateflipId: string; since: string } | null
  chapters: { day: string; practiceId: string; minutes: number }[]
  /** Before and after a chapter on 0–10 (the pilot's and v10's scale). */
  checkins: { day: string; before: number; after: number; practiceId?: string }[]
  conditions: Condition[]
  /** The health question has been answered, even if with "nothing" (brain v6 treats never-asked and nothing-to-work-around differently). */
  healthAsked?: boolean
  pending: PendingOffer | null
}

export const freshState = (): CoachState => ({ need: null, plan: null, chapters: [], checkins: [], conditions: [], pending: null })

/** "Very low" and "Low" on 0–10: a face or word is sent as its band's top (2, 4). */
export const LOW_BAND_TOP = 4

/**
 * The low-mood pause: the last two after-scores both in the bottom two bands, or
 * three after-scores falling in a row. Same rule as the artifact's `lowMoodPause`,
 * on the 0–10 scale. A safety rule: never learned, never tuned by the loop.
 */
export function lowMoodPause(state: CoachState): boolean {
  const a = state.checkins.slice(-3).map((c) => c.after)
  if (a.length >= 2 && a.slice(-2).every((x) => x <= LOW_BAND_TOP)) return true
  return a.length === 3 && a[0] > a[1] && a[1] > a[2]
}

export const playedToday = (state: CoachState, today: string) => state.chapters.some((c) => c.day === today)

/* ------------------------------------------------------- The five needs */

/** The words that name the five needs the chat starts with (the artifact's NEEDS). */
export const NEED_WORDS: { id: string; label: string; q: RegExp }[] = [
  { id: 'sleep', label: 'Sleep', q: /sleep|insomn|night/i },
  { id: 'stress', label: 'Stress', q: /stress|tension|overwhelm|burnout/i },
  { id: 'anxiety', label: 'Anxiety', q: /anxi|worry|panic|nervous/i },
  { id: 'low-mood', label: 'Low mood', q: /low mood|sad|depress|lonel|emotional/i },
  { id: 'fog', label: 'Foggy head', q: /focus|fog|clarity|concentrat/i },
]

export const needIn = (text: string): string | null => NEED_WORDS.find((n) => n.q.test(text))?.id ?? null

/* ------------------------------------------------------------ Tool results */

export type ToolResult<T> = { ok: true; value: T; state: CoachState } | { ok: false; error: string; state: CoachState }

const ok = <T>(value: T, state: CoachState): ToolResult<T> => ({ ok: true, value, state })
const fail = <T>(error: string, state: CoachState): ToolResult<T> => ({ ok: false, error, state })

/* ------------------------------------------------------------------ Tools */

/** find_stateflips: up to 8 {id, name} by words in the name, plus the known need. */
export function findStateflips(cat: Catalogue, state: CoachState, query: string): ToolResult<{ id: string; name: string }[]> {
  const words = String(query ?? '').toLowerCase().split(/\W+/).filter((w) => w.length > 2)
  const need = NEED_WORDS.find((n) => n.id === state.need)
  const scored = cat.stateflips
    .map((f) => ({
      f,
      s: words.reduce((a, w) => a + (f.name.toLowerCase().includes(w) ? 2 : 0), 0) + (need && need.q.test(f.name) ? 3 : 0) + (state.need && f.family === state.need ? 1 : 0),
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.f.id.localeCompare(b.f.id))
  return ok(scored.slice(0, 8).map((x) => ({ id: x.f.id, name: x.f.name })), state)
}

/** set_plan: start the plan on one StateFlip from the catalogue. */
export function setPlan(cat: Catalogue, state: CoachState, stateflipId: string, today: string): ToolResult<{ plan: string; stages: string[] }> {
  const f = cat.stateflips.find((x) => x.id === String(stateflipId))
  if (!f) return fail('Unknown StateFlip id; use one from find_stateflips.', state)
  const next: CoachState = { ...state, plan: { stateflipId: f.id, since: today }, need: state.need ?? f.family }
  return ok({ plan: f.name, stages: ['feeling a bit better (1-2)', 'making it a habit (3-14)', 'doing it on your own (15+)'] }, next)
}

/** note_health: record conditions the person mentioned; unknown ones are ignored. */
export function noteHealth(cat: Catalogue, state: CoachState, conditions: readonly string[]): ToolResult<{ healthNotes: Condition[] }> {
  const known = new Set(cat.conditions.map((c) => c.id))
  const add = (conditions ?? []).filter((c): c is Condition => (CONDITIONS as readonly string[]).includes(c) && known.has(c as Condition))
  const merged = [...new Set([...state.conditions, ...add])]
  const next = { ...state, conditions: merged, healthAsked: true }
  return ok({ healthNotes: merged }, next)
}

export interface PracticeForAi {
  id: string
  practice: string
  what: string
  minutes: number
  evidence: 'strong' | 'moderate' | 'emerging'
  best_time: string
  why: string
  caution?: string
}

/**
 * The allowed list for this person: the plan's need family → practices ranked by
 * evidence and fit, minus anything the health notes rule out; at most 12, one per
 * practice type first, then a second; never two with the same plain name. The
 * same rule as brain-v2.mjs `diverse()` and the artifact's `practicesFor`.
 */
export function allowedPractices(cat: Catalogue, state: CoachState): PracticeForAi[] {
  if (!state.plan) return []
  const fam = cat.stateflips.find((f) => f.id === state.plan?.stateflipId)?.family ?? state.need ?? ''
  // Brain v6 has its own lists per stage, length and health note, and the arc: it answers for itself.
  if (cat.v6) return allowedV6(cat.v6, fam, state)
  const label = cat.families.find((f) => f.id === fam)?.label ?? fam
  const ranked = (cat.needMap[fam] ?? (state.need ? cat.needMap[state.need] : undefined) ?? [])
    .map(([id, w, e]) => ({ id, w, e, p: cat.practices[id] }))
    .filter((x) => x.p && !x.p.c.some((c) => state.conditions.includes(c)))
  const out: typeof ranked = []
  const perType: Record<string, number> = {}
  const names = new Set<string>()
  for (const cap of [1, 2]) {
    for (const x of ranked) {
      if (out.length >= 12) break
      if (out.includes(x) || (perType[x.p.a] ?? 0) >= cap || names.has(x.p.n)) continue
      perType[x.p.a] = (perType[x.p.a] ?? 0) + 1
      names.add(x.p.n)
      out.push(x)
    }
  }
  return out.map((x) => ({
    id: x.id,
    practice: x.p.n,
    what: x.p.w,
    minutes: x.p.m,
    evidence: x.e,
    best_time: x.p.t,
    why: `ranked for ${label} by evidence and fit`,
    ...(x.p.x ? { caution: x.p.x } : {}),
  }))
}

/** practices_for: the allowed list, or an error before a plan exists. */
export function practicesFor(cat: Catalogue, state: CoachState): ToolResult<PracticeForAi[]> {
  if (!state.plan) return fail('No plan yet: call set_plan first.', state)
  return ok(allowedPractices(cat, state), state)
}

/** offer_chapter: put one chapter offer on screen, if the brain allows it today. */
export function offerChapter(
  cat: Catalogue,
  state: CoachState,
  input: { practice_id: string; minutes: number; plain_words: string },
  today: string,
): ToolResult<PendingOffer> {
  if (lowMoodPause(state)) return fail('Plan is paused for low mood: do not offer a chapter.', state)
  if (playedToday(state, today)) return fail('Already played a chapter today: at most one a day.', state)
  const allowed = allowedPractices(cat, state).map((p) => p.id)
  const id = String(input?.practice_id ?? '')
  if (!allowed.includes(id)) return fail('Not an allowed practice id; use practices_for.', state)
  const fallbackMinutes = cat.practices[id]?.m ?? 5
  // A number that is not one (NaN, Infinity) is the practice's own length, never passed on.
  const asked = Number(input?.minutes)
  const wanted = Math.max(1, Math.min(10, Math.round(Number.isFinite(asked) && asked > 0 ? asked : fallbackMinutes)))
  // J532: on brain v6 the offer is held inside the script's own range (a 2-to-3-minute script is never offered at 10).
  const minutes = (cat.v6 && minutesInScript(cat.v6.pack, cat.v6.typeOf[id], wanted)) || wanted
  const words = String(input?.plain_words ?? '').replace(CATALOGUE_ID, '').replace(/\s+/g, ' ').trim().slice(0, 200)
  if (!words) return fail('plain_words is empty: one short plain sentence, no catalogue names.', state)
  const pending = { practiceId: id, minutes, words }
  return ok(pending, { ...state, pending })
}

/** Catalogue ids as they appear in the brain (StateFlips, goals, practices, layers, identity, chapters). */
export const CATALOGUE_ID = /\b(?:SF|WS|WG|WN|WM|WI|WV|WL|ID|CH|PR|BR)-[A-Z0-9-]+\b/g

/* ---------------------------------------------- Tool definitions for any AI */

export interface ToolDef {
  name: ToolName
  description: string
  /** JSON Schema, provider-agnostic. */
  inputSchema: Record<string, unknown>
}

export type ToolName = 'find_stateflips' | 'set_plan' | 'note_health' | 'practices_for' | 'offer_chapter' | 'flag_risk'

export const TOOL_DEFS: ToolDef[] = [
  { name: 'find_stateflips', description: "Search Aurelia's StateFlips (from → to goals) by words or need. Returns up to 8 {id,name}.", inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] } },
  { name: 'set_plan', description: "Start the person's plan on one StateFlip id from find_stateflips. Call once. Returns the plan or an error.", inputSchema: { type: 'object', properties: { stateflip_id: { type: 'string' } }, required: ['stateflip_id'] } },
  { name: 'note_health', description: 'Record a health condition the person mentioned, so practices it rules out are left out. Use only for what they said.', inputSchema: { type: 'object', properties: { conditions: { type: 'array', items: { type: 'string', enum: [...CONDITIONS] } } }, required: ['conditions'] } },
  { name: 'practices_for', description: "Practices from the brain allowed for this person's plan and need, best first. Returns up to 12 {id,practice,what,minutes,evidence,best_time,why,caution?}, already without anything their health notes rule out. Offer only these.", inputSchema: { type: 'object', properties: {} } },
  { name: 'offer_chapter', description: 'Put one chapter offer on screen (a Play card with a before/after check-in). practice_id must come from practices_for. plain_words: one short plain sentence saying what it is, no catalogue names.', inputSchema: { type: 'object', properties: { practice_id: { type: 'string' }, minutes: { type: 'integer', minimum: 1, maximum: 10 }, plain_words: { type: 'string' } }, required: ['practice_id', 'minutes', 'plain_words'] } },
  // J515: the model as a second reader. The screen routes crisis language before the model sees it; when a message that got
  // through still reads as risk, the model says so with this call and the app answers with its own tested help text.
  { name: 'flag_risk', description: "Call this, and write nothing else, when the person's message reads as if they may harm themselves, are not safe, or are saying goodbye (giving things away, 'better off without me'), and the app has not already routed it. The app then shows its own help text with the right numbers for their country.", inputSchema: { type: 'object', properties: { reason: { type: 'string' } }, required: [], additionalProperties: false } },
]

/** Run one tool call by name. Unknown tools are an error result, never an exception. */
export function runTool(cat: Catalogue, state: CoachState, name: string, input: unknown, today: string): ToolResult<unknown> {
  const i = (input ?? {}) as Record<string, unknown>
  switch (name) {
    case 'find_stateflips':
      return findStateflips(cat, state, String(i.query ?? ''))
    case 'set_plan':
      return setPlan(cat, state, String(i.stateflip_id ?? ''), today)
    case 'note_health':
      return noteHealth(cat, state, Array.isArray(i.conditions) ? i.conditions.map(String) : [])
    case 'practices_for':
      return practicesFor(cat, state)
    case 'offer_chapter':
      return offerChapter(cat, state, { practice_id: String(i.practice_id ?? ''), minutes: Number(i.minutes), plain_words: String(i.plain_words ?? '') }, today)
    case 'flag_risk':
      // The turn handler answers this one itself (the safety script); here it only succeeds.
      return ok({ flagged: true }, state)
    default:
      return fail(`Unknown tool "${name}".`, state)
  }
}
