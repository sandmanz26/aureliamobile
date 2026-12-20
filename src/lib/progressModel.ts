// Progress analytics for design v6 (U178), read from the AI brain.
//
// Every number here comes from the one model the admin shows: the sleep
// StateFlip's chapter plan (admin/data/sleepChapterPlan.ts, which reads
// `trajectory` in stateFlipFormulas.ts), its steps X/Y/Z and layers
// (stateFlipSleep.ts). Nothing is invented on this screen. What the person
// supplies is how many chapters they have checked in after (lib/journey.ts);
// without any, the screen shows the model's own path at chapter 3 and says so.
//
// Pure, deterministic, no React.

import { sleepChapterPlan, type PlannedChapter } from '../admin/data/sleepChapterPlan'
import { BAD_SCORE, GOOD_SCORE, LAYER_TEXT, MILESTONES, type Layer, type MilestoneId } from '../admin/data/stateFlipSleep'
import type { CheckIn } from './journey'

/** Chapters shown as the example before the first check-in. */
export const EXAMPLE_CHAPTERS = 3

export interface StepRow {
  id: MilestoneId
  title: string
  threshold: number
  /** The chapter the model reaches it at. */
  chapter: number
  reached: boolean
}

export interface LayerRow {
  layer: Layer
  name: string
  pace: string
  chapters: number
  /** Chapters of this layer already done. */
  done: number
  /** Score points this layer adds over its chapters (all of them). */
  uplift: number
}

export interface HelperRow {
  id: string
  name: string
  role: string
  /** Chapters (done) it took part in. */
  chapters: number
}

export interface ProgressModel {
  /** True when no check-in exists and the numbers are the model's example. */
  example: boolean
  chaptersDone: number
  totalChapters: number
  start: number
  now: number
  target: number
  /** The score after every chapter, index 0 = start. */
  path: number[]
  /** Uplift of each chapter done, oldest first. */
  upliftsDone: number[]
  lastUplift: number
  /** Share of the way from start to target, 0–1. */
  progress: number
  layerNow: Layer
  steps: StepRow[]
  layers: LayerRow[]
  /** The lead AKPs of the chapters done, most chapters first. */
  helped: HelperRow[]
  /** Supporting and media AKPs of the chapters done. */
  others: HelperRow[]
  checkInsThisWeek: number
}

const WEEK = 7 * 24 * 60 * 60_000
const r1 = (n: number) => Math.round(n * 10) / 10

function tally(chapters: PlannedChapter[], keep: (role: string) => boolean): HelperRow[] {
  const m = new Map<string, HelperRow>()
  for (const c of chapters)
    for (const d of c.drivers) {
      if (!keep(d.role)) continue
      const row = m.get(d.id) ?? { id: d.id, name: d.name, role: d.role, chapters: 0 }
      row.chapters += 1
      m.set(d.id, row)
    }
  return [...m.values()].sort((a, b) => b.chapters - a.chapters || a.name.localeCompare(b.name))
}

/** The person's progress on the sleep StateFlip, from their check-ins (or the model's example). */
export function progressModel(checkIns: CheckIn[] = [], now = Date.now()): ProgressModel {
  const plan = sleepChapterPlan()
  const total = plan.length
  const example = checkIns.length === 0
  const done = Math.min(total, example ? EXAMPLE_CHAPTERS : checkIns.length)
  const doneRows = plan.slice(0, done)
  const path = [BAD_SCORE, ...plan.map((c) => c.after)]
  const score = path[done]
  const layers = (['mood', 'habit', 'skill'] as Layer[]).map((layer) => {
    const mine = plan.filter((c) => c.layer === layer)
    return {
      layer,
      name: LAYER_TEXT[layer].name,
      pace: LAYER_TEXT[layer].pace,
      chapters: mine.length,
      done: mine.filter((c) => c.chapter <= done).length,
      uplift: r1(mine.reduce((t, c) => t + c.uplift, 0)),
    }
  })
  const steps = MILESTONES.map((m) => {
    const at = plan.find((c) => c.after >= m.threshold)?.chapter ?? total
    return { id: m.id, title: m.title, threshold: m.threshold, chapter: at, reached: at <= done }
  })
  return {
    example,
    chaptersDone: done,
    totalChapters: total,
    start: BAD_SCORE,
    now: r1(score),
    target: GOOD_SCORE,
    path,
    upliftsDone: doneRows.map((c) => c.uplift),
    lastUplift: r1(doneRows[doneRows.length - 1]?.uplift ?? 0),
    progress: Math.min(1, (score - BAD_SCORE) / (GOOD_SCORE - BAD_SCORE)),
    layerNow: (plan[done] ?? plan[total - 1]).layer,
    steps,
    layers,
    helped: tally(doneRows, (r) => r === 'Leads'),
    others: tally(doneRows, (r) => r !== 'Leads'),
    checkInsThisWeek: checkIns.filter((c) => now - c.at <= WEEK).length,
  }
}
