/**
 * Media production frameworks (U185, J246). The business owner (1 Dec):
 * "This is only building the foundation script.. then we have similar process
 * to build voice, music, image and videos - for a given session in the app …
 * Becomes a big prompt … And then after sending to API suppliers our backend
 * assembling then files into audiobook session". The product owner: set up the
 * AI brain so the framework is there before the backend generates media.
 *
 * So: Voice, Music, Image and Video each get the shape the Script cascade has
 * (sessionBuilder.ts): ordered steps, each with inputs, the AKPs it reads, its
 * output, a quality check, an honest status and the supplier interface. Then
 * ASSEMBLY: the "one big prompt" is a per-chapter Production Brief, fanned out
 * to generic suppliers, whose files the backend assembles into one audiobook
 * chapter, and whose check-in feeds the AKP tournament.
 *
 * AKP counts are computed from the live catalogue (baseAkps, universal fields).
 * A step is "partial" only where AKPs or something in the app already exist;
 * nothing here is "exists": no medium is generated today.
 *
 * Pure, no React. The types are exported for the backend to mirror
 * (docs/FOR-BACKEND.md, "Media production framework (contract draft)").
 */

import { RELEASES } from '../../versions/releases'
import { baseAkps, type Akp } from './akps'
import { chaptersFor, SLEEP_FLIP_ID, type Chapter } from './chapters'
import { MEDIA, type Media } from './costModel'
import type { BuildState } from './sessionBuilder'

/* ================================================================ Types */

/** The four media this file frames; Script is the existing 16-step cascade. */
export type ProducedMedia = Exclude<Media, 'script'>
export const PRODUCED_MEDIA: ProducedMedia[] = ['voice', 'music', 'image', 'video']
export const MEDIA_TITLE: Record<Media, string> = { script: 'Script', voice: 'Voice', music: 'Music', image: 'Image', video: 'Video' }

/** What the framework is making: a wellness session in the app, or Brand marketing. */
export type Purpose = 'wellness' | 'brand'
export const PURPOSE_TEXT: Record<Purpose, string> = { wellness: 'Wellness (product)', brand: 'Brand (marketing)' }

/** Generic supplier kinds. No vendor is part of the contract. */
export type SupplierKind = 'llm' | 'tts' | 'music-generation' | 'image-generation' | 'video-generation'
export const SUPPLIER_OF: Record<Media, SupplierKind> = { script: 'llm', voice: 'tts', music: 'music-generation', image: 'image-generation', video: 'video-generation' }
export const SUPPLIER_TEXT: Record<SupplierKind, { name: string; examples: string }> = {
  llm: { name: 'Language model', examples: 'any LLM with JSON output' },
  tts: { name: 'Text to speech', examples: 'e.g. ElevenLabs, Azure TTS, Google TTS (examples only)' },
  'music-generation': { name: 'Music generation', examples: 'e.g. Suno, Udio, Stable Audio, or a licensed stem library (examples only)' },
  'image-generation': { name: 'Image generation', examples: 'e.g. Imagen, FLUX, DALL·E (examples only)' },
  'video-generation': { name: 'Video generation', examples: 'e.g. Veo, Runway, Kling (examples only)' },
}

export interface MediaStep {
  /** e.g. "voice-2". */
  id: string
  media: ProducedMedia
  n: number
  name: string
  purpose: string
  /** Earlier outputs and context this step reads. */
  inputs: string[]
  /** The AKP layers it reads (the catalogue's `layer`), Wellness and Brand. */
  reads: { wellness: string[]; brand: string[] }
  output: string
  qualityCheck: string
  /** What exists today beyond AKPs, if anything. */
  today?: string
  missing: string
  /** True for the step that calls the supplier. */
  callsSupplier?: boolean
}

export interface MediaStepView extends MediaStep {
  /** AKPs in the catalogue for this purpose that this step reads. */
  akps: number
  state: BuildState
}

export interface MediaFramework {
  media: ProducedMedia
  purpose: Purpose
  title: string
  plain: string
  supplier: SupplierKind
  steps: MediaStepView[]
}

