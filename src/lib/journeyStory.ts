// "Your journey" story and the recommended-needs deck, design v8 (U222, J311).
//
// The business owner asked for Spotify Wrapped simplicity: one idea per card,
// one big number, one short line. Every number here is read from the same AI
// brain model the v6 Progress screen uses (lib/progressModel.ts, which reads
// the sleep StateFlip's chapter plan) and from the role shares in
// admin/data/akpInsights.ts. Numbers are rounded for people, never shown to a
// decimal: a score is a whole number, a share is rounded to the nearest 5%.
//
// Pure, deterministic, no React.

import { ROLE_SHARE } from '../admin/data/akpInsights'
import { chapterMinutes } from '../admin/data/chapters'
import { sleepChapterPlan } from '../admin/data/sleepChapterPlan'
import { stateFlipById } from '../admin/data/stateFlips'
import type { CheckIn } from './journey'
import { progressModel, type ProgressModel } from './progressModel'

export interface TopDriver {
  id: string
  name: string
  /** Chapters it led. */
  chapters: number
  /** Listening minutes in the chapters it led. */
  minutes: number
  /** Days it was part of: one chapter a day. */
  days: number
  /** Share of the score gained so far that the model attributes to it, rounded to 5%. */
  share: number
}

export interface StoryData {
  example: boolean
  chaptersDone: number
  start: number
  now: number
  target: number
  /** Whole percent of the way from start to target. */
  percent: number
  driver: TopDriver | null
  next: { chapter: number; minutes: number } | null
}

const round5 = (x: number) => Math.round(x * 20) * 5

/** The model's figures for the story, from check-ins (or the model's example before the first one). */
export function storyData(checkIns: CheckIn[] = [], m: ProgressModel = progressModel(checkIns)): StoryData {
  const plan = sleepChapterPlan()
  const done = plan.slice(0, m.chaptersDone)
  const gain = done.reduce((t, c) => t + c.uplift, 0)
  const lead = m.helped[0]
  let driver: TopDriver | null = null
  if (lead) {
    const led = done.filter((c) => c.drivers.some((d) => d.id === lead.id && d.role === 'Leads'))
    const points = led.reduce((t, c) => t + c.uplift * ROLE_SHARE[c.layer].Leads, 0)
    driver = {
      id: lead.id,
      name: lead.name,
      chapters: led.length,
      minutes: led.reduce((t, c) => t + chapterMinutes(c.layer, c.chapter), 0),
      days: led.length,
      share: gain > 0 ? round5(points / gain) : 0,
    }
  }
  const nextRow = plan[m.chaptersDone]
  return {
    example: m.example,
    chaptersDone: m.chaptersDone,
    start: Math.round(m.start),
    now: Math.round(m.now),
    target: Math.round(m.target),
    percent: Math.round(m.progress * 100),
    driver,
    next: nextRow ? { chapter: nextRow.chapter, minutes: chapterMinutes(nextRow.layer, nextRow.chapter) } : null,
  }
}

/** The face (0–4, worst first) for a sleep score: five equal bands of 0–100. */
export const faceFor = (score: number) => Math.max(0, Math.min(4, Math.floor(score / 20)))

export type StoryCardId = 'chapters' | 'score' | 'way' | 'driver' | 'next' | 'share'

/** The cards in order; a card without data (no driver, no next chapter) is left out. */
export function storyCards(d: StoryData): StoryCardId[] {
  return (['chapters', 'score', 'way', 'driver', 'next', 'share'] as StoryCardId[]).filter(
    (c) => (c !== 'driver' || d.driver) && (c !== 'next' || d.next),
  )
}

export function shareText(d: StoryData): string {
  return `${d.chaptersDone} chapters into sleeping better with Aurelia. Sleep score ${d.start} → ${d.now}.`
}

export type RecommendKind = 'chapter' | 'stateflip' | 'technique'

