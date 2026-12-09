/**
 * Wellness simulator v2: the media and the sound script a simulated person
 * would get, chapter by chapter. Pure and deterministic, read over simulate():
 * the voice, music and image AKPs it picked (AKP 3.0 names), the practice that
 * leads each chapter, the chapter minutes, and an ambience bed borrowed from
 * the session catalogue (src/lib/sessions). Tempos, keys, instrumentation,
 * voice direction and every script line are OUR templates, not AI output: the
 * script is a draft template the backend would hand to the real script model.
 */
import { SESSIONS, type Category, type SessionRecord } from '../../lib/sessions/data'
import { baseAkps } from './akps'
import type { Layer } from './stateFlipSleep'
import { PHASE_LABEL, type Criteria, type Goal, type PickedAkp, type SafetyFlag, type SimResult } from './wellnessSim'

/* ----------------------------------------------------------- Segments */

export type SegmentKind = 'arrival' | 'core' | 'integration' | 'close'
export const SEGMENT_LABEL: Record<SegmentKind, string> = { arrival: 'Arrival', core: 'Core practice', integration: 'Integration', close: 'Close' }

export interface Segment { kind: SegmentKind; start: number; end: number }

/** Shares of a sitting (ours): arrival 15%, integration 15%, close 10%, the core the rest. Rounded to 5 s; the core absorbs the rounding so the parts always sum to the minutes. */
const SHARE: Record<Exclude<SegmentKind, 'core'>, number> = { arrival: 0.15, integration: 0.15, close: 0.1 }
const r5 = (s: number) => Math.max(5, Math.round(s / 5) * 5)

export function segmentsFor(minutes: number): Segment[] {
  const total = Math.round(minutes * 60)
  const a = r5(total * SHARE.arrival)
  const i = r5(total * SHARE.integration)
  const c = r5(total * SHARE.close)
  const core = total - a - i - c
  return [
    { kind: 'arrival', start: 0, end: a },
    { kind: 'core', start: a, end: a + core },
    { kind: 'integration', start: a + core, end: a + core + i },
    { kind: 'close', start: a + core + i, end: total },
  ]
}