/* ============================================================ Frameworks */

const W_VOICE = { persona: ['Persona', 'Preset', 'Gender and age presentation', 'Language and accent', 'Timbre', 'Warmth'] }

const STEPS: Omit<MediaStep, 'id'>[] = [
  /* ---- Voice */
  {
    media: 'voice', n: 1, name: 'Voice persona and casting',
    purpose: 'Choose who speaks: persona, gender and age presentation, accent, timbre and warmth that fit the person and the StateFlip.',
    inputs: ['Script step 15 (voices)', 'Person context (language, preferences)', 'StateFlip step X / Y / Z'],
    reads: { wellness: W_VOICE.persona, brand: ['Persona voices', 'Brand Archetypes'] },
    output: 'A voice casting card: persona, voice id class, language, warmth', qualityCheck: 'Same voice across the chapters of one journey unless the person changes it',
    today: 'The app’s “Change this session” offers a voice bite; voice AKPs exist.', missing: 'A casting rule from person and step to voice, and a voice catalogue with ids.',
  },
  {
    media: 'voice', n: 2, name: 'Prosody and pacing',
    purpose: 'Set words a minute, pitch and intonation, and volume per phase: slower and lower towards sleep.',
    inputs: ['Script text with phases', 'Chapter minutes', 'Causal layer (mood, habit, skill)'],
    reads: { wellness: ['Pace', 'Pitch and intonation', 'Prosody style', 'Volume and dynamics', 'Delivery structure'], brand: [] },
    output: 'Pace curve (words a minute per phase) and prosody marks', qualityCheck: 'Spoken length within ±5% of the time budget',
    missing: 'The pace curve rule per phase and layer.',
  },
  {
    media: 'voice', n: 3, name: 'Pauses and silence map',
    purpose: 'Place breaths and silences: where the listener practises, the voice stops.',
    inputs: ['Script outline (bars and elements, step 8)', 'Technique timing (e.g. breath counts)'],
    reads: { wellness: ['Pause', 'Breath'], brand: [] },
    output: 'A silence map: [start s, length s, reason]', qualityCheck: 'Total silence matches the technique; no pause over 20 s without a cue',
    missing: 'Technique timings as data (Path step 6) to derive the pauses from.',
  },
  {
    media: 'voice', n: 4, name: 'Pronunciation and emphasis',
    purpose: 'Mark the words to stress, names and terms to pronounce, as SSML-like marks.',
    inputs: ['Script text', 'Language and accent of step 1'],
    reads: { wellness: ['TTS control'], brand: [] },
    output: 'Marked-up script (emphasis, phonemes, breaks)', qualityCheck: 'Every mark is valid for the supplier; a lexicon covers product words',
    missing: 'A pronunciation lexicon and the mark-up format.',
  },
  {
    media: 'voice', n: 5, name: 'TTS render spec',
    purpose: 'Turn the above into one supplier request: text with marks, voice, speed, format.',
    inputs: ['Steps 1–4', 'Cost model voice price'],
    reads: { wellness: [], brand: [] },
    output: 'TTS request (generic) and the returned voice track', qualityCheck: 'Format 48 kHz mono, loudness −19 LUFS (spoken word)',
    today: 'The cost model prices TTS per character (Cost report).', missing: 'The request builder and a supplier adapter.', callsSupplier: true,
  },
  {
    media: 'voice', n: 6, name: 'Voice QA',
    purpose: 'Check the returned audio before anyone hears it.',
    inputs: ['Voice track', 'Script text', 'Silence map'],
    reads: { wellness: [], brand: [] },
    output: 'Pass, or a retry with the reason', qualityCheck: 'Speech-to-text matches the script (word error rate under 3%), length, clipping, silence where planned',
    missing: 'All of it.',
  },
  /* ---- Music */
  {
    media: 'music', n: 1, name: 'Musical outcome',
    purpose: 'Say what the music must do for this chapter: lower arousal, hold focus, lift mood.',
    inputs: ['StateFlip step X / Y / Z', 'Causal layer', 'Person context (music liked or disliked)'],
    reads: { wellness: ['Musical Outcomes', 'Musical Emotions & States', 'Musical Mechanisms'], brand: ['Brand Styles & Tones'] },
    output: 'Music outcome and the mechanism it relies on', qualityCheck: 'One outcome per chapter, tied to the step',
    missing: 'The rule from step and layer to musical outcome.',
  },
  {
    media: 'music', n: 2, name: 'Tempo, key and arc',
    purpose: 'Match tempo, key and an energy arc to the chapter’s phases: settle, practise, close.',
    inputs: ['Script phases and their seconds', 'Chapter minutes', 'Pace curve (voice step 2)'],
    reads: { wellness: ['Compositional Methods', 'Compositional Frameworks', 'Musical Techniques'], brand: [] },
    output: 'Tempo curve (BPM per phase), key, arc', qualityCheck: 'Tempo never rises in a sleep chapter; arc ends with the voice',
    missing: 'Phase-to-tempo table.',
  },
  {
    media: 'music', n: 3, name: 'Instrumentation and texture',
    purpose: 'Choose instruments, harmony, sonic environment and persona.',
    inputs: ['Musical outcome', 'Voice timbre (so music does not mask it)'],
    reads: { wellness: ['Rhythm, Instrumentation, Harmony', 'Sonic Environments', 'Sonic Personas (Archetypes)', 'Sonic Styles & Tones'], brand: [] },
    output: 'Instrumentation and texture brief', qualityCheck: 'No instrument in the voice’s main band (about 1–4 kHz) above the duck level',
    missing: 'A rule that checks music against the voice.',
  },
  {
    media: 'music', n: 4, name: 'Mix with voice (ducking)',
    purpose: 'Decide how loud the music sits under speech and in the silences.',
    inputs: ['Voice track timings', 'Silence map'],
    reads: { wellness: [], brand: [] },
    output: 'Ducking envelope: −18 dB under speech, −8 dB in silences (draft)', qualityCheck: 'Speech intelligibility; no pumping',
    missing: 'All of it.',
  },
  {
    media: 'music', n: 5, name: 'Music render spec',
    purpose: 'One request for a bed of the chapter’s length, loopable, without vocals.',
    inputs: ['Steps 1–4', 'Chapter seconds'],
    reads: { wellness: [], brand: [] },
    output: 'Music request (generic) and the returned bed', qualityCheck: 'Length ≥ chapter + 5 s, loop points, licence recorded',
    today: 'The cost model prices music per generation.', missing: 'The request builder, a licence record per file.', callsSupplier: true,
  },
  {
    media: 'music', n: 6, name: 'Music QA',
    purpose: 'Check the bed against the plan.',
    inputs: ['Music bed', 'Tempo curve'],
    reads: { wellness: [], brand: [] },
    output: 'Pass, or a retry', qualityCheck: 'Measured tempo and loudness within plan, no vocals, no sudden peaks',
    missing: 'All of it.',
  },
  /* ---- Image */
  {
    media: 'image', n: 1, name: 'Visual outcome',
    purpose: 'Say what the picture must make the person feel, and which symbol carries it.',
    inputs: ['StateFlip step', 'Script theme (Path step 4)', 'Person context'],
    reads: { wellness: ['Visual Outcomes', 'Visual Mechanisms', 'Visual Mood & Symbolism'], brand: ['Emotional aesthetics'] },
    output: 'Visual outcome and symbol', qualityCheck: 'One outcome, consistent with the script’s theme',
    missing: 'The rule from theme to visual outcome.',
  },
  {
    media: 'image', n: 2, name: 'Palette, lighting, framing',
    purpose: 'Fix colour, light, framing and style so the cover and in-chapter images belong together.',
    inputs: ['Visual outcome', 'Brand tokens (the app’s palette)'],
    reads: { wellness: ['Colour palettes', 'Lighting, Framing, Texture, Motion, Symbolism', 'Visual Styles & Tones', 'Visual Archetypes'], brand: [] },
    output: 'A style card: palette, light, framing, style', qualityCheck: 'Contrast leaves room for the title; palette within brand',
    missing: 'A style card format.',
  },
  {
    media: 'image', n: 3, name: 'Composition per phase',
    purpose: 'One image per phase of the chapter (or one cover for audio-only), with environment and subject.',
    inputs: ['Script phases', 'Style card'],
    reads: { wellness: ['Visual Environments', 'Visual Techniques', 'Visual Methods', 'Visual Frameworks'], brand: [] },
    output: 'A shot list: phase → prompt', qualityCheck: 'No faces of real people, no text in the image, no clinical imagery',
    missing: 'All of it.',
  },
  {
    media: 'image', n: 4, name: 'Image render spec',
    purpose: 'Requests with size, aspect and the style card.',
    inputs: ['Shot list', 'Target surfaces (cover 3:4, player 9:16)'],
    reads: { wellness: [], brand: [] },
    output: 'Image requests (generic) and returned images', qualityCheck: 'Sizes per surface; a safety classifier pass',
    today: 'Cards today use Unsplash covers under a token gradient; the cost model prices images.', missing: 'The request builder.', callsSupplier: true,
  },
  {
    media: 'image', n: 5, name: 'Image QA',
    purpose: 'Check every image before it is attached.',
    inputs: ['Images', 'Style card'],
    reads: { wellness: [], brand: [] },
    output: 'Pass, or a retry', qualityCheck: 'Safety, palette distance from the style card, artefacts (hands, text)',
    missing: 'All of it.',
  },
  /* ---- Video */
  {
    media: 'video', n: 1, name: 'Visual narrative',
    purpose: 'Decide whether this chapter has video at all, and what story it shows.',
    inputs: ['Script synopsis', 'StateFlip step', 'Device and setting (bedtime: off)'],
    reads: { wellness: ['Video Outcomes', 'Narrative Dynamics', 'Emotional Tone', 'Cinematic Methods', 'Cinematic Frameworks'], brand: [] },
    output: 'Video yes/no and a narrative line', qualityCheck: 'Sleep chapters are audio-only (the screen keeps people awake)',
    today: 'The MVP is audio-first: video is priced at 0.', missing: 'The yes/no rule beyond sleep.',
  },
  {
    media: 'video', n: 2, name: 'Motion and pacing',
    purpose: 'Sync motion to breath and voice: slow drift on the out-breath, cuts only on phase changes.',
    inputs: ['Silence map', 'Pace curve', 'Breath counts'],
    reads: { wellness: ['Camera, Sound, Aspect, Edits', 'Cinematic Techniques'], brand: ['Real-time adaptive knobs', 'Dynamic Parameters'] },
    output: 'A motion curve per phase', qualityCheck: 'No cut faster than 4 s; motion follows the breath',
    missing: 'All of it.',
  },
  {
    media: 'video', n: 3, name: 'Loops and transitions',
    purpose: 'Short loopable clips per phase and how they join.',
    inputs: ['Shot list (image step 3)', 'Motion curve'],
    reads: { wellness: ['Cinematic Environments', 'Cinematic Styles & Tones', 'Visual Archetypes'], brand: [] },
    output: 'Clip list with loop points and transitions', qualityCheck: 'Seamless loops; transitions on phase boundaries',
    missing: 'All of it.',
  },
  {
    media: 'video', n: 4, name: 'Video render spec',
    purpose: 'Requests per clip: seconds, aspect, start frame (often the phase image).',
    inputs: ['Clip list', 'Images of image step 4'],
    reads: { wellness: [], brand: [] },
    output: 'Video requests (generic) and returned clips', qualityCheck: 'Length, aspect, no flicker',
    today: 'The cost model prices video per second.', missing: 'The request builder.', callsSupplier: true,
  },
  {
    media: 'video', n: 5, name: 'Video QA',
    purpose: 'Check clips before they are attached.',
    inputs: ['Clips'],
    reads: { wellness: [], brand: [] },
    output: 'Pass, or a retry', qualityCheck: 'Safety, flashing-light check (photosensitivity), loop seams',
    missing: 'All of it.',
  },
]

