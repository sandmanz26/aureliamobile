// Proactive chat (U243, A94): when the chat opens, Aurelia speaks first with
// what the connected Data sources noticed, what it means in one sentence, and
// two or three things to play. Design v8 and above, behind
// RELEASES.proactiveChat (staging only).
//
// Every reading here is an EXAMPLE, like the v6 synced rows in sourceSync.ts:
// there is no backend and no OAuth yet. The media are real catalogue sessions,
// and each one names the AKPs and the sleep StateFlip chapter it is built from
// (`proactive.test.ts` checks them against the AKP catalogue and the
// StateFlip model, so a renamed AKP or a changed uplift fails the build).
//
// Pure apart from storage; no React.

import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'

export type InsightKind = 'sleep' | 'hrv' | 'late' | 'daylight'

export interface Insight {
  kind: InsightKind
  /** The Data source it came from (an id in V6_SOURCES). */
  source: string
  label: string
  value: string
  /** Short and plain: "40 min less than last week". */
  change: string
  /** Seven points, oldest first, for the sparkline. */
  spark: number[]
  /** How much it matters today, 1–3. Higher leads. */
  weight: number
}

/** Example readings per source, best first. A source with none says nothing. */
export const EXAMPLE_INSIGHTS: Record<string, Insight[]> = {
  'oura-ring': [
    { kind: 'sleep', source: 'oura-ring', label: 'Sleep', value: '6h 12m', change: '40 min less than last week', spark: [7.1, 6.9, 6.6, 6.4, 6.0, 5.8, 6.2], weight: 3 },
    { kind: 'hrv', source: 'oura-ring', label: 'HRV', value: '38 ms', change: 'Lower on workdays', spark: [46, 39, 37, 38, 36, 47, 49], weight: 2 },
  ],
  'apple-watch': [
    { kind: 'sleep', source: 'apple-watch', label: 'Sleep', value: '6h 12m', change: '40 min less than last week', spark: [7.1, 6.9, 6.6, 6.4, 6.0, 5.8, 6.2], weight: 3 },
    { kind: 'hrv', source: 'apple-watch', label: 'HRV', value: '41 ms', change: 'Lower on workdays', spark: [48, 41, 40, 39, 38, 49, 50], weight: 2 },
  ],
  whoop: [{ kind: 'hrv', source: 'whoop', label: 'Recovery', value: '54%', change: 'Lower on workdays', spark: [70, 58, 52, 50, 49, 66, 72], weight: 2 }],
  'google-calendar': [{ kind: 'late', source: 'google-calendar', label: 'Late nights', value: '3', change: 'Busy after 10 pm', spark: [0, 1, 0, 1, 1, 0, 0], weight: 2 }],
  'weather-data': [{ kind: 'daylight', source: 'weather-data', label: 'Daylight', value: '8h 40m', change: 'A little shorter each day', spark: [9.1, 9.0, 8.9, 8.9, 8.8, 8.7, 8.7], weight: 1 }],
}

/** Today's insights from the connected sources: one per kind, the weightiest first. */
export function pickInsights(connected: string[], max = 3): Insight[] {
  const seen = new Set<InsightKind>()
  const all = connected.flatMap((id) => EXAMPLE_INSIGHTS[id] ?? [])
  // Stable: weight first, then the order the sources were given in.
  const ranked = all.map((insight, i) => ({ insight, i })).sort((a, b) => b.insight.weight - a.insight.weight || a.i - b.i)
  const out: Insight[] = []
  for (const { insight } of ranked) {
    if (seen.has(insight.kind)) continue
    seen.add(insight.kind)
    out.push(insight)
    if (out.length === max) break
  }
  return out
}

/** One calm sentence for the lead insight. */
export const MEANING: Record<InsightKind, string> = {
  sleep: 'Short nights are adding up, so tonight is for winding down early.',
  hrv: 'Your body is recovering less on workdays, so a slower evening will help.',
  late: 'Late evenings are pushing into your sleep, so start winding down sooner.',
  daylight: 'Shorter days can lower your energy, so rest a little earlier.',
}

