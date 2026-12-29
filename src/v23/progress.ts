import { feelingSummary, type Journey } from '../lib/journey'
import type { StoryData } from '../lib/journeyStory'

/**
 * The words on v23's Progress: one sentence over a line, the next chapter, two quiet rows. Pure.
 *
 * The view is the one the business owner called "this nice view" (v14's, J381 and J441). In v14 and v15 it was
 * filled from review samples and from the guided journey. v23 has neither: it is filled from what design 8 already
 * keeps, the person's own check-ins (`lib/journey.ts`) and the model's next chapter (`lib/journeyStory.ts`). With
 * no check-in yet the line is empty and says so; nothing is invented.
 */
export interface ProgressV23 {
  first: boolean
  sentence: string
  /** The person's own check-ins on 0 to 100, oldest first; fewer than two draws no line. */
  curve: number[]
  /** One check-in: a dot where the line begins. */
  start: boolean
  dip: boolean
  caption: { from: string; to: string } | undefined
  label: string
  title: string
  why: string
  minutes: string | null
}

const SENTENCE = {
  new: 'It starts with one chat.',
  one: 'Chapter 1 done. It’s a start.',
  up: 'It feels easier lately.',
  same: 'About the same lately.',
  down: 'A heavy stretch. You’re still here.',
} as const

export function progressV23(journey: Journey | null, story: StoryData): ProgressV23 {
  const checkIns = journey?.checkIns ?? []
  const n = checkIns.length
  const first = !journey || n === 0
  const trend = feelingSummary(checkIns).trend
  const dip = trend === 'down'
  const next = n + 1
  return {
    first,
    sentence: first ? SENTENCE.new : n === 1 ? SENTENCE.one : trend === 'up' ? SENTENCE.up : dip ? SENTENCE.down : SENTENCE.same,
    curve: n >= 2 ? checkIns.map((c) => c.mood * 20) : [],
    start: n === 1,
    dip,
    caption: n >= 1 ? { from: 'Chapter 1', to: n === 1 ? 'Now' : `Chapter ${n}` } : undefined,
    label: n >= 2 ? `Your check-ins, chapter 1 to chapter ${n}` : n === 1 ? 'Chapter 1 done, the rest of the plan ahead' : 'Your line begins after your first chat',
    title: journey ? `Chapter ${next} · ${journey.name}` : 'Tell Aurelia how you feel',
    why: first && !journey ? 'Three minutes is enough' : dip ? 'Take it gently tonight' : 'Your next chapter',
    minutes: journey && story.next ? `${story.next.minutes} min` : null,
  }
}

export type RowV23 = { view: 'Analytics' | 'Connect'; label: string; value: string }

/** The quiet rows: the journey (the story, with the plan one tap inside it) and the data sources. */
export function rowsV23(chaptersDone: number, first: boolean, sources: number): RowV23[] {
  return [
    { view: 'Analytics', label: 'Your journey', value: first ? 'Starts with chapter 1' : `${chaptersDone} ${chaptersDone === 1 ? 'chapter' : 'chapters'}` },
    { view: 'Connect', label: 'Data sources', value: sources ? `${sources} on` : 'None yet' },
  ]
}

/** The short line under "Data sources" on Me. */
export const sourcesHintV23 = (n: number) => (n === 0 ? 'None connected yet' : `${n} connected`)