export const MEDIA_PLAIN: Record<ProducedMedia, string> = {
  voice: 'Who speaks the script, how fast, where it pauses, and the TTS request.',
  music: 'What the music does, its tempo arc across the phases, its texture, how it ducks under the voice.',
  image: 'What the picture makes the person feel, its style, a shot per phase, and the image request.',
  video: 'Whether there is video at all, how it moves with the breath, its loops, and the video request.',
}

const BRAND_DIMENSION: Record<ProducedMedia, string> = { voice: 'Voice', music: 'Music', image: 'Image', video: 'Video' }

/** AKPs a step reads: Wellness by media + layer; Brand by its workbook dimension + layer. */
function countFor(list: readonly Akp[], step: MediaStep, purpose: Purpose): number {
  const layers = step.reads[purpose]
  if (!layers.length) return 0
  if (purpose === 'wellness') return list.filter((a) => a.uFunction === 'Wellness' && a.media === step.media && layers.includes(a.layer)).length
  return list.filter((a) => a.uFunction === 'Brand' && a.uDimension === BRAND_DIMENSION[step.media] && layers.includes(a.layer)).length
}

export function mediaFramework(media: ProducedMedia, purpose: Purpose = 'wellness', list: readonly Akp[] = baseAkps()): MediaFramework {
  const steps = STEPS.filter((s) => s.media === media).map((s) => {
    const step = { ...s, id: `${s.media}-${s.n}` }
    const akps = countFor(list, step, purpose)
    const state: BuildState = akps > 0 || step.today ? 'partial' : 'missing'
    return { ...step, akps, state }
  })
  return { media, purpose, title: MEDIA_TITLE[media], plain: MEDIA_PLAIN[media], supplier: SUPPLIER_OF[media], steps }
}

