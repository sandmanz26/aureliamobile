import { MoreHorizontal, Pause, Play, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { PageMeta } from '../components/PageMeta'
import { Scrubber } from '../components/ui/Scrubber'
import { ShareSheet } from '../components/ui/ShareSheet'
import { addCheckIn } from '../lib/journey'
import type { Named } from '../lib/named'
import { findVersion } from '../lib/progress'
import { findSession } from '../lib/sessions'
import type { PilotFinish } from '../pilot/shape'
import { inPilot } from '../pilot/store'
import { DEFAULT_FLIP } from '../v10/store'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { PlayerAskSheetV15 } from '../v15/PlayerAskSheetV15'
import { SCRIPT_LINES, askWithContext, clock, contextChip, contextLine, finishVisible, transcriptIndex } from '../v15/player'
import { logEvent } from '../v15/store'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { feel, play } from './sound'
import { SunV18, Words } from './SunV18'
import { SoundSwitchV18 } from './TodayV18'
import { FEEL_WORDS, afterWords, restLabel, stretch } from './today'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
type Stage = 'play' | 'feel' | 'after'
const CREAM = 'text-[#FFF6E6]'
const DIM = 'text-[#D9C8B2]'

/**
 * Design v18 player (docs/design/v18-ux-audit.md §4). Dusk: espresso, warm, no photograph, because a chapter is
 * listened to lying down with the eyes mostly closed. The sun is Play and Pause and breathes while the chapter plays.
 *
 * What v15 did not have: the end. v15's Finish dropped the person into the chat with a typed sentence, and the
 * check-in (the one thing the whole plan is read from) happened somewhere in that conversation. Here the chapter
 * lands where it was played: How do you feel now? on one scale the sun answers, then what the chapter did (the
 * stretch to the next light fills), then rest. A plan chapter only; anything else finishes the way v15's did.
 */
export function PlayerV18() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const session = findSession(slug)
  const version = session ? findVersion(session, params.get('v')) : undefined
  const named = (location.state as { as?: Named } | null)?.as
  const { playing, elapsed, duration, load, toggle, seek } = useAudioPlayer()
  const journey = useJourneyV15()
  // `?land=feel` opens a plan chapter on its check-in, for review (like `?journey=` loads a sample).
  const [rawStage, setStage] = useState<Stage>(() => (params.get('land') === 'feel' ? 'feel' : 'play'))
  const [mood, setMood] = useState(0)
  const [saved, setSaved] = useState<{ chapter: number; mood: number } | null>(null)
  const [askOpen, setAskOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [hour] = useState(() => new Date().getHours())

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

  const own = !!session && journey.flip?.slug === session.slug
  // The stand-in recordings loop (AudioPlayerContext), so there is no "ended" to land on yet: Finish is the way in.
  const stage: Stage = own ? rawStage : 'play'

  if (!session) return <Navigate to="/home" replace />

  const shown = Math.min(elapsed, duration)
  const remaining = Math.max(0, duration - shown)
  const line = SCRIPT_LINES[transcriptIndex(SCRIPT_LINES.length, shown, duration)]
  const paused = finishVisible(playing, elapsed)
  const title = named?.title ?? version?.title ?? session.title
  const chapter = saved?.chapter ?? journey.checkIns.length + 1
  const flipTitle = journey.flip ? `${cap(journey.flip.bad)} → ${journey.flip.good}` : DEFAULT_FLIP.title
  const chip = contextChip(chapter, duration)
  const chatPath = `/chat/${session.slug}`
  const ownTitle = /^Chapter \d/.test(title)
  const finishedAsk = ownTitle ? `I finished ${title}.` : `I finished chapter ${chapter} of ${title}.`

  function leave() {
    if (playing) toggle()
    navigate(-1)
  }
  function finish() {
    if (playing) toggle()
    logEvent('feat.use', { f: 'player.finish', ch: chapter })
    if (inPilot()) {
      const state: PilotFinish = { id: `${Date.now()}`, title, minutes: duration / 60, listened: Math.min(elapsed, duration), next: chatPath, nextState: { ask: finishedAsk } }
      navigate('/pilot/check-in', { state })
      return
    }
    if (!own) return navigate(chatPath, { state: { ask: finishedAsk } })
    play('step')
    setStage('feel')
  }
  function save() {
    if (!mood) return
    addCheckIn(mood)
    logEvent('feat.use', { f: 'player.checkin', ch: chapter, mood })
    setSaved({ chapter, mood })
    journey.refresh()
    feel('rest', 12)
    setStage('after')
  }
  const quiet = `u-press flex size-44 shrink-0 items-center justify-center rounded-full bg-white/10 ${CREAM}`

  return (
    <div data-v18-player={stage === 'play' ? (playing ? 'playing' : 'paused') : stage} className={`v18-dusk relative flex h-dvh flex-col overflow-hidden ${CREAM}`}>
      <PageMeta title={session.title} description={session.description} />
      <div className="mx-auto flex h-full w-full max-w-[402px] flex-col px-24 lg:max-w-[520px]" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
        <header className="flex items-center gap-8 py-12">
          <button type="button" aria-label="Close" onClick={stage === 'after' ? () => navigate('/home') : leave} className={quiet}><X size={20} /></button>
          <span className="flex-1" />
          <SoundSwitchV18 dark />
          {stage === 'play' && (
            <>
              <button type="button" aria-label="Ask Aurelia about this chapter" onClick={() => (logEvent('feat.use', { f: 'player.ask' }), setAskOpen(true))} className={quiet}><Sparkles size={20} className="text-[#FFE682]" /></button>
              <div className="relative">
                <button type="button" aria-label="More" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={quiet}><MoreHorizontal size={20} /></button>
                {moreOpen && (
                  <div role="menu" className="v18-in absolute right-0 top-52 z-10 flex w-[200px] flex-col overflow-hidden rounded-16 bg-[#FFFDF8] py-4 text-[16px] text-[#331B04] shadow-lg">
                    <button type="button" role="menuitem" onClick={() => navigate(`/session/${session.slug}`)} className="min-h-[48px] px-16 text-left">Session details</button>
                    <button type="button" role="menuitem" onClick={() => navigate(chatPath)} className="min-h-[48px] px-16 text-left">Open the chat</button>
                    <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setShareOpen(true))} className="min-h-[48px] px-16 text-left">Share</button>
                  </div>
                )}
              </div>
            </>
          )}
        </header>

        {stage === 'play' && (
          <>
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <SunV18 size={236} still={!playing} mood={playing ? 'full' : 'rest'} label={playing ? 'Pause' : 'Play'} onPress={() => (toggle(), undefined)}>
                {playing ? <Pause size={34} fill="currentColor" strokeWidth={0} /> : <Play size={34} fill="currentColor" strokeWidth={0} style={{ marginLeft: 5 }} />}
              </SunV18>
              <p key={line} data-v18-line="" aria-live="polite" className={`v18-line mt-24 min-h-[64px] max-w-[18ch] text-[24px] font-light leading-[32px] tracking-[-0.01em] ${CREAM}`}>{line}</p>
            </div>
            <section aria-label="This chapter">
              <h1 className={`text-[20px] font-medium leading-[26px] ${CREAM}`}>{title}</h1>
              {!ownTitle && <p className={`mt-2 text-[14px] leading-[20px] ${DIM}`}>{contextLine(chapter, flipTitle)}</p>}
              <div className="relative mx-14 mt-20 h-7">
                <Scrubber className="absolute top-1/2 left-0 -translate-y-1/2" shown={shown} duration={duration} elapsed={elapsed} seek={seek} valueText={`${clock(shown)} of ${clock(duration)}`} />
              </div>
              <div className={`mt-10 flex justify-between text-[14px] leading-[20px] tabular-nums ${DIM}`}>
                <span>{clock(shown)}</span>
                <span>{clock(remaining)} left</span>
              </div>
              {paused && (
                <div className="v18-in mt-16 flex flex-col items-center gap-4">
                  <button type="button" data-v18-finish="" onClick={finish} className="u-press h-56 w-full rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04]">{own ? 'Finish and say how it felt' : 'Finish'}</button>
                  <button type="button" onClick={leave} className={`u-press min-h-[44px] px-16 text-[14px] ${DIM}`}>Leave without finishing</button>
                </div>
              )}
            </section>
          </>
        )}

        {stage === 'feel' && <FeelV18 mood={mood} onMood={setMood} onSave={save} onSkip={() => navigate('/home')} />}

        {stage === 'after' && saved && journey.flip && journey.progress && (
          <div data-v18-after="" className="flex flex-1 flex-col text-center">
            <div className="flex flex-1 flex-col items-center justify-center">
              <SunV18 size={148} mood="rest" />
              <p className={`v18-in mt-16 text-[14px] leading-[20px] ${DIM}`}>Chapter {saved.chapter} is done · you felt {FEEL_WORDS[saved.mood - 1].toLowerCase()}</p>
              <Words as="h1" text={afterWords(saved.mood).title} className={`mt-8 block text-[30px] font-light leading-[37px] tracking-[-0.02em] ${CREAM}`} />
              <p className={`v18-in mt-10 max-w-[30ch] text-[16px] leading-[24px] ${DIM}`} style={{ '--d': 420 } as React.CSSProperties}>{afterWords(saved.mood).line}</p>
              {journey.progress.next && (
                <div className="v18-in mt-24 w-full rounded-24 bg-white/8 px-18 py-14 text-left" style={{ '--d': 620 } as React.CSSProperties}>
                  <p className={`text-[14px] leading-[20px] ${DIM}`}>On the way to <span className={`font-medium ${CREAM}`}>{journey.progress.next.milestone.name}</span></p>
                  <div className="mt-10 h-8 overflow-hidden rounded-full bg-white/12" role="img" aria-label={`${journey.progress.next.remaining} to go`}>
                    <div className="v18-fill" style={{ '--from': stretch(journey.milestones, journey.progress).from, '--to': stretch(journey.milestones, journey.progress).to } as React.CSSProperties} />
                  </div>
                  <p className={`mt-8 text-[14px] leading-[20px] ${DIM}`}>{cap(journey.progress.next.remaining)}.</p>
                </div>
              )}
            </div>
            <button type="button" data-v18-rest="" onClick={() => navigate('/home')} className="u-press h-56 w-full shrink-0 rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04]">{restLabel(hour)}</button>
            <div className={`mt-4 flex items-center justify-center gap-20 text-[14px] ${DIM}`}>
              <button type="button" onClick={() => navigate(chatPath, { state: { ask: `${finishedAsk} I felt ${FEEL_WORDS[saved.mood - 1].toLowerCase()} after.` } })} className="u-press min-h-[44px]">Talk it through</button>
              {saved.mood <= 2 && <Link to="/help-now" className="u-tap inline-flex min-h-[44px] items-center underline underline-offset-4">Need someone now?</Link>}
            </div>
            <JourneyMomentV15 j={journey} />
          </div>
        )}
      </div>

      {shareOpen && <ShareSheet title={session.title} url={window.location.href} onClose={() => setShareOpen(false)} />}
      {askOpen && (
        <PlayerAskSheetV15 chip={chip} onClose={closeAsk} onSend={(message) => navigate(chatPath, { state: { ask: askWithContext(message, chip, title) } })} onVoice={() => navigate(chatPath, { state: { startVoice: true } })} />
      )}
    </div>
  )
}

