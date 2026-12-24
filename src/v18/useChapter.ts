import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAudioPlayerIfAny, type Track } from '../audio/AudioPlayerContext'
import { findSession } from '../lib/sessions'
import { flipName, type KickFlip } from '../v15/kickstart'
import { logEvent } from '../v15/store'
import { cueAt, timeline, type Practice } from './practice'
import { clearOpen, readOpen, writeOpen } from './store'

/** The deck entry of a plan chapter: its own key, so it never continues some other recording. */
export function chapterTrack(flip: KickFlip, n: number): Track | null {
  const s = findSession(flip.slug)
  return s ? { slug: `${flip.slug}#ch${n}`, href: `/play/${flip.slug}`, title: `Chapter ${n} · ${flipName(flip)}`, author: 'Aurelia', photo: s.photo, gradient: s.gradient } : null
}

/**
 * Start a chapter from the person's own tap: the sound starts there (browsers allow it only then), so the player opens
 * already playing. Until J498 they tapped Play on Today and then had to find Play again.
 */
export function useBeginChapter() {
  const navigate = useNavigate()
  const audio = useAudioPlayerIfAny()
  const playTrack = audio?.playTrack
  const on = audio?.playing ? audio.track?.slug : undefined
  return useCallback(
    (flip: KickFlip, n: number, src: string, opts: { minutes?: number; replace?: boolean } = {}) => {
      const t = chapterTrack(flip, n)
      logEvent('ch.play', { n, src, flip: flip.id })
      if (t && on !== t.slug) playTrack?.(t)
      navigate(`/play/${flip.slug}${opts.minutes ? `?min=${opts.minutes}` : ''}`, { replace: opts.replace, state: { chapter: n } })
    },
    [navigate, playTrack, on],
  )
}

/** One lock on the screen while a chapter plays, where the phone allows it: the words are on it. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return
    let lock: { release: () => Promise<void> } | null = null
    let gone = false
    const take = () => void navigator.wakeLock.request('screen').then((l) => (gone ? void l.release() : (lock = l))).catch(() => {})
    const again = () => document.visibilityState === 'visible' && take()
    take()
    document.addEventListener('visibilitychange', again)
    return () => {
      gone = true
      document.removeEventListener('visibilitychange', again)
      void lock?.release().catch(() => {})
    }
  }, [on])
}

/**
 * The chapter's own clock. The recording under it is a short bed on a loop, so its length says nothing about the
 * chapter; this counts real time while it plays (a locked phone catches up when it wakes), remembers where a
 * half-played chapter was left, and calls `onEnd` once, by itself, at the end.
 */
export function useChapterClock(o: { on: boolean; slug: string; chapter: number; practice: Practice; minutes: number; playing: boolean; speed?: number; onEnd: () => void }) {
  const { cues, total } = useMemo(() => timeline(o.practice, o.minutes), [o.practice, o.minutes])
  const [t, setT] = useState(() => {
    const left = o.on ? readOpen(o.slug, o.chapter) : null
    return left && left.practice === o.practice.id && left.minutes === o.minutes ? Math.min(left.t, total - 5) : 0
  })
  const ref = useRef({ t, end: o.onEnd, done: false })
  useEffect(() => {
    ref.current.end = o.onEnd
  })
  const running = o.on && o.playing
  useWakeLock(running)
  const { slug, chapter, minutes, speed = 1 } = o
  const practice = o.practice.id
  useEffect(() => {
    if (!running) return
    let last = Date.now()
    let saved = 0
    const id = window.setInterval(() => {
      const now = Date.now()
      const next = Math.min(total, ref.current.t + ((now - last) / 1000) * speed)
      last = now
      ref.current.t = next
      setT(next)
      if (next >= total && !ref.current.done) {
        ref.current.done = true
        clearOpen()
        ref.current.end()
      } else if (now - saved > 3000) {
        saved = now
        writeOpen({ slug, chapter, practice, minutes, t: next, at: now })
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [running, total, speed, slug, chapter, minutes, practice])
  const seek = (s: number) => {
    ref.current.t = Math.min(total - 1, Math.max(0, s))
    setT(ref.current.t)
  }
  return { t, total, cue: cueAt(cues, t), seek }
}

/** The phone's own voice reading the lines, for closed eyes. Off until asked for; nothing where there is no English voice. */
export function useReader(line: string, on: boolean) {
  useEffect(() => {
    if (!on || typeof speechSynthesis === 'undefined') return
    const u = new SpeechSynthesisUtterance(line)
    const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
    const v = voices.find((x) => x.localService) ?? voices[0]
    if (v) u.voice = v
    u.lang = v?.lang ?? 'en-US'
    u.rate = 0.82
    u.pitch = 0.95
    u.volume = 0.9
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
    return () => speechSynthesis.cancel()
  }, [line, on])
}
export const canRead = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