export const mediaFrameworks = (purpose: Purpose = 'wellness') => PRODUCED_MEDIA.map((m) => mediaFramework(m, purpose))

export function frameworkSummary(purpose: Purpose = 'wellness') {
  const steps = mediaFrameworks(purpose).flatMap((f) => f.steps)
  const n = (s: BuildState) => steps.filter((x) => x.state === s).length
  return { steps: steps.length, exists: n('exists'), partial: n('partial'), missing: n('missing'), akps: steps.reduce((t, s) => t + s.akps, 0) }
}

/** The session builder's stages: Meta → Path → Script, and with the flag Voice → Music → Image → Video → Assembly. */
export function builderStages(on: boolean = RELEASES.mediaFrameworks): string[] {
  const base = ['META', 'PATH', 'SCRIPT']
  return on ? [...base, 'VOICE', 'MUSIC', 'IMAGE', 'VIDEO', 'ASSEMBLY'] : base
}

/* ===================================================== Production Brief */

export interface BriefAkp {
  /** Today's id (WS-…, WN-…). */
  id: string
  /** Universal id (WL-TEC-108). */
  uId: string
  name: string
  role: string
}

export interface BriefSegment {
  phase: 'arrive' | 'practise' | 'settle' | 'close'
  startS: number
  endS: number
  /** Words the voice speaks in it (0 = silence). */
  words: number
  wpm: number
  musicBpm: number
  /** Music gain under speech, dB. */
  duckDb: number
  image?: string
}

