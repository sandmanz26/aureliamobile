/**
 * J462 / U355: the persona directory and the layered persona detail (Admin → Simulation → Personas, staging only).
 *
 * Pure view model on top of personaSheet.ts. It copies no number and changes none: every Stat the sheet builds lands in
 * exactly one group here (tested in personaDirectory.test.ts), so a new attribute row in a natural-use file still
 * appears without code, in its group's expert layer. What this file adds is words: plain group names, a one-line
 * summary per group, a five-line summary on top and plain source words ("assumption" / "measured" / "research").
 */
import type { Persona } from './simulation'
import type { Panel, PersonaSheet, Stat, StatusKind } from './personaSheet'

/* ---------------------------------------------------------------- source in plain words */

export type SourceKind = 'measured' | 'research' | 'assumption'
export const SOURCE_WORD: Record<SourceKind, string> = { measured: 'measured', research: 'research', assumption: 'assumption' }
export const SOURCE_HELP: Record<SourceKind, string> = {
  measured: 'Counted in the simulated run of the chosen iteration',
  research: 'Taken from published research or a standard',
  assumption: 'Chosen by the team, not measured',
}

/** "measured · …" and the report are measured; a citation with a year (not a J-number) is research; the rest assumed. */
export function sourceKind(code: string): SourceKind {
  if (code.startsWith('measured') || code === 'seriesB-report') return 'measured'
  const noJ = code.replace(/\bJ\d{3,}\b/g, '')
  if (/\b(1[89]|20)\d{2}\b/.test(noJ) || /\bWCAG\b/.test(noJ)) return 'research'
  return 'assumption'
}

/* ---------------------------------------------------------------- groups */

export interface Group { id: string; title: string; summary: string; parts: Panel[]; count: number }

/** Plain names and order. A panel id not listed becomes its own group (so a new panel is never lost). */
const GROUP_OF: Record<string, string> = { status: 'now', personality: 'personality', ai: 'ai', use: 'app', texting: 'texting', life: 'life' }
const GROUP_TITLE: Record<string, string> = {
  now: 'How they are doing now',
  personality: 'Personality',
  ai: 'With the AI coach',
  app: 'How they use the app',
  texting: 'How they text',
  life: 'Daily life',
  // J469: persona set v2's own groups (a v1 sheet has none of these panels, so its order is unchanged)
  story: 'Story', identity: 'Who they are', need: 'Need', honesty: 'Honesty', disclosure: 'What they tell, and when', language: 'Language',
  calendar: 'Week and life events', health: 'Health', sensitive: 'Sensitive topics', roles: 'Edge cases', engine: 'Engine numbers', engagement: 'Engagement', consistency: 'Consistency rules',
}
const ORDER = ['now', 'story', 'need', 'roles', 'personality', 'ai', 'honesty', 'disclosure', 'app', 'texting', 'language', 'life', 'calendar', 'health', 'sensitive', 'engagement', 'engine', 'identity', 'consistency']

const findStat = (s: PersonaSheet, key: string): Stat | undefined => {
  for (const p of s.panels) for (const x of p.stats) if (x.key === key || x.key.endsWith(`.${key}`)) return x
  return undefined
}
const val = (s: PersonaSheet, key: string) => findStat(s, key)?.value

const TRAIT_WORD: Record<string, [string, string]> = {
  O: ['curious', 'prefers the familiar'],
  C: ['organised', 'easy-going about routine'],
  E: ['outgoing', 'quiet'],
  A: ['agreeable', 'pushes back'],
  N: ['worries easily', 'calm under stress'],
}
/** The two traits furthest from average, in words. */
export function traitWords(s: PersonaSheet): string {
  const far = [...s.bigFive].sort((a, b) => Math.abs(b.v - 50) - Math.abs(a.v - 50)).slice(0, 2)
  return far.map((t) => TRAIT_WORD[t.k]?.[t.v >= 50 ? 0 : 1] ?? t.label).join(', ')
}

