import type { CoverKey } from '../lib/photos'

export interface DummyChatTrack {
  id: 'night-rain' | 'calm-breath' | 'morning-clarity'
  slug: string
  title: string
  mood: string
  durationLabel: string
  audioSrc: string
  photo: CoverKey
  gradient: string
}

/**
 * Real, 20-second seamless calming dummy MP3 tracks synthesized for Chat preview
 * and full Player playback in Design v13.
 */
export const CHAT_DUMMY_TRACKS: readonly DummyChatTrack[] = [
  {
    id: 'night-rain',
    slug: 'night-rain-sleep',
    title: 'Night Rain Sleep',
    mood: '432Hz rain bed',
    durationLabel: '0:20',
    audioSrc: '/audio/chat-night-rain.mp3',
    photo: 'sleep',
    gradient: 'linear-gradient(135deg, #2D2539 0%, #16111F 100%)',
  },
  {
    id: 'calm-breath',
    slug: 'dolphins-frequency',
    title: 'Calm Exhale Reset',
    mood: 'Slow breath swell',
    durationLabel: '0:20',
    audioSrc: '/audio/chat-calm-breath.mp3',
    photo: 'breathwork',
    gradient: 'linear-gradient(135deg, #3D2B1B 0%, #1E150D 100%)',
  },
  {
    id: 'morning-clarity',
    slug: 'morning-spark',
    title: 'Morning Clarity',
    mood: 'Warm daylight bowls',
    durationLabel: '0:20',
    audioSrc: '/audio/chat-morning-clarity.mp3',
    photo: 'morning',
    gradient: 'linear-gradient(135deg, #523915 0%, #271B0A 100%)',
  },
]

export const DEFAULT_CHAT_AUDIO_SRC = CHAT_DUMMY_TRACKS[0].audioSrc

/**
 * Picks the best matching calming dummy audio file for any session slug or title
 * so every Chat card and Player session plays a mood-appropriate track.
 */
export function resolveDummyAudioSrc(slug?: string, title?: string): string {
  const haystack = `${slug ?? ''} ${title ?? ''}`.toLowerCase()
  if (/(morning|focus|clarity|spark|energy|vibrat|bright|day|awak)/.test(haystack)) {
    return '/audio/chat-morning-clarity.mp3'
  }
  if (/(calm|breath|stress|unwind|dolphin|anx|relax|reset|exhale|tension|ground)/.test(haystack)) {
    return '/audio/chat-calm-breath.mp3'
  }
  if (/(sleep|night|rain|dream|bed|rest|moon)/.test(haystack)) {
    return '/audio/chat-night-rain.mp3'
  }
  return DEFAULT_CHAT_AUDIO_SRC
}