export interface BriefLayer {
  media: Media
  enabled: boolean
  supplier: SupplierKind
  akps: BriefAkp[]
  spec: Record<string, string | number | boolean>
  costUsd: number
}

export interface ProductionBrief {
  briefVersion: 'pb-0.1'
  purpose: Purpose
  chapterId: string
  stateFlipId: string
  chapterNumber: number
  step: 'X' | 'Y' | 'Z'
  causalLayer: 'mood' | 'habit' | 'skill'
  durationS: number
  listener: { scoreBefore: number; expectedScoreAfter: number; locale: string; context: string }
  layers: Record<Media, BriefLayer>
  timeline: BriefSegment[]
  safety: { contentRules: string[]; stopIf: string[]; ageMin: number }
  cost: { byMedia: Record<Media, number>; totalUsd: number }
  checkIn: { when: string; questionIds: string[] }
  /** The readable "one big prompt" the LLM step expands. */
  prompt: string
}

const WPM = 105

/** Phases of a chapter as shares of its length (draft), with tempo and image per phase. */
const PHASES: { phase: BriefSegment['phase']; share: number; speak: number; bpm: number; image: string }[] = [
  { phase: 'arrive', share: 0.15, speak: 0.85, bpm: 66, image: 'Dim room, warm lamp low in frame' },
  { phase: 'practise', share: 0.5, speak: 0.55, bpm: 60, image: 'Slow tide at dusk, low-key light' },
  { phase: 'settle', share: 0.25, speak: 0.4, bpm: 56, image: 'Moonlit water, almost dark' },
  { phase: 'close', share: 0.1, speak: 0.3, bpm: 52, image: 'Near black, one soft light' },
]

