import type { CheckIn } from '../lib/journey'
import type { KickId } from '../v15/kickstart'

/**
 * Design v18 (J498): what a chapter is. Until J498 a "10 minute chapter" was a 20-second recording on a loop, so it
 * never ended. Now it is a guided practice, line by line, exactly as long as the minutes the person chose: it opens,
 * does one thing, closes, and ends on its own. The steps are the AI brain's own (brain v4, practice types), written
 * without breath holds. Pure data and arithmetic; the player only follows the clock.
 */
export type HealthNote = 'breathing' | 'heart' | 'pregnancy' | 'pain'
/** `null` = not answered: only practices that are fine for everyone. */
export type Health = HealthNote[] | null
export const HEALTH_CHOICES: { id: HealthNote; label: string }[] = [
  { id: 'breathing', label: 'Asthma or breathing' },
  { id: 'heart', label: 'Heart or blood pressure' },
  { id: 'pregnancy', label: 'Pregnancy' },
  { id: 'pain', label: 'Pain or an injury' },
]

export type PracticeId = 'body-scan' | 'noticing' | 'tense' | 'slow' | 'three-good' | 'kind' | 'senses' | 'park'
interface Line { say: string; s: number }
export interface Practice {
  /** One of v18's eight (`PracticeId`), or a brain v6 practice type on v19. */
  id: string
  name: string
  /** One line, before it starts. */
  what: string
  /** Not for these; `ask: true` also means not before the health question is answered. */
  not: HealthNote[]
  ask: boolean
  /** The light leads the breath (four in, six out) while the middle plays. */
  paced?: boolean
  steps: Line[]
  /** v19 (brain v6): said once and stretched, never looped; its own opening and closing lines; how to stop. */
  once?: boolean
  open?: Line[]
  close?: Line[]
  stop?: string
}

