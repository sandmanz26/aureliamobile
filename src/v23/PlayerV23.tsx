import { ChevronDown, MoreHorizontal, Pause, Play, Share2, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CSSProperties } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { PageMeta } from '../components/PageMeta'
import { CoverImage } from '../components/ui/CoverImage'
import { Scrubber } from '../components/ui/Scrubber'
import { ShareSheet } from '../components/ui/ShareSheet'
import { COVER_PHOTOS, unsplash } from '../lib/photos'
import { findVersion } from '../lib/progress'
import { findSession } from '../lib/sessions'
import type { Named } from '../lib/named'
import { readJourney } from '../lib/journey'
import { findGoal, onboardingAnswers, wearableLabel } from '../lib/onboarding'
import { ChapterCheckIn } from '../components/wellness/ChapterCheckIn'
import { inPilot } from '../pilot/store'
import type { PilotFinish } from '../pilot/shape'
import { FALLBACK_TONE, SCRIPT_LINES, askWithContext, clock, contextChip, contextLine, finishVisible, rgb, transcriptIndex } from '../v15/player'
import { useCoverTone } from '../v15/useCoverTone'
import { PlayerAskSheetV23 } from './PlayerAskSheetV23'

/**
 * Design v23 player: the one drawn from the business owner's markup of a competitor's player (J401), with the
 * production seek bar he asked to keep (J441). The cover fills the top and fades, in its own colour, into a panel of
 * that tone; one frosted Play/Pause; the script line over the fade; the big time left, the seek bar, the title and
 * a context line; the sparkle opens a small ask sheet. Paused, Finish appears and the close button says Discard.
 *
 * The behaviour and the tone are v15's (`v15/player.ts`, `useCoverTone`). What differs: every text is one of the
 * design system's text styles, and the chapter number and the plan's name come from the person's own journey
 * (`lib/journey.ts`), since v23 has no guided journey.
 */
export function PlayerV23() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const session = findSession(slug)
  const versionId = params.get('v')
  const version = session ? findVersion(session, versionId) : undefined
  const named = (location.state as { as?: Named } | null)?.as
  const { playing, elapsed, duration, load, toggle, seek } = useAudioPlayer()
  const journey = readJourney()
  const [askOpen, setAskOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [checkIn, setCheckIn] = useState(false)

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
  const line = SCRIPT_LINES[transcriptIndex(SCRIPT_LINES.length, shown, duration)]
  const paused = finishVisible(playing, elapsed)
  const title = named?.title ?? version?.title ?? session.title
  const chapter = (journey?.checkIns.length ?? 0) + 1
  const ownChapter = journey && journey.slug === session.slug && (named || versionId) ? journey : null
  const planTitle = journey?.name ?? session.title
  const chip = contextChip(chapter, duration)
  const chatPath = `/chat/${session.slug}`

  function leave() {
    if (playing) toggle()
    navigate(-1)
  }

  function finish() {
    if (playing) toggle()
    // Your own chapter: design 8's check-in (How do you feel now?), which is what Progress draws its line from.
    if (ownChapter) return setCheckIn(true)
    // Anything else: the session's chat, which asks how it went.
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
    <div data-v15-player="" data-v23-player="" data-tone={rgb(tone)} className="relative flex h-dvh flex-col overflow-hidden text-white" style={{ background: rgb(tone) }}>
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
              <button type="button" onClick={leave} className="u-press flex h-44 items-center gap-6 text-style-body-small rounded-full bg-white/18 px-16 font-semibold! backdrop-blur-[16px]">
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
            data-v23-transcript=""
            aria-live="polite"
            className="v15-transcript text-style-title-large-regular px-24 pb-16 text-center font-light! text-white/90"
          >
            {line}
          </p>
        </div>
      </div>

      {/* ----------------------------------------------------------- panel */}
      <section className="relative mx-auto flex w-full max-w-[402px] flex-1 flex-col px-20 pt-4 lg:max-w-[560px]" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-8">
          <p data-v23-remaining="" className="text-style-display flex-1 tabular-nums">
            {clock(remaining)}
          </p>
          <button type="button" aria-label="Ask Aurelia about this chapter" onClick={() => setAskOpen(true)} className={glass}>
            <Sparkles size={20} className="text-gold-200" />
          </button>
          <div className="relative">
            <button type="button" aria-label="More" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={glass}>
              <MoreHorizontal size={20} />
            </button>
            {moreOpen && (
              <div role="menu" className="absolute right-0 bottom-52 z-10 flex w-[200px] flex-col overflow-hidden text-style-body-small rounded-16 bg-surface-default py-4 text-text-primary shadow-lg">
                <button type="button" role="menuitem" onClick={() => navigate(`/session/${session.slug}`)} className="px-16 py-12 text-left">Session details</button>
                <button type="button" role="menuitem" onClick={() => navigate(chatPath)} className="px-16 py-12 text-left">Open the chat</button>
                <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setShareOpen(true))} className="px-16 py-12 text-left">Share</button>
              </div>
            )}
          </div>
        </div>

        {/* The production seek bar, the same component: a gradient fill and a white knob to drag; 14px in either side so the knob stays on the track. */}
        <div data-v23-scrubber="" className="relative mx-14 mt-24 h-7">
          <Scrubber
            className="absolute top-1/2 left-0 -translate-y-1/2"
            shown={shown}
            duration={duration}
            elapsed={elapsed}
            seek={seek}
            valueText={`${clock(shown)} of ${clock(duration)}`}
          />
        </div>
        <div className="text-style-label-regular mt-12 flex justify-between text-white/75 tabular-nums">
          <span>{clock(shown)}</span>
          <span>-{clock(remaining)}</span>
        </div>

        <h1 className="text-style-title mt-16">{title}</h1>
        <p data-v23-context="" className="text-style-body-small mt-4 text-white/75">{contextLine(chapter, planTitle)}</p>

        {paused && (
          <button type="button" data-v23-finish="" onClick={finish} className="u-press mt-auto h-52 w-full shrink-0 text-style-body rounded-full bg-white font-semibold! text-espresso-950">
            Finish
          </button>
        )}
      </section>

      {checkIn && ownChapter &&
        createPortal(
          <div className="fixed inset-0 z-50" data-v23-checkin="">
            <button type="button" aria-label="Close" onClick={() => setCheckIn(false)} className="absolute inset-0 bg-black/30" />
            <section role="dialog" aria-modal="true" aria-label="How do you feel now?" className="absolute inset-x-0 bottom-0 mx-auto max-h-[86dvh] w-full max-w-[402px] overflow-y-auto rounded-t-24 bg-surface-default px-20 pt-16 pb-32 text-text-primary shadow-lg lg:max-w-[560px]">
              <ChapterCheckIn initial={ownChapter} goalLabel={findGoal(ownChapter.goal)?.label ?? null} v5 wearable={wearableLabel(onboardingAnswers()?.wearable)} />
            </section>
          </div>,
          document.body,
        )}
      {shareOpen && <ShareSheet title={session.title} url={window.location.href} onClose={() => setShareOpen(false)} />}
      {askOpen && (
        <PlayerAskSheetV23
          chip={chip}
          onClose={closeAsk}
          onSend={(message) => navigate(chatPath, { state: { ask: askWithContext(message, chip, title) } })}
          onVoice={() => navigate(chatPath, { state: { startVoice: true } })}
        />
      )}
    </div>
  )
}
