// Audience CNN (U194, J264): the business owner's high-level view of our
// personas, from his workbook docs/briefs/2026-12-04-audience-cnn.xlsx
// ("check tab PersonalCluster here"). The rows are his, read by
// scripts/audience/extract.py into generated/audienceSource.ts, untouched.
//
// Everything this file ADDS is ours, to review: the dimension (MEN/EMO/REL/
// SPI/PHY), the Wellness Identity traits, the business segment, the v4 life
// situations and the StateFlips each cluster is mapped to. Each mapping
// carries `MAPPING_BY` so the page never presents it as his.

import { CATEGORIES, CLUSTERS, NOTES, ONBOARDING, SCRIPTS, SEGMENTS, STATES, TABS } from './generated/audienceSource'
import type { DimCode } from './dimensions'
import type { IdentityKey } from './personaIdentityV4'
import { SCENARIOS, generatePersonasV4, type ScenarioId } from './personasV4'
import { dimCode, stateFlips, tokens } from './stateFlips'

export const MAPPING_BY = 'ours, to review'
export const SOURCE_FILE = 'docs/briefs/2026-12-04-audience-cnn.xlsx'

export type BusinessSegment = 'B2C' | 'B2B' | 'B2B2C'

/** The five top-level segments in his order (the Segments tab's column B). */
export const SEGMENT_ORDER = ['Demographics', 'Behavior', 'Interest', 'Lifestyle', 'Psychographics'] as const

export interface AudienceState { id: string; name: string; description: string; entropy: number | null; utility: number | null }

export interface AudienceCluster {
  /** His Persona IDs; more than one when the sheet repeats a cluster name. */
  ids: string[]
  name: string
  segment: string
  type: string
  description: string
  entropy: number | null
  utility: number | null
  /** Behavioural states from his "Behavioral States" tab, where that tab has the cluster. */
  states: AudienceState[]
  /** Ours, to review. */
  ours: {
    dimension: DimCode
    identity: IdentityKey[]
    business: BusinessSegment
    scenarios: ScenarioId[]
    /** How many of the 1,000 v4 personas live one of those situations. */
    v4People: number
    flips: { id: string; title: string }[]
  }
}

/* ------------------------------------------------------- Our mapping rules */

/** Per Type (his column C): the default dimension, the identity traits it reads, the buyer. Ours. */
const TYPE_RULE: Record<string, { dim: DimCode; identity: IdentityKey[]; business: BusinessSegment }> = {
  'Activity Level': { dim: 'PHY', identity: ['capacity', 'preferences'], business: 'B2C' },
  'Brand Affinity': { dim: 'MEN', identity: ['preferences'], business: 'B2C' },
  'Platform Engagement': { dim: 'REL', identity: ['relational'], business: 'B2C' },
  'Platform Usage Time': { dim: 'MEN', identity: ['preferences', 'meta'], business: 'B2C' },
  'Purchase Behavior': { dim: 'MEN', identity: ['values'], business: 'B2C' },
  'Recent Life Events': { dim: 'EMO', identity: ['emotional', 'risks'], business: 'B2C' },
  'Search History': { dim: 'MEN', identity: ['outcomes'], business: 'B2C' },
  'Self-Monitoring': { dim: 'PHY', identity: ['cognitive', 'meta'], business: 'B2C' },
  Age: { dim: 'MEN', identity: ['archetype', 'culture'], business: 'B2C' },
  'Device Usage': { dim: 'MEN', identity: ['preferences'], business: 'B2C' },
  'Education Level': { dim: 'MEN', identity: ['cognitive'], business: 'B2C' },
  Gender: { dim: 'EMO', identity: ['culture', 'emotional'], business: 'B2C' },
  'Income Level': { dim: 'MEN', identity: ['values'], business: 'B2C' },
  Location: { dim: 'MEN', identity: ['culture'], business: 'B2C' },
  Occupation: { dim: 'MEN', identity: ['capacity', 'values'], business: 'B2B' },
  'Parental Status': { dim: 'REL', identity: ['relational'], business: 'B2C' },
  'Charity and Causes': { dim: 'SPI', identity: ['values'], business: 'B2C' },
  'Environmental Values': { dim: 'SPI', identity: ['values', 'culture'], business: 'B2C' },
  'Health-Conscious Consumers': { dim: 'PHY', identity: ['outcomes'], business: 'B2C' },
  'Health-Related Interests': { dim: 'PHY', identity: ['preferences'], business: 'B2C' },
  'Spiritual Practices': { dim: 'SPI', identity: ['culture', 'values'], business: 'B2C' },
  'Age & Life Stage': { dim: 'SPI', identity: ['archetype'], business: 'B2C' },
  'Diet Preferences': { dim: 'PHY', identity: ['preferences'], business: 'B2C' },
  'Emotional Stability': { dim: 'EMO', identity: ['emotional', 'regulation'], business: 'B2C' },
  'Family Role': { dim: 'REL', identity: ['relational'], business: 'B2C' },
  'Frequency of Participation': { dim: 'MEN', identity: ['capacity', 'meta'], business: 'B2C' },
  'Health Challenges': { dim: 'PHY', identity: ['risks', 'outcomes'], business: 'B2B2C' },
  'Relational Wellness': { dim: 'REL', identity: ['relational'], business: 'B2C' },
  'Social Dynamics': { dim: 'REL', identity: ['relational'], business: 'B2C' },
  'Social Influence': { dim: 'REL', identity: ['relational', 'archetype'], business: 'B2C' },
  'Stress Levels': { dim: 'MEN', identity: ['emotional', 'regulation'], business: 'B2C' },
  'Work-Life Balance': { dim: 'MEN', identity: ['capacity', 'values'], business: 'B2B' },
  'Decision-Making Style': { dim: 'MEN', identity: ['cognitive'], business: 'B2C' },
  'Life Goals': { dim: 'SPI', identity: ['values', 'outcomes'], business: 'B2C' },
  Mindset: { dim: 'MEN', identity: ['cognitive', 'archetype'], business: 'B2C' },
  'Personality Traits': { dim: 'MEN', identity: ['archetype', 'cognitive'], business: 'B2C' },
  'Spiritual Growth': { dim: 'SPI', identity: ['culture', 'values'], business: 'B2C' },
  'Wellness Outlook': { dim: 'MEN', identity: ['archetype', 'meta'], business: 'B2C' },
}
const FALLBACK = { dim: 'MEN' as DimCode, identity: ['outcomes'] as IdentityKey[], business: 'B2C' as BusinessSegment }