export const PRACTICES: Record<PracticeId, Practice & { id: PracticeId }> = {
  'body-scan': {
    id: 'body-scan', name: 'Body scan', what: 'Your attention moves slowly through your body. Lying down or sitting.', not: [], ask: true,
    steps: [
      { say: 'Bring your attention to your feet', s: 14 }, { say: 'Warm, cool, heavy, or nothing much. All fine', s: 18 },
      { say: 'Now your lower legs and knees', s: 20 }, { say: 'Your thighs and hips, resting', s: 22 },
      { say: 'Your belly, moving as you breathe', s: 24 }, { say: 'Your chest and your back', s: 22 },
      { say: 'Your hands, your arms, your shoulders', s: 24 }, { say: 'Let the shoulders be a little heavier', s: 18 },
      { say: 'Your jaw. It can loosen', s: 18 }, { say: 'Your eyes and your forehead', s: 20 }, { say: 'Your whole body at once, just resting', s: 26 },
    ],
  },
  noticing: {
    id: 'noticing', name: 'Noticing your breath', what: 'You notice your breath as it is. Nothing to change.', not: ['breathing'], ask: true,
    steps: [
      { say: 'Notice the air as it comes in', s: 16 }, { say: 'And as it goes out, at its own pace', s: 18 }, { say: 'Find where you feel it most: nose, chest or belly', s: 24 },
      { say: 'Stay with that one place', s: 26 }, { say: 'If your mind wandered, that is what minds do', s: 18 }, { say: 'Come back to the next breath', s: 26 }, { say: 'Nothing to get right', s: 22 },
    ],
  },
  tense: {
    id: 'tense', name: 'Tense and release', what: 'You tighten one part gently, then let it go.', not: ['pain', 'heart', 'pregnancy'], ask: true,
    steps: [
      { say: 'Make soft fists with your hands', s: 8 }, { say: 'And let them open', s: 16 }, { say: 'Lift your shoulders towards your ears', s: 8 }, { say: 'And let them drop', s: 18 },
      { say: 'Scrunch up your face a little', s: 8 }, { say: 'And let it go smooth', s: 16 }, { say: 'Press your legs gently into what holds you', s: 8 }, { say: 'And let them be heavy', s: 18 },
      { say: 'Curl your toes', s: 8 }, { say: 'And let them go. Skip any part that hurts', s: 20 }, { say: 'Notice the difference', s: 20 },
    ],
  },
  slow: {
    id: 'slow', name: 'Slow breathing', what: 'You breathe with the light: in slowly, and out a little longer.', not: ['breathing', 'heart', 'pregnancy'], ask: true, paced: true,
    steps: [
      { say: 'In as the light grows, out as it settles', s: 40 }, { say: 'The way out is a little longer', s: 30 }, { say: 'Softly. No need to fill up', s: 30 },
      { say: 'If it feels like work, breathe your own way', s: 30 }, { say: 'Just you and the light', s: 40 },
    ],
  },
  'three-good': {
    id: 'three-good', name: 'Three good things', what: 'Three small things from today, said in your head.', not: [], ask: false,
    steps: [
      { say: 'Think of one small thing today that was all right', s: 26 }, { say: 'A cup of tea counts. So does a quiet minute', s: 20 }, { say: 'What made it happen?', s: 24 },
      { say: 'A second one. It can be smaller', s: 28 }, { say: 'Stay with how it felt', s: 24 }, { say: 'And a third, if one comes', s: 28 }, { say: 'If none come, that is an honest day too', s: 24 },
    ],
  },
  kind: {
    id: 'kind', name: 'Kind words', what: 'A few plain sentences you can say to yourself.', not: [], ask: false,
    steps: [
      { say: 'Think of what was hard today. Only its outline', s: 24 }, { say: 'Say to yourself: this is hard right now', s: 22 }, { say: 'Other people feel this too', s: 22 },
      { say: 'What would you say to a friend with this?', s: 28 }, { say: 'Say that to yourself, in the same voice', s: 28 }, { say: 'A hand on your chest, if you like', s: 24 }, { say: 'You do not have to believe it yet', s: 24 },
    ],
  },
  senses: {
    id: 'senses', name: 'Five senses', what: 'You name what is around you. Eyes open or closed.', not: [], ask: false,
    steps: [
      { say: 'Name five things you can see, or remember of this room', s: 30 }, { say: 'Take your time with each', s: 18 }, { say: 'Four things you can hear', s: 28 }, { say: 'The quiet ones count', s: 18 },
      { say: 'Three things touching you: fabric, air, the floor', s: 28 }, { say: 'Two things you can smell', s: 22 }, { say: 'One thing you can taste', s: 18 }, { say: 'This is where you are', s: 24 },
    ],
  },
  park: {
    id: 'park', name: 'Put it down', what: 'You give a worry a time tomorrow, so it can wait.', not: [], ask: false,
    steps: [
      { say: 'Pick the one worry that is loudest', s: 22 }, { say: 'Say it in one short sentence', s: 22 }, { say: 'Is there one small first step? It can be tiny', s: 28 }, { say: 'Give that step a time tomorrow', s: 24 },
      { say: 'Until then, it can wait there', s: 22 }, { say: 'If it comes back: “I have a time for you”', s: 26 }, { say: 'And come back to where you are lying or sitting', s: 26 },
    ],
  },
}

const OPEN: Line[] = [{ say: 'Get comfortable. Eyes open or closed', s: 8 }, { say: 'You can stop at any time', s: 7 }]
const CLOSE: Line[] = [{ say: 'Let that go now. Nothing more to do', s: 10 }, { say: 'Stay as you are, for as long as you like', s: 10 }]