export function meaningOf(insights: Insight[]): string {
  return insights[0] ? MEANING[insights[0].kind] : ''
}

export type MediaKind = 'Audio session' | 'Breathing' | 'Music' | 'Story'

export interface MediaCandidate {
  /** A catalogue session (src/lib/sessions); its title, length and cover come from there. */
  slug: string
  kind: MediaKind
  /** How much it helps each kind of insight, 0–3. */
  helps: Partial<Record<InsightKind, number>>
  /** "Why this", per insight it answers. Short. */
  why: Partial<Record<InsightKind, string>>
  /** The AKPs it is built from (ids in the AKP catalogue). */
  akps: string[]
  /** The sleep StateFlip chapter it stands in for, and that chapter's modelled uplift. */
  chapter: number
  uplift: number
}

/**
 * The shelf the proactive message picks from. The AKPs are chapter 1–2 of the
 * sleep StateFlip plan (`sleepChapterPlan`, mood layer): Respiratory Awareness
 * and Breath Synchronization lead, Breathing Techniques supports, 110 words a
 * minute, Tempo slowing and Sleep onset carry the voice and music.
 */
export const MEDIA: MediaCandidate[] = [
  {
    slug: 'ocean-breath',
    kind: 'Breathing',
    helps: { hrv: 3, late: 2, sleep: 1 },
    why: { hrv: 'Slow breathing lifts recovery.', late: 'Settles you after a long day.', sleep: 'Calms you before bed.' },
    akps: ['WS-LU-01', 'WS-F11'],
    chapter: 1,
    uplift: 2.29,
  },
  {
    slug: 'dream-drift',
    kind: 'Story',
    helps: { sleep: 3, late: 2 },
    why: { sleep: 'Helps you fall asleep sooner.', late: 'Gives a late night a gentle end.' },
    akps: ['WS-LU-02', 'WN-PC03', 'WM-MO101'],
    chapter: 2,
    uplift: 2.29,
  },
  {
    slug: 'slow-piano-drift',
    kind: 'Music',
    helps: { late: 2, sleep: 2, daylight: 1 },
    why: { late: 'Slows the evening down.', sleep: 'The tempo slows as you do.', daylight: 'Soft and warm for dark evenings.' },
    akps: ['WM-MM4', 'WM-MO101'],
    chapter: 1,
    uplift: 2.29,
  },
  {
    slug: 'body-scan-slowly',
    kind: 'Audio session',
    helps: { hrv: 2, sleep: 2, daylight: 2 },
    why: { hrv: 'Lets your body unwind.', sleep: 'Eases tension before sleep.', daylight: 'A calm reset when energy is low.' },
    akps: ['WS-BL-02', 'WS-F11'],
    chapter: 2,
    uplift: 2.29,
  },
]

export interface RankedMedia extends MediaCandidate {
  score: number
  /** The "why this" line for what it answers best. */
  reason: string
}

