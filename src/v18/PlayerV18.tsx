import { BookOpenText, MoreHorizontal, Pause, Play, Sparkles, X } from 'lucide-react'
import { PLAYER_KEYS_HINT, usePlayerKeys } from '../desktop/usePlayerKeys'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { PageMeta } from '../components/PageMeta'
import { ShareSheet } from '../components/ui/ShareSheet'
import type { Named } from '../lib/named'
import { findVersion } from '../lib/progress'
import { findSession } from '../lib/sessions'
import type { PilotFinish } from '../pilot/shape'
import { inPilot } from '../pilot/store'
import { flipName } from '../v15/kickstart'
import { PlayerAskSheetV15 } from '../v15/PlayerAskSheetV15'
import { askWithContext, contextChip } from '../v15/player'
import { logEvent, markSeen } from '../v15/store'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { LIGHT_MINUTES, leftWords, phaseAt, practiceFor, twoHard } from './practice'
import { needsHelp } from './safety'
import { feel } from './sound'
import { addPlay, answerPlay, clearOpen, dropQuestion, markRisk, readHealth } from './store'
import { addKind, addNo } from '../v19/store'
import { tonight19 } from '../v19/tonight'
import { useV19 } from '../v19/useV19'
import { WordsV20 } from '../v20/CareV20'
import { useV20 } from '../v20/useV20'
import { SunV18, Words } from './SunV18'
import { SoundSwitchV18 } from './TodayV18'
import { FEEL_WORDS, afterWords, restLabel, stretch } from './today'
import { canRead, chapterTrack, useChapterClock, useReader } from './useChapter'