/** What each plan draws on, in order; a night takes the next one that suits the person. */
export const ROTATION: Record<KickId, PracticeId[]> = {
  sleep: ['body-scan', 'noticing', 'tense', 'three-good', 'slow', 'park', 'kind'],
  stress: ['slow', 'tense', 'senses', 'noticing', 'kind', 'body-scan'],
  worry: ['senses', 'park', 'noticing', 'tense', 'kind'],
  mood: ['three-good', 'kind', 'senses', 'noticing'],
}
/** After two hard nights in a row, or when someone asks for less: short, and nothing to do well at. */
const GENTLE: PracticeId[] = ['kind', 'senses', 'three-good']
export const LIGHT_MINUTES = 3

export const suits = (p: Practice, health: Health): boolean => (health === null ? !p.ask : !p.not.some((x) => health.includes(x)))
/** Slow paced breathing is offered only when they have said nothing rules it out. */
export const canPace = (health: Health) => suits(PRACTICES.slow, health)

export function practiceFor(kick: KickId, done: number, health: Health, gentle = false): Practice & { id: PracticeId } {
  const list = (gentle ? GENTLE : ROTATION[kick]).map((id) => PRACTICES[id]).filter((p) => suits(p, health))
  return list[done % list.length]
}

/** Two hard answers running (Heavy or Uneasy): tonight is shorter and gentler. */
export const twoHard = (checkIns: Pick<CheckIn, 'mood'>[]) => checkIns.length >= 2 && checkIns.slice(-2).every((c) => c.mood <= 2)

const MAX_PAUSE = 50
export interface Cue { at: number; say: string; paced: boolean }
/** The whole chapter on one clock: opening, the steps repeated to fill the time, closing. Ends at exactly `minutes`. */
export function timeline(p: Practice, minutes: number): { cues: Cue[]; total: number } {
  const total = Math.round(minutes * 60)
  const sum = (ls: Line[]) => ls.reduce((t, l) => t + l.s, 0)
  const open = p.open ?? OPEN, close = p.close ?? CLOSE
  const middle = total - sum(open) - sum(close)
  let steps = p.steps
  // Said once (v19): when the time is too short for every line at a calm pace, the last lines are left out, never rushed.
  if (p.once && middle < sum(steps) * 0.8) { let s = 0; steps = steps.filter((l) => (s += l.s * 0.8) <= middle) }
  const rounds = p.once ? 1 : Math.max(1, Math.round(middle / sum(steps)))
  const k = middle / (rounds * sum(steps))
  const cues: Cue[] = []
  let at = 0
  const add = (l: Line, scale: number, paced: boolean) => {
    cues.push({ at, say: l.say, paced })
    at += l.s * scale
  }
  open.forEach((l) => add(l, 1, false))
  if (p.open) {
    // v19: no pause over fifty seconds. What one line cannot take is shared among the others.
    const body = Array.from({ length: rounds }, () => steps).flat()
    const len = body.map((l) => l.s * k)
    for (let pass = 0; pass < 6; pass++) {
      const over = len.reduce((s, x) => s + Math.max(0, x - MAX_PAUSE), 0)
      const free = len.filter((x) => x < MAX_PAUSE)
      if (!over || !free.length) break
      const room = free.reduce((s, x) => s + x, 0)
      len.forEach((x, n) => (len[n] = x >= MAX_PAUSE ? MAX_PAUSE : x + (over * x) / room))
    }
    body.forEach((l, n) => add(l, len[n] / l.s, !!p.paced))
  } else for (let r = 0; r < rounds; r++) steps.forEach((l) => add(l, k, !!p.paced))
  close.forEach((l) => add(l, 1, false))
  return { cues, total }
}
export const cueAt = (cues: Cue[], t: number): Cue => cues.reduce((now, c) => (c.at <= t + 0.001 ? c : now), cues[0])
/** The breath under a paced line: four seconds in, six out. */
export const phaseAt = (t: number): 'in' | 'out' => (t % 10 < 4 ? 'in' : 'out')
/** Said in whole minutes: a clock that counts seconds is one more thing to watch. */
export const leftWords = (seconds: number) => (seconds < 60 ? 'Less than a minute left' : `${Math.ceil(seconds / 60)} min left`)