export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`

/* -------------------------------------------------------------- Media */

export interface VoiceMix { akp: string; name: string; type: string; tone: string; pace: string; warmth: string }
export interface MusicMix { akp: string; name: string; bpm: [number, number]; key: string; mood: string; instrumentation: string }
export interface AmbienceMix { name: string; detail: string; session: string; sessionTitle: string }
export interface ImageMix { akp: string; name: string; direction: string }

/** Tempo, key and instrumentation per goal (ours, conventional choices for each aim). */
const MUSIC_BY_GOAL: Record<Goal, { bpm: [number, number]; key: string; mood: string; instrumentation: string }> = {
  sleep: { bpm: [50, 60], key: 'D major, low register', mood: 'Drowsy, warm', instrumentation: 'Soft pads, felt piano, low strings' },
  stress: { bpm: [60, 70], key: 'F major', mood: 'Settling, open', instrumentation: 'Warm pads, acoustic guitar, light chimes' },
  anxiety: { bpm: [55, 65], key: 'C major, no minor turns', mood: 'Steady, safe', instrumentation: 'Sustained pads, cello, soft piano' },
  'low-mood': { bpm: [70, 84], key: 'G major', mood: 'Gently lifting', instrumentation: 'Piano, light strings, soft percussion' },
  burnout: { bpm: [56, 66], key: 'E♭ major', mood: 'Restful, unhurried', instrumentation: 'Ambient pads, Rhodes, distant bells' },
  focus: { bpm: [70, 90], key: 'A minor, modal', mood: 'Clear, even', instrumentation: 'Minimal synth pulse, marimba, pads' },
  tension: { bpm: [55, 65], key: 'D major', mood: 'Loosening, warm', instrumentation: 'Singing bowls, pads, low flute' },
  loneliness: { bpm: [66, 80], key: 'B♭ major', mood: 'Companionable, warm', instrumentation: 'Acoustic guitar, piano, hum-like strings' },
  purpose: { bpm: [64, 76], key: 'E major', mood: 'Spacious, hopeful', instrumentation: 'Strings, piano, soft horns' },
}

const GOAL_CATEGORY: Record<Goal, Category> = { sleep: 'Sleep', stress: 'Calm', anxiety: 'Calm', 'low-mood': 'Energy', burnout: 'Calm', focus: 'Meditations', tension: 'Calm', loneliness: 'Meditations', purpose: 'Meditations' }

/** The one audio file the repo bundles: the bed every catalogue session plays over (src/audio/AudioPlayerContext.tsx). */
export const REFERENCE_AUDIO = '/audio/session-bed.wav'

const isGuide = (l: SessionRecord['layers'][number]) => /voice|guid|narrat/i.test(`${l.id} ${l.name}`)

/** A catalogue session in the goal's category whose layers carry a non-voice bed (first in catalogue order; epilepsy skips binaural or flicker beds). */
export function matchSession(goal: Goal, flags: SafetyFlag[]): SessionRecord | undefined {
  const bad = flags.includes('epilepsy') ? /binaural|flicker|strobe|isochron/i : null
  return SESSIONS.find((s) => s.category === GOAL_CATEGORY[goal] && s.layers.some((l) => !isGuide(l) && !(bad && bad.test(`${l.name} ${l.detail}`))))
}

function ambienceFor(c: Criteria): AmbienceMix | null {
  const s = matchSession(c.goal, c.flags)
  if (!s) return null
  const bad = c.flags.includes('epilepsy') ? /binaural|flicker|strobe|isochron/i : null
  const l = s.layers.filter((x) => !isGuide(x) && !(bad && bad.test(`${x.name} ${x.detail}`))).sort((p, q) => q.level - p.level || p.id.localeCompare(q.id))[0]
  return { name: l.name, detail: l.detail, session: s.slug, sessionTitle: s.title }
}

const SOFT: SafetyFlag[] = ['trauma', 'bereavement']

function voiceFor(a: PickedAkp | undefined, c: Criteria, layer: Layer): VoiceMix {
  const n = a?.name ?? 'Default narrator'
  const type = /baritone|male|low/i.test(n) ? 'Low, baritone range' : /lullaby|sing/i.test(n) ? 'Soft, sung-spoken' : /bright|crisp/i.test(n) ? 'Clear, mid range' : 'Warm, mid range'
  const slow = c.severity === 'severe' || c.goal === 'sleep' || c.flags.includes('bereavement')
  const pace = `${slow ? 'Slow, about 100–110' : layer === 'skill' ? 'Even, about 125–135' : 'Unhurried, about 115–125'} words a minute`
  const warmth = c.flags.some((f) => SOFT.includes(f)) || c.goal === 'low-mood' ? 'High: compassion first, never instructive' : 'Medium-high: kind and plain'
  return { akp: a?.id ?? '—', name: n, type, tone: a ? a.name.toLowerCase() : 'calm', pace, warmth }
}

function musicFor(a: PickedAkp | undefined, c: Criteria, layer: Layer): MusicMix {
  const g = MUSIC_BY_GOAL[c.goal]
  const named = a?.name.match(/(\d{2,3})\s*BPM/i)
  const lift = layer === 'skill' ? 4 : 0
  const bpm: [number, number] = named ? [Number(named[1]) - 4, Number(named[1]) + 4] : [g.bpm[0] + lift, g.bpm[1] + lift]
  return { akp: a?.id ?? '—', name: a?.name ?? 'Default bed', bpm, key: g.key, mood: g.mood, instrumentation: g.instrumentation }
}

function imageFor(a: PickedAkp | undefined, c: Criteria): ImageMix {
  const still = c.flags.includes('epilepsy')
  return { akp: a?.id ?? '—', name: a?.name ?? 'Default cover', direction: `${a?.name ?? 'Soft gradient'}; ${still ? 'a still image, no motion or flicker' : 'a slow drift, under 2% movement a second'}, warm low-contrast palette` }
}

/* ------------------------------------------------------------- Script */

export type LineKind = 'say' | 'pause' | 'breath' | 'music' | 'ambience' | 'visual' | 'direction'

export interface ScriptLine { at: number; segment: SegmentKind; kind: LineKind; text: string }

interface Draft { kind: LineKind; text: string; /** Flags that remove this line. */ not?: SafetyFlag[]; /** Only when one of these flags is set. */ only?: SafetyFlag[] }

const HOLDERS: SafetyFlag[] = ['asthma', 'pregnancy', 'heart']

/** Cleans an AKP description into a phrase: drops the "Family (media): " prefix and the "(A → B, frame x-y)" tail. */
export function practicePhrase(name: string, description: string): string {
  const d = description.replace(/\s*\([^)]*(→|frame)[^)]*\)\s*/g, '').replace(/^[^:]{0,80}\):\s*/, '').replace(/^[A-Z][^:]{0,40}:\s*/, '').trim().replace(/\.$/, '')
  if (!d || d.toLowerCase() === name.toLowerCase()) return name.toLowerCase()
  return d.charAt(0).toLowerCase() + d.slice(1)
}

const CORE_BY_MODALITY: Record<Criteria['modality'], Draft[]> = {
  audio: [
    { kind: 'say', text: 'Just listen. Let the sound do the work; there is nothing to get right.' },
    { kind: 'pause', text: '[pause 8s]' },
    { kind: 'say', text: 'If your mind wanders, that is fine. Come back to the sound, as often as you need.' },
  ],
  breath: [
    { kind: 'breath', text: 'Breathe in through the nose for four… and out slowly for six.', not: ['asthma'] },
    { kind: 'breath', text: 'Breathe in for four… hold for four… and let it go for six.', not: HOLDERS },
    { kind: 'breath', text: 'Let your breath move on its own. Just notice it; there is nothing to change.', only: ['asthma'] },
    { kind: 'pause', text: '[pause 6s]' },
  ],
  movement: [
    { kind: 'say', text: 'Let your shoulders lift a little as you breathe in, and drop as you breathe out.' },
    { kind: 'say', text: 'Roll your neck slowly, only as far as is comfortable.' },
    { kind: 'pause', text: '[pause 5s]' },
  ],
  journaling: [
    { kind: 'say', text: 'If you have something to write with, note one word for how you feel right now.' },
    { kind: 'pause', text: '[pause 10s]' },
    { kind: 'say', text: 'Now one small thing that went all right today. A few words are enough.' },
  ],
}

function drafts(c: Criteria, ch: { minutes: number; layer: Layer; lead: string; phrase: string; good: string; amb: AmbienceMix | null; img: ImageMix; mus: MusicMix }): Record<SegmentKind, Draft[]> {
  const slow = c.severity === 'severe' ? 'Slow, ' : ''
  return {
    arrival: [
      { kind: 'music', text: `[music fade in: ${ch.mus.name}, ${ch.mus.bpm[0]}–${ch.mus.bpm[1]} BPM, ${ch.mus.mood.toLowerCase()}]` },
      ...(ch.amb ? [{ kind: 'ambience' as const, text: `[ambience fade in: ${ch.amb.name}, ${ch.amb.detail}]` }] : []),
      { kind: 'visual', text: `[visual: ${ch.img.name}]` },
      { kind: 'direction', text: `(voice: ${slow}warm, unhurried; let each sentence land)` },
      { kind: 'say', text: 'Welcome. Find a position that feels comfortable for you.' },
      { kind: 'say', text: 'Let your eyes close, or rest them on one spot.', not: ['trauma'] },
      { kind: 'say', text: 'Keep your eyes open if you like. Notice your feet on the floor, and three things you can see.', only: ['trauma'] },
      { kind: 'pause', text: '[pause 5s]' },
      { kind: 'say', text: `Today we are moving, gently, toward ${ch.good.toLowerCase()}.` },
    ],
    core: [
      { kind: 'direction', text: `(voice: ${slow}low and steady for the practice)` },
      { kind: 'say', text: `This is ${ch.lead.toLowerCase()}: ${ch.phrase}.` },
      ...CORE_BY_MODALITY[c.modality],
      { kind: 'say', text: 'Scan slowly from the top of your head down to your toes, and stay with whatever you find.', not: ['trauma'] },
      { kind: 'say', text: 'You are in charge here. You can stop, open your eyes or move at any moment.', only: ['trauma'] },
      { kind: 'breath', text: 'Take a deep breath in… hold it at the top… and release.', not: HOLDERS },
      { kind: 'breath', text: 'Breathe however feels easy. Nothing to hold, nothing to push.', only: HOLDERS },
      { kind: 'pause', text: c.severity === 'severe' ? '[pause 12s]' : '[pause 8s]' },
      { kind: 'say', text: 'Whatever is here is allowed to be here. There is no problem to fix.', only: ['bereavement'] },
      { kind: 'say', text: 'Stay with this a little longer, in your own way.' },
    ],
    integration: [
      { kind: 'direction', text: '(voice: a touch brighter, still slow)' },
      { kind: 'say', text: 'Notice how you feel now, compared with when we began. Any change counts.' },
      { kind: 'pause', text: '[pause 5s]' },
      { kind: 'say', text: ch.layer === 'mood' ? 'You can come back to this whenever you need it.' : ch.layer === 'habit' ? 'Tomorrow we will do this again; doing it twice is how it becomes yours.' : 'This is now a skill you carry. Try it once on your own this week.' },
    ],
    close: [
      { kind: 'say', text: c.goal === 'sleep' ? 'Let the sound carry you on. There is nothing more to do tonight.' : 'When you are ready, come back to the room, at your own pace.' },
      { kind: 'say', text: 'Wiggle your fingers and toes, and look around you.', only: ['trauma'] },
      { kind: 'music', text: '[music fade out]' },
      ...(ch.amb ? [{ kind: 'ambience' as const, text: '[ambience fade out last]' }] : []),
    ],
  }
}

const allowed = (d: Draft, flags: SafetyFlag[]) => !(d.not ?? []).some((f) => flags.includes(f)) && (!d.only || d.only.some((f) => flags.includes(f)))

/* ------------------------------------------------------------ Lanes */

export type LaneKind = 'voice' | 'music' | 'ambience' | 'visual'
export interface LaneBlock { start: number; end: number; label: string; level: 'fade-in' | 'full' | 'low' | 'fade-out' }
export interface Lane { kind: LaneKind; blocks: LaneBlock[] }

function lanesFor(seg: Segment[], mus: MusicMix, amb: AmbienceMix | null, img: ImageMix): Lane[] {
  const [a, core, i, cl] = seg
  const total = cl.end
  return [
    { kind: 'voice', blocks: seg.map((s) => ({ start: s.start, end: s.kind === 'close' ? Math.max(s.start, s.end - Math.min(15, s.end - s.start)) : s.end, label: SEGMENT_LABEL[s.kind], level: s.kind === 'core' ? 'low' : 'full' })) },
    { kind: 'music', blocks: [{ start: a.start, end: a.end, label: 'Fade in', level: 'fade-in' }, { start: core.start, end: i.end, label: `${mus.bpm[0]}–${mus.bpm[1]} BPM`, level: 'full' }, { start: cl.start, end: total, label: 'Fade out', level: 'fade-out' }] },
    { kind: 'ambience', blocks: amb ? [{ start: 0, end: core.start, label: 'Fade in', level: 'fade-in' }, { start: core.start, end: total, label: amb.name, level: 'low' }] : [] },
    { kind: 'visual', blocks: [{ start: 0, end: total, label: img.name, level: 'full' }] },
  ]
}

/* ----------------------------------------------------------- Chapter */

export interface ChapterMedia {
  chapter: number
  minutes: number
  layer: Layer
  practice: { id: string; name: string; phrase: string }
  voice: VoiceMix
  music: MusicMix
  ambience: AmbienceMix | null
  image: ImageMix
  segments: Segment[]
  lanes: Lane[]
  script: ScriptLine[]
  /** Template lines left out for a safety flag, so the page can say what was removed. */
  removed: string[]
}

export interface MediaSim {
  flip: string
  title: string
  chapters: ChapterMedia[]
  reference: { src: string; session: string; title: string } | null
}

let DESC: Map<string, string> | undefined
const descOf = (legacy: string) => (DESC ??= new Map(baseAkps().map((a) => [a.id, a.description]))).get(legacy) ?? ''

/** Media and a draft script for every chapter of the first StateFlip. */
export function simulateMedia(r: SimResult, flipIndex = 0): MediaSim {
  const c = r.criteria
  const plan = r.plans[flipIndex]
  const picks = r.picks[flipIndex].picked
  const by = (s: PickedAkp['slot']) => picks.find((p) => p.slot === s)
  const amb = ambienceFor(c)
  const session = matchSession(c.goal, c.flags)
  const chapters = plan.chapters.map((ch): ChapterMedia => {
    const lead = picks.find((p) => p.id === ch.lead.id || p.name === ch.lead.name)
    const phrase = practicePhrase(ch.lead.name, lead ? descOf(lead.legacyId) : '')
    const voice = voiceFor(by('voice'), c, ch.layer)
    const music = musicFor(by('music'), c, ch.layer)
    const image = imageFor(by('image'), c)
    const segments = segmentsFor(ch.minutes)
    const d = drafts(c, { minutes: ch.minutes, layer: ch.layer, lead: ch.lead.name, phrase, good: r.flips[flipIndex].good, amb, img: image, mus: music })
    const script: ScriptLine[] = []
    const removed: string[] = []
    for (const s of segments) {
      const keep = d[s.kind].filter((x) => {
        const ok = allowed(x, c.flags)
        if (!ok && x.not) removed.push(x.text)
        return ok
      })
      const step = (s.end - s.start) / keep.length
      keep.forEach((x, k) => script.push({ at: Math.round(s.start + k * step), segment: s.kind, kind: x.kind, text: x.text }))
    }
    return { chapter: ch.chapter, minutes: ch.minutes, layer: ch.layer, practice: { id: ch.lead.id, name: ch.lead.name, phrase }, voice, music, ambience: amb, image, segments, lanes: lanesFor(segments, music, amb, image), script, removed }
  })
  return { flip: plan.flip, title: plan.title, chapters, reference: session ? { src: REFERENCE_AUDIO, session: session.slug, title: session.title } : null }
}

/* ------------------------------------------------------------- Export */

export function scriptText(m: ChapterMedia, c: Criteria, flipTitle: string): string {
  const out = [
    'DRAFT TEMPLATE SCRIPT: built from AKP names and fixed templates, not final AI-generated content.',
    `${flipTitle} · Chapter ${m.chapter} · ${PHASE_LABEL[m.layer]} · ${m.minutes} min`,
    `Criteria: goal ${c.goal}, ${c.severity}, ${c.minutes} min a day, ${c.modality}${c.flags.length ? `, flags: ${c.flags.join(', ')}` : ''}`,
    `Practice: ${m.practice.name} (${m.practice.id})`,
    `Voice: ${m.voice.name} · ${m.voice.type} · ${m.voice.pace} · warmth ${m.voice.warmth}`,
    `Music: ${m.music.name} · ${m.music.bpm[0]}–${m.music.bpm[1]} BPM · ${m.music.key} · ${m.music.instrumentation}`,
    `Ambience: ${m.ambience ? `${m.ambience.name} (from "${m.ambience.sessionTitle}")` : 'none'}`,
    `Image: ${m.image.direction}`,
    '',
  ]
  for (const s of m.segments) {
    out.push(`${mmss(s.start)}–${mmss(s.end)} ${SEGMENT_LABEL[s.kind]}`)
    for (const l of m.script.filter((x) => x.segment === s.kind)) out.push(`  ${mmss(l.at)}  ${l.text}`)
    out.push('')
  }
  if (m.removed.length) out.push(`Removed for safety flags: ${m.removed.length} template line(s).`)
  return out.join('\n')
}
