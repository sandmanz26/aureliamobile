import { ChevronRight, HeartPulse, Moon, Play, Sun, Volume2, VolumeX, Wind, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { buildChatStateUrl } from '../v13/chatParams'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { KICK_FLIPS, flipName } from '../v15/kickstart'
import { applySampleFromSearch, logEvent } from '../v15/store'
import { useCoachAction } from '../v15/useCoachAction'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { AskV18 } from './AskV18'
import { RoadV18 } from './RoadV18'
import { BREATH, feel, hush, play, setSound, useSoundOn } from './sound'
import { MotesV18, SunV18, Words } from './SunV18'
import { BREATHS, LIGHTER_ASK, afterBreath, breathWord, greeting, sunMood, timeOfDay } from './today'

/**
 * Design v18: Today, the home for a signed-in person (docs/design/v18-ux-audit.md).
 *
 * v15's Create put the plan in one card on a long page with the same weight as everything else. Here the page is
 * the coach moment: what Aurelia says now, and one light to tap. The light is alive (it breathes, it answers a tap,
 * it rests when tonight is done), it can lead one slow minute of breathing before a chapter, and the plan is one
 * line you can run a finger along.
 */
const INK = 'text-[#331B04]'
const SOFT = 'text-[#6B5A49]'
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
      className={`u-press flex size-44 shrink-0 items-center justify-center rounded-full ${dark ? 'bg-white/10 text-[#FFF6E6]' : 'v18-card text-[#6B5A49]'}`}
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
  const playTonight = j.coach.action.to === 'play'
  const go = () => {
    logEvent('coach.tap', { c: j.coach.kind, at: 'create' })
    feel(playTonight ? 'begin' : 'step', 12)
    act(j.coach)
  }
  const breathing = breath.phase !== null

  return (
    <div data-v18-today={flip ? 'plan' : 'new'} data-time={timeOfDay(hour)} className="v18-sky -mt-[30px] flex min-h-[calc(100dvh-var(--staging-bar,0px)-72px)] flex-col px-20 pb-12 pt-[42px] lg:mx-auto lg:mt-24 lg:min-h-[680px] lg:max-w-[520px] lg:rounded-32 lg:px-40 lg:py-32">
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
                <p className={`v18-in text-[14px] leading-[20px] ${SOFT}`}>{greeting(hour)} · {j.coach.eyebrow}</p>
                <Words as="h1" id="v18-title" text={j.coach.title} className={`mt-8 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
                <p className={`v18-in mt-12 max-w-[34ch] text-[17px] leading-[26px] ${SOFT}`} style={{ '--d': 420 } as React.CSSProperties}>{breathed || j.coach.line}</p>
              </>
            )}
          </section>

          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <SunV18
              size={breathing ? 208 : 184}
              mood={sunMood(j.coach.kind)}
              breath={breath.phase}
              orbit={j.coach.kind === 'streak' ? (j.progress?.currentStreak ?? 0) : 0}
              data-v18-primary={playTonight ? 'play' : 'next'}
              label={breathing ? 'Stop the breathing' : playTonight ? `${j.coach.action.label}, chapter ${n} of ${flip.shape.chapters}` : j.coach.action.label}
              onPress={breathing ? () => breath.stop() : go}
            >
              {!breathing && (playTonight ? <Play size={30} fill="currentColor" strokeWidth={0} style={{ marginLeft: 4 }} /> : <ChevronRight size={32} />)}
            </SunV18>
            {breathing ? (
              <>
                <ol aria-label={`${breath.done} of ${BREATHS} breaths`} className="mt-20 flex gap-8">
                  {Array.from({ length: BREATHS }, (_, i) => (
                    <li key={i} className={`size-8 rounded-full transition-colors duration-700 ${i < breath.done ? 'bg-[#F2B705]' : 'bg-[#EADFCF]'}`} />
                  ))}
                </ol>
                <button type="button" data-v18-breathe-stop="" onClick={() => breath.stop()} className={`u-press mt-12 min-h-[48px] rounded-full px-24 text-[16px] font-medium ${INK}`}>That is enough</button>
              </>
            ) : (
              <>
                <p className={`mt-16 text-[20px] font-medium leading-[26px] ${INK}`}>{j.coach.action.label}</p>
                <p className={`mt-2 text-[14px] leading-[20px] ${SOFT}`}>{playTonight ? `Chapter ${n} of ${flip.shape.chapters} · ${j.record?.minutes ?? 10} min` : flipName(flip)}</p>
                <div className="mt-12 flex items-center justify-center gap-8">
                  <button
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
                  </button>
                  {playTonight && (
                    <Link to={buildChatStateUrl({ state: 'empty', from: 'coach', ask: LIGHTER_ASK })} data-v18-lighter="" className={`u-tap inline-flex min-h-[44px] items-center whitespace-nowrap px-8 text-[14px] ${SOFT}`}>Not up to it tonight?</Link>
                  )}
                </div>
              </>
            )}
          </div>

          {!breathing && j.progress && (
            <>
              <RoadV18 shape={flip.shape} milestones={j.milestones} progress={j.progress} onOpen={() => navigate('/wellness', { state: { tab: 'Path' } })} />
              <AskV18 placeholder="Ask Aurelia anything" />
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