const pilotId = () => `${Date.now()}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
type Stage = 'play' | 'feel' | 'after' | 'asleep'
const CREAM = 'text-[#FFF6E6]'
const DIM = 'text-[#D9C8B2]'
/** No answer for this long: they are asleep. The screen goes dark and asks tomorrow. */
const ASLEEP_MS = 90_000

/**
 * Design v18 player (docs/design/v18-ux-audit.md §4 and §9). Dusk: espresso, warm, no photograph, because a chapter is
 * listened to lying down with the eyes mostly closed. The sun is Play and Pause and breathes while it plays.
 *
 * A plan chapter is a guided practice on its own clock (`practice.ts`): it starts from the tap that opened it, lasts
 * the minutes the person chose, ends by itself, asks how they feel and says what it did. Until J498 it looped a
 * 20-second recording and never ended. Anything else in the library is a recording: it plays once and stops.
 */
export function PlayerV18() {
  const { slug } = useParams()
  const journey = useJourneyV15()
  const session = findSession(slug)
  if (!session) return <Navigate to="/home" replace />
  return journey.flip?.slug === session.slug ? <ChapterV18 journey={journey} /> : <RecordingV18 />
}

const quiet = `u-press flex size-44 shrink-0 items-center justify-center rounded-full bg-white/10 ${CREAM}`

/** Where you are, as a line that fills; it can be dragged, and it never counts seconds. */
function Line({ t, total, seek, label }: { t: number; total: number; seek: (s: number) => void; label: string }) {
  return (
    <div className="v18-line-bar relative mt-16 flex h-44 items-center">
      <span className="h-4 w-full overflow-hidden rounded-full bg-white/16" aria-hidden="true"><span className="v18-gold block h-full rounded-full" style={{ width: `${Math.min(100, (t / Math.max(1, total)) * 100)}%` }} /></span>
      <input type="range" aria-label="Where you are in this chapter" aria-valuetext={label} min={0} max={Math.round(total)} value={Math.round(t)} onChange={(e) => seek(Number(e.target.value))} className="absolute inset-0 w-full cursor-pointer opacity-0" />
    </div>
  )
}

function ChapterV18({ journey }: { journey: ReturnType<typeof useJourneyV15> }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { playing, load, toggle, stop, fadeOut } = useAudioPlayer()
  const flip = journey.flip!
  const v19 = useV19()
  const v20 = useV20()
  // Fixed while this screen is open: saving the answer must not turn chapter 3 into chapter 4 under it.
  const [set] = useState(() => {
    // Minutes asked for today (Today's shorter one, or a number said in the chat) win over the plan's.
    const asked = Math.min(30, Number(params.get('min')) || 0)
    const gentle = asked >= 5 ? false : twoHard(journey.checkIns) || asked === LIGHT_MINUTES
    const done = journey.progress?.done ?? 0
    // v19: the brain's chapter for tonight; minutes asked for today still win, and the script's own range holds.
    const pick = v19 ? tonight19(flip, journey.checkIns, done, asked >= 3 ? asked : (journey.record?.minutes ?? 10)) : null
    if (pick) return { chapter: Math.min(done + 1, flip.shape.chapters), gentle: pick.chapter.kind === 'gentle', practice: pick.practice, minutes: pick.chapter.minutes, reached: journey.progress?.reached ?? [], why: pick.why, done }
    return { chapter: Math.min(done + 1, flip.shape.chapters), gentle, practice: practiceFor(flip.id, done, readHealth(), gentle), minutes: gentle ? LIGHT_MINUTES : asked >= 5 ? asked : (journey.record?.minutes ?? 10), reached: journey.progress?.reached ?? [], why: '', done }
  })
  const { chapter, practice, minutes } = set
  // `?land=feel` opens on the check-in, for review (like `?journey=` loads a sample).
  const [stage, setStage] = useState<Stage>(() => (params.get('land') === 'feel' ? 'feel' : 'play'))
  const [mood, setMood] = useState(0)
  const [saved, setSaved] = useState(0)
  const [playAt, setPlayAt] = useState(0)
  const [read, setRead] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [short] = useState(() => typeof window !== 'undefined' && window.innerHeight < 720)
  const [notForMe, setNotForMe] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [hour] = useState(() => new Date().getHours())
  const closeAsk = useCallback(() => setAskOpen(false), [])

  useEffect(() => {
    const t = chapterTrack(flip, chapter)
    if (t) load(t)
  }, [flip, chapter, load])

  /** The chapter is over, by itself or early. It counts from here, answered or not. */
  const land = () => {
    fadeOut(4000)
    clearOpen()
    logEvent('feat.use', { f: 'player.finish', ch: chapter })
    if (inPilot()) {
      const state: PilotFinish = { id: pilotId(), title: `Chapter ${chapter} · ${flipName(flip)}`, minutes, listened: clock.t, next: '/home', nextState: {} }
      navigate('/pilot/check-in', { state })
      return
    }
    const at = addPlay()
    if (v19) addKind(at, practice.id)
    setPlayAt(at)
    setStage('feel')
  }
  // A faster clock for a review (`?speed=30`); staging only, like every v18 screen.
  const clock = useChapterClock({ on: stage === 'play', slug: flip.slug, chapter, practice, minutes, playing, speed: Math.min(120, Math.max(1, Number(params.get('speed')) || 1)), onEnd: land })
  useReader(clock.cue.say, read && playing && stage === 'play')
  useEffect(() => {
    if (stage !== 'feel' || mood) return
    const t = window.setTimeout(() => setStage('asleep'), ASLEEP_MS)
    return () => window.clearTimeout(t)
  }, [stage, mood])

  const left = leftWords(clock.total - clock.t)
  const started = clock.t > 0
  const home = () => {
    stop()
    navigate('/home')
  }
  function save() {
    if (!mood) return
    answerPlay(playAt || addPlay(), mood)
    logEvent('feat.use', { f: 'player.checkin', ch: chapter, mood })
    setSaved(mood)
    journey.refresh()
    feel('rest', 12)
    setStage('after')
  }
  function skip() {
    dropQuestion(playAt || addPlay())
    journey.refresh()
    setStage('after')
  }
  const next = journey.progress?.next ?? null
  const light = stage === 'after' ? journey.milestones.filter((m) => journey.progress?.reached.includes(m.id) && !set.reached.includes(m.id)).at(-1) : undefined
  useEffect(() => {
    if (light) markSeen(light.id)
  }, [light])
  usePlayerKeys({ onSpace: stage === 'play' ? toggle : undefined, onEscape: home })
  const words = saved ? afterWords(saved) : { title: 'That is fine', line: 'The chapter counts all the same.' }

  return (
    <div data-v18-player={stage === 'play' ? (playing ? 'playing' : 'paused') : stage} data-v18-practice={practice.id} className={`v18-dusk ${stage === 'asleep' ? 'v18-dusk-asleep' : ''} relative flex h-dvh flex-col overflow-hidden ${CREAM}`}>
      <PageMeta title={`Chapter ${chapter}`} description={practice.what} />
      <div className="mx-auto flex h-full w-full max-w-[402px] flex-col px-24 lg:max-w-[520px]" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
        <header className="flex items-center gap-8 py-12">
          <button type="button" aria-label="Close" onClick={home} className={quiet}><X size={20} /></button>
          <span className="flex-1" />
          {stage === 'play' && canRead() && (
            <button type="button" data-v18-read={read ? 'on' : 'off'} aria-pressed={read} aria-label={read ? 'Stop reading the words aloud' : 'Read the words aloud'} onClick={() => setRead((r) => !r)} className={`${quiet} ${read ? '!bg-[#FFE682] !text-[#331B04]' : ''}`}><BookOpenText size={19} /></button>
          )}
          {stage === 'play' && (
            <div className="relative">
              <button type="button" aria-label="More" aria-expanded={moreOpen} onClick={() => setMoreOpen((x) => !x)} className={quiet}><MoreHorizontal size={20} /></button>
              {moreOpen && (
                <div role="menu" className="v18-in absolute right-0 top-52 z-10 flex w-[220px] flex-col overflow-hidden rounded-16 bg-[#FFFDF8] py-4 text-[16px] text-[#331B04] shadow-lg">
                  <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setAskOpen(true))} className="flex min-h-[48px] items-center gap-10 px-16 text-left"><Sparkles size={17} aria-hidden="true" className="text-[#C98A00]" />Ask Aurelia</button>
                  <button type="button" role="menuitem" onClick={() => navigate('/help-now')} className="min-h-[48px] px-16 text-left">Need someone now?</button>
                </div>
              )}
            </div>
          )}
        </header>

        {stage === 'play' && (
          <>
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <p className={`text-[14px] leading-[20px] ${DIM}`}>Chapter {chapter} · {practice.name}</p>
              <SunV18 size={236} still={!playing} mood={playing ? 'full' : 'rest'} breath={playing && clock.cue.paced ? phaseAt(clock.t) : undefined} label={playing ? 'Pause' : started ? 'Carry on' : 'Play'} onPress={toggle} data-v18-quiet={playing ? '' : undefined}>
                {playing ? <Pause size={30} fill="currentColor" strokeWidth={0} /> : <Play size={34} fill="currentColor" strokeWidth={0} style={{ marginLeft: 5 }} />}
              </SunV18>
              {/* The words stay still; only this follows the breath, so they can never say the opposite. */}
              <p data-v18-phase="" aria-hidden="true" className={`mt-12 h-20 text-[15px] leading-[20px] ${DIM}`}>{playing && clock.cue.paced ? (phaseAt(clock.t) === 'in' ? 'In' : 'Out') : ''}</p>
              {started || playing ? (
                <p key={clock.cue.at} data-v18-line="" aria-live="polite" className={`v18-line mt-8 min-h-[96px] max-w-[20ch] text-balance text-[24px] font-light leading-[32px] tracking-[-0.01em] ${CREAM}`}>{clock.cue.say}</p>
              ) : (
                <p className={`mt-8 min-h-[96px] max-w-[28ch] text-[17px] leading-[26px] ${DIM}`}>{practice.what}</p>
              )}
            </div>
            <section aria-label="This chapter">
              <h1 className="sr-only">Chapter {chapter}: {practice.name}, {minutes} minutes</h1>
              <Line t={clock.t} total={clock.total} seek={clock.seek} label={left} />
              <p data-v18-left="" className={`text-center text-[14px] leading-[20px] ${DIM}`}>{started ? left : `${minutes} min`}</p>
              {/* Always the same height, so pausing does not move the light. */}
              <div className="mt-12 flex min-h-[104px] flex-col items-center justify-end gap-4">
                {!playing && started && (
                  <>
                    <button type="button" data-v18-carry-on="" onClick={toggle} className="v18-in u-press h-56 w-full rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04]">Carry on</button>
                    <button type="button" data-v18-finish="" onClick={land} className={`u-press min-h-[44px] px-16 text-[15px] ${CREAM}`}>End here</button>
                  </>
                )}
              </div>
              <p data-desk-keys="" className="hidden">{PLAYER_KEYS_HINT}</p>
            </section>
          </>
        )}

        {stage === 'feel' && <FeelV18 mood={mood} onMood={setMood} onSave={save} onSkip={skip} />}

        {stage === 'asleep' && (
          <button type="button" data-v18-asleep="" onClick={() => setStage('feel')} className={`flex flex-1 flex-col items-center justify-center gap-24 text-center ${DIM}`}>
            <SunV18 size={96} mood="rest" still />
            <span className="text-[17px] leading-[26px]">Sleep well. I will ask another time.</span>
          </button>
        )}

        {stage === 'after' && (
          <div data-v18-after="" className={`flex flex-1 flex-col text-center ${v19 ? 'min-h-0' : ''}`}>
            {/* v19 and later add lines here: on a short phone they scroll, and the button under them stays in reach. */}
            <div data-v19-after-scroll="" className={v19 ? 'flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pb-12' : 'contents'}>
            <div className="flex flex-1 flex-col items-center justify-center">
              {/* J505: on a short phone (under 720px tall) the light is smaller, so the button under it is never cut off. */}
              <SunV18 size={short ? 92 : v20 ? 112 : 148} mood="rest" />
              <p className={`v18-in mt-16 text-[14px] leading-[20px] ${DIM}`}>Chapter {chapter} is done{saved ? ` · you felt ${FEEL_WORDS[saved - 1].toLowerCase()}` : ''}</p>
              <Words as="h1" text={words.title} className={`mt-8 block text-[30px] font-light leading-[37px] tracking-[-0.02em] ${CREAM}`} />
              <p className={`v18-in mt-10 max-w-[30ch] text-[16px] leading-[24px] ${DIM}`} style={{ '--d': 420 } as React.CSSProperties}>{words.line}</p>
              {(light || next) && (
                <div data-v18-light={light?.id} className="v18-in mt-24 w-full rounded-24 bg-white/8 px-18 py-14 text-left" style={{ '--d': 620 } as React.CSSProperties}>
                  {light && (
                    <p className="flex items-center gap-10 text-[16px] leading-[24px]"><span className="v18-gem shrink-0" data-s="done" aria-hidden="true">{light.n}</span><span><span className={`font-medium ${CREAM}`}>A light came on: {light.name}.</span> <span className={DIM}>{light.changed}</span></span></p>
                  )}
                  {next && !light && journey.progress && (
                    <>
                      <p className={`text-[14px] leading-[20px] ${DIM}`}>On the way to <span className={`font-medium ${CREAM}`}>{next.milestone.name}</span></p>
                      <div className="mt-10 h-8 overflow-hidden rounded-full bg-white/12" role="img" aria-label={`${next.remaining} to go`}>
                        <div className="v18-fill" style={{ '--from': stretch(journey.milestones, journey.progress).from, '--to': stretch(journey.milestones, journey.progress).to } as React.CSSProperties} />
                      </div>
                    </>
                  )}
                  {next && <p className={`mt-8 text-[14px] leading-[20px] ${DIM}`}>{light ? `Next: ${next.remaining}` : cap(next.remaining)}.</p>}
                </div>
              )}
            </div>
            {saved > 0 && saved <= 2 && <Link to="/help-now" className={`mx-auto mb-8 inline-flex min-h-[44px] items-center text-[15px] underline underline-offset-4 ${CREAM}`}>Need someone now?</Link>}
            {v20 && saved > 0 && <div className="mb-12"><WordsV20 mood={saved} at={playAt} /></div>}
            {v19 && (notForMe ? (
              <p data-v19-rested="" role="status" className={`mx-auto mb-8 text-[14px] leading-[20px] ${DIM}`}>{practice.name} will rest for a while.</p>
            ) : (
              <button type="button" data-v19-not-for-me="" onClick={() => (addNo(practice.id, set.done + 1), setNotForMe(true))} className={`u-press mx-auto mb-4 inline-flex min-h-[44px] items-center px-16 text-[14px] ${DIM}`}>This one is not for me</button>
            ))}
            </div>
            <button type="button" data-v18-rest="" onClick={home} className="u-press h-56 w-full shrink-0 rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04]">{restLabel(hour)}</button>
          </div>
        )}
      </div>
      {askOpen && <Ask chip={contextChip(chapter, minutes * 60)} title={`Chapter ${chapter}, ${practice.name.toLowerCase()}`} chat={`/chat/${flip.slug}`} onClose={closeAsk} />}
    </div>
  )
}

/** The ask sheet; what is typed is read for risk before it goes anywhere. */
function Ask({ chip, title, chat, onClose }: { chip: string; title: string; chat: string; onClose: () => void }) {
  const navigate = useNavigate()
  const { stop } = useAudioPlayer()
  return (
    <PlayerAskSheetV15
      chip={chip}
      onClose={onClose}
      onSend={(message) => {
        if (needsHelp(message)) {
          markRisk()
          stop()
          return navigate('/help-now', { state: { heard: true } })
        }
        navigate(chat, { state: { ask: askWithContext(message, chip, title) } })
      }}
      onVoice={() => navigate(chat, { state: { startVoice: true } })}
    />
  )
}

/** Anything else from the library: a recording, played once, with a clear end and two ways on. */
function RecordingV18() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const session = findSession(slug)!
  const version = findVersion(session, params.get('v'))
  const named = (location.state as { as?: Named } | null)?.as
  const { playing, elapsed, duration, load, toggle, stop, fadeOut, seek } = useAudioPlayer()
  const [ended, setEnded] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const closeAsk = useCallback(() => setAskOpen(false), [])
  const title = named?.title ?? version?.title ?? session.title
  const author = named?.author ?? session.author
  useEffect(() => {
    load({ slug: version ? `${session.slug}#${version.id}` : named ? `${session.slug}#draft` : session.slug, href: `${location.pathname}${location.search}`, title, author, photo: version?.photo ?? session.photo, gradient: version?.gradient ?? session.gradient })
  }, [session, version, named, load, location.pathname, location.search, title, author])
  // The element loops for the other players; here the end is the end.
  const over = playing && duration > 1 && elapsed >= duration - 0.6
  const latest = useRef(fadeOut)
  useEffect(() => {
    latest.current = fadeOut
  })
  useEffect(() => {
    if (!over) return
    latest.current(500)
    // oxlint-disable-next-line react/set-state-in-effect -- the audio element's clock is the external system
    setEnded(true)
  }, [over])
  const shown = ended ? duration : Math.min(elapsed, duration)
  const again = () => {
    setEnded(false)
    seek(0)
    toggle()
  }
  const home = () => {
    stop()
    navigate(-1)
  }
  usePlayerKeys({ onSpace: ended ? again : toggle, onEscape: home })
  return (
    <div data-v18-player={ended ? 'ended' : playing ? 'playing' : 'paused'} className={`v18-dusk relative flex h-dvh flex-col overflow-hidden ${CREAM}`}>
      <PageMeta title={session.title} description={session.description} />
      <div className="mx-auto flex h-full w-full max-w-[402px] flex-col px-24 lg:max-w-[520px]" style={{ paddingBottom: 'max(20px, env(safe-area-inset-bottom))' }}>
        <header className="flex items-center gap-8 py-12">
          <button type="button" aria-label="Close" onClick={home} className={quiet}><X size={20} /></button>
          <span className="flex-1" />
          <SoundSwitchV18 dark />
          <div className="relative">
            <button type="button" aria-label="More" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className={quiet}><MoreHorizontal size={20} /></button>
            {moreOpen && (
              <div role="menu" className="v18-in absolute right-0 top-52 z-10 flex w-[200px] flex-col overflow-hidden rounded-16 bg-[#FFFDF8] py-4 text-[16px] text-[#331B04] shadow-lg">
                <button type="button" role="menuitem" onClick={() => navigate(`/session/${session.slug}`)} className="min-h-[48px] px-16 text-left">Session details</button>
                <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setAskOpen(true))} className="min-h-[48px] px-16 text-left">Ask Aurelia</button>
                <button type="button" role="menuitem" onClick={() => (setMoreOpen(false), setShareOpen(true))} className="min-h-[48px] px-16 text-left">Share</button>
              </div>
            )}
          </div>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <SunV18 size={236} still={!playing} mood={playing ? 'full' : 'rest'} label={playing ? 'Pause' : ended ? 'Play again' : 'Play'} onPress={ended ? again : toggle}>
            {playing ? <Pause size={30} fill="currentColor" strokeWidth={0} /> : <Play size={34} fill="currentColor" strokeWidth={0} style={{ marginLeft: 5 }} />}
          </SunV18>
          <h1 className={`mt-24 text-[24px] font-light leading-[32px] ${CREAM}`}>{ended ? 'That was it' : title}</h1>
          <p className={`mt-4 text-[14px] leading-[20px] ${DIM}`}>{ended ? title : author}</p>
        </div>
        <Line t={shown} total={duration} seek={(s) => (setEnded(false), seek(s))} label={leftWords(duration - shown)} />
        <div className="mt-12 flex min-h-[104px] flex-col items-center justify-end gap-4">
          {ended && (
            <>
              <button type="button" data-v18-back="" onClick={home} className="v18-in u-press h-56 w-full rounded-full bg-[#FFF6E6] text-[17px] font-semibold text-[#331B04]">Done</button>
              <button type="button" onClick={again} className={`u-press min-h-[44px] px-16 text-[15px] ${CREAM}`}>Play again</button>
            </>
          )}
        </div>
        <p data-desk-keys="" className="hidden">{PLAYER_KEYS_HINT}</p>
      </div>
      {shareOpen && <ShareSheet title={session.title} url={window.location.href} onClose={() => setShareOpen(false)} />}
      {askOpen && <Ask chip={contextChip(1, duration)} title={title} chat={`/chat/${session.slug}`} onClose={closeAsk} />}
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