/** Words in a cluster's name (first) or description that override the Type's dimension. Ours. */
const DIM_WORDS: [RegExp, DimCode][] = [
  [/sleep|insomnia|pain|cardio|diabet|arthritis|migraine|fibromyalgia|ibs|tinnitus|obesity|fitness|exercise|keto|autoimmune|energy/i, 'PHY'],
  [/grief|divorce|emotion|anxiety|panic|mood|postpartum|menopause|volatile/i, 'EMO'],
  [/couple|parent|family|social|community|loneli|connect|caregiv|team/i, 'REL'],
  [/spiritual|purpose|awaken|meaning|retire|reiki|chakra|elemental/i, 'SPI'],
  [/stress|focus|clarity|career|burnout|achiever|analytic|data/i, 'MEN'],
]
/** Clusters an employer would buy for (B2B) or a clinic/insurer would offer (B2B2C). Ours. */
const B2B_WORDS = /corporate|professional|career|tech worker|workplace|team|leader|employee|healthcare worker/i
const B2B2C_WORDS = /chronic|recovery|diabet|cardio|autoimmune|postpartum|addiction|clinical|condition|symptom/i

/** Words that point at one of our 15 v4 life situations. Ours. */
const SCENARIO_WORDS: [RegExp, ScenarioId][] = [
  [/student|exam|early adult|18-24/i, 'exams'],
  [/new parent|postpartum|parenting/i, 'new-parent'],
  [/job loss|financial uncertainty|gig/i, 'job-loss'],
  [/burnout|high-stress|overwork|corporate|high-performance|urban high/i, 'burnout'],
  [/grief|loss/i, 'grief'],
  [/shift|night owl|healthcare worker/i, 'shift-rota'],
  [/pain|arthritis|fibromyalgia|migraine/i, 'pain-flare'],
  [/divorce|separation|couple|relationship/i, 'relationship'],
  [/menopause|hormonal/i, 'menopause'],
  [/retire/i, 'retirement-lonely'],
  [/budget|income|money|lower-income/i, 'money'],
  [/recovery|illness|cardio|autoimmune/i, 'post-illness'],
  [/caregiv|caring/i, 'caring'],
  [/relocat|nomad|new cit|travel/i, 'moved'],
  [/balance|busy|freelanc|work-life/i, 'busy-life'],
]

/* ------------------------------------------------------------------ Build */

const norm = (s: string) => s.trim().toLowerCase()

