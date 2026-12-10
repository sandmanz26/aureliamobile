/**
 * AI speed and quality (A32, O25): can one session be generated in 30–60 s at
 * "Spotify-level" quality, and what does it cost? Pure, deterministic, no React.
 *
 * The generation pipeline per session is a small graph:
 *   brief → script → voice ┐
 *   brief → music ─────────┴→ mix ┐
 *   brief → image ────────────────┴→ deliver
 * Steps run in parallel where nothing waits on them. Session time is the
 * critical path. P50 adds the step medians along it; P95 adds the medians plus
 * the root of the summed squared tails (independent steps, our approximation).
 *
 * Suppliers are the API Hub's (costModel.ts SUPPLIERS, never copied) and cost
 * per session is the API Hub's `mediaCostWith` (10-minute chapter, Balanced
 * personalisation). Latencies: a few are vendor claims (cited, `source`); the
 * rest are our assumptions (`label: 'assumption'`). Nothing calls a supplier.
 * Research note: docs/research/ai-speed-quality.md.
 */
import { SUPPLIERS, type Media } from './costModel'
import { mediaCostWith } from './apiHub'

export const TARGET_SECONDS: [number, number] = [30, 60]

export type StepId = 'brief' | 'script' | 'voice' | 'music' | 'image' | 'video' | 'mix' | 'deliver'
export interface StepDef { id: StepId; name: string; what: string; after: StepId[]; media?: Media }

export const STEPS: StepDef[] = [
  { id: 'brief', name: 'Brief', what: 'Read the check-in, pick the StateFlip chapter and its AKPs, build the one production prompt.', after: [] },
  { id: 'script', name: 'Script', what: 'The LLM writes the chapter script (about 1,300 words, 1,800 tokens for 10 minutes).', after: ['brief'], media: 'script' },
  { id: 'voice', name: 'Voice', what: 'Text to speech, in about eight chunks rendered in parallel.', after: ['script'], media: 'voice' },
  { id: 'music', name: 'Music', what: 'The music bed: a pre-generated bed from the cache, or a new generation.', after: ['brief'], media: 'music' },
  { id: 'image', name: 'Image', what: 'The cover image for the chapter.', after: ['brief'], media: 'image' },
  { id: 'video', name: 'Video', what: 'An optional short loop; off by default (audio-first).', after: ['brief'], media: 'video' },
  { id: 'mix', name: 'Mix', what: 'Duck the music under the voice, fades, loudness to target, encode.', after: ['voice', 'music'] },
  { id: 'deliver', name: 'Deliver', what: 'Store, sign the URL, push to the phone.', after: ['mix', 'image', 'video'] },
]

export type LatencyLabel = 'vendor-claim' | 'assumption'
export interface Latency { p50: number; p95: number; label: LatencyLabel; note: string; source?: string }

