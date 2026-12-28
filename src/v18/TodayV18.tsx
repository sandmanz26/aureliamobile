import { ChevronRight, HeartPulse, Phone, Moon, Play, Sun, Volume2, VolumeX, Wind, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { KICK_FLIPS, flipName } from '../v15/kickstart'
import { applySampleFromSearch, logEvent } from '../v15/store'
import { useCoachAction } from '../v15/useCoachAction'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { AskV18 } from './AskV18'
import { RoadV18 } from './RoadV18'
import { BREATH, feel, hush, play, setSound, useSoundOn } from './sound'
import { MotesV18, SunV18, Words } from './SunV18'
import { useAudioPlayer } from '../audio/AudioPlayerContext'
import { LIGHT_MINUTES, canPace, leftWords, practiceFor, twoHard, PRACTICES, type PracticeId } from './practice'
import { adoptSample, byId19, tonight19 } from '../v19/tonight'
import { useV19 } from '../v19/useV19'
import { NightV20, NowLinkV20, ReminderAskV20 } from '../v20/CareV20'
import { useV20 } from '../v20/useV20'
import { NextV22 } from '../v22/NextV22'
import { nextWords } from '../v22/next'
import { useV22 } from '../v22/useV22'
import { answerPlay, dropQuestion, openQuestion, readHealth, readOpen, riskToday } from './store'
import { BREATHS, FEEL_WORDS, afterBreath, breathWord, greeting, sunMood, timeOfDay } from './today'
import { useBeginChapter } from './useChapter'

/**
 * Design v18: Today, the home for a signed-in person (docs/design/v18-ux-audit.md).
 *
 * v15's Create put the plan in one card on a long page with the same weight as everything else. Here the page is
 * the coach moment: what Aurelia says now, and one light to tap. The light is alive (it breathes, it answers a tap,
 * it rests when tonight is done), it can lead one slow minute of breathing before a chapter, and the plan is one
 * line you can run a finger along.
 */
const INK = 'text-dusk-ink'
const SOFT = 'text-dusk-muted'
const ICONS: Record<string, LucideIcon> = { sleep: Moon, stress: Wind, worry: HeartPulse, mood: Sun }

/** The one switch for sound and touch. It says what it is, and turning it on lets you hear what you turned on. */
export function SoundSwitchV18({ dark = false }: { dark?: boolean }) {
  const on = useSoundOn()
  return (
    <button
      type="button"
      data-v18-sound={on ? 'on' : 'off'}
      aria-pressed={on}
      aria-label={on ? 'Sound is on. Turn sound off' : 'Sound is off. Turn sound on'}
      onClick={() => {
        setSound(!on)
        if (!on) play('choose')
      }}
      className={`u-press flex size-44 shrink-0 items-center justify-center rounded-full ${dark ? 'bg-white/10 text-[#FFF6E6]' : 'v18-card text-dusk-muted'}`}
    >
      {on ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
    </button>
  )
}

/** One slow minute: six breaths, four seconds in and six out, led by the light and a soft tone. Stops whenever asked. */
function useBreath(onEnd: (done: number) => void) {
  const [phase, setPhase] = useState<'in' | 'out' | null>(null)
  const [done, setDone] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const count = useRef(0)
  function stop(finished = false) {
    window.clearTimeout(timer.current)
    if (!finished) hush()
    setPhase(null)
    onEnd(count.current)
  }
  function breatheIn() {
    setPhase('in')
    play('in')
    timer.current = window.setTimeout(() => {
      setPhase('out')
      play('out')
      timer.current = window.setTimeout(() => {
        count.current += 1
        setDone(count.current)
        if (count.current >= BREATHS) stop(true)
        else breatheIn()
      }, BREATH.out * 1000)
    }, BREATH.in * 1000)
  }
  function start() {
    count.current = 0
    setDone(0)
    breatheIn()
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return { phase, done, start, stop }
}

export default function TodayV18() {
  const [, setTick] = useState(0)
  // A review sample in the address (`?journey=tonight`) loads before the first read.
  useState(() => applySampleFromSearch(window.location.search))
  const [hour] = useState(() => new Date().getHours())
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const navigate = useNavigate()
  const flip = j.flip
  const [breathed, setBreathed] = useState('')
  const onBreathEnd = useCallback((n: number) => {
    setBreathed(afterBreath(n))
    logEvent('feat.use', { f: 'today.breathe', n })
    if (n >= BREATHS) play('rest')
  }, [])
  const breath = useBreath(onBreathEnd)
  useEffect(() => {
    logEvent('coach.shown', { c: j.coach.kind, at: 'create' })
  }, [j.coach.kind])
  const n = flip ? Math.min((j.progress?.done ?? 0) + 1, flip.shape.chapters) : 0
  // The day something they typed read as risk, talking to someone comes first and no chapter is offered (J498).
  const risk = riskToday()
  const playTonight = j.coach.action.to === 'play' && !risk
  const begin = useBeginChapter()
  const { track, stop } = useAudioPlayer()
  // Coming back from a chapter (the back button) leaves its sound behind; Today is quiet.
  const [arrivedWithSound] = useState(() => track?.slug.includes('#ch') ?? false)
  useEffect(() => {
    if (arrivedWithSound) stop()
  }, [arrivedWithSound, stop])
  const [health] = useState(readHealth)
  const gentle = !!flip && twoHard(j.checkIns)
  const half = flip && playTonight ? readOpen(flip.slug, n) : null
  // v19: the brain picks the chapter (kind, length and why) from what this person has played and answered.
  const v19 = useV19()
  const v20 = useV20()
  const v22 = useV22()
  if (v19 && flip) adoptSample(flip, j.checkIns, !!j.record?.example, j.record?.minutes ?? 10)
  const pick = v19 && flip ? tonight19(flip, j.checkIns, n - 1, j.record?.minutes ?? 10) : null
  const minutes = pick ? pick.chapter.minutes : gentle ? LIGHT_MINUTES : (j.record?.minutes ?? 10)
  const practice = half ? (v19 ? byId19(half.practice) : PRACTICES[half.practice as PracticeId]) : (pick?.practice ?? (flip ? practiceFor(flip.id, n - 1, health, gentle) : null))
  const go = () => {
    logEvent('coach.tap', { c: risk ? 'risk' : j.coach.kind, at: 'create' })
    if (risk) return navigate('/help-now')
    feel(playTonight ? 'begin' : 'step', 12)
    if (playTonight && flip) return begin(flip, n, `coach.${j.coach.kind}`, half?.minutes === LIGHT_MINUTES ? { minutes: LIGHT_MINUTES } : {})
    act(j.coach)
  }
  const shorter = () => {
    if (!flip) return
    feel('begin', 12)
    begin(flip, n, 'today.short', { minutes: LIGHT_MINUTES })
  }
  const label = half ? 'Carry on' : playTonight ? 'Begin' : j.coach.action.label
  const [question, setQuestion] = useState(openQuestion)
  const answer = (mood: number) => {
    if (!question) return
    if (mood) {
      answerPlay(question.at, mood)
      feel(`feel${mood as 1 | 2 | 3 | 4 | 5}`)
    } else dropQuestion(question.at)
    setQuestion(null)
    j.refresh()
  }
  const breathing = breath.phase !== null

  return (
    <div data-v18-today={flip ? 'plan' : 'new'} data-time={timeOfDay(hour)} className="v18-sky -mt-[30px] flex min-h-[calc(100dvh-var(--staging-bar,0px)-72px-env(safe-area-inset-bottom))] flex-col px-20 pb-12 pt-[42px] lg:mx-auto lg:mt-24 lg:min-h-[680px] lg:max-w-[520px] lg:rounded-32 lg:px-40 lg:py-32">
      <PageMeta title="Today" />
      <div className="v18-sky-clip lg:rounded-32"><MotesV18 /></div>
      <header className="flex items-center gap-12">
        <AureliaLogo iconSize={26} markOnly />
        <span className="flex-1" />
        <Link to="/help-now" className={`u-tap text-[14px] leading-[20px] underline decoration-[#D9C7A8] underline-offset-4 ${SOFT}`}>Need someone now?</Link>
        <SoundSwitchV18 />
      </header>

      {flip ? (
        <>
          <section aria-labelledby="v18-title" className="mt-20 min-h-[140px]">
            {breathing ? (
              <>
                <p className={`text-[14px] leading-[20px] ${SOFT}`}>One slow minute · breath {Math.min(breath.done + 1, BREATHS)} of {BREATHS}</p>
                <p id="v18-title" key={breath.phase} aria-live="polite" className={`v18-line mt-8 text-[36px] font-light leading-[44px] tracking-[-0.02em] ${INK}`}>{breathWord(breath.phase!)}</p>
                <p className={`mt-12 text-[16px] leading-[24px] ${SOFT}`}>Follow the light. Nothing else to do.</p>
              </>
            ) : (
              <>
                <p className={`v18-in text-[14px] leading-[20px] ${SOFT}`}>{risk ? greeting(hour) : `${greeting(hour)} · ${j.coach.eyebrow}`}</p>
                <Words as="h1" id="v18-title" text={j.coach.title} className={`mt-8 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
                <p className={`v18-in mt-12 max-w-[34ch] text-[17px] leading-[26px] ${SOFT}`} style={{ '--d': 420 } as React.CSSProperties}>{breathed || j.coach.line}</p>
              </>
            )}
          </section>

          {question && !breathing && !risk && (
            <section data-v18-question="" aria-label="Your last chapter" className="v18-card v18-in mt-16 rounded-24 px-16 pb-8 pt-14">
              <p className={`text-[16px] leading-[24px] ${INK}`}>Your last chapter ended quietly. How did it leave you?</p>
              <div className="mt-10 grid grid-cols-5 gap-4">
                {FEEL_WORDS.map((w, i) => (
                  <button key={w} type="button" onClick={() => answer(i + 1)} className={`u-press min-h-[48px] rounded-12 bg-[#FFF3D6] px-2 text-[13px] leading-[16px] ${INK}`}>{w}</button>
                ))}
              </div>
              <button type="button" onClick={() => answer(0)} className={`u-press mx-auto flex min-h-[44px] items-center px-16 text-[14px] ${SOFT}`}>Skip</button>
            </section>
          )}

          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <SunV18
              size={breathing ? 208 : v22 ? 156 : 184}
              mood={risk ? 'soft' : sunMood(j.coach.kind)}
              breath={breath.phase}
              orbit={!risk && j.coach.kind === 'streak' ? (j.progress?.currentStreak ?? 0) : 0}
              data-v18-primary={playTonight ? 'play' : 'next'}
              label={breathing ? 'Stop the breathing' : playTonight ? `${label}, chapter ${n} of ${flip.shape.chapters}, ${practice?.name}` : label}
              onPress={breathing ? () => breath.stop() : go}
            >
              {!breathing && (playTonight ? <Play size={30} fill="currentColor" strokeWidth={0} style={{ marginLeft: 4 }} /> : risk ? <Phone size={28} /> : <ChevronRight size={32} />)}
            </SunV18>
            {breathing ? (
              <>
                <ol aria-label={`${breath.done} of ${BREATHS} breaths`} className="mt-20 flex gap-8">
                  {Array.from({ length: BREATHS }, (_, i) => (
                    <li key={i} className={`size-8 rounded-full transition-colors duration-700 ${i < breath.done ? 'bg-[#F2B705]' : 'bg-dusk-line'}`} />
                  ))}
                </ol>
                <button type="button" data-v18-breathe-stop="" onClick={() => breath.stop()} className={`u-press mt-12 min-h-[48px] rounded-full px-24 text-[16px] font-medium ${INK}`}>That is enough</button>
              </>
            ) : (
              <>
                {v22 ? (
                  <div className="mt-16"><NextV22 at="today" kind={risk ? 'help' : playTonight ? 'play' : 'go'} onPress={go}>{nextWords({ risk, half: !!half, play: playTonight, n, label })}</NextV22></div>
                ) : (
                  <p className={`mt-16 text-[20px] font-medium leading-[26px] ${INK}`}>{label}</p>
                )}
                <p data-v18-tonight="" className={`mt-2 text-[14px] leading-[20px] ${SOFT}`}>{playTonight && practice ? `${practice.name} · ${half ? leftWords(half.minutes * 60 - half.t).toLowerCase() : `${minutes} min`}` : risk ? 'A real person, now' : flipName(flip)}</p>
                {pick && playTonight && !half && <p data-v19-why={pick.chapter.kind} className={`whitespace-nowrap text-[13px] leading-[18px] ${SOFT}`}>{pick.why}</p>}
                <div className={`${pick ? 'mt-8' : 'mt-12'} flex items-center justify-center gap-8`}>
                  {canPace(health) && <button
                    type="button"
                    data-v18-breathe=""
                    onClick={() => {
                      setBreathed('')
                      breath.start()
                    }}
                    className={`v18-card u-press inline-flex min-h-[44px] items-center gap-8 rounded-full px-16 text-[15px] font-medium ${INK}`}
                  >
                    <Wind size={16} aria-hidden="true" className="text-[#C98A00]" />
                    {playTonight ? 'Breathe first · 1 min' : 'Breathe · 1 min'}
                  </button>}
                  {playTonight && !half && minutes > LIGHT_MINUTES && (
                    <button type="button" data-v18-lighter="" onClick={shorter} className={`u-press inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-10 text-[15px] ${SOFT}`}>Shorter · {LIGHT_MINUTES} min</button>
                  )}
                </div>
              </>
            )}
          </div>

          {!breathing && j.progress && (
            <>
              {v20 && !risk && <NightV20 flip={flip} checkIns={j.checkIns} />}
              {!risk && <RoadV18 shape={flip.shape} milestones={j.milestones} progress={j.progress} onOpen={() => navigate('/wellness', { state: { tab: 'Path' } })} />}
              <AskV18 placeholder="Ask Aurelia anything" />
              {v20 && !risk && <NowLinkV20 flip={flip} />}
              {v20 && !risk && j.progress.done >= 1 && <div data-v20-slot="" className="mt-8"><ReminderAskV20 flip={flip} done={j.progress.done} /></div>}
            </>
          )}
        </>
      ) : (
        <>
          <section aria-labelledby="v18-title" className="mt-20">
            <SunV18 size={64} />
            <p className={`v18-in mt-12 text-[14px] leading-[20px] ${SOFT}`}>{greeting(hour)}</p>
            <Words as="h1" id="v18-title" text="What would you like to change?" className={`mt-8 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
            <p className={`v18-in mt-12 text-[17px] leading-[26px] ${SOFT}`} style={{ '--d': 380 } as React.CSSProperties}>Pick the one that is closest. There is no wrong answer.</p>
            <ul className="mt-20 flex flex-col gap-10">
              {KICK_FLIPS.map((k, i) => {
                const Icon = ICONS[k.id] ?? Sun
                return (
                  <li key={k.id} className="v18-in" style={{ '--d': 460 + i * 70 } as React.CSSProperties}>
                    <button
                      type="button"
                      data-v18-goal={k.id}
                      aria-label={k.choice}
                      onClick={() => {
                        logEvent('coach.tap', { c: 'kickstart', at: 'create' })
                        feel('choose')
                        navigate('/start', { state: { goal: k.id } })
                      }}
                      className="v18-card v18-choice flex min-h-[72px] w-full items-center gap-14 rounded-24 px-16 text-left"
                    >
                      <span className="v18-choice-icon flex size-44 shrink-0 items-center justify-center rounded-full bg-[#FFF3D6] text-[#8A4B08]" aria-hidden="true"><Icon size={21} strokeWidth={1.6} /></span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[17px] font-medium leading-[24px] ${INK}`}>{k.choice}</span>
                        <span className={`block text-[14px] leading-[20px] ${SOFT}`}>Towards {k.good}</span>
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#B8A68F]" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
          <div className="mt-auto pt-20">
            <AskV18 placeholder="Or say it in your own words" />
          </div>
        </>
      )}
      <JourneyMomentV15 j={{ ...j, refresh: () => { j.refresh(); setTick((x) => x + 1) } }} />
    </div>
  )
}
