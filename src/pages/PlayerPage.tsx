import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  ChevronRight,
  Heart,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Share2,
  Shuffle,
  WandSparkles,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { RecommendationCard } from '../components/chat/RecommendationCard'
import { PageMeta } from '../components/PageMeta'
import { RECOMMENDATIONS } from '../chat/thread'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { AlignmentPanel } from '../components/wellness/AlignmentPanel'
import { CoinPill } from '../components/ui/CoinPill'
import { CoverImage } from '../components/ui/CoverImage'
import { Scrubber } from '../components/ui/Scrubber'
import { SessionDetails } from '../components/ui/SessionDetails'
import { PhotoCircle } from '../components/ui/PhotoCircle'
import { TagRow } from '../components/ui/TagRow'
import { findVersion } from '../lib/progress'
import { profilePath } from '../lib/people'
import type { ProfileOrigin } from '../lib/people'
import { findSession } from '../lib/sessions'
import { useUiVersion } from '../versions/useUiVersion'
import { useV10 } from '../v10/useV10'
import { useV12 } from '../v12/useV12'
import { useV15 } from '../v15/useV15'
import { useV23 } from '../v23/useV23'
import { PlayerV23 } from '../v23/PlayerV23'
import { useV24 } from '../v24/useV24'
import { ChapterV24 } from '../v24/ChapterV24'
import { readJourney as readOwnJourney } from '../lib/journey'
import { PlayerV15 } from '../v15/PlayerV15'
import { PlayerV17 } from '../v17/PlayerV17'

const PlayerV18 = lazy(() => import('../v18/PlayerV18').then((m) => ({ default: m.PlayerV18 })))
import { useV17 } from '../v17/useV17'
import { useV18 } from '../v18/useV18'

// v10 (U261): the check-in that steers, in place of the v4 chapter check-in.
const SteerCheckInV10 = lazy(() => import('../v10/SteerCheckInV10'))
import { ShareSheet } from '../components/ui/ShareSheet'
import { RELEASES } from '../versions/releases'
import { AnalysisShifts, AnalysisStatus, NextChapter, ProgressChart } from '../components/wellness/AnalysisParts'
import { SessionFeedback } from '../components/wellness/SessionFeedback'
import { analysisForSession, chapterBrief } from '../lib/wellnessAnalysis'
import type { Analysis } from '../lib/wellnessAnalysis'
import type { Named } from '../lib/named'
import { ChapterCheckIn } from '../components/wellness/ChapterCheckIn'
import { useRecreateTarget } from '../chat/recreate'
import { readJourney } from '../lib/journey'
import { findGoal, onboardingAnswers, wearableLabel } from '../lib/onboarding'

/** Lines the session speaks, which the hero shows one at a time under the art.
 *  Mock, like everything in lib/ — as is the bed they play over. */
/** Where the pulled-up sheet rests: clear of the status bar, as the frame has it. */
const SHEET_TOP = 54

/** How much of the sheet shows before it is pulled. The frame is 402x874 with
 *  a 705 hero, so this is its own number. */
const SHEET_PEEK = 169

/** Version 2 (staging): the resting sheet reaches only the title — grabber,
 *  author and h1 (which ends 93px in). The description and everything below
 *  it appear only once the sheet is pulled fully open, and fade in then.
 *  (Corrected from 268 in U014, which showed the description at rest — the
 *  opposite of what was asked.) */
const SHEET_PEEK_V2 = 124

const CUES = [
  'Now take a deep breath in',
  'Hold it — and let the shoulders drop',
  'Breathe out, slower than you came in',
  'Let the next one arrive on its own',
]

const MOODS = [
  { emoji: '😣', label: 'Very unpleasant' },
  { emoji: '🙁', label: 'Unpleasant' },
  { emoji: '😐', label: 'Neutral' },
  { emoji: '🙂', label: 'Pleasant' },
  { emoji: '😆', label: 'Very pleasant' },
] as const

/** Mock, like the rest of `lib/` — there is no backend yet to score a real
 *  before/after, so the check-in always shows the same read. */
const ALIGNMENT_SCORE = 65
const ALIGNMENT_PREVIOUS_STATE = ['anxious', 'scattered', 'overwhelmed']
const ALIGNMENT_CURRENT_STATE = ['aligned', 'grounded', 'peaceful']

/**
 * The mood check-in that surfaces once a session has played all the way
 * through (Figma 16698:12236 "How does listening…", 16698:12300 "What's
 * going on?", card itself 16698:15499) — pick a mood, then one optional
 * free-text follow-up, with the same Alignment Score panel
 * `WellnessObjectiveCard` draws (Figma's own before/after read) shown under
 * either step. Nothing is sent anywhere; there is no backend yet to hold a
 * mood log, so answering just closes the card.
 *
 * Flows with the rest of the sheet's content rather than floating over it —
 * it used to be a `fixed` card with its own "Skip", but once it is part of
 * the same scroll a flick past it *is* skipping it, and a floating card
 * here would also sit on top of the sheet's drag handle. */