function timelineFor(durationS: number): BriefSegment[] {
  let t = 0
  return PHASES.map((p, i) => {
    const len = i === PHASES.length - 1 ? durationS - t : Math.round(durationS * p.share)
    const seg = { phase: p.phase, startS: t, endS: t + len, words: Math.round((len * p.speak * WPM) / 60), wpm: WPM, musicBpm: p.bpm, duckDb: -18, image: p.image }
    t += len
    return seg
  })
}

function briefAkp(list: readonly Akp[], a: { id: string; name: string; role: string }): BriefAkp {
  const found = list.find((x) => x.id === a.id)
  return { id: a.id, uId: found?.uId ?? a.id, name: a.name, role: a.role }
}

export const SAFETY = {
  contentRules: ['No medical claims or diagnosis', 'No instructions that conflict with a clinician’s', 'Invite, never command; the listener may stop at any time', 'No real people’s faces or voices cloned without consent'],
  stopIf: ['Person reports crisis or self-harm → stop generation and show support resources', 'Supplier safety filter flags output → no retry with the same prompt'],
  ageMin: 18,
}

/** The Production Brief for one chapter, from chapters.ts. */
export function productionBrief(chapter: Chapter, list: readonly Akp[] = baseAkps()): ProductionBrief {
  const durationS = chapter.minutes * 60
  const timeline = timelineFor(durationS)
  const words = timeline.reduce((t, s) => t + s.words, 0)
  const spec: Record<Media, BriefLayer['spec']> = {
    script: { words, wpm: WPM, phases: timeline.length, format: 'plain text with phase markers', tone: 'warm, invitational, second person' },
    voice: { persona: 'calm female, 40s, neutral accent (draft)', wpm: WPM, pitch: 'low', silenceS: timeline.reduce((t, s) => t + (s.endS - s.startS) - Math.round((s.words * 60) / WPM), 0), format: 'wav 48 kHz mono', loudnessLufs: -19 },
    music: { outcome: 'lower arousal', bpmStart: PHASES[0].bpm, bpmEnd: PHASES[PHASES.length - 1].bpm, key: 'D major, drones', instrumentation: 'soft pads, low piano, no percussion', vocals: false, lengthS: durationS + 5, duckUnderSpeechDb: -18, gainInSilenceDb: -8 },
    image: { images: timeline.length, aspect: '3:4 cover, 9:16 player', palette: 'deep blue, warm amber', text: false, faces: false },
    video: { reason: 'audio-first MVP; sleep chapters never have video' },
  }
  const layers = {} as Record<Media, BriefLayer>
  for (const m of MEDIA) {
    const part = chapter.layers[m]
    layers[m] = { media: m, enabled: m !== 'video', supplier: SUPPLIER_OF[m], akps: part.akps.map((a) => briefAkp(list, a)), spec: spec[m], costUsd: part.cost }
  }
  const byMedia = {} as Record<Media, number>
  for (const m of MEDIA) byMedia[m] = layers[m].costUsd
  return {
    briefVersion: 'pb-0.1',
    purpose: 'wellness',
    chapterId: chapter.id,
    stateFlipId: chapter.stateFlipId,
    chapterNumber: chapter.number,
    step: chapter.step,
    causalLayer: chapter.causalLayer,
    durationS,
    listener: { scoreBefore: chapter.scoreBefore, expectedScoreAfter: chapter.scoreAfter, locale: 'en', context: 'Sleep cohort persona; minutes a day and top helper from the person’s profile (synthetic until real accounts)' },
    layers,
    timeline,
    safety: SAFETY,
    cost: { byMedia, totalUsd: MEDIA.reduce((t, m) => t + byMedia[m], 0) },
    checkIn: { when: chapter.checkIn.when, questionIds: chapter.checkIn.questions.map((q) => q.id) },
    prompt: chapter.prompt,
  }
}

