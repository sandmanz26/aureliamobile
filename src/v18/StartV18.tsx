import { ArrowLeft, Check, Clock, Flag, HeartPulse, Headphones, MessageCircle, Moon, Play, Sun, Wind, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { buildChatStateUrl } from '../v13/chatParams'
import { KICK_FLIPS, MINUTE_CHOICES, flipName, whatItTakes, type KickFlip } from '../v15/kickstart'
import { milestonesFor } from '../v15/milestones'
import { beginFlip, logEvent } from '../v15/store'
import { HEALTH_CHOICES, practiceFor, type Health } from './practice'
import { feel, play } from './sound'
import { clearPlan, writeHealth } from './store'
import { HEALTH_CHOICES_19, chapterFor19, practice19, type Health19 } from '../v19/brain'
import { clearPlan19, writeHealth19 } from '../v19/store'
import { useV19 } from '../v19/useV19'
import { clearPlan20 } from '../v20/store'
import { useV20 } from '../v20/useV20'
import { SunV18, Words } from './SunV18'
import { SoundSwitchV18 } from './TodayV18'
import { v18Milestones } from './today'
import { useBeginChapter } from './useChapter'

type Step = 'goal' | 'time' | 'health' | 'plan'
const ORDER: Step[] = ['goal', 'time', 'health', 'plan']
/** What the plan is, in terms of what they will do; never what it will cure (audit F22). */
const WHY: Record<string, string> = {
  sleep: 'You chose sleep. Each evening is one short practice that settles your body before bed.',
  stress: 'You chose stress. Each evening is one short practice that lets your body come down.',
  worry: 'You chose worry. Each evening is one short practice that brings you back to where you are.',
  mood: 'You chose a low mood. Each evening is one short practice, small enough for a heavy day.',
}
const ICONS: Record<string, LucideIcon> = { sleep: Moon, stress: Wind, worry: HeartPulse, mood: Sun }
const INK = 'text-[#331B04]'
const SOFT = 'text-[#6B5A49]'
/** Long enough to see what you chose light up, short enough not to wait. */
const CHOSEN_MS = 420

/**
 * Design v18: Start your first plan (`/start`). The same two questions as v15, as a short conversation: an answer
 * lights up before the next question slides in, the minutes are three suns of growing size, and the plan is not a
 * list that appears but something that is put together in front of the person: five lights come on, one note each.
 */
export default function StartV18() {
  const navigate = useNavigate()
  const goal = (useLocation().state as { goal?: string } | null)?.goal
  const chosen = KICK_FLIPS.find((k) => k.id === goal) ?? null
  const [step, setStep] = useState<Step>(chosen ? 'time' : 'goal')
  const [dir, setDir] = useState<'on' | 'back'>('on')
  const [flip, setFlip] = useState<KickFlip | null>(chosen)
  const [minutes, setMinutes] = useState<number | null>(null)
  // v19 asks about eight things (as chips) and keeps them where they can be changed later, in Me.
  const v19 = useV19()
  const v20 = useV20()
  const [notes, setNotes] = useState<string[]>([])
  const [health, setHealth] = useState<Health | Health19>(null)
  const beginChapter = useBeginChapter()
  const answerHealth = (h: string[] | null) => {
    setHealth(h as Health19)
    if (v19) writeHealth19(h as Health19)
    else writeHealth(h as Health)
    logEvent('kick.step', { s: 'health', v: h === null ? 'skip' : h.length ? 'some' : 'none' })
    feel('choose')
    after('plan')
  }
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => logEvent('kick.open'), [])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const index = ORDER.indexOf(step)

  const go = (to: Step, back = false) => {
    window.clearTimeout(timer.current)
    setDir(back ? 'back' : 'on')
    setStep(to)
  }
  const after = (to: Step) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => go(to), CHOSEN_MS)
  }
  function begin() {
    if (!flip) return
    const min = minutes ?? 10
    clearPlan()
    if (v19) clearPlan19()
    if (v20) clearPlan20()
    beginFlip(flip.id, min)
    logEvent('kick.begin', { flip: flip.id, min })
    feel('begin', 14)
    beginChapter(flip, 1, 'kick', { replace: true })
  }

  return (
    <div data-v18-start={step} className="v18-sky flex min-h-dvh flex-col lg:items-center lg:justify-center lg:py-40">
      <PageMeta title="Start your first plan" />
      <div className="flex w-full flex-1 flex-col lg:max-w-[520px] lg:flex-none lg:rounded-32 lg:bg-white/70 lg:shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
        <header className="flex h-64 shrink-0 items-center gap-12 px-20">
          <button type="button" aria-label={index > 0 ? 'Back' : 'Close'} onClick={() => (index > 0 ? go(ORDER[index - 1], true) : navigate('/home'))} className="v18-card u-press flex size-44 shrink-0 items-center justify-center rounded-full text-[#331B04]">
            <ArrowLeft size={18} />
          </button>
          <div className="flex flex-1 items-center gap-6" role="progressbar" aria-label="Steps" aria-valuemin={1} aria-valuemax={4} aria-valuenow={index + 1}>
            {ORDER.map((s, i) => (
              <span key={s} className="h-4 flex-1 overflow-hidden rounded-full bg-[#331B04]/10">
                <span className="v18-gold block h-full rounded-full transition-transform duration-500 ease-out" style={{ transform: `scaleX(${i <= index ? 1 : 0})`, transformOrigin: 'left' }} />
              </span>
            ))}
          </div>
          <SoundSwitchV18 />
        </header>

        <main key={step} data-dir={dir} className="v18-step-in flex flex-1 flex-col px-20 pb-[max(20px,env(safe-area-inset-bottom))] pt-8">
          {step === 'goal' && (
            <>
              <SunV18 size={64} />
              <Words as="h1" text="What would you most like to change?" className={`mt-12 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
              <p className={`mt-10 text-[17px] leading-[26px] ${SOFT}`}>Pick the one that is closest. You can add another later.</p>
              <ul className="mt-20 flex flex-col gap-10">
                {KICK_FLIPS.map((k) => {
                  const Icon = ICONS[k.id] ?? Sun
                  const on = flip?.id === k.id
                  return (
                    <li key={k.id}>
                      <button
                        type="button"
                        data-v18-kick-goal={k.id}
                        aria-pressed={on}
                        onClick={() => {
                          setFlip(k)
                          setMinutes(null)
                          feel('choose')
                          logEvent('kick.step', { s: 'goal', v: k.id })
                          after('time')
                        }}
                        className="v18-card v18-choice flex min-h-[72px] w-full items-center gap-14 rounded-24 px-16 text-left"
                      >
                        <span className="v18-choice-icon flex size-44 shrink-0 items-center justify-center rounded-full bg-[#FFF3D6] text-[#8A4B08]" aria-hidden="true">{on ? <Check size={20} strokeWidth={2.4} className="text-[#331B04]" /> : <Icon size={21} strokeWidth={1.6} />}</span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[17px] font-medium leading-[24px] ${INK}`}>{k.choice}</span>
                          <span className={`block text-[14px] leading-[20px] ${SOFT}`}>Towards {k.good}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <button
                type="button"
                onClick={() => {
                  logEvent('kick.step', { s: 'goal', v: 'other' })
                  navigate(buildChatStateUrl({ state: 'empty', from: 'kickstart' }))
                }}
                className="u-press mt-12 inline-flex min-h-[48px] items-center gap-8 self-start text-[16px] font-medium text-[#8A4B08]"
              >
                <MessageCircle size={17} aria-hidden="true" />
                Something else? Tell Aurelia
              </button>
            </>
          )}

          {step === 'time' && flip && (
            <>
              <SunV18 size={64} />
              <Words as="h1" text="How much time do you have most evenings?" className={`mt-12 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
              <p className={`mt-10 text-[17px] leading-[26px] ${SOFT}`}>Chapters fit the minutes you have. Less is fine.</p>
              <div role="group" aria-label="Minutes a night" className="mt-24 grid grid-cols-3 gap-10">
                {MINUTE_CHOICES.map((m, i) => (
                  <button
                    key={m}
                    type="button"
                    data-v18-kick-minutes={m}
                    aria-pressed={minutes === m}
                    aria-label={`${m} minutes`}
                    onClick={() => {
                      setMinutes(m)
                      feel(`light${(i + 2) as 2 | 3 | 4}`)
                      logEvent('kick.step', { s: 'time', v: m })
                      after('health')
                    }}
                    className="v18-card v18-choice flex h-[148px] flex-col items-center justify-end rounded-24 pb-14"
                  >
                    <span className="flex flex-1 items-center justify-center" aria-hidden="true">
                      <span className="v18-gold rounded-full shadow-[0_8px_18px_-6px_rgba(242,150,5,0.55)]" style={{ width: 26 + i * 14, height: 26 + i * 14 }} />
                    </span>
                    <span className={`text-[26px] font-medium leading-[30px] ${INK}`}>{m}</span>
                    <span className={`text-[14px] leading-[20px] ${SOFT}`}>min</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'health' && flip && (
            <>
              <SunV18 size={64} />
              <Words as="h1" text="Anything to work around?" className={`mt-12 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
              <p className={`mt-10 text-[17px] leading-[26px] ${SOFT}`}>{v19 ? 'So nothing you are offered works against you. It stays on this phone, and you can change it in Me.' : 'So nothing you are offered works against you. It stays on this phone.'}</p>
              {v19 && (
                <ul data-v19-health="" className="mt-20 flex flex-wrap gap-8">
                  {HEALTH_CHOICES_19.map((c) => {
                    const on = notes.includes(c.id)
                    return (
                      <li key={c.id}>
                        <button type="button" data-v18-health={c.id} aria-pressed={on} onClick={() => (feel('tap', 6), setNotes(on ? notes.filter((x) => x !== c.id) : [...notes, c.id]))} className={`v18-card v18-choice inline-flex min-h-[48px] items-center gap-8 rounded-full px-16 text-left text-[16px] leading-[22px] ${INK} ${on ? '!border-[#F2B705] !bg-[#FFF3D1]' : ''}`}>
                          {on && <Check size={15} strokeWidth={3} aria-hidden="true" className="text-[#A0611A]" />}
                          {c.label}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
              {!v19 && (
              <ul className="mt-20 flex flex-col gap-10">
                {HEALTH_CHOICES.map((c) => {
                  const on = notes.includes(c.id)
                  return (
                    <li key={c.id}>
                      <button type="button" data-v18-health={c.id} aria-pressed={on} onClick={() => (feel('tap', 6), setNotes(on ? notes.filter((x) => x !== c.id) : [...notes, c.id]))} className={`v18-card v18-choice flex min-h-[60px] w-full items-center gap-14 rounded-24 px-18 text-left text-[17px] leading-[24px] ${INK}`}>
                        <span className="flex-1">{c.label}</span>
                        <span aria-hidden="true" className={`flex size-24 items-center justify-center rounded-full border-2 ${on ? 'v18-gold border-transparent' : 'border-[#D9C7A8]'}`}>{on && <Check size={14} strokeWidth={3} />}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              )}
              <div className="mt-auto pt-20">
                <button type="button" data-v18-health-done="" onClick={() => answerHealth(notes)} className="v18-primary flex h-56 w-full items-center justify-center rounded-full text-[17px] font-semibold">{notes.length ? 'Work around this' : 'Nothing to work around'}</button>
                <button type="button" data-v18-health-skip="" onClick={() => answerHealth(null)} className={`u-press mx-auto mt-4 flex min-h-[44px] items-center px-16 text-[15px] ${SOFT}`}>Rather not say</button>
              </div>
            </>
          )}

          {step === 'plan' && flip && <PlanV18 v19={v19} v20={v20} health={health} flip={flip} minutes={minutes ?? 10} onBegin={begin} onOther={() => go('goal', true)} />}
          {step !== 'plan' && step !== 'health' && (
            <button type="button" data-v18-not-now="" onClick={() => navigate('/home')} className={`u-press mx-auto mt-auto flex min-h-[48px] items-center px-24 text-[15px] ${SOFT}`}>Not now</button>
          )}
        </main>
      </div>
    </div>
  )
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** The five lights come on one after another, a note each: the plan is put together, not just shown. */
const LIGHT_EVERY = 260
const LIGHTS_FROM = 900

function PlanV18({ flip, minutes, health, v19, v20, onBegin, onOther }: { health: Health | Health19; v19: boolean; v20: boolean; flip: KickFlip; minutes: number; onBegin: () => void; onOther: () => void }) {
  const takes = whatItTakes(minutes, flip.shape)
  const path = v18Milestones(milestonesFor(flip))
  const pick = v19 ? chapterFor19({ kick: flip.id, health: health as Health19, minutes, shape: flip.shape, history: [] }) : null
  const first = (pick && practice19(pick.type, health as Health19)) ?? practiceFor(flip.id, 0, health as Health)
  const [lit, setLit] = useState(() => (reduced() ? path.length : 0))
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => {
    if (lit >= path.length) return
    const t = window.setTimeout(
      () => {
        setLit((n) => n + 1)
        play(`light${(lit + 1) as 1 | 2 | 3 | 4 | 5}`)
      },
      lit === 0 ? LIGHTS_FROM : LIGHT_EVERY,
    )
    return () => window.clearTimeout(t)
  }, [lit, path.length])
  const facts: [LucideIcon, string, string][] = [
    [Clock, `${takes.minutes} min`, 'a night'],
    [Flag, `~${takes.weeks} weeks`, 'in all'],
    [Headphones, `${flip.shape.chapters}`, 'short chapters'],
  ]
  const shown = open ?? Math.max(0, lit - 1)
  return (
    <div data-v18-kick-plan={flip.id} data-v18-lit={lit} className="flex flex-1 flex-col">
      <p className="v18-in text-[13px] font-semibold uppercase tracking-[0.08em] text-[#A0611A]">Your plan</p>
      <Words as="h1" text={flipName(flip)} className={`mt-6 block text-[32px] font-light leading-[39px] tracking-[-0.02em] ${INK}`} />
      <p className={`v18-in mt-10 text-[16px] leading-[24px] ${SOFT}`} style={{ '--d': 380 } as React.CSSProperties}>{WHY[flip.id]}</p>

      <ul className="v18-in mt-16 grid grid-cols-3 gap-8" style={{ '--d': 560 } as React.CSSProperties} aria-label="What it takes">
        {facts.map(([Icon, big, small]) => (
          <li key={small} className="v18-card flex flex-col items-start rounded-16 px-12 py-10">
            <Icon size={17} aria-hidden="true" className="text-[#C98A00]" />
            <span className={`mt-6 text-[18px] font-medium leading-[24px] ${INK}`}>{big}</span>
            <span className={`text-[13px] leading-[18px] ${SOFT}`}>{small}</span>
          </li>
        ))}
      </ul>

      <section aria-label="Five lights on the way" className="v18-in v18-card mt-12 rounded-24 px-16 pb-14 pt-12" style={{ '--d': 720 } as React.CSSProperties}>
        <ol className="relative flex items-center justify-between">
          <span aria-hidden="true" className="absolute inset-x-16 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#EADFCF]" />
          <span aria-hidden="true" className="v18-gold absolute left-16 top-1/2 h-2 -translate-y-1/2 rounded-full transition-[width] duration-500 ease-out" style={{ width: `calc((100% - 32px) * ${Math.max(0, lit - 1) / (path.length - 1)})` }} />
          {path.map((m, i) => (
            <li key={m.id} className="relative">
              <button type="button" data-v18-plan-light={m.n} aria-pressed={shown === i} aria-label={`${m.name}. ${m.line}`} onClick={() => (setOpen(i), play(`light${m.n as 1 | 2 | 3 | 4 | 5}`))} className="v18-light !static !m-0" data-s={i < lit ? 'lit' : 'ahead'}>
                <span>{m.n}</span>
              </button>
            </li>
          ))}
        </ol>
        <p aria-live="polite" className="mt-8 min-h-[44px] text-[15px] leading-[22px]">
          <span className={`font-medium ${INK}`}>{path[shown].name}.</span> <span className={SOFT}>{path[shown].line}</span>
        </p>
      </section>
      <p className={`v18-in mt-10 text-[14px] leading-[20px] ${SOFT}`} style={{ '--d': 880 } as React.CSSProperties}>First: {first.name.toLowerCase()}. {first.what} Miss a night and nothing is lost.</p>
      {v20 && <p data-v20-what-this-is="" className={`mt-6 text-[13px] leading-[18px] ${SOFT}`}>This is practice, not treatment. If things get heavy, Need someone now? is on every screen.</p>}

      <div className="mt-auto pt-16">
        <button type="button" data-v18-begin="" onClick={onBegin} className="v18-primary flex h-60 w-full items-center justify-center gap-12 rounded-full text-[17px] font-semibold">
          <span className="v18-gold flex size-36 items-center justify-center rounded-full text-[#331B04]"><Play size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" /></span>
          Begin chapter 1
        </button>
        <button type="button" onClick={onOther} className={`u-press mx-auto mt-4 flex min-h-[44px] items-center px-16 text-[15px] ${SOFT}`}>Choose another</button>
      </div>
    </div>
  )
}
