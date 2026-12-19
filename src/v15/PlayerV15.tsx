import { ChevronDown, MoreHorizontal, Pause, Play, Share2, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { PageMeta } from '../components/PageMeta'
import { CoverImage } from '../components/ui/CoverImage'
import { ShareSheet } from '../components/ui/ShareSheet'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { findVersion } from '../lib/progress'
import { findSession } from '../lib/sessions'
import type { Named } from '../lib/named'
import { DEFAULT_FLIP } from '../v10/store'
import { PlayerAskSheetV15 } from './PlayerAskSheetV15'
import { FALLBACK_TONE, SCRIPT_LINES, askWithContext, clock, contextChip, contextLine, finishVisible, rgb, transcriptIndex } from './player'
import { logEvent } from './store'
import { inPilot } from '../pilot/store'
import type { PilotFinish } from '../pilot/shape'
import { useCoverTone } from './useCoverTone'
import { useJourneyV15 } from './useJourneyV15'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * Design v15 player (the business owner's markup of a competitor's player,
 * in Aurelia's own look): the cover fills the top, a fade in the cover's own
 * colour runs into a solid panel of that tone, one frosted Play/Pause, the
 * script line over the fade, and below it the big remaining time, a thin bar,
 * the title and our context line. The sparkle flips up a small ask sheet with
 * the chapter as context. Paused, Finish appears and × becomes Discard.
 */
export function PlayerV15() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const session = findSession(slug)
  const versionId = params.get('v')
  const version = session ? findVersion(session, versionId) : undefined
  const named = (location.state as { as?: Named } | null)?.as
  const { playing, elapsed, duration, load, toggle, seek } = useAudioPlayer()
  const journey = useJourneyV15()
  const [askOpen, setAskOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)

  const photo = version?.photo ?? session?.photo ?? 'sleep'
  const tone = useCoverTone(unsplash(COVER_PHOTOS[photo] ?? '', 24, 24)) ?? FALLBACK_TONE

  // Same deck keys as the classic player, so the mini player and a return
  // from the chat keep what is playing.
  useEffect(() => {
    if (!session) return
    load({
      slug: version ? `${session.slug}#${version.id}` : named ? `${session.slug}#draft` : session.slug,
      href: `${location.pathname}${location.search}`,
      title: named?.title ?? version?.title ?? session.title,
      author: named?.author ?? session.author,
      photo: version?.photo ?? session.photo,
      gradient: version?.gradient ?? session.gradient,
    })
  }, [session, version, named, load, location.pathname, location.search])

  const closeAsk = useCallback(() => setAskOpen(false), [])

  if (!session) return <Navigate to="/home" replace />

  const shown = Math.min(elapsed, duration)
  const remaining = Math.max(0, duration - shown)
  const progress = duration > 0 ? Math.min(1, shown / duration) : 0
  const line = SCRIPT_LINES[transcriptIndex(SCRIPT_LINES.length, shown, duration)]
  const paused = finishVisible(playing, elapsed)
  const title = named?.title ?? version?.title ?? session.title
  const chapter = journey.checkIns.length + 1
  const flipTitle = journey.flip ? `${cap(journey.flip.bad)} → ${journey.flip.good}` : DEFAULT_FLIP.title
  const chip = contextChip(chapter, duration)
  const chatPath = `/chat/${session.slug}`

  function leave() {
    if (playing) toggle()
    navigate(-1)
  }

  function finish() {
    if (playing) toggle()
    logEvent('feat.use', { f: 'player.finish', ch: chapter })
    // The after-chapter step: the session's chat, which asks how it went.
    const ask = { ask: `I finished chapter ${chapter} of ${title}.` }
    // U317: in the real check-in pilot, the check-in comes first, then the same chat.
    if (inPilot()) {
      const state: PilotFinish = { id: `${Date.now()}`, title, minutes: duration / 60, listened: Math.min(elapsed, duration), next: chatPath, nextState: ask }
      navigate('/pilot/check-in', { state })
      return
    }
    navigate(chatPath, { state: ask })
  }

  const fade = {
    background: `linear-gradient(180deg, ${rgb(tone, 0.25)} 0%, ${rgb(tone, 0)} 22%, ${rgb(tone, 0.35)} 55%, ${rgb(tone, 0.92)} 88%, ${rgb(tone)} 100%)`,
  } satisfies CSSProperties
  const glass = 'u-press flex size-44 shrink-0 items-center justify-center rounded-full bg-white/18 text-white backdrop-blur-[16px]'

  return (
    <div data-v15-player="" data-tone={rgb(tone)} className="relative flex h-dvh flex-col overflow-hidden text-white" style={{ background: rgb(tone) }}>
      <PageMeta title={session.title} description={session.description} />

      {/* ------------------------------------------------------------ hero */}
      <div className="relative h-[60%] shrink-0">
        <div className="pointer-events-none absolute inset-0">
          <CoverImage photo={photo} gradient={version?.gradient ?? session.gradient} width={1024} height={1400} scrim={false} className="absolute inset-0" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={fade} />

        <div className="relative mx-auto flex h-full w-full max-w-[402px] flex-col lg:max-w-[560px]">
          <header className="flex items-center gap-8 px-20 py-12">
            {paused ? (
              <button type="button" onClick={leave} className="u-press flex h-44 items-center gap-6 rounded-full bg-white/18 px-16 text-[15px] font-semibold backdrop-blur-[16px]">
                <X size={18} aria-hidden="true" /> Discard
              </button>
            ) : (
              <button type="button" aria-label="Close" onClick={leave} className={glass}>
                <X size={20} />
              </button>
            )}
            <button type="button" aria-label="Minimise" onClick={() => navigate(-1)} className={glass}>
              <ChevronDown size={22} />
            </button>
            <span className="flex-1" />
            <button type="button" aria-label="Share" onClick={() => setShareOpen(true)} className={glass}>
              <Share2 size={18} />
            </button>
          </header>

          <div className="flex flex-1 items-center justify-center">
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              className="u-press flex size-96 items-center justify-center rounded-full bg-white/18 shadow-[0_0_0_0.5px_rgba(255,255,255,0.34),inset_0_1px_0_rgba(255,255,255,0.32)] backdrop-blur-[20px]"
            >
              {playing ? <Pause size={40} fill="currentColor" strokeWidth={0} /> : <Play size={40} fill="currentColor" strokeWidth={0} className="ml-4" />}
            </button>
          </div>

          {/* The script line, soft and large, over the fade. */}
          <p
            key={line}
            data-v15-transcript=""
            aria-live="polite"
            className="v15-transcript px-24 pb-16 text-center text-[26px] leading-[34px] font-light tracking-[-0.01em] text-white/90"
          >
            {line}
          </p>
        </div>
      </div>

      {/* ----------------------------------------------------------- panel */}
      <section className="relative mx-auto flex w-full max-w-[402px] flex-1 flex-col px-20 pt-4 lg:max-w-[560px]" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-8">
          <p data-v15-remaining="" className="flex-1 text-[56px] leading-[60px] font-bold tracking-[-0.03em] tabular-nums">
            {clock(remaining)}
          </p>
          <button type="button" aria-label="Ask Aurelia about this chapter" onClick={() => (logEvent('feat.use', { f: 'player.ask' }), setAskOpen(true))} className={glass}>
            <Sparkles size={20} className="text-[#FFE682]" />
          </button>
          <div className="relative">
            <button type="button" aria-label="More" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={glass}>
              <MoreHorizontal size={20} />
            </button>
            {moreOpen && (
              <div role="menu" className="absolute right-0 bottom-52 z-10 flex w-[200px] flex-col overflow-hidden rounded-16 bg-surface-default py-4 text-[15px] text-text-primary shadow-lg">
                <button type="button" role="menuitem" onClick={() => navigate(`/session/${session.slug}`)} className="px-16 py-12 text-left">Session details</button>
                <button type="button" role="menuitem" onClick={() => navigate(chatPath)} className="px-16 py-12 text-left">Open the chat</button>
                <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setShareOpen(true))} className="px-16 py-12 text-left">Share</button>
              </div>
            )}
          </div>
        </div>

        <div className="relative mt-16 h-20">
          <div aria-hidden="true" className="absolute top-1/2 right-0 left-0 h-3 -translate-y-1/2 rounded-full bg-white/25">
            <div className="h-full rounded-full bg-white" style={{ width: `${progress * 100}%` }} />
          </div>
          <input
            type="range"
            aria-label="Seek"
            aria-valuetext={`${clock(shown)} of ${clock(duration)}`}
            min={0}
            max={duration}
            step={0.01}
            value={shown}
            onChange={(e) => seek(Number(e.target.value))}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          />
        </div>
        <div className="mt-4 flex justify-between text-[12px] text-white/75 tabular-nums">
          <span>{clock(shown)}</span>
          <span>-{clock(remaining)}</span>
        </div>

        <h1 className="mt-16 text-[22px] leading-[28px] font-semibold tracking-[-0.02em]">{title}</h1>
        <p data-v15-context="" className="mt-4 text-[14px] leading-[20px] text-white/75">{contextLine(chapter, flipTitle)}</p>

        {paused && (
          <button type="button" data-v15-finish="" onClick={finish} className="u-press mt-auto h-52 w-full shrink-0 rounded-full bg-white text-[16px] font-semibold text-espresso-950">
            Finish
          </button>
        )}
      </section>

      {shareOpen && <ShareSheet title={session.title} url={window.location.href} onClose={() => setShareOpen(false)} />}
      {askOpen && (
        <PlayerAskSheetV15
          chip={chip}
          onClose={closeAsk}
          onSend={(message) => navigate(chatPath, { state: { ask: askWithContext(message, chip, title) } })}
          onVoice={() => navigate(chatPath, { state: { startVoice: true } })}
        />
      )}
    </div>
  )
}
