import { useCallback, useEffect, useRef, useState } from 'react'

export const HOME_AMBIENT_SRC = '/audio/home-sanctuary-20s.mp3'
const MUTE_KEY = 'aurelia.v13.home.ambient.muted'

function readInitialMuted(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

function writeMuted(muted: boolean) {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    // Ignore restricted storage contexts.
  }
}

/**
 * Manages the 20-second calm ambient soundtrack on signed-out /home in Design v13.
 *
 * - Attempts gentle autoplay (`volume = 0.42`, seamless 20s loop) on signed-out /home.
 * - If browser autoplay policy defers ungestured playback, arms a one-shot pointer/key
 *   listener to start softly on the visitor's first interaction (unless muted).
 * - Immediately pauses when the user signs in, leaves /home, or starts another track.
 */
export function useHomeAmbientAudio(active: boolean) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [muted, setMuted] = useState<boolean>(readInitialMuted)
  const [rawPlaying, setRawPlaying] = useState(false)
  const [awaitingGesture, setAwaitingGesture] = useState(false)

  const attemptPlay = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    el.volume = 0.42
    el.loop = true
    try {
      const attempt = el.play()
      if (attempt && typeof attempt.then === 'function') {
        void attempt
          .then(() => {
            setRawPlaying(true)
            setAwaitingGesture(false)
          })
          .catch(() => {
            setRawPlaying(false)
            setAwaitingGesture(true)
          })
      }
    } catch {
      // Blocked or stubbed audio environment.
    }
  }, [])

  useEffect(() => {
    const el = audioRef.current
    if (!active || muted) {
      if (el) {
        try {
          el.pause()
        } catch {
          // jsdom / restricted audio environments may stub pause.
        }
      }
      return
    }

    attemptPlay()

    return () => {
      try {
        el?.pause()
      } catch {
        // Ignore stubbed pause.
      }
    }
  }, [active, muted, attemptPlay])

  // If browser autoplay policy blocked initial play, resume smoothly on first gesture.
  useEffect(() => {
    if (!active || muted || !awaitingGesture || typeof window === 'undefined') return
    const unlock = () => {
      attemptPlay()
    }
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [active, muted, awaitingGesture, attemptPlay])

  const playing = active && !muted && rawPlaying

  const toggle = useCallback(() => {
    if (!active) return
    if (!muted) {
      setMuted(true)
      writeMuted(true)
      try {
        audioRef.current?.pause()
      } catch {
        // Ignore stubbed pause.
      }
      setRawPlaying(false)
      setAwaitingGesture(false)
      return
    }
    setMuted(false)
    writeMuted(false)
    attemptPlay()
  }, [active, muted, attemptPlay])

  return {
    audioRef,
    muted,
    playing,
    toggle,
  }
}