/** Rank the shelf against today's insights. Two for one insight, three for more. */
export function rankMedia(insights: Insight[], shelf: MediaCandidate[] = MEDIA): RankedMedia[] {
  if (insights.length === 0) return []
  const n = insights.length > 1 ? 3 : 2
  return shelf
    .map((m, i) => {
      let score = 0
      let best: { kind: InsightKind; s: number } | null = null
      for (const insight of insights) {
        const s = (m.helps[insight.kind] ?? 0) * insight.weight
        score += s
        if (s > 0 && (!best || s > best.s)) best = { kind: insight.kind, s }
      }
      return { m, i, score, reason: best ? (m.why[best.kind] ?? '') : '' }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, n)
    .map(({ m, score, reason }) => ({ ...m, score, reason }))
}

/* ------------------------------------------------ From the StateFlip plans (U260) */

/**
 * The approved "Proactive chat from Data sources" feature (U260, J349): the
 * lead insight now recommends a chapter from a StateFlip plan, voiced and
 * scored with that StateFlip's champion AKPs. Kept as a table so the chat
 * bundle does not load the AKP catalogue; `proactive.test.ts` recomputes every
 * row from `flipChapterPlan` and `championFor` and fails if one drifts.
 * Sleep and late nights → the sleep plan; lower recovery → the stress plan;
 * shorter daylight → the low mood plan (our mapping).
 */
export interface PlanRecommendation {
  kind: InsightKind
  flip: string
  flipTitle: string
  chapter: number
  minutes: number
  /** The plan's chapter-1 lead practice. */
  lead: { id: string; name: string }
  /** The StateFlip's champions (the tournament winners) for voice, music and image, and its practice champion. */
  champions: { practice: string; voice: string; music: string; image: string }
  /** One sentence for the opener. */
  line: string
}

export const INSIGHT_PLAN: Record<InsightKind, PlanRecommendation> = {
  sleep: { kind: 'sleep', flip: 'SF-PHY-01', flipTitle: 'Bad sleep → good sleep', chapter: 1, minutes: 3, lead: { id: 'WS-LU-01', name: 'Respiratory Awareness' }, champions: { practice: 'WS-BL-02', voice: 'WN-PR04', music: 'WM-MO101', image: 'WI-LFT115' }, line: 'Tonight: three minutes of breath awareness, the first chapter of your sleep plan.' },
  late: { kind: 'late', flip: 'SF-PHY-01', flipTitle: 'Bad sleep → good sleep', chapter: 1, minutes: 3, lead: { id: 'WS-LU-01', name: 'Respiratory Awareness' }, champions: { practice: 'WS-BL-02', voice: 'WN-PR04', music: 'WM-MO101', image: 'WI-LFT115' }, line: 'Start winding down sooner with three minutes of breath awareness from your sleep plan.' },
  hrv: { kind: 'hrv', flip: 'SF-EMO-11', flipTitle: 'Persistent stress → tranquility', chapter: 1, minutes: 3, lead: { id: 'WS-F11', name: 'Breathing techniques' }, champions: { practice: 'WS-F11', voice: 'WN-PZ18', music: 'WM-RIH4', image: 'WI-VM104' }, line: 'Three minutes of slow breathing, the first chapter of your stress plan, to help your body recover.' },
  daylight: { kind: 'daylight', flip: 'SF-EMO-01', flipTitle: 'Low mood → emotional vitality', chapter: 1, minutes: 3, lead: { id: 'WS-TQ016', name: 'Three good things' }, champions: { practice: 'WS-SK2', voice: 'WN-TB01', music: 'WM-MO3', image: 'WI-LFT1' }, line: 'Three minutes noticing three good things, the first chapter of your mood plan.' },
}

/** The plan chapter the lead insight recommends (null without insights). */
export function recommendFromPlan(insights: Insight[]): PlanRecommendation | null {
  return insights[0] ? INSIGHT_PLAN[insights[0].kind] : null
}

export type ProactiveState = 'none' | 'one' | 'several' | 'dismissed'

export interface Proactive {
  state: ProactiveState
  /** Connected sources that had something to say, in the order given. */
  sources: string[]
  insights: Insight[]
  meaning: string
  media: RankedMedia[]
  /** The StateFlip plan chapter the lead insight recommends, with its champions (U260). */
  plan: PlanRecommendation | null
}

/** Everything the first message needs, from the connected source ids. */
export function buildProactive(connected: string[], dismissed = false): Proactive {
  const insights = pickInsights(connected)
  const sources = connected.filter((id) => insights.some((i) => i.source === id))
  const state: ProactiveState = dismissed ? 'dismissed' : sources.length === 0 ? 'none' : sources.length === 1 ? 'one' : 'several'
  return { state, sources, insights, meaning: meaningOf(insights), media: rankMedia(insights), plan: recommendFromPlan(insights) }
}

// "Not now" lasts the rest of the day on this device.
const KEY = 'aurelia.proactive.dismissed'

export const isoDay = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

export function readDismissed(now = new Date()): boolean {
  return readJson<string | null>(KEY, z.string().nullable(), null) === isoDay(now)
}

export function writeDismissed(on: boolean, now = new Date()) {
  writeJson(KEY, on ? isoDay(now) : null)
}