/** Per supplier (API Hub ids) and per in-house step: seconds for one 10-minute session. */
export const LATENCY: Record<string, Latency> = {
  // In-house steps
  brief: { p50: 1, p95: 2.5, label: 'assumption', note: 'AKP selection is local; one short analysis call.' },
  mix: { p50: 3, p95: 6, label: 'assumption', note: 'Server-side mix and loudness pass on 10 minutes of audio.' },
  deliver: { p50: 1, p95: 3, label: 'assumption', note: 'Upload to storage and a signed URL.' },
  // Script: ~1,800 output tokens at the tier's assumed throughput
  'haiku-5.5': { p50: 12, p95: 20, label: 'assumption', note: 'Small tier, about 150 tokens a second.' },
  'sonnet-5': { p50: 22, p95: 38, label: 'assumption', note: 'Mid tier, about 80 tokens a second.' },
  'opus-5.5': { p50: 36, p95: 60, label: 'assumption', note: 'Large tier, about 50 tokens a second.' },
  // Voice: 10 minutes of speech in parallel chunks
  'tts-1': { p50: 8, p95: 16, label: 'assumption', note: 'Parallel chunks; real-time-optimised model.' },
  'tts-1-hd': { p50: 12, p95: 24, label: 'assumption', note: 'HD model is slower than tts-1.' },
  'eleven-flash': { p50: 6, p95: 12, label: 'vendor-claim', note: 'About 75 ms model inference to first audio (vendor, inference only, excludes network); full render in parallel chunks is our assumption.', source: 'https://elevenlabs.io/blog/meet-flash' },
  'eleven-v3': { p50: 16, p95: 32, label: 'assumption', note: 'Expressive model: higher latency than Flash.' },
  'google-chirp': { p50: 9, p95: 18, label: 'assumption', note: 'Parallel chunks.' },
  // Music
  'music-library': { p50: 0.3, p95: 0.8, label: 'assumption', note: 'A cached, licensed bed: a lookup, not a generation.' },
  'stable-audio': { p50: 4, p95: 10, label: 'vendor-claim', note: 'Vendor: up to 3 minutes in under 2 s on an H100 (no independent benchmark); queue and network added by us.', source: 'https://stability.ai/news/stability-ai-introduces-stable-audio-25-the-first-audio-model-built-for-enterprise-sound-production-at-scale' },
  'eleven-music': { p50: 20, p95: 45, label: 'assumption', note: 'Full-length song model; slower than a bed.' },
  // Image
  'flux-dev': { p50: 4, p95: 8, label: 'assumption', note: 'Hosted inference.' },
  'flux-pro': { p50: 5, p95: 10, label: 'assumption', note: 'Hosted inference.' },
  'nano-banana-2': { p50: 6, p95: 12, label: 'assumption', note: 'Hosted inference.' },
  'nano-banana-pro': { p50: 12, p95: 25, label: 'assumption', note: 'Higher-quality tier, slower.' },
  'gpt-image-2': { p50: 15, p95: 35, label: 'assumption', note: 'Slower than FLUX (the API Hub lists it as a con).' },
  // Video
  'none-video': { p50: 0, p95: 0, label: 'assumption', note: 'No video.' },
  'omni-video': { p50: 45, p95: 90, label: 'assumption', note: 'A 10 s clip; would break the budget on its own.' },
}

export type Choice = Record<Media, string>
export interface Strategy {
  /** Play the first segment while the rest renders. */
  streamFirst: boolean
  /** Share of sessions whose music bed is already cached for this AKP combination. */
  bedCacheHit: number
  /** Share of sessions whose whole render is cached (same AKP combination and inserts). */
  sessionCacheHit: number
}

export interface Preset { id: 'fast' | 'balanced' | 'premium'; name: string; line: string; choice: Choice; strategy: Strategy }

export const PRESETS: Preset[] = [
  {
    id: 'fast', name: 'Fast (recommended)', line: 'Small LLM tier, low-latency voice, cached beds, fast image, no video; first segment streamed.',
    choice: { script: 'haiku-5.5', voice: 'eleven-flash', music: 'music-library', image: 'flux-dev', video: 'none-video' },
    strategy: { streamFirst: true, bedCacheHit: 1, sessionCacheHit: 0.2 },
  },
  {
    id: 'balanced', name: 'Balanced', line: 'Mid LLM tier, low-latency voice, generated music with beds cached by AKP combination, better image.',
    choice: { script: 'sonnet-5', voice: 'eleven-flash', music: 'stable-audio', image: 'flux-pro', video: 'none-video' },
    strategy: { streamFirst: true, bedCacheHit: 0.6, sessionCacheHit: 0.1 },
  },
  {
    id: 'premium', name: 'Premium, no cache', line: 'Large LLM tier, expressive voice, full music generation, top image; everything made fresh.',
    choice: { script: 'opus-5.5', voice: 'eleven-v3', music: 'eleven-music', image: 'nano-banana-pro', video: 'none-video' },
    strategy: { streamFirst: false, bedCacheHit: 0, sessionCacheHit: 0 },
  },
]