export interface Recommendation {
  id: string
  kind: RecommendKind
  /** Small label above the title. */
  eyebrow: string
  title: string
  line: string
  minutes: number
  cover: 'sleep' | 'calm' | 'mindDance' | 'forest' | 'water'
  /** The StateFlip a swipe right adds to the plan, for kind 'stateflip'. */
  flipId?: string
  /** Collectible card (U228): two small-caps stats on the front. */
  stats: CardStat[]
  /** The back of the card: why it is recommended, three facts, a power, and its top track or technique. */
  back: { why: string; facts: CardStat[]; power: number; top: CardStat }
}

export interface CardStat {
  label: string
  value: string
}

const LAYER_NAME = { mood: 'Mood', habit: 'Habit', skill: 'Skill' } as const

/** Up to four things Aurelia recommends next: the next chapter, a technique from it, two related StateFlips. */
export function recommendations(d: StoryData): Recommendation[] {
  const out: Recommendation[] = []
  const plan = sleepChapterPlan()
  // "Power" is a modelled fit out of 100, rounded to 5: 40 for the smallest
  // possible step up to 95 for the biggest single uplift in the plan (no card
  // claims a perfect 100; it is an estimate).
  const maxUp = Math.max(...plan.map((c) => c.uplift), 0.01)
  const power = (up: number) => Math.max(40, Math.min(95, round5(0.4 + 0.55 * (up / maxUp))))
  const days = d.chaptersDone
  if (d.next) {
    const row = plan[d.next.chapter - 1]
    const layer = row ? LAYER_NAME[row.layer] : 'Mood'
    const track = row?.drivers.find((x) => x.role === 'Music')?.name ?? 'Calm room'
    const pw = row ? power(row.uplift) : 50
    out.push({
      id: `chapter-${d.next.chapter}`, kind: 'chapter', eyebrow: 'Up next', title: `Chapter ${d.next.chapter}`, line: 'Keep your wind-down going.', minutes: d.next.minutes, cover: 'sleep',
      stats: [{ label: 'Minutes', value: String(d.next.minutes) }, { label: 'Phase', value: layer }],
      back: { why: 'Next on your sleep path, tonight.', facts: [{ label: 'Chapters in', value: String(d.chaptersDone) }, { label: 'Days', value: String(days) }, { label: 'Phase', value: layer }], power: pw, top: { label: 'Top track', value: track } },
    })
    const support = row?.drivers.find((x) => x.role === 'Supports')
    if (support) {
      const used = plan.slice(0, d.chaptersDone).filter((c) => c.drivers.some((x) => x.id === support.id)).length
      out.push({
        id: `technique-${support.id}`, kind: 'technique', eyebrow: 'Try tonight', title: support.name, line: `A short practice from Chapter ${d.next.chapter}.`, minutes: d.next.minutes, cover: 'water',
        stats: [{ label: 'Minutes', value: String(d.next.minutes) }, { label: 'Chapters', value: String(used) }],
        back: { why: `It supports every ${layer.toLowerCase()} chapter.`, facts: [{ label: 'First played', value: used > 0 ? 'Ch. 1' : 'Not yet' }, { label: 'Chapters', value: String(used) }, { label: 'Days', value: String(used) }], power: Math.max(5, round5(0.6 * (pw / 100))), top: { label: 'Top technique', value: support.name } },
      })
    }
  }
  for (const [id, cover] of [['SF-MEN-01', 'mindDance'], ['SF-EMO-12', 'calm']] as const) {
    const f = stateFlipById(id)
    if (!f) continue
    const fit = f.layer === 'mood' ? 70 : 55
    out.push({
      id: `flip-${id}`, kind: 'stateflip', eyebrow: 'Goes well with sleep', title: cap(f.good), line: `For ${f.bad.toLowerCase()}.`, minutes: chapterMinutes('mood', 1), cover, flipId: id,
      stats: [{ label: 'Minutes a day', value: String(chapterMinutes('mood', 1)) }, { label: 'Phase', value: LAYER_NAME[f.layer] }],
      back: { why: `Often comes with poor sleep: ${f.bad.toLowerCase()}.`, facts: [{ label: 'First played', value: 'Not yet' }, { label: 'Steps', value: String(f.milestones.length) }, { label: 'Starts', value: LAYER_NAME[f.layer] }], power: fit, top: { label: 'Goal', value: cap(f.good) } },
    })
  }
  return out
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