/**
 * How do you feel now? One scale of five, with nothing chosen for the person. Tap a stop or slide along the line:
 * the sun grows fuller or quieter with it, and each stop has its own soft note and a small touch. The hard end is
 * dim and small, never red and never sad: a feeling is reported, not graded.
 */
function FeelV18({ mood, onMood, onSave, onSkip }: { mood: number; onMood: (m: number) => void; onSave: () => void; onSkip: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const pick = (m: number) => {
    if (m === mood || m < 1 || m > 5) return
    onMood(m)
    feel(`feel${m as 1 | 2 | 3 | 4 | 5}`, 6)
  }
  const fromX = (x: number) => {
    const r = track.current?.getBoundingClientRect()
    if (!r || !r.width) return
    pick(Math.min(5, Math.max(1, Math.floor(((x - r.left) / r.width) * 5) + 1)))
  }
  return (
    <div data-v18-feel={mood} className="flex flex-1 flex-col text-center">
      <div className="flex flex-1 flex-col items-center justify-center">
        <SunV18 size={196} feel={mood} />
        <Words as="h1" text="How do you feel now?" className={`mt-12 block text-[30px] font-light leading-[37px] tracking-[-0.02em] ${CREAM}`} />
        <p aria-live="polite" className={`mt-8 min-h-[28px] text-[20px] font-medium leading-[28px] ${mood ? 'text-[#FFE682]' : DIM}`}>{mood ? FEEL_WORDS[mood - 1] : 'Slide or tap. There is no right answer.'}</p>
      </div>
      <div
        ref={track}
        role="radiogroup"
        aria-label="How you feel now, from heavy to at ease"
        className="v18-feel-track"
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture?.(e.pointerId)
          fromX(e.clientX)
        }}
        onPointerMove={(e) => dragging.current && fromX(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') pick(Math.min(5, (mood || 2) + 1))
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') pick(Math.max(1, (mood || 4) - 1))
        }}
      >
        {FEEL_WORDS.map((w, i) => (
          <button key={w} type="button" role="radio" aria-checked={mood === i + 1} aria-label={w} tabIndex={mood === i + 1 || (!mood && i === 2) ? 0 : -1} onClick={() => pick(i + 1)} className="v18-feel-stop">
            <span aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className={`flex justify-between px-8 text-[13px] leading-[18px] ${DIM}`} aria-hidden="true">
        <span>{FEEL_WORDS[0]}</span>
        <span>{FEEL_WORDS[4]}</span>
      </div>
      <button type="button" data-v18-save="" disabled={!mood} onClick={onSave} className="u-press mt-20 h-56 w-full shrink-0 rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04] transition-opacity disabled:opacity-40">Save how it felt</button>
      <button type="button" onClick={onSkip} className={`u-press mx-auto min-h-[44px] px-16 text-[14px] ${DIM}`}>Rather not say</button>
    </div>
  )
}