export interface StepTime { id: StepId; name: string; supplier?: string; supplierName?: string; p50: number; p95: number; start: number; end: number; critical: boolean; label: LatencyLabel }

/** Latency of one step under a choice and strategy (expected over cache hits). */
export function stepLatency(id: StepId, choice: Choice, s: Strategy): Latency & { supplier?: string } {
  const def = STEPS.find((x) => x.id === id)!
  if (!def.media) return LATENCY[id]
  const sup = choice[def.media]
  const l = LATENCY[sup]
  if (id === 'music' && sup !== 'music-library' && s.bedCacheHit > 0) {
    const hit = LATENCY['music-library']
    return { ...l, supplier: sup, p50: s.bedCacheHit * hit.p50 + (1 - s.bedCacheHit) * l.p50, p95: s.bedCacheHit >= 0.95 ? hit.p95 : l.p95 }
  }
  return { ...l, supplier: sup }
}

const r1 = (x: number) => Math.round(x * 10) / 10

/** Earliest start / end per step at P50, and the critical path back from deliver. */
export function schedule(choice: Choice, s: Strategy): StepTime[] {
  const end = new Map<StepId, number>()
  const out: StepTime[] = []
  for (const st of STEPS) {
    const l = stepLatency(st.id, choice, s)
    const start = Math.max(0, ...st.after.map((a) => end.get(a)!))
    end.set(st.id, start + l.p50)
    const sup = l.supplier ? SUPPLIERS.find((x) => x.id === l.supplier) : undefined
    out.push({ id: st.id, name: st.name, supplier: l.supplier, supplierName: sup?.name, p50: l.p50, p95: l.p95, start, end: start + l.p50, critical: false, label: l.label })
  }
  // Walk back the critical path.
  let cur: StepId | undefined = 'deliver'
  while (cur) {
    const t = out.find((x) => x.id === cur)!
    t.critical = true
    const def = STEPS.find((x) => x.id === cur)!
    cur = def.after.length ? def.after.reduce((a, b) => (end.get(a)! >= end.get(b)! ? a : b)) : undefined
  }
  return out
}

/** Standard normal CDF (Abramowitz–Stegun 7.1.26). */
export function phi(z: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2)
  return z >= 0 ? (1 + y) / 2 : (1 - y) / 2
}

export interface Budget {
  steps: StepTime[]
  /** Full session ready, fresh render. */
  p50: number
  p95: number
  /** Expected over whole-session cache hits. */
  expectedP50: number
  /** Time to the first audio the person hears (streamed first segment), or the full time when not streamed. */
  firstAudioP50: number
  firstAudioP95: number
  /** Share of fresh renders past the 60 s ceiling: these get the fallback. */
  overBudget: number
  /** Share of all sessions that take the fallback path (cache hits never do). */
  fallbackShare: number
  verdict: 'within' | 'tight' | 'over'
  costPerSession: number
  costByMedia: Record<Media, number>
}

/** First segment: brief + the script's first ~200 tokens + the voice's first chunk + a first-chunk mix. */
function firstAudio(choice: Choice, s: Strategy, full: { p50: number; p95: number }): { p50: number; p95: number } {
  if (!s.streamFirst) return full
  const b = LATENCY.brief
  const sc = LATENCY[choice.script]
  const v = LATENCY[choice.voice]
  const parts = [
    { p50: b.p50, p95: b.p95 },
    { p50: sc.p50 * 0.12, p95: sc.p95 * 0.12 },
    { p50: v.p50 / 8, p95: v.p95 / 8 },
    { p50: 0.5, p95: 1 },
  ]
  const p50 = parts.reduce((t, p) => t + p.p50, 0)
  return { p50: r1(p50), p95: r1(p50 + Math.sqrt(parts.reduce((t, p) => t + (p.p95 - p.p50) ** 2, 0))) }
}