export const EXAMPLE_CHAPTER = 7
export const exampleBrief = () => productionBrief(chaptersFor(SLEEP_FLIP_ID)[EXAMPLE_CHAPTER - 1])

/** The brief in plain English, one line per layer (for the page). */
export function briefLines(b: ProductionBrief): { label: string; text: string }[] {
  const akps = (m: Media) => b.layers[m].akps.map((a) => `${a.name} (${a.uId})`).join(', ') || 'none'
  return [
    { label: 'Chapter', text: `${b.chapterId}: ${b.durationS / 60} minutes, step ${b.step}, ${b.causalLayer} layer, score ${b.listener.scoreBefore.toFixed(1)} → ${b.listener.expectedScoreAfter.toFixed(1)} expected.` },
    { label: 'Script', text: `${b.layers.script.spec.words} words at ${WPM} a minute across ${b.timeline.length} phases, built on ${akps('script')}.` },
    { label: 'Voice', text: `${b.layers.voice.spec.persona}, ${b.layers.voice.spec.silenceS} s of planned silence, from ${akps('voice')}.` },
    { label: 'Music', text: `${b.layers.music.spec.bpmStart} → ${b.layers.music.spec.bpmEnd} BPM, ${b.layers.music.spec.instrumentation}, ducked ${b.layers.music.spec.duckUnderSpeechDb} dB under speech, from ${akps('music')}.` },
    { label: 'Image', text: `${b.layers.image.spec.images} images, one per phase, ${b.layers.image.spec.palette}, from ${akps('image')}.` },
    { label: 'Video', text: 'None: audio-first MVP.' },
    { label: 'Cost', text: `$${b.cost.totalUsd.toFixed(4)} for this chapter (same as the Chapters page).` },
  ]
}

/* =================================================== Suppliers and files */

export interface SupplierRequest {
  requestId: string
  briefId: string
  chapterId: string
  media: Media
  supplier: SupplierKind
  /** The layer's spec plus the text or prompt the supplier needs. */
  input: Record<string, unknown>
  idempotencyKey: string
  maxCostUsd: number
}

export interface SupplierResponse {
  requestId: string
  status: 'ok' | 'failed' | 'rejected-by-safety'
  asset?: { assetId: string; url: string; mime: string; durationS?: number; width?: number; height?: number }
  costActualUsd: number
  supplierRef: string
  error?: { code: string; retryable: boolean }
}

export function supplierRequests(b: ProductionBrief): SupplierRequest[] {
  return MEDIA.filter((m) => b.layers[m].enabled).map((m) => ({
    requestId: `${b.chapterId}:${m}`,
    briefId: `PB-${b.chapterId}`,
    chapterId: b.chapterId,
    media: m,
    supplier: b.layers[m].supplier,
    input: { ...b.layers[m].spec, akps: b.layers[m].akps.map((a) => a.uId) },
    idempotencyKey: `${b.chapterId}:${m}:${b.briefVersion}`,
    maxCostUsd: Number((b.layers[m].costUsd * 2).toFixed(4)),
  }))
}

/* ============================================================== Assembly */