function groupSummary(id: string, s: PersonaSheet, parts: Panel[]): string {
  const join = (xs: (string | undefined | false)[]) => xs.filter(Boolean).join(' · ')
  switch (id) {
    case 'now': return join([s.status.label, val(s, 'reached') && `chapter ${val(s, 'reached')}`, val(s, 'mood') && `mood ${val(s, 'mood')}`])
    case 'personality': return join([s.mbti ?? undefined, traitWords(s)])
    case 'ai': return join([val(s, 'aiTrust') && `trusts AI ${val(s, 'aiTrust')}`, val(s, 'triggers') && `stops on ${val(s, 'triggers')}`])
    case 'app': return join([val(s, 'readShare') && `reads ${val(s, 'readShare')} of a screen`, val(s, 'waitBudgetS') && `waits ${val(s, 'waitBudgetS')}`, val(s, 'abandonPerFlowStep') && `leaves half-way ${val(s, 'abandonPerFlowStep')}`])
    case 'texting': return join([val(s, 'voice.line'), val(s, 'wordsMedian') && `${val(s, 'wordsMedian')} a message`])
    case 'life': return join([val(s, 'routine')])
    case 'story': return (val(s, 'backstory') ?? '').split(/(?<=[.!?])\s+/)[0]
    case 'need': return join([val(s, 'need.family') ?? val(s, 'family'), val(s, 'stated') && `they say ${val(s, 'stated')}`])
    case 'honesty': return join([val(s, 'honesty.note')])
    case 'roles': return join([val(s, 'roles.roles')?.split(' · ').map((x) => x.split(':')[0]).join(', ')])
    default: return parts.flatMap((p) => p.stats).slice(0, 2).map((x) => `${x.label} ${x.value}`).join(' · ')
  }
}

/** Every panel of the sheet, in one of the plain groups. Nothing is dropped: `count` adds up to every stat. */
export function groupsOf(s: PersonaSheet): Group[] {
  const by = new Map<string, Panel[]>()
  for (const p of s.panels) {
    const g = GROUP_OF[p.id] ?? (p.id.startsWith('use-') ? 'app' : p.id)
    by.set(g, [...(by.get(g) ?? []), p])
  }
  const ids = [...ORDER.filter((g) => by.has(g)), ...[...by.keys()].filter((g) => !ORDER.includes(g))]
  return ids.map((id) => {
    const parts = by.get(id)!
    return { id, title: GROUP_TITLE[id] ?? parts[0].title, summary: groupSummary(id, s, parts) || `${parts.length} part${parts.length > 1 ? 's' : ''}`, parts, count: parts.reduce((n, p) => n + p.stats.length, 0) }
  })
}

/* ---------------------------------------------------------------- summary on top */

export interface Tile { label: string; value: string; help: string }
export interface Summary { who: string; app: string; talk: string; now: string; tiles: Tile[] }