export function budget(choice: Choice, s: Strategy): Budget {
  const steps = schedule(choice, s)
  const crit = steps.filter((x) => x.critical)
  const p50 = crit.reduce((t, x) => t + x.p50, 0)
  const tail = Math.sqrt(crit.reduce((t, x) => t + (x.p95 - x.p50) ** 2, 0))
  const p95 = p50 + tail
  const sigma = tail / 1.645 || 1e-9
  const overBudget = 1 - phi((TARGET_SECONDS[1] - p50) / sigma)
  const deliverOnly = LATENCY.deliver.p50
  const fa = firstAudio(choice, s, { p50, p95 })
  const costByMedia = {} as Record<Media, number>
  for (const m of Object.keys(choice) as Media[]) costByMedia[m] = mediaCostWith(m, choice[m])
  const costPerSession = Object.values(costByMedia).reduce((t, x) => t + x, 0) * (1 - s.sessionCacheHit)
  return {
    steps,
    p50: r1(p50),
    p95: r1(p95),
    expectedP50: r1(s.sessionCacheHit * deliverOnly + (1 - s.sessionCacheHit) * p50),
    firstAudioP50: fa.p50,
    firstAudioP95: fa.p95,
    overBudget,
    fallbackShare: overBudget * (1 - s.sessionCacheHit),
    verdict: p95 <= TARGET_SECONDS[1] ? 'within' : p50 <= TARGET_SECONDS[1] ? 'tight' : 'over',
    costPerSession,
    costByMedia,
  }
}

export const presetBudget = (id: Preset['id']) => {
  const p = PRESETS.find((x) => x.id === id)!
  return budget(p.choice, p.strategy)
}

/** The fastest supplier (by P50) of each media, with its cost: "which supplier fits each step". */
export function supplierFit(): { media: Media; rows: { id: string; name: string; p50: number; p95: number; cost: number; label: LatencyLabel }[] }[] {
  const media: Media[] = ['script', 'voice', 'music', 'image', 'video']
  return media.map((m) => ({
    media: m,
    rows: SUPPLIERS.filter((s) => s.media === m)
      .map((s) => ({ id: s.id, name: s.name, p50: LATENCY[s.id].p50, p95: LATENCY[s.id].p95, cost: mediaCostWith(m, s.id), label: LATENCY[s.id].label }))
      .sort((a, b) => a.p50 - b.p50 || a.cost - b.cost),
  }))
}

/* ================================================= Quality bars ("Spotify-level") */

export interface Bar { id: string; area: string; bar: string; why: string; source?: string }

export const QUALITY_BARS: Bar[] = [
  { id: 'lufs', area: 'Loudness', bar: 'Integrated −16 LUFS (±1), measured to ITU-R BS.1770', why: 'Spoken word sits a little under music’s −14; Spotify normalises playback to −14 LUFS, so a −16 master is not pushed louder and keeps headroom for a calm voice.', source: 'https://support.spotify.com/us/artists/article/loudness-normalization/' },
  { id: 'peak', area: 'True peak', bar: '−2 dBTP or lower', why: 'Spotify advises keeping true peak low (−1 to −2 dBTP) so lossy transcoding does not distort; we take the stricter value.', source: 'https://support.spotify.com/us/artists/article/loudness-normalization/' },
  { id: 'lra', area: 'Loudness range', bar: 'LRA 4–8 LU', why: 'Small enough that nobody reaches for the volume in bed, large enough to breathe (ours).' },
  { id: 'rate', area: 'Sample rate', bar: 'Master 48 kHz / 24-bit; deliver 44.1 or 48 kHz', why: 'The common production rate; TTS output at 22–24 kHz is upsampled only after a quality check (ours).' },
  { id: 'bitrate', area: 'Delivery bitrate', bar: 'AAC 256 kbps stereo (160 kbps on cellular)', why: 'In line with the very high quality tiers of music streaming; voice-only content could go lower, but beds need it (ours).' },
  { id: 'noise', area: 'Noise floor', bar: 'Below −60 dBFS in pauses; no clicks at chunk joins', why: 'Silence is part of a meditation; chunked TTS joins are where artefacts appear (ours).' },
  { id: 'duck', area: 'Mix: voice over music', bar: 'Music 12–18 dB under the voice while speaking; 2–3 s fades', why: 'The voice must be understood without effort; the bed rises gently in pauses (ours).' },
  { id: 'bpm', area: 'Mix: music', bar: '50–70 BPM for calming chapters; no lyrics under the voice', why: 'Matches the Wellness simulator’s music rules; lyrics compete with the script (ours).' },
]