export interface TimelineClip {
  track: 'voice' | 'music' | 'visual' | 'markers'
  startS: number
  endS: number
  ref: string
  gainDb?: number
  note?: string
}

/** The audiobook chapter as the backend would assemble it. */
export function assemblyTimeline(b: ProductionBrief): TimelineClip[] {
  const out: TimelineClip[] = []
  for (const s of b.timeline) {
    out.push({ track: 'markers', startS: s.startS, endS: s.startS, ref: s.phase, note: 'chapter marker' })
    out.push({ track: 'voice', startS: s.startS, endS: s.startS + Math.round((s.words * 60) / s.wpm), ref: 'voice-track', note: `${s.words} words` })
    out.push({ track: 'visual', startS: s.startS, endS: s.endS, ref: `image-${s.phase}`, note: s.image })
  }
  out.push({ track: 'music', startS: 0, endS: b.durationS, ref: 'music-bed', gainDb: b.layers.music.spec.duckUnderSpeechDb as number, note: 'ducked under speech, −8 dB in silences, 3 s fade out' })
  return out
}

export interface AssemblyStep { n: number; name: string; detail: string; state: BuildState }

export const ASSEMBLY: AssemblyStep[] = [
  { n: 1, name: 'Production Brief', detail: 'The one big prompt: script + voice + music + image + video specs, timings, safety and cost cap for one chapter, as JSON.', state: 'partial' },
  { n: 2, name: 'Supplier fan-out', detail: 'Script first (LLM); then voice, music and image in parallel; video only if enabled. Each call idempotent, with a cost cap.', state: 'missing' },
  { n: 3, name: 'Returned files', detail: 'Asset ids, durations, actual cost and supplier reference per file; each passes its media QA.', state: 'missing' },
  { n: 4, name: 'Assembly', detail: 'Voice track, music bed with ducking, image/video track and chapter markers mixed to one file (loudness −16 LUFS stereo) plus a manifest.', state: 'missing' },
  { n: 5, name: 'In the app', detail: 'The player streams the chapter and shows the images per marker; offline cache as today’s session audio.', state: 'partial' },
  { n: 6, name: 'Check-in → Analysis → tournament', detail: 'The morning check-in scores the chapter; Analysis credits the AKPs in the brief; the AKP tournament keeps winners and retires losers.', state: 'partial' },
]

export const PIPELINE = ['AKPs', 'Production Brief', 'Suppliers', 'Files', 'Assembly', 'App', 'Check-in', 'Learn'] as const

/* ================================================== Wellness vs Brand */

export const PURPOSE_DIFFERENCES: { aspect: string; wellness: string; brand: string }[] = [
  { aspect: 'What it makes', wellness: 'A chapter of a session in the app (3–8 minutes of audio)', brand: 'Ads and posts for a channel' },
  { aspect: 'AKPs it reads', wellness: 'Wellness AKPs by media (voice, music, image, video layers)', brand: 'Brand AKPs from the Brand & Marketing workbook (Persona voices, Brand Archetypes, Emotional aesthetics, Real-time adaptive knobs)' },
  { aspect: 'Script input', wellness: 'The 16-step Meta → Path → Script cascade', brand: 'The script_to_marketing adaptation pipeline (his “copy paste” sheet)' },
  { aspect: 'Output formats', wellness: 'One mixed audio file + images per phase + manifest', brand: 'Per channel: 9:16 video 15–30 s (Reels, TikTok), 1:1 and 4:5 images (Instagram, Facebook), 16:9 video (YouTube), audio 30 s (podcast ads)' },
  { aspect: 'Video', wellness: 'Off in the MVP; never for sleep', brand: 'The main medium' },
  { aspect: 'Success signal', wellness: 'Morning check-in (sleep score), the StateFlip', brand: 'Funnel metrics (view, click, sign-up), the Buyer StateFlip' },
  { aspect: 'Safety', wellness: 'No medical claims; invitational', brand: 'Advertising rules: no health claims, honest pricing, disclosure' },
]
