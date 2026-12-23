/**
 * J469: persona set v2 on the Personas page (Admin → Wellness model → Personas, `?set=v2`, staging only behind
 * RELEASES.personaSheet). Pure data: it reads the generated files of docs/simulation/personas/v2/ (written by
 * build.mjs from personas.mjs) and builds the same PersonaSheet the v1 directory renders. It copies no number: every
 * attribute row of a generated file becomes exactly one Stat (tested in personasV2.test.ts), so a new row appears
 * with no code. Set v2 has not been run by any iteration, so its status is "Not run yet" and it has no mood path.
 */
import SET_FILE from '../../../../docs/simulation/personas/v2/generated/set.json'
import type { Panel, PersonaSheet, Stat } from './personaSheet'
import { statFromRow, type AttributeRow } from './personaSheet'
import { traitWords, type DirectoryRow, ageBand } from './personaDirectory'

type Trait = 'O' | 'C' | 'E' | 'A' | 'N'
interface V2Persona {
  id: string
  name: string
  age: number
  gender: string
  pronouns: string
  work: string
  backstory: string
  roles: string[]
  v1: boolean
  need: { family: string; severity: string; statedWords: string }
  psych: { mbti: string; why: string; bigFive: Record<Trait, number>; ai: { trust: number } }
}
export interface V2File {
  id: string
  set: 'v2'
  status: string
  labels: { need: string; stated: string; secondary: string[] }
  persona: V2Persona
  derived: { engagement: { retention4w: number; weeklyStop: number; day1Leave: number }; dials: Record<string, number> }
  attributes: AttributeRow[]
}
export interface V2Set {
  personas: { id: string; name: string; age: number; gender: string; v1: boolean; need: string; stated: string; roles: string[]; place: string }[]
  roles: Record<string, string>
  coverage: { before: Coverage; after: Coverage; targets: Record<string, unknown> }
  diversity: { before: Diversity; after: Diversity }
}
interface Coverage { personas: number; primaryFamilies: number; allFamilies: number; missingFamilies: string[]; roles: Record<string, string[]>; [k: string]: unknown }
interface Diversity { minDistance: number; meanDistance: number; nearest: { a: string; b: string; d: number }[] }

const FILES = import.meta.glob('../../../../docs/simulation/personas/v2/generated/*.json', { eager: true, import: 'default' }) as Record<string, unknown>
export const SET_V2 = SET_FILE as unknown as V2Set
/** The v2 persona files in the order set.json lists them. */
export const V2_FILES: V2File[] = SET_V2.personas.map((x) => Object.values(FILES).find((f) => (f as V2File).id === x.id && (f as V2File).set === 'v2') as V2File)

/** Panel ids and titles: natural-use groups join the v1 panels (so v1 and v2 read alike); v2 groups are their own. */
const PANEL_OF: Record<string, string> = {
  personality: 'personality', reading: 'use', deciding: 'use', errors: 'use', answering: 'use', leaving: 'use', opening: 'life', device: 'life',
  phone: 'life', time: 'life', attitude: 'ai', texting: 'texting',
}
const TITLE: Record<string, string> = {
  identity: 'Who they are', story: 'Story', need: 'Need', calendar: 'Week and life events', honesty: 'Honesty', disclosure: 'What they tell, and when',
  sensitive: 'Sensitive topics', health: 'Health', language: 'Language', engine: 'Engine numbers', engagement: 'Engagement', roles: 'Edge cases',
  consistency: 'Consistency rules', personality: 'Personality', ai: 'AI interaction', use: 'App use', life: 'Life and routine', texting: 'Texting style',
}
const TRAITS: [Trait, string, string][] = [
  ['O', 'Openness', 'Curious, tries new practices'],
  ['C', 'Conscientiousness', 'Keeps routines, finishes what starts'],
  ['E', 'Extraversion', 'Talks more, replies faster'],
  ['A', 'Agreeableness', 'Goes along with suggestions'],
  ['N', 'Neuroticism', 'Worries, sensitive to a bad day'],
]

/** One generated file as a PersonaSheet. Every attribute row lands in exactly one panel. */
export function buildPersonaSheetV2(f: V2File): PersonaSheet {
  const p = f.persona
  const panels: Panel[] = []
  const panelFor = (group: string): Panel => {
    const id = PANEL_OF[group] ?? (['human', 'attention', 'memory', 'network', 'vision', 'reach', 'rhythm'].includes(group) ? `use-${group}` : group)
    let x = panels.find((q) => q.id === id)
    if (!x) { x = { id, title: TITLE[id] ?? (group === 'human' ? 'Human model' : group.replace(/^./, (c) => c.toUpperCase())), stats: [] }; panels.push(x) }
    return x
  }
  const personality: Stat[] = [
    { key: 'why', label: 'Why this profile', value: p.psych.why, source: 'A-v2 persona (J469)' },
  ]
  panelFor('personality').stats.push(...personality)
  for (const r of f.attributes) panelFor(r.group).stats.push(statFromRow(r))
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    job: p.work,
    mbti: p.psych.mbti,
    why: p.psych.why,
    need: f.labels.need,
    status: { kind: 'active', label: 'Not run yet', rule: 'Set v2 is prepared; no iteration has run it (9c will).' },
    bigFive: TRAITS.map(([k, label, meaning]) => ({ k, label, v: p.psych.bigFive[k], meaning })),
    mood: [],
    iteration: { id: 'set-v2', label: 'Set v2', key: 'v2' },
    panels,
  }
}

/** The first sentence of the backstory: the "Who" line's second half. */
export const startOf = (f: V2File) => f.persona.backstory.split(/(?<=[.!?])\s+/)[0]

/** A directory row for a v2 persona (no run: progress 0 of 0; the tiles say need, trust, honesty and retention). */
export function directoryRowV2(f: V2File, s: PersonaSheet): DirectoryRow {
  const p = f.persona
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    band: ageBand(p.age),
    who: `${p.work} · ${traitWords(s)}`,
    need: s.need,
    status: 'active',
    statusLabel: p.v1 ? 'Upgraded from v1' : 'New in v2',
    reached: 0,
    of: 0,
    moodChange: null,
    stats: v2Tiles(f).map((t) => ({ label: t.label, value: t.value })),
  }
}

/** Four numbers for a v2 persona (the v1 tiles read a run, which v2 does not have). */
export function v2Tiles(f: V2File) {
  const bias = f.attributes.find((r) => r.group === 'honesty' && r.key === 'moodBias')?.value as number
  return [
    { label: 'They call it', value: f.labels.stated, help: f.labels.stated !== f.labels.need ? `The true need is ${f.labels.need.toLowerCase()}` : 'The same as the true need' },
    { label: 'Trust in AI', value: `${Math.round(f.persona.psych.ai.trust * 100)}%`, help: 'How much they believe the coach' },
    { label: 'Rates mood', value: bias > 0 ? `+${bias}` : bias < 0 ? `${bias}` : '±0', help: 'Reported minus true mood, on average' },
    { label: 'Week 4', value: `${Math.round(f.derived.engagement.retention4w * 100)}%`, help: 'Chance they are still using it at week four' },
  ]
}
