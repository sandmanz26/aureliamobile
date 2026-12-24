import { MoreHorizontal, Pause, Play, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { PLAYER_KEYS_HINT, usePlayerKeys } from '../desktop/usePlayerKeys'
import { PageMeta } from '../components/PageMeta'
import { Scrubber } from '../components/ui/Scrubber'
import { ShareSheet } from '../components/ui/ShareSheet'
import { findVersion } from '../lib/progress'
import { findSession } from '../lib/sessions'
import type { Named } from '../lib/named'
import type { PilotFinish } from '../pilot/shape'
import { inPilot } from '../pilot/store'
import { DEFAULT_FLIP } from '../v10/store'
import { PlayerAskSheetV15 } from '../v15/PlayerAskSheetV15'
import { SCRIPT_LINES, askWithContext, clock, contextChip, contextLine, finishVisible, transcriptIndex } from '../v15/player'
import { logEvent } from '../v15/store'
import { useJourneyV15 } from '../v15/useJourneyV15'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * Design v17 player (J487): the room at night. This screen is used lying down, in the dark, often with eyes closed.
 * So it is dim and warm with no photograph; the one light is Play and Pause, and while a chapter plays it breathes
 * (four seconds in, six out), a pace to follow without reading. The clock is small on purpose: watching the minutes
 * keeps people awake. Paused, Finish and Discard are at the bottom. The same audio, ask sheet and after-chapter step as
 * v15's player. docs/design/v17-ux-audit.md §8.
 */
export function PlayerV17() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const session = findSession(slug)
  const version = session ? findVersion(session, params.get('v')) : undefined
  const named = (location.state as { as?: Named } | null)?.as
  const { playing, elapsed, duration, load, toggle, seek } = useAudioPlayer()
  const journey = useJourneyV15()
  const [askOpen, setAskOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)

  // Same deck keys as the other players, so the mini player and a return from the chat keep what is playing.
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

  usePlayerKeys({ onSpace: toggle, onEscape: () => leave() })

  if (!session) return <Navigate to="/home" replace />

  const shown = Math.min(elapsed, duration)
  const remaining = Math.max(0, duration - shown)
  const line = SCRIPT_LINES[transcriptIndex(SCRIPT_LINES.length, shown, duration)]
  const paused = finishVisible(playing, elapsed)
  const title = named?.title ?? version?.title ?? session.title
  const chapter = journey.checkIns.length + 1
  const flipTitle = journey.flip ? `${cap(journey.flip.bad)} → ${journey.flip.good}` : DEFAULT_FLIP.title
  const chip = contextChip(chapter, duration)
  const chatPath = `/chat/${session.slug}`
  const ownTitle = /^Chapter \d/.test(title)

  function leave() {
    if (playing) toggle()
    navigate(-1)
  }
  function finish() {
    if (playing) toggle()
    logEvent('feat.use', { f: 'player.finish', ch: chapter })
    // A plan chapter's title already says which chapter it is.
    const ask = { ask: ownTitle ? `I finished ${title}.` : `I finished chapter ${chapter} of ${title}.` }
    if (inPilot()) {
      const state: PilotFinish = { id: `${Date.now()}`, title, minutes: duration / 60, listened: Math.min(elapsed, duration), next: chatPath, nextState: ask }
      navigate('/pilot/check-in', { state })
      return
    }
    navigate(chatPath, { state: ask })
  }
  const quiet = 'u-press flex size-44 shrink-0 items-center justify-center rounded-full bg-white/8 text-[#F6EFE4]'

  return (
    <div data-v17-player={playing ? 'playing' : 'paused'} className="v17-night relative flex h-dvh flex-col overflow-hidden text-[#F6EFE4]">
      <PageMeta title={session.title} description={session.description} />
      <div className="mx-auto flex h-full w-full max-w-[402px] flex-col px-24 lg:max-w-[520px]" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
        <header className="flex items-center gap-8 py-12">
          <button type="button" aria-label="Close" onClick={leave} className={quiet}><X size={20} /></button>
          <span className="flex-1" />
          <button type="button" aria-label="Ask Aurelia about this chapter" onClick={() => (logEvent('feat.use', { f: 'player.ask' }), setAskOpen(true))} className={quiet}><Sparkles size={20} className="text-[#FFE682]" /></button>
          <div className="relative">
            <button type="button" aria-label="More" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={quiet}><MoreHorizontal size={20} /></button>
            {moreOpen && (
              <div role="menu" className="absolute right-0 top-52 z-10 flex w-[200px] flex-col overflow-hidden rounded-16 bg-[#FBF7F0] py-4 text-[16px] text-[#2B1A0B] shadow-lg">
                <button type="button" role="menuitem" onClick={() => navigate(`/session/${session.slug}`)} className="min-h-[48px] px-16 text-left">Session details</button>
                <button type="button" role="menuitem" onClick={() => navigate(chatPath)} className="min-h-[48px] px-16 text-left">Open the chat</button>
                <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setShareOpen(true))} className="min-h-[48px] px-16 text-left">Share</button>
              </div>
            )}
          </div>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className={`v17-light v17-light-xl u-press ${playing ? '' : 'v17-light-still'}`}>
            <span className="v17-light-ring v17-light-ring-2" aria-hidden="true" />
            <span className="v17-light-ring" aria-hidden="true" />
            <span className="v17-light-core" aria-hidden="true">{playing ? <Pause size={34} fill="currentColor" strokeWidth={0} /> : <Play size={34} fill="currentColor" strokeWidth={0} />}</span>
          </button>
          <p key={line} data-v17-line="" aria-live="polite" className="v15-transcript mt-32 min-h-[64px] max-w-[18ch] text-[24px] font-light leading-[32px] tracking-[-0.01em] text-[#F6EFE4]">{line}</p>
        </div>

        <section aria-label="This chapter">
          <h1 className="text-[20px] font-medium leading-[26px] text-[#F6EFE4]">{title}</h1>
          {!ownTitle && <p className="mt-2 text-[14px] leading-[20px] text-[#CDBFAE]">{contextLine(chapter, flipTitle)}</p>}
          <div className="relative mx-14 mt-20 h-7">
            <Scrubber className="absolute top-1/2 left-0 -translate-y-1/2" shown={shown} duration={duration} elapsed={elapsed} seek={seek} valueText={`${clock(shown)} of ${clock(duration)}`} />
          </div>
          <div data-v17-clock="" className="mt-10 flex justify-between text-[14px] leading-[20px] tabular-nums text-[#CDBFAE]">
            <span>{clock(shown)}</span>
            <span>{clock(remaining)} left</span>
          </div>
          {paused && (
            <div className="mt-16 flex flex-col items-center gap-4">
              <button type="button" data-v17-finish="" onClick={finish} className="u-press h-56 w-full rounded-full bg-[#F6EFE4] text-[17px] font-semibold text-[#2B1A0B]">Finish and say how it felt</button>
              <button type="button" onClick={leave} className="u-press min-h-[44px] px-16 text-[14px] text-[#CDBFAE]">Leave without finishing</button>
            </div>
          )}
          <p data-desk-keys="" className="hidden">{PLAYER_KEYS_HINT}</p>
        </section>
      </div>

      {shareOpen && <ShareSheet title={session.title} url={window.location.href} onClose={() => setShareOpen(false)} />}
      {askOpen && (
        <PlayerAskSheetV15 chip={chip} onClose={closeAsk} onSend={(message) => navigate(chatPath, { state: { ask: askWithContext(message, chip, title) } })} onVoice={() => navigate(chatPath, { state: { startVoice: true } })} />
      )}
    </div>
  )
}
