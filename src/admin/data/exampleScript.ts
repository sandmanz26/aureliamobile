/**
 * An example script for sleep chapter 7 (U201, J278), written by us to show the
 * SHAPE of a script. The real one is generated per person by the AI from the
 * chapter prompt; nothing here was produced by a model.
 *
 * Phases, timings, words per phase, music tempo, ducking and images are read
 * from exampleBrief() (mediaFrameworks.ts); the AKPs are the chapter's drivers
 * from sleepChapterPlan(). Only the spoken text and the cue placement are ours.
 *
 * Markup inside a line: `[pause 2s]` is a planned silence, `{slower}` a delivery
 * cue for the voice. Neither is counted as a spoken word.
 */
import { exampleBrief, type BriefSegment } from './mediaFrameworks'
import { sleepChapterPlan } from './sleepChapterPlan'
import { EXAMPLE_CHAPTER } from './mediaFrameworks'

export const EXAMPLE_SCRIPT_LABEL = 'Example written by us to show the shape. The real one is generated per person by the AI from this prompt.'

interface PhaseText { phase: BriefSegment['phase']; akpIds: string[]; lines: string[] }

/** Lead WS-BL-02 Relaxation Routines, support WS-F11 Breathing Techniques, voice WN-PC03, music WM-MM4, image WI-LFT1. */
const TEXT: PhaseText[] = [
  {
    phase: 'arrive',
    akpIds: ['WS-BL-02', 'WN-PC03', 'WI-LFT1'],
    lines: [
      'Hello again. This is your time now, and there is nothing else to do. [pause 2s]',
      'Let your shoulders drop a little, and let the bed take your weight.',
      'You have done this six times already, so your body knows the way. [pause 2s]',
      '{slower} Notice the low lamp, the quiet room, the end of the day.',
    ],
  },
  {
    phase: 'practise',
    akpIds: ['WS-F11', 'WS-BL-02', 'WN-PC03'],
    lines: [
      'Tonight you join two things you already know: a slow routine and an easy breath. [pause 2s]',
      'Breathe in through your nose for four… [pause 1s] and out through your mouth for six, like a long sigh. [pause 3s]',
      'Again. In for four… [pause 1s] and out for six. [pause 3s]',
      'As you breathe out, let your forehead soften. [pause 2s] Then your jaw, your tongue resting low. [pause 2s]',
      'On the next breath out, your shoulders and your arms, heavy and warm. [pause 3s]',
      '{slower} Then your belly, your hips, your legs, all the way down to your feet. [pause 3s]',
      'If a thought arrives, that is fine. Let it pass like a wave on the tide, and come back to the breath. [pause 4s]',
      'Keep this rhythm on your own for a while. In for four, out for six.',
    ],
  },
  {
    phase: 'settle',
    akpIds: ['WS-BL-02', 'WM-MM4'],
    lines: [
      '{slower} You do not need to do anything now. [pause 3s]',
      'Let the breath find its own pace. [pause 4s]',
      'Your body is heavy, the room is dark, and the day is done. [pause 4s]',
      'Each breath out takes you a little deeper, a little closer to sleep. [pause 5s]',
    ],
  },
  {
    phase: 'close',
    akpIds: ['WM-MM4', 'WI-LFT1'],
    lines: ['{softer} Stay here for as long as you like. [pause 3s] Sleep well. Goodnight.'],
  },
]

export type ScriptPart = { kind: 'text'; text: string } | { kind: 'pause'; seconds: number } | { kind: 'cue'; text: string }

/** Splits a line into spoken text, pauses and delivery cues. */
export function parseLine(line: string): ScriptPart[] {
  const out: ScriptPart[] = []
  for (const tok of line.split(/(\[pause \d+s\]|\{[a-z ]+\})/)) {
    const t = tok.trim()
    if (!t) continue
    const p = /^\[pause (\d+)s\]$/.exec(t)
    if (p) out.push({ kind: 'pause', seconds: Number(p[1]) })
    else if (/^\{[a-z ]+\}$/.test(t)) out.push({ kind: 'cue', text: t.slice(1, -1) })
    else out.push({ kind: 'text', text: t })
  }
  return out
}

export const spokenWords = (lines: readonly string[]) =>
  lines.flatMap(parseLine).reduce((n, p) => n + (p.kind === 'text' ? p.text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length : 0), 0)

export interface ScriptAkp { id: string; name: string; role: string }

export interface ScriptPhase {
  phase: BriefSegment['phase']
  startS: number
  endS: number
  /** Words the brief plans for this phase. */
  targetWords: number
  words: number
  musicBpm: number
  duckDb: number
  image: string
  akps: ScriptAkp[]
  lines: string[]
}

export function exampleScript() {
  const b = exampleBrief()
  const drivers = sleepChapterPlan()[EXAMPLE_CHAPTER - 1].drivers
  const akp = (id: string): ScriptAkp => {
    const d = drivers.find((x) => x.id === id)
    return { id, name: d?.name ?? id, role: d?.role ?? '' }
  }
  const phases: ScriptPhase[] = b.timeline.map((seg) => {
    const t = TEXT.find((x) => x.phase === seg.phase)!
    return { phase: seg.phase, startS: seg.startS, endS: seg.endS, targetWords: seg.words, words: spokenWords(t.lines), musicBpm: seg.musicBpm, duckDb: seg.duckDb, image: seg.image ?? '', akps: t.akpIds.map(akp), lines: t.lines }
  })
  return {
    chapter: b.chapterNumber,
    minutes: b.durationS / 60,
    targetWords: Number(b.layers.script.spec.words),
    words: phases.reduce((s, p) => s + p.words, 0),
    tone: String(b.layers.script.spec.tone),
    phases,
    /** Phase names written in TEXT, for the test against the brief. */
    textPhases: TEXT.map((t) => t.phase),
    akpIds: [...new Set(TEXT.flatMap((t) => t.akpIds))],
  }
}

export const PHASE_NAME: Record<BriefSegment['phase'], string> = { arrive: 'Arrive', practise: 'Practise', settle: 'Settle', close: 'Close' }
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