function SessionCheckIn({ onDismiss }: { onDismiss: () => void }) {
  const [mood, setMood] = useState<string | null>(null)
  const [note, setNote] = useState('')

  function submitNote(event: FormEvent) {
    event.preventDefault()
    onDismiss()
  }

  return (
    <div className="mb-24 flex flex-col gap-16 rounded-20 border border-border-subtle bg-surface-default p-16">
      <div className="flex items-center gap-12">
        <span
          className="flex size-32 shrink-0 items-center justify-center rounded-8 text-white"
          style={{ background: 'linear-gradient(135deg, var(--color-gold-300), var(--color-warning-600))' }}
        >
          <Heart size={16} fill="currentColor" />
        </span>
        <h2 className="text-style-body-small font-medium text-text-primary">
          {mood === null ? 'How does listening to this make you feel?' : 'How is the experience?'}
        </h2>
      </div>

      {mood === null ? (
        <div className="flex justify-between">
          {MOODS.map((m) => (
            <button
              key={m.label}
              type="button"
              aria-label={m.label}
              onClick={() => setMood(m.label)}
              className="u-press flex size-52 items-center justify-center rounded-12 text-[26px]"
              style={{ background: 'linear-gradient(160deg, var(--color-gold-300), var(--color-warning-600))' }}
            >
              {m.emoji}
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={submitNote} className="flex items-center gap-10">
          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Answer here…"
            autoFocus
            className="text-style-body-small h-48 flex-1 rounded-full border border-border-default bg-background-default px-16 text-text-primary placeholder:text-text-secondary"
          />
          <button
            type="submit"
            aria-label="Send"
            className="u-press flex size-48 shrink-0 items-center justify-center rounded-full bg-icon-strong text-text-inverse"
          >
            <ArrowUp size={18} />
          </button>
        </form>
      )}

      <AlignmentPanel
        score={ALIGNMENT_SCORE}
        previousState={ALIGNMENT_PREVIOUS_STATE}
        currentState={ALIGNMENT_CURRENT_STATE}
      />
    </div>
  )
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

/** How far the skip buttons move the playhead, and the arrow keys half of it. */
const SKIP = 15
const NUDGE = 5

/**
 * Back 15 / forward 15, flanking the play disc.
 *
 * Not in the frame, which draws the disc alone. It is here because the bar
 * above it is now draggable and a drag is the wrong instrument for "say that
 * last bit again": on a ten-minute session fifteen seconds is under three
 * pixels of track, which no thumb can land on.
 */
function SkipButton({ seconds, onPress }: { seconds: number; onPress: () => void }) {
  const back = seconds < 0
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={back ? `Back ${-seconds} seconds` : `Forward ${seconds} seconds`}
      className="u-press relative flex size-44 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-[12px]"
    >
      {back ? <RotateCcw size={26} strokeWidth={1.5} /> : <RotateCw size={26} strokeWidth={1.5} />}
      {/* The number sits in the glyph's own gap, which is what that gap is for. */}
      <span className="absolute text-[10px] font-semibold tabular-nums">{Math.abs(seconds)}</span>
    </button>
  )
}

/**
 * Figma "Player" (16523:9905) — the screen behind the play glyph.
 *
 * The art is the screen, not a header on it: cover full-bleed, the transport
 * floating on top, and a white sheet (radius 24 on its top corners only) that
 * carries everything you would read rather than hear.
 *
 * **The art bleeds to the window, the content does not.** They were one box
 * for a while, capped at the frame's 402, which left a white strip down either
 * side of the photograph on any phone wider than that — and every current
 * phone is.
 *
 * **The sheet is dragged, not scrolled.** It used to ride the document scroll,
 * which meant the art scrolled away with it and a flick past the bottom of the
 * page left the player half off-screen. It is now a panel pinned to the
 * viewport with two rests — peeking, and pulled up to just under the status
 * bar — that you drag by the grabber and that scrolls its own content once it
 * is up.
 */
export function PlayerPage() {
  // v15: the redesigned player (the business owner's markup). v1–v14 keep the one below.
  const v15 = useV15()
  // v17 (J487): the room at night.
  const v17 = useV17()
  // v23 (J522): design 8 with the player from the business owner's markup, in the design system's text styles.
  const v23 = useV23()
  // v24 (J523): the person's own chapter is a real practice with its own clock; every other session keeps v23's player.
  const v24 = useV24()
  const own = useParams().slug
  // v18 (J489): dusk, and the chapter lands in the player: the check-in, then what it did.
  if (useV18()) return <Suspense fallback={null}><PlayerV18 /></Suspense>
  if (v17) return <PlayerV17 />
  const mine = v24 ? readOwnJourney() : null
  if (mine && mine.slug === own) return <ChapterV24 journey={mine} />
  if (v23) return <PlayerV23 />
  return v15 ? <PlayerV15 /> : <ClassicPlayer />
}

function ClassicPlayer() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const session = findSession(slug)
  // Version 2: Share opens a phone-style share sheet (social targets, copy
  // link, and the system sheet under "More"). See ShareSheet.
  const v2 = useUiVersion() >= 2
  const [shareOpen, setShareOpen] = useState(false)
  // Version 2: a session you have an analysis for opens on your progress
  // rather than on the catalogue's description (Figma "Session: Chat -
  // Player", U041). Every other session keeps the drawer it had.
  // v5 (U053): no analytics in the player. An interviewed user (Ishmeet) did
  // not want them here, and the others did not trust the sample numbers.
  const v5 = useUiVersion() >= 5
  const analysis = v2 && !v5 ? analysisForSession(slug) : undefined
  // Which cut of it. Progress's version cards ask for one by id; everything
  // else asks for the session, which is the version that is current.
  const versionId = params.get('v')
  const version = session ? findVersion(session, versionId) : undefined
  // Who this session belongs to, as the screen that opened the player knows
  // it. Absent — a pasted URL, a refresh — the author decides.
  //
  // `as` is what the screen that sent you here calls the thing it is playing.
  // Nothing is really generated, so a session you just built plays a catalogue
  // session standing in for it — and without this the player and the mini
  // player announced the stand-in: you asked for a sleep meditation, watched
  // "Sleep meditation v1.2" reach 100%, pressed play, and were handed "Night
  // Rain Sleep by Sophia Reynolds". The stand-in is a mock; whose session this
  // is, is not.
  const handoff = location.state as { origin?: ProfileOrigin; as?: Named } | null
  const origin = handoff?.origin
  const named = handoff?.as
  // v4 (U050): your own first session opens on a check-in, not on the demo's
  // invented progress. "Own" is the journey's session played as a build (a
  // version, or a name handed over by the cockpit or Home) — the catalogue
  // session it stands in for keeps its usual drawer.
  const v4 = useUiVersion() >= 4
  const v10 = useV10()
  // v12 round six: a glass header, a quiet scrim, and the title in words at the foot.
  const v12 = useV12()
  const [journey] = useState(() => readJourney())
  const recreateThis = useRecreateTarget(session)
  const ownChapter = v4 && journey && session && journey.slug === session.slug && (named || versionId) ? journey : null

  // Playback lives above the router. This screen is a view onto it, so
  // walking back to the cockpit leaves the session running.
  const { playing, elapsed, duration, load, toggle, seek } = useAudioPlayer()
  const [expanded, setExpanded] = useState(false)
  const peek = v2 ? SHEET_PEEK_V2 : SHEET_PEEK

  // How far the sheet is pushed down from its pulled-up rest. 0 is up; the
  // collapsed rest is whatever leaves SHEET_PEEK showing, which depends on the
  // window rather than on the frame's 874.
  const [collapsedY, setCollapsedY] = useState(0)
  const [offset, setOffset] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ pointer: number; offset: number } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  // The bed loops (see AudioPlayerContext), so it never fires a real `ended`
  // event — the clock just wraps back to 0 and keeps going. A wrap only means
  // "played all the way through" when it fell from near the end, not from a
  // scrub or a skip button landing near 0 on its own; either of those would
  // otherwise look identical to a completed loop.
  const [checkIn, setCheckIn] = useState(false)
  const finishedOnce = useRef(false)
  const lastElapsed = useRef(elapsed)
  useEffect(() => {
    const previous = lastElapsed.current
    lastElapsed.current = elapsed
    if (!finishedOnce.current && duration > 0 && previous >= duration - 0.5 && elapsed < 1) {
      finishedOnce.current = true
      setCheckIn(true)
    }
  }, [elapsed, duration])

  // A different session is a different playthrough to ask about. Reset
  // while rendering (React's "adjust state when a prop changes" pattern)
  // rather than in an effect, so the old answer never paints for a frame.
  const [checkInSlug, setCheckInSlug] = useState(slug)
  if (checkInSlug !== slug) {
    setCheckInSlug(slug)
    setCheckIn(false)
  }
  useEffect(() => {
    finishedOnce.current = false
  }, [slug])

  useEffect(() => {
    const measure = () => {
      const rest = Math.max(0, window.innerHeight - SHEET_TOP - peek)
      setCollapsedY(rest)
      // Until the first measurement the sheet has no rest to sit at, so it
      // starts collapsed rather than flashing open.
      setOffset((current) => (current === null ? rest : Math.min(current, rest)))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [peek])

  const up = offset !== null && offset < collapsedY / 2

  const snap = useCallback(
    (next: boolean) => {
      setOffset(next ? 0 : collapsedY)
      if (!next) scroller.current?.scrollTo({ top: 0 })
    },
    [collapsedY],
  )

  // Version 2: a Google-Maps-style sheet (U025). Three rests — peek (title),
  // half (title, description, tags) and full — and the whole sheet is the drag
  // surface while it isn't fully open, not just the 21px grabber. A flick
  // carries to the next rest in its direction; a tap on the peeking sheet
  // opens it to half. Once fully open the content scrolls, and the grabber
  // (now taller) drags it back down.
  const halfY = Math.round(collapsedY * 0.45)
  const sheetDrag = useRef<{ y: number; offset: number; t: number; lastY: number; lastT: number; moved: boolean } | null>(
    null,
  )
  const suppressClick = useRef(false)
  const settle = useCallback(
    (from: number, velocity: number) => {
      const rests = [0, halfY, collapsedY]
      let target: number
      if (Math.abs(velocity) > 0.5) {
        // Flick: next rest in the direction of travel.
        target =
          velocity < 0
            ? [...rests].reverse().find((r) => r < from - 4) ?? 0
            : rests.find((r) => r > from + 4) ?? collapsedY
      } else {
        target = rests.reduce((best, r) => (Math.abs(r - from) < Math.abs(best - from) ? r : best), collapsedY)
      }
      setOffset(target)
      if (target !== 0) scroller.current?.scrollTo({ top: 0 })
    },
    [halfY, collapsedY],
  )

  // Put this session on the deck. load() no-ops when it is already there, so
  // arriving back from the cockpit does not restart what is playing.
  useEffect(() => {
    if (!session) return
    load({
      // A cut is its own recording, so it gets its own key. Without that the
      // deck would see the session it is already playing and keep playing it —
      // press play on v1.2 and you would go on hearing v1.3. A draft borrowing
      // this session is a cut by the same argument: leaving it on the bare slug
      // meant opening the real session afterwards kept the draft's name.
      slug: version
        ? `${session.slug}#${version.id}`
        : named
          ? `${session.slug}#draft`
          : session.slug,
      href: `${location.pathname}${location.search}`,
      title: named?.title ?? version?.title ?? session.title,
      // A version belongs to the same person and sits under the same art
      // unless it changed it, so only what the version states overrides.
      author: named?.author ?? session.author,
      photo: version?.photo ?? session.photo,
      gradient: version?.gradient ?? session.gradient,
    })
  }, [session, version, named, load, location.pathname, location.search])

  if (!session) return <Navigate to="/home" replace />

  // Guarded: before the bed's metadata lands duration is its placeholder, and a
  // zero there would hand the range input max={0} and NaN for the fill.
  const shown = Math.min(elapsed, duration)
  const progress = duration > 0 ? Math.min(1, shown / duration) : 0
  // A quarter of the session each. Clamped rather than wrapped: the old modulo
  // put the first line back on screen at 100%, so the session ended by telling
  // you to breathe in.
  const cue = CUES[Math.min(CUES.length - 1, Math.floor(progress * CUES.length))]
  // Hashtags, as the frame has them. Derived rather than stored: adding a tags
  // field would mean editing 21 catalogue entries to say what the category and
  // the mix already say.
  const tags = [
    session.slug.replace(/-/g, ''),
    session.category.toLowerCase(),
    ...session.layers.map((layer) => layer.name.toLowerCase().replace(/[^a-z0-9]/g, '')),
    ...session.personalization.map((item) => item.label.toLowerCase().replace(/[^a-z0-9]/g, '')),
  ].filter((tag, index, all) => tag && all.indexOf(tag) === index)

  return (
    // h-dvh and clipped: the art is the screen and nothing behind it scrolls.
    // The sheet does its own moving on top.
    <div className="relative h-dvh overflow-hidden bg-black">
      <PageMeta title={session.title} description={session.description} />
      {/* Full-bleed to the window, not to the frame's 402. Capped, it left a
          white strip down either side of the photograph on every phone wider
          than that. */}
      <div className="pointer-events-none absolute inset-0">
        <CoverImage
          photo={version?.photo ?? session.photo}
          gradient={version?.gradient ?? session.gradient}
          width={1024}
          height={2048}
          scrim={false}
          className="absolute inset-0"
        />
      </div>
      {v12 && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0)_22%,rgba(0,0,0,0)_55%,rgba(0,0,0,0.6)_100%)]" />}

      {/* ------------------------------------------------------------ hero */}
      <section
        className="relative mx-auto flex h-full w-full max-w-[402px] flex-col text-text-inverse lg:max-w-[640px]"
        style={
          // U068+ (Figma 16906:5328): no sheet under the player, only the safe area.
          RELEASES.simplePlayer
            ? { paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }
            : v2
            ? {
                // The player area shrinks with the sheet up to its half rest,
                // so play, the cue and the scrubber stay visible above it
                // instead of disappearing under it (U025). Past half the
                // sheet simply covers the player, as a full sheet should.
                paddingBottom: Math.max(peek, collapsedY - Math.max(offset ?? collapsedY, halfY) + peek),
                transition: dragging ? 'none' : 'padding-bottom 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : { paddingBottom: peek }
        }
      >
        {/* The frame draws three controls in this row — back, coin, share.
            A sound switch used to sit between the last two as a fourth; the
            mute toggle MiniPlayer already carries is the one this app keeps. */}
        <header className="relative flex items-center gap-16 px-20 py-12">
          <button
            type="button"
            aria-label="Back"
            onClick={() => navigate(-1)}
            className={`u-press flex size-44 shrink-0 items-center justify-center ${v12 ? 'rounded-full bg-white/18 text-white backdrop-blur-[16px]' : 'rounded-12 bg-surface-default text-icon-strong shadow-sm'}`}
          >
            <ArrowLeft size={20} />
          </button>
          <span className="flex-1" />
          {/* Same coin as the cockpit header wears — one mark for the
              currency, not a lookalike per screen. */}
          {!RELEASES.simplePlayer && <CoinPill points="1,323" />}
          <button
            type="button"
            aria-label="Share"
            data-v9-hide
            onClick={v2 || RELEASES.simplePlayer ? () => setShareOpen(true) : undefined}
            className={`u-press flex size-44 shrink-0 items-center justify-center ${v12 ? 'rounded-full bg-white/18 text-white backdrop-blur-[16px]' : `bg-surface-default text-icon-strong ${RELEASES.simplePlayer ? 'rounded-12 shadow-sm' : 'rounded-full'}`}`}
          >
            <Share2 size={18} />
          </button>
          {(v2 || RELEASES.simplePlayer) && shareOpen && (
            <ShareSheet
              title={session?.title ?? 'Aurelia'}
              url={window.location.href}
              onClose={() => setShareOpen(false)}
            />
          )}
        </header>

        {/* Centres in what is left above the caption — the frame's own y=321
            for the 96px disc in a 402x874, arrived at by flow. */}
        <div className={`relative flex flex-1 items-center justify-center ${RELEASES.simplePlayer ? '' : 'gap-24'}`}>
          {!RELEASES.simplePlayer && <SkipButton seconds={-SKIP} onPress={() => seek(elapsed - SKIP)} />}
          <div className="relative flex items-center justify-center">
            {v12 && playing && (
              <span
                aria-hidden="true"
                className="v12-player-aura pointer-events-none absolute size-[148px] rounded-full border border-white/25 bg-white/10 backdrop-blur-[8px]"
              />
            )}
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              className={`u-press relative flex size-96 shrink-0 items-center justify-center rounded-full backdrop-blur-[20px] ${
                v12 ? 'bg-white/18 shadow-[0_0_0_0.5px_rgba(255,255,255,0.34),inset_0_1px_0_rgba(255,255,255,0.32)]' : 'bg-white/20'
              }`}
            >
              {playing ? (
                <Pause size={v12 ? 40 : 48} fill="currentColor" strokeWidth={0} />
              ) : (
                <Play size={v12 ? 40 : 48} fill="currentColor" strokeWidth={0} className="ml-4" />
              )}
            </button>
          </div>
          {!RELEASES.simplePlayer && <SkipButton seconds={SKIP} onPress={() => seek(elapsed + SKIP)} />}
          {/* Figma 16906:5328: the cue sits under the play button, the scrubber alone at the foot. */}
          {RELEASES.simplePlayer && <p className="text-player-cue absolute left-0 right-0 top-[calc(50%+72px)] px-20 text-center">{cue}</p>}
        </div>

        <div className="relative px-20 pb-24">
          {!RELEASES.simplePlayer && <p className="text-player-cue text-center">{cue}</p>}
          {v12 && (
            <div className="mb-20">
              <p className="text-[13px] leading-[18px] text-white/75">{named?.title ?? `By ${session.author}`}</p>
              <p className="mt-2 text-[24px] font-semibold leading-[28px] tracking-[-0.02em]">{version?.title ?? session.title}</p>
            </div>
          )}

          <div className={RELEASES.simplePlayer ? '' : 'mt-40'}>
            {/* 14 either side is the knob's radius: the control keeps its knob
                inside the track, so the track has to start where the knob can. */}
            <div className="relative mx-14 h-7">
              {/* Laid out as the 7px strip the frame draws, with the 28px
                  control centred over it — so the times below stay where they
                  are while the thing you grab is 28 tall. */}
              <Scrubber
                className="absolute top-1/2 left-0 -translate-y-1/2"
                shown={shown}
                duration={duration}
                elapsed={elapsed}
                seek={seek}
                nudge={NUDGE}
                valueText={`${clock(shown)} of ${clock(duration)}`}
              />
            </div>
            {/* The frame puts the times 4px under the track, which works there
                because its knob sits mid-bar. At 0% and at the end the knob is
                over a label, so they clear its 14px radius instead. */}
            <div className={`mt-12 flex items-center justify-between tabular-nums ${v12 ? 'text-[12px] text-white/80' : 'text-[8px]'}`}>
              <span>{clock(shown)}</span>
              <span>{clock(duration)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* v10 (U261): the check-in that steers. The simplified player has no
          sheet, so it brings its own, portalled (see the sheets rule). */}
      {ownChapter && v10 && (
        <Suspense fallback={null}>
          <SteerCheckInV10 />
        </Suspense>
      )}

      {/* ----------------------------------------------------------- sheet */}
      {/* Gone in the simplified player (Figma 16906:5328): the daily check-in
          asks how the session went, and Session details has the rest. */}
      {!RELEASES.simplePlayer && (
      <aside
        aria-label="Session details"
        /* Full width on a phone, capped only once there is a window to centre
           it in. Capped at the frame's 402 it left a sliver of cover art down
           either side of a white panel, which reads as a mistake rather than
           as the art showing through. */
        className="fixed inset-x-0 z-20 mx-auto flex w-full flex-col overflow-hidden rounded-t-24 bg-surface-default lg:max-w-[640px]"
        onPointerDown={
          v2
            ? (event) => {
                const current = offset ?? collapsedY
                if (current <= 0) return // fully open: content scrolls, grabber drags
                if ((event.target as Element).closest('[data-sheet-grabber]')) return
                const now = performance.now()
                sheetDrag.current = { y: event.clientY, offset: current, t: now, lastY: event.clientY, lastT: now, moved: false }
              }
            : undefined
        }
        onPointerMove={
          v2
            ? (event) => {
                const d = sheetDrag.current
                if (!d) return
                const dy = event.clientY - d.y
                if (!d.moved) {
                  if (Math.abs(dy) < 6) return
                  d.moved = true
                  setDragging(true)
                  event.currentTarget.setPointerCapture(event.pointerId)
                }
                d.lastT = performance.now()
                d.lastY = event.clientY
                setOffset(Math.min(collapsedY, Math.max(0, d.offset + dy)))
              }
            : undefined
        }
        onPointerUp={
          v2
            ? (event) => {
                const d = sheetDrag.current
                sheetDrag.current = null
                if (!d) return
                if (!d.moved) {
                  // A tap on the peeking sheet (not on a link or button) opens it.
                  if (d.offset >= collapsedY - 1 && !(event.target as Element).closest('a, button')) setOffset(halfY)
                  return
                }
                setDragging(false)
                suppressClick.current = true
                const dt = Math.max(1, performance.now() - d.t)
                settle(d.offset + (event.clientY - d.y), (event.clientY - d.y) / dt)
              }
            : undefined
        }
        onPointerCancel={
          v2
            ? () => {
                // Mobile browsers sometimes take a fast flick over as their own
                // gesture and cancel the pointer. Settle from where the finger
                // last was rather than leaving the sheet stranded mid-way.
                const d = sheetDrag.current
                sheetDrag.current = null
                setDragging(false)
                if (!d?.moved) return
                suppressClick.current = true
                const dt = Math.max(1, d.lastT - d.t)
                settle(d.offset + (d.lastY - d.y), (d.lastY - d.y) / dt)
              }
            : undefined
        }
        onClickCapture={
          v2
            ? (event) => {
                // The click that ends a drag must not follow a link underneath.
                if (suppressClick.current) {
                  suppressClick.current = false
                  event.preventDefault()
                  event.stopPropagation()
                }
              }
            : undefined
        }
        style={{
          touchAction: v2 && (offset ?? collapsedY) > 0 ? 'none' : undefined,
          top: SHEET_TOP,
          height: `calc(100dvh - ${SHEET_TOP}px)`,
          transform: `translateY(${offset ?? 9999}px)`,
          // No easing mid-drag, or the sheet lags the finger by a frame.
          transition: dragging ? 'none' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* The grabber is the control, not an ornament: it drags, and a tap
            snaps to the other rest. */}
        <button
          type="button"
          aria-label={up ? 'Collapse details' : 'Expand details'}
          aria-expanded={up}
          onPointerDown={(event) => {
            drag.current = { pointer: event.clientY, offset: offset ?? collapsedY }
            setDragging(true)
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            const start = drag.current
            if (!start) return
            const next = start.offset + (event.clientY - start.pointer)
            setOffset(Math.min(collapsedY, Math.max(0, next)))
          }}
          onPointerUp={(event) => {
            const start = drag.current
            drag.current = null
            setDragging(false)
            if (!start) return
            const moved = start.pointer - event.clientY
            // A real drag decides by direction; anything smaller is a tap and
            // toggles.
            if (v2) {
              // Drag: settle on the nearest rest (three of them in v2). Tap:
              // peek → half → full → peek.
              if (Math.abs(moved) > 12) settle(start.offset - moved, 0)
              else {
                const at = offset ?? collapsedY
                setOffset(at >= collapsedY - 1 ? halfY : at > 1 ? 0 : collapsedY)
                if (at <= 1) scroller.current?.scrollTo({ top: 0 })
              }
              return
            }
            if (Math.abs(moved) > 12) snap(moved > 0)
            else snap(!up)
          }}
          data-sheet-grabber=""
          className={`flex shrink-0 cursor-grab touch-none justify-center active:cursor-grabbing ${v2 ? 'py-14' : 'py-8'}`}
        >
          <span className="block h-5 w-36 rounded-full bg-[#7f7f7f]/40" />
        </button>

        {/* Scrolls only once the sheet is up. Collapsed, a flick should move
            the sheet rather than its contents. */}
        <div
          ref={scroller}
          className={`min-h-0 flex-1 px-20 pb-40 ${up ? 'overflow-y-auto' : 'overflow-hidden'}`}
        >
          {ownChapter ? (
            <ChapterCheckIn
              initial={ownChapter}
              goalLabel={findGoal(ownChapter.goal)?.label ?? null}
              v5={v5}
              wearable={v5 ? wearableLabel(onboardingAnswers()?.wearable) : null}
            />
          ) : analysis ? (
            <AnalysisDrawer
              analysis={analysis}
              revealed={up}
              title={named?.title ?? version?.title ?? session.title}
              summary={session.summary}
              tags={tags}
              feedbackKey={version ? `${session.slug}#${version.id}` : session.slug}
              playingId={versionId}
            />
          ) : (
            <>
            {checkIn && <SessionCheckIn onDismiss={() => setCheckIn(false)} />}

            <div className="flex items-center gap-12">
              <Link
                to={profilePath(session.author, origin)}
                aria-label={`Open ${session.author}'s profile`}
                className="u-press flex min-w-0 items-center gap-8"
              >
                <PhotoCircle photo={session.authorPhoto} size={24} gradient={session.gradient} />
                <span className="text-style-body truncate text-text-primary">{session.author}</span>
                <ChevronRight size={16} className="shrink-0 text-icon-default" />
              </Link>
            </div>

            <div className="mt-20 flex flex-col gap-8">
              <h1 className="text-style-title text-text-primary">{named?.title ?? version?.title ?? session.title}</h1>

              {/* Clamped to the frame's lines, with the frame's fade over the cut.
                  Expanding drops both, so "Read More" is a real disclosure rather
                  than a link to somewhere else. */}
              <div
                className="relative"
                style={v2 ? { opacity: up ? 1 : 0, transition: 'opacity 240ms ease' } : undefined}
              >
                <p
                  className={`text-style-body-small font-light! text-text-secondary ${expanded ? '' : 'line-clamp-4'}`}
                >
                  {session.summary}
                </p>
                {!expanded && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-default to-transparent" />
                )}
              </div>

              <button
                type="button"
                onClick={() => setExpanded((current) => !current)}
                className="text-style-body-small w-fit text-[#ff881b]"
              >
                {expanded ? 'Read Less' : 'Read More'}
              </button>
            </div>

            {/* This page used to keep its own divergent chip (a solid #FF881B
                pill, citing a different Figma frame than SessionDetailPage's)
                instead of sharing `TagRow` — that's what let this page's tags
                go unnoticed through several rounds of fixing TagRow itself.
                Same component everywhere now. */}
            <div className="mt-20">
              <TagRow tags={tags} />
            </div>

            {/* Same hand-off Wellness's own "Analyze my state" chips use: land
                in the cockpit with the question already asked, rather than a
                blank thread the user has to explain themselves into again. */}
            {v4 ? (
              /* v4 (U051): someone else's session, simplified. The two extra
                 doors into the chat, the stats, three Recreate cards (each
                 forking a *different* session) and the Details card become
                 one Recreate for this session and one link to Session
                 details, where the stats, versions and lineage live. */
              <div className="mt-24 flex flex-col gap-12">
                <Link
                  to={recreateThis.to}
                  state={recreateThis.state}
                  className="u-press flex h-48 items-center justify-center gap-8 rounded-16 bg-[#331B04] text-[16px] leading-[19px] text-white"
                >
                  <Shuffle size={16} /> Recreate this session
                </Link>
                <Link
                  to={`/session/${session.slug}`}
                  className="u-press flex h-48 items-center justify-center gap-8 rounded-16 border border-[#331B04] text-[16px] leading-[19px] text-text-primary"
                >
                  Session details <ChevronRight size={16} />
                </Link>
              </div>
            ) : (
            <>
            <div className="-mx-20 mt-20 flex gap-12 overflow-x-auto px-20 pb-4">
              <button
                type="button"
                onClick={() =>
                  navigate('/chat', {
                    state: { ask: `Can you help me elaborate on my experience with "${session.title}"?` },
                  })
                }
                className="u-press flex h-40 shrink-0 items-center gap-8 whitespace-nowrap rounded-12 border border-border-default px-14 text-style-label text-text-primary"
              >
                <WandSparkles size={14} />
                Elaborate on my experience
              </button>
              <button
                type="button"
                onClick={() => navigate('/chat', { state: { ask: 'Suggest my morning boost' } })}
                className="u-press flex h-40 shrink-0 items-center gap-8 whitespace-nowrap rounded-12 border border-border-default px-14 text-style-label text-text-primary"
              >
                <WandSparkles size={14} />
                Suggest my morning boost
              </button>
            </div>

            {/* What the session has done, as two figures rather than a sentence. */}
            <div className="mt-24 grid grid-cols-2 gap-16">
              {[
                { value: session.plays, label: 'Played', icon: <Play size={14} /> },
                { value: session.recreated, label: 'Recreated', icon: <Shuffle size={14} /> },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center gap-4 rounded-16 border border-border-subtle bg-surface-default p-16"
                >
                  <p className="text-style-title-large-regular tabular-nums text-text-primary">{stat.value}</p>
                  <p className="text-style-label-regular flex items-center gap-6 text-text-secondary">
                    {stat.icon}
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <section className="mt-24">
              <h2 className="text-style-body text-text-primary">Recreate your own version</h2>
              <div className="-mx-20 mt-16 flex gap-11 overflow-x-auto px-20 pb-4">
                {RECOMMENDATIONS.map((recommendation) => (
                  <RecommendationCard
                    key={recommendation.id}
                    recommendation={recommendation}
                    applied={false}
                    onToggle={() => {}}
                    variant="recreate"
                  />
                ))}
              </div>
            </section>

            <section className="mt-24">
              <h2 className="text-style-body text-text-primary">Details</h2>
              <SessionDetails session={session} playingId={versionId} playBase={`/play/${session.slug}`} />
            </section>
            </>
            )}
            </>
          )}
        </div>
      </aside>
      )}
    </div>
  )
}

/**
 * The drawer on a session with an analysis (Figma 16886:1623, U041).
 *
 * At rest it peeks the status — "Great Progress!", the change since
 * yesterday and a small ring — so the first thing under the art is whether
 * this is working. Pulled up, in the frame's order: the shifts and the
 * chapter chart, Go to Analytics / Ask Aurelia, Feedback, About this session
 * (what the old drawer led with), and Next chapter with its proposals.
 * Session details (versions, publishing) stay at the foot.
 *
 * Feedback replaces the end-of-session check-in here, rather than asking the
 * same thing twice.
 */
function AnalysisDrawer({
  analysis,
  revealed,
  title,
  summary,
  tags,
  feedbackKey,
  playingId,
}: {
  analysis: Analysis
  /** Half or fully open. At the peek only the status shows. */
  revealed: boolean
  title: string
  summary: string
  tags: string[]
  feedbackKey: string
  playingId: string | null
}) {
  const navigate = useNavigate()
  const session = findSession(analysis.sessionSlug)
  const [expanded, setExpanded] = useState(false)

  function askAurelia() {
    navigate(`/chat/${analysis.sessionSlug}`, {
      state: { ask: `How can I get closer to "${analysis.objective}" in my next chapter?` },
    })
  }

  return (
    <>
      <div className="px-12">
        <AnalysisStatus analysis={analysis} ring />
      </div>
      <div style={{ opacity: revealed ? 1 : 0, transition: 'opacity 240ms ease' }}>
        <div className="mt-24 flex flex-col gap-24 px-12">
          <AnalysisShifts analysis={analysis} />
        </div>
        <section className="mt-24 -mx-4" aria-label="Progress by chapter">
          <ProgressChart analysis={analysis} />
        </section>

        <div className="mt-24 grid grid-cols-2 gap-8">
          <button
            type="button"
            onClick={() => navigate(`/wellness/analysis/${analysis.id}`)}
            className="u-press flex h-46 items-center justify-center rounded-16 border border-[#331B04] text-[16px] leading-[19px] text-text-primary"
          >
            Go to Analytics
          </button>
          <button
            type="button"
            onClick={askAurelia}
            className="u-press flex h-46 items-center justify-center rounded-16 border border-[#331B04] text-[16px] leading-[19px] text-text-primary"
          >
            Ask Aurelia
          </button>
        </div>

        <div className="mt-40">
          <SessionFeedback sessionKey={feedbackKey} />
        </div>

        <section className="mt-48 flex flex-col gap-12" aria-label="About this session">
          <h2 className="text-[14px] leading-[21px] text-text-primary">About this session</h2>
          <Link
            to={`/session/${analysis.sessionSlug}`}
            className="u-press flex items-center justify-between gap-12 text-[20px] leading-[30px] text-text-primary"
          >
            <span className="min-w-0 truncate">{title}</span>
            <ChevronRight size={20} className="shrink-0" />
          </Link>
          <div className="relative">
            <p className={`text-[14px] font-light leading-[21px] text-text-secondary ${expanded ? '' : 'line-clamp-3'}`}>{summary}</p>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-style-body-small w-fit text-[#ff881b]"
          >
            {expanded ? 'Read Less' : 'Read More'}
          </button>
          <div className="mt-8">
            <TagRow tags={tags} />
          </div>
        </section>

        <div className="-mx-20 mt-48">
          <NextChapter
            analysis={analysis}
            inset={20}
            onCreate={() => navigate(`/chat/${analysis.sessionSlug}`, { state: { styleChanges: chapterBrief(analysis) } })}
            secondary={{ label: 'Ask Aurelia', onClick: askAurelia }}
          />
        </div>

        {session && (
          <section className="mt-40">
            <h2 className="text-style-body text-text-primary">Details</h2>
            <SessionDetails session={session} playingId={playingId} playBase={`/play/${session.slug}`} />
          </section>
        )}
      </div>
    </>
  )
}
