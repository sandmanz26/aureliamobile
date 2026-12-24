import type { CheckIn } from '../lib/journey'
import type { CoachKind, CoachMoment } from '../v15/coach'
import { STREAK_NIGHTS, type JourneyProgress, type Milestone } from '../v15/milestones'
import type { PlanShape } from '../v15/kickstart'

/**
 * Design v18: the words and shapes Today chooses. Pure. Written for someone who is tired, worried or low: being awake
 * at 3am is met, not corrected; nothing counts against the person; a hard night is answered, not graded.
 */
export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night'
export const timeOfDay = (hour: number): TimeOfDay => (hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : hour < 22 ? 'evening' : 'night')

export function greeting(hour: number): string {
  if (hour < 5) return 'Still awake. That is okay.'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

/** How the light is, by what Aurelia is saying: resting when tonight is done, soft after nights away. */
export type SunMood = 'full' | 'rest' | 'soft'
export const sunMood = (kind: CoachKind): SunMood => (kind === 'done' || kind === 'streak' ? 'rest' : kind === 'missed' || kind === 'stall' ? 'soft' : 'full')

/**
 * v18's own words for the coach moment (J498). v15 opened every ordinary night with "Why tonight matters" and named a
 * practice the player did not play; here the title answers last time, and the practice itself is named under the light.
 * Two hard nights are met first (audit F6), before a missed night or a streak.
 */
export function v18Coach(picked: CoachMoment, checkIns: CheckIn[], progress: JourneyProgress | null, risk = false): CoachMoment {
  if (!progress || picked.kind === 'kickstart') return picked
  // The words are read at any hour, so none of them says tonight (natural-conversation, C7).
  const c: CoachMoment = { ...picked, eyebrow: picked.kind === 'tonight' ? `Chapter ${progress.done + 1}` : picked.kind === 'done' ? 'Done for today' : picked.eyebrow }
  // Something they typed today read as risk: everywhere Aurelia speaks, talking to someone comes first.
  if (risk) return { kind: 'done', eyebrow: 'First', title: 'Let us keep today simple', line: 'Talking to someone comes first. No chapter today, and nothing is lost.', action: { label: 'Talk to someone', to: 'help' } }
  const last = checkIns.at(-1)?.mood
  const hard = checkIns.length >= 2 && checkIns.slice(-2).every((x) => x.mood <= 2)
  const play = { label: 'Begin', to: 'play' } as const
  if (progress.playedToday) {
    if (hard) return { ...c, kind: 'done', eyebrow: 'Done for today', title: 'You showed up again', line: 'It has been heavy lately. If it stays that way, tell someone you trust, or a doctor.' }
    return { ...c, line: c.kind === 'streak' ? 'Showing up a few nights running is how a habit starts.' : 'Nothing more to do. The next one is ready tomorrow.' }
  }
  if (hard) return { kind: 'stall', eyebrow: 'Gently', title: 'It has been heavy lately', line: 'So this one is short, three minutes. If it stays heavy, tell someone you trust, or a doctor.', action: play }
  if (c.kind === 'missed') return { ...c, line: 'It picks up where you left off. The same length as before.', action: play }
  if (c.kind === 'stall') return { ...c, line: 'Let us try something different for a few nights, then look again.', action: play, ask: undefined }
  if (progress.done === 0) return { ...c, title: 'Your first chapter is ready', line: 'Find a comfortable spot. You can stop at any time.', action: play }
  if (last !== undefined && last <= 2) return { ...c, title: 'Last time was hard', line: 'Thank you for coming back. Take it as slowly as you like.', action: play }
  if (last !== undefined && last >= 4) return { ...c, title: 'Last time left you lighter', line: 'Here is the next one. Small and regular is what moves it.', action: play }
  return { ...c, title: 'Ready when you are', line: 'Small and regular is what moves it.', action: play }
}

/** The milestones in v18's words: nothing that compares, nothing that contradicts a hard night (audit F9, F22). */
const MS: Partial<Record<Milestone['id'], Partial<Milestone>>> = {
  m1: { name: 'First chapter', line: 'Chapter 1, and how it felt after.', changed: 'You began. That is often the hardest part.' },
  m2: { changed: 'That is how a habit starts.' },
  m3: { name: 'It feels familiar', line: 'Your body starts to know what comes next.', changed: 'The first stretch is done. The practice is becoming yours.' },
  m5: { name: 'The whole way', line: 'Every chapter of this plan.', changed: 'You went the whole way. What you practised is yours to keep.' },
}
export const v18Milestones = (ms: Milestone[]): Milestone[] => ms.map((m) => ({ ...m, ...MS[m.id] }))

/** One minute of slow breathing: six breaths of four seconds in and six out. */
export const BREATHS = 6
export const breathWord = (phase: 'in' | 'out') => (phase === 'in' ? 'Breathe in' : 'And let it go')
export const afterBreath = (done: number) => (done >= BREATHS ? 'That was one slow minute. Ready when you are.' : done > 0 ? 'A few slow breaths. Ready when you are.' : '')

/* ------------------------------------------------------------------ the road */

export interface RoadStop {
  kind: 'chapter' | 'milestone'
  /** The chapter number, or the milestone's number (1–5). */
  n: number
  state: 'done' | 'now' | 'next' | 'ahead'
  /** Under a milestone, and under tonight's chapter. */
  label?: string
}

/** The chapter after which a milestone sits on the road (the streak one after the third night). */
export const milestoneChapter = (m: Milestone, shape: PlanShape) => Math.min(m.chapter ?? m.streak ?? STREAK_NIGHTS, shape.chapters)

/**
 * The whole plan as one line: a dot per chapter and a light where each milestone sits. The person sees how far it
 * is, where they are and what comes next, without a number to keep up with.
 */
export function roadStops(shape: PlanShape, milestones: Milestone[], progress: Pick<JourneyProgress, 'done' | 'reached' | 'next'> & { playedToday?: boolean }): RoadStop[] {
  const stops: RoadStop[] = []
  const now = Math.min(progress.done + 1, shape.chapters)
  const all = progress.done >= shape.chapters
  for (let c = 1; c <= shape.chapters; c++) {
    stops.push({ kind: 'chapter', n: c, state: c <= progress.done ? 'done' : c === now && !all ? 'now' : 'ahead', label: c === now && !all ? (progress.playedToday ? 'Next' : 'Today') : undefined })
    for (const m of milestones) {
      if (milestoneChapter(m, shape) !== c) continue
      stops.push({ kind: 'milestone', n: m.n, state: progress.reached.includes(m.id) ? 'done' : progress.next?.milestone.id === m.id ? 'next' : 'ahead', label: m.name })
    }
  }
  return stops
}

/**
 * How far along the stretch to the next light, before and after the chapter just played (0–1), for the filling bar.
 * A chapter light is measured in chapters since the one before it; the nights-in-a-row light in nights. With no light
 * left the stretch is whole.
 */
export function stretch(milestones: Milestone[], progress: Pick<JourneyProgress, 'done' | 'currentStreak' | 'next'>): { from: number; to: number } {
  const next = progress.next?.milestone
  if (!next) return { from: 1, to: 1 }
  const clamp = (x: number) => Math.min(1, Math.max(0, x))
  if (next.streak) return { from: clamp((progress.currentStreak - 1) / next.streak), to: clamp(progress.currentStreak / next.streak) }
  const end = next.chapter ?? progress.done
  const start = Math.max(0, ...milestones.filter((m) => m.chapter !== null && m.chapter < end).map((m) => m.chapter ?? 0))
  const span = Math.max(1, end - start)
  return { from: clamp((progress.done - 1 - start) / span), to: clamp((progress.done - start) / span) }
}

/* ------------------------------------------------------------------ after a chapter */

/** v15's insight sentences use the old scale's words; here they are said in the words the person tapped. */
const SAID: [RegExp, string][] = [[/very unpleasant/gi, 'heavy'], [/unpleasant/gi, 'uneasy'], [/very pleasant/gi, 'at ease'], [/pleasant/gi, 'lighter'], [/neutral/gi, 'okay']]
export const inTheirWords = (s: string) => SAID.reduce((t, [re, w]) => t.replace(re, w), s)

/** The feeling scale's words (the check-in's own five steps, said the way a person would). */
export const FEEL_WORDS = ['Heavy', 'Uneasy', 'Okay', 'Lighter', 'At ease'] as const

/**
 * What Aurelia says back (natural-conversation C7, C8). A hard answer is reflected in the person's own word first,
 * with no cheer and no push to do more; a good one is noted without fuss. No time words: a chapter can be played at
 * any hour.
 */
export function afterWords(mood: number): { title: string; line: string } {
  const word = FEEL_WORDS[Math.min(5, Math.max(1, mood)) - 1]
  if (mood <= 2) return { title: 'Thank you for saying so', line: `${word} is a real answer. Nothing to fix right now, and this chapter still counts.` }
  if (mood === 3) return { title: 'Noted, as it is', line: 'Okay is a real answer. Small and regular is what moves it.' }
  return { title: 'Good. Keep that with you', line: 'Let it be as easy as it is. Nothing more to do for now.' }
}

/** The last button after a chapter: Rest well in the evening and at night, Done at any other hour. */
export const restLabel = (hour: number) => (hour >= 17 || hour < 5 ? 'Rest well' : 'Done for now')