function statesFor(name: string): AudienceState[] {
  const n = norm(name)
  return STATES.filter((s) => { const c = norm(s.cluster); return c === n || n.startsWith(c) || c.startsWith(n) })
    .map(({ id, name: nm, description, entropy, utility }) => ({ id, name: nm, description, entropy, utility }))
}

let CACHE: AudienceCluster[] | null = null

/** His 215 PersonaClusters rows merged by name (195), each with its states and our mapping. */
export function audienceClusters(): AudienceCluster[] {
  if (CACHE) return CACHE
  const people = new Map<ScenarioId, number>()
  for (const p of generatePersonasV4()) people.set(p.scenario, (people.get(p.scenario) ?? 0) + 1)
  const flips = stateFlips()
  const byName = new Map<string, AudienceCluster>()
  for (const row of CLUSTERS) {
    const had = byName.get(norm(row.name))
    if (had) { had.ids.push(row.id); continue }
    const text = `${row.name} ${row.description}`
    const rule = TYPE_RULE[row.type] ?? FALLBACK
    const dimension = DIM_WORDS.find(([re]) => re.test(row.name))?.[1] ?? DIM_WORDS.find(([re]) => re.test(text))?.[1] ?? rule.dim
    const business: BusinessSegment = B2B2C_WORDS.test(text) ? 'B2B2C' : B2B_WORDS.test(text) ? 'B2B' : rule.business
    const scenarios = [...new Set(SCENARIO_WORDS.filter(([re]) => re.test(text)).map(([, s]) => s))]
    const states = statesFor(row.name)
    const want = tokens(text, ...states.map((s) => `${s.name} ${s.description}`))
    const ranked = flips
      .filter((f) => dimCode(f.dimension) === dimension)
      .map((f, i) => { let s = 0; for (const t of tokens(f.title, f.bad, f.good)) if (want.has(t)) s++; return { f, i, s } })
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .slice(0, 2)
    byName.set(norm(row.name), {
      ids: [row.id], name: row.name, segment: row.segment, type: row.type, description: row.description,
      entropy: row.entropy, utility: row.utility, states,
      ours: {
        dimension, identity: rule.identity, business, scenarios,
        v4People: scenarios.reduce((k, s) => k + (people.get(s) ?? 0), 0),
        flips: ranked.map(({ f }) => ({ id: f.id, title: f.title })),
      },
    })
  }
  CACHE = [...byName.values()]
  return CACHE
}

export const scenarioLabel = (s: ScenarioId) => SCENARIOS[s].label

/** Segment → Type → clusters, his structure, for the tree. */
export function audienceTree() {
  const clusters = audienceClusters()
  return SEGMENT_ORDER.map((segment) => {
    const inSeg = clusters.filter((c) => c.segment === segment)
    const types = [...new Set([...SEGMENTS.filter((s) => s.segment === segment).map((s) => s.type), ...inSeg.map((c) => c.type)])]
    return {
      segment,
      types: types.map((type) => ({
        type,
        sheet: SEGMENTS.find((s) => s.segment === segment && s.type === type) ?? null,
        clusters: inSeg.filter((c) => c.type === type),
      })),
    }
  })
}

/** The behavioural states whose cluster name is not in PersonaClusters (expected: none). */
export const orphanStates = () => {
  const names = audienceClusters().map((c) => norm(c.name))
  return STATES.filter((s) => { const c = norm(s.cluster); return !names.some((n) => n === c || n.startsWith(c) || c.startsWith(n)) })
}

export function audienceSummary() {
  const clusters = audienceClusters()
  const count = <K extends string>(f: (c: AudienceCluster) => K) => {
    const m = new Map<K, number>()
    for (const c of clusters) m.set(f(c), (m.get(f(c)) ?? 0) + 1)
    return m
  }
  return {
    rows: CLUSTERS.length,
    clusters: clusters.length,
    duplicates: CLUSTERS.length - clusters.length,
    withStates: clusters.filter((c) => c.states.length).length,
    states: STATES.length,
    categories: CATEGORIES.length,
    segmentTypes: SEGMENTS.length,
    onboarding: ONBOARDING.length,
    scripts: SCRIPTS.length,
    notes: NOTES.length,
    tabs: TABS,
    byDimension: count((c) => c.ours.dimension),
    byBusiness: count((c) => c.ours.business),
    mappedToV4: clusters.filter((c) => c.ours.v4People > 0).length,
    withFlips: clusters.filter((c) => c.ours.flips.length).length,
  }
}

export { CATEGORIES, ONBOARDING, SCRIPTS, SEGMENTS }