export const VOICE_RUBRIC: { id: string; criterion: string; scale: string; bar: number }[] = [
  { id: 'natural', criterion: 'Naturalness (MOS-style, 1–5, rated by listeners)', scale: '1 robotic · 3 acceptable · 5 indistinguishable from a person', bar: 4.2 },
  { id: 'pace', criterion: 'Pace (words a minute)', scale: '110–140 for calming chapters', bar: 4 },
  { id: 'prosody', criterion: 'Prosody: pauses where the script marks them, falling cadence at the end of instructions', scale: '1–5', bar: 4 },
  { id: 'pronunciation', criterion: 'Pronunciation: no mispronounced words or names', scale: '1–5 (5 = none in the chapter)', bar: 4.5 },
  { id: 'consistency', criterion: 'Consistency: same voice, warmth and level across chunks and chapters', scale: '1–5', bar: 4.5 },
]

export const QA_CHECKLIST: string[] = [
  'Loudness −16 LUFS ±1 and true peak ≤ −2 dBTP (automatic meter on every render).',
  'No silence longer than the script asks for, and none shorter than 0.5 s at a marked pause.',
  'No clipped words, clicks or level jumps at chunk joins (automatic join check).',
  'The script passes the safety screen before voice is rendered (crisis words, contraindications).',
  'Duration within ±10% of the chapter’s minutes.',
  'Music bed has no lyrics and sits 12–18 dB under the voice.',
  'Cover image passes the safe-content check and has no text artefacts.',
  'Human spot-check of 1 in 20 sessions in the pilot against the voice rubric.',
]

export const FALLBACK = {
  rule: 'If the session is not ready within 60 seconds, play the closest pre-made session (same StateFlip phase, same voice) and swap in the personal one on the next sitting.',
  steps: [
    'At 0 s: start the render; show “Your session is being made”.',
    'Streamed first segment ready (usually under 10 s): play it; the rest continues behind.',
    'At 45 s without a full render: prepare the closest pre-made session from the cache.',
    'At 60 s: play the pre-made session; the personal one is kept for the next sitting.',
    'Any supplier error: retry once on the next supplier for that step, then fall back.',
  ],
}

export const CACHE_STRATEGY: { id: string; name: string; how: string }[] = [
  { id: 'beds', name: 'Pre-generated music beds', how: 'Generate beds once per phase × mood × tempo and reuse them; music leaves the critical path.' },
  { id: 'stream', name: 'Stream the first segment', how: 'Write and voice the arrival segment first; the person hears it while the core practice renders.' },
  { id: 'akp', name: 'Cache by AKP combination', how: 'Key renders by StateFlip chapter + AKP set + voice; a repeat listen or a person with the same combination costs nothing and starts at once.' },
  { id: 'parallel', name: 'Parallel steps', how: 'Music and image start from the brief, in parallel with the script; voice renders in about eight chunks at once.' },
  { id: 'prewarm', name: 'Pre-render the next chapter', how: 'After a check-in, render the next chapter in the background, so the next sitting usually needs no wait at all.' },
]