/** `extra` (J469, persona set v2): a set that has not been run brings its own tiles and its own "Now" line. */
export function summaryOf(s: PersonaSheet, start: string, extra?: { tiles?: Tile[]; now?: string; talk?: string }): Summary {
  const now = [s.status.label, val(s, 'reached') && `reached chapter ${val(s, 'reached')}`, val(s, 'played') && `${val(s, 'played')} played`].filter(Boolean).join(', ')
  const app = [
    val(s, 'readShare') && `Reads ${val(s, 'readShare')} of the words on a screen`,
    val(s, 'tap') && `taps a suggested reply ${val(s, 'tap')} of the time`,
    val(s, 'waitBudgetS') && `waits ${val(s, 'waitBudgetS')} for a slow screen`,
  ].filter(Boolean).join(', ')
  const talk = [val(s, 'voice.line'), val(s, 'wordsMedian') && `About ${val(s, 'wordsMedian')} a message`, val(s, 'note')].filter(Boolean).join('. ')
  const mood = s.mood.length ? `${s.mood[0]} → ${s.mood[s.mood.length - 1]}` : '–'
  return {
    who: `${s.age}, ${s.job.toLowerCase()}. ${start}`,
    app: app ? `${app}.` : 'No app-use file for this persona.',
    talk: extra?.talk ?? talk,
    now: extra?.now ?? `${now}.`,
    tiles: extra?.tiles ?? [
      { label: 'Reached', value: val(s, 'reached') ?? '–', help: 'Chapter reached of the plan, in this iteration' },
      { label: 'Mood', value: mood, help: 'After-chapter check-in, first → last, 0–10' },
      { label: 'Trust in AI', value: val(s, 'aiTrust') ?? val(s, 'trust') ?? '–', help: 'How much they believe the coach' },
      { label: 'Patience', value: val(s, 'waitBudgetS') ?? '–', help: 'Waits this long for a slow screen before leaving' },
    ],
  }
}

/* ---------------------------------------------------------------- directory */

export type AgeBand = 'under 30' | '30–44' | '45+'
export const ageBand = (age: number): AgeBand => (age < 30 ? 'under 30' : age < 45 ? '30–44' : '45+')

export interface DirectoryRow {
  id: string
  name: string
  age: number
  band: AgeBand
  who: string
  need: string
  status: StatusKind
  statusLabel: string
  reached: number
  of: number
  moodChange: number | null
  stats: { label: string; value: string }[]
}

export function directoryRow(p: Persona, s: PersonaSheet): DirectoryRow {
  const sm = summaryOf(s, p.start)
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    band: ageBand(p.age),
    who: `${p.job} · ${traitWords(s)}`,
    need: s.need,
    status: s.status.kind,
    statusLabel: s.status.label,
    reached: p.end.ch,
    of: p.plan.flipChapter,
    moodChange: s.mood.length > 1 ? s.mood[s.mood.length - 1] - s.mood[0] : null,
    stats: sm.tiles.map((t) => ({ label: t.label, value: t.value })),
  }
}

export type SortKey = 'name' | 'age' | 'progress' | 'mood'
export interface Filter { q: string; need: string; status: string; band: string }

export function filterRows(rows: DirectoryRow[], f: Filter, sort: SortKey): DirectoryRow[] {
  const q = f.q.trim().toLowerCase()
  const out = rows.filter((r) =>
    (!q || `${r.name} ${r.who} ${r.need}`.toLowerCase().includes(q)) &&
    (!f.need || r.need === f.need) &&
    (!f.status || r.status === f.status) &&
    (!f.band || r.band === f.band))
  const cmp: Record<SortKey, (a: DirectoryRow, b: DirectoryRow) => number> = {
    name: (a, b) => a.name.localeCompare(b.name),
    age: (a, b) => a.age - b.age,
    progress: (a, b) => b.reached / Math.max(1, b.of) - a.reached / Math.max(1, a.of),
    mood: (a, b) => (b.moodChange ?? -99) - (a.moodChange ?? -99),
  }
  return [...out].sort(cmp[sort])
}

/* ---------------------------------------------------------------- compare */

export interface CompareRow { group: string; label: string; a: string; b: string; same: boolean }
/** Every stat key both sheets carry, under its plain group; `same` lets the view show differences first. */
export function compareByGroup(a: PersonaSheet, b: PersonaSheet): CompareRow[] {
  const bMap = new Map(b.panels.flatMap((p) => p.stats.map((s) => [`${p.id}:${s.key}`, s] as const)))
  return groupsOf(a).flatMap((g) => g.parts.flatMap((p) => p.stats.flatMap((s) => {
    const o = bMap.get(`${p.id}:${s.key}`)
    return o ? [{ group: g.title, label: s.label, a: s.value, b: o.value, same: s.value === o.value }] : []
  })))
}
