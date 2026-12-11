import { ArrowLeft, Check, Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { startJourney } from '../lib/journey'
import { DEFAULTS, saveOnboarding } from '../lib/onboarding'
import {
  FIRST_CHAPTER_BUDGET_SECONDS,
  FIRST_QUESTIONS,
  buildFirstChapter,
  fallbackChapter,
  firstChapterTiming,
  screenBriefV11,
  type FirstAnswers,
  type FirstResult,
  type FlipOption,
} from '../brain'
import HelpRouteV10 from './HelpRouteV10'
import { useV11 } from '../v11/useV11'
import StateNoticeV11 from '../v11/StateNoticeV11'
import { countryFromLocale, plainFlip, readConditions, standInSlug, writeFlip } from './store'

/**
 * Onboarding, design v10 (U261): the first chapter in three minutes.
 *
 *   How are you, in a sentence? → How strong does it feel? → Minutes tonight?
 *   → screenBrief: a crisis shows the route to care and no session
 *   → matchBrief (a "Which one is closer?" question when unsure)
 *   → buildFirstChapter, with an honest wait that shows the real timing
 *   → past 40 seconds, the ready-made chapter for that StateFlip → play.
 *
 * The render time is drawn from the Fast preset's own timing (P50 and P95),
 * since nothing is generated yet; the wait the person sees is that draw.
 */

type Step = 'sentence' | 'strength' | 'minutes' | 'clarify' | 'help' | 'wait' | 'ready'
const Q = Object.fromEntries(FIRST_QUESTIONS.map((q) => [q.id, q])) as Record<'sentence' | 'strength' | 'minutes', (typeof FIRST_QUESTIONS)[number]>
const GOAL_OF: Record<string, string> = { 'SF-PHY-01': 'sleep', 'SF-EMO-11': 'calm', 'SF-EMO-02': 'regulate', 'SF-EMO-01': 'energy' }

/** One render time from the Fast preset's timing (normal tail between P50 and P95). */
function drawSeconds(p50: number, p95: number) {
  const sigma = (p95 - p50) / 1.645
  const u = Math.max(1e-6, Math.random())
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random())
  return Math.max(6, Math.round(p50 + sigma * z))
}

export default function FirstChapterV10() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('sentence')
  const [answers, setAnswers] = useState<FirstAnswers>({ sentence: '', strength: 'moderate', minutes: 3, country: countryFromLocale(), conditions: readConditions() })
  const [result, setResult] = useState<FirstResult | null>(null)
  const [options, setOptions] = useState<FlipOption[]>([])
  const timing = useMemo(() => firstChapterTiming(), [])
  const [seconds, setSeconds] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const v11 = useV11()
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)
  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  const order: Step[] = ['sentence', 'strength', 'minutes']
  const index = order.indexOf(step)

  function run(a: FirstAnswers) {
    // v11: the indirect ways of saying it stop here too, before any chapter.
    if (v11 && screenBriefV11(a.sentence, a.country).level === 'crisis') return setStep('help')
    const s = drawSeconds(timing.p50, timing.p95)
    const r = buildFirstChapter(a, { renderSeconds: s })
    setResult(r)
    if (r.kind === 'stop') return setStep('help')
    if (r.kind === 'clarify') {
      setOptions(r.options)
      return setStep('clarify')
    }
    setSeconds(Math.min(s, FIRST_CHAPTER_BUDGET_SECONDS))
    setElapsed(0)
    setStep('wait')
  }

  // The wait counts real seconds up to the drawn render time (at most 40).
  useEffect(() => {
    if (step !== 'wait') return
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => window.clearInterval(t)
  }, [step])
  const done = step === 'wait' && elapsed >= seconds
  if (done) setStep('ready')

  const chapter = result?.kind === 'chapter' ? result.chapter : null
  const drivers = chapter?.source === 'ready-made' ? (fallbackChapter(chapter.flip.id)?.drivers ?? chapter.drivers) : (chapter?.drivers ?? [])
  const shown = step === 'wait' && seconds ? Math.min(drivers.length, Math.floor((elapsed / seconds) * (drivers.length + 1))) : drivers.length

  function play() {
    if (!chapter) return
    const flip = chapter.flip
    writeFlip(flip)
    const slug = standInSlug(flip.id)
    const name = plainFlip(flip)
    saveOnboarding({ ...DEFAULTS, goal: GOAL_OF[flip.id] ?? null, length: 10 })
    startJourney({ goal: GOAL_OF[flip.id] ?? null, name, slug, href: `/play/${slug}` })
    navigate(`/play/${slug}`, { replace: true, state: { as: { title: `Chapter 1 · ${name}`, author: 'Aurelia' } } })
  }

  function skip() {
    saveOnboarding(DEFAULTS, true)
    navigate('/home', { replace: true })
  }

  const back = () => setStep(order[Math.max(0, index - 1)])

  return (
    <div className="flex min-h-dvh flex-col bg-[radial-gradient(120%_60%_at_50%_0%,#FFF1DB_0%,var(--color-background-default)_60%)] lg:items-center lg:justify-center lg:py-40">
      <PageMeta title="Welcome to Aurelia" />
      <div className="flex w-full flex-1 flex-col lg:max-w-[520px] lg:flex-none lg:rounded-24 lg:bg-surface-default lg:shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
        <header className="flex h-64 shrink-0 items-center gap-12 px-20">
          {index > 0 ? (
            <button type="button" aria-label="Back" onClick={back} className="u-press flex size-40 shrink-0 items-center justify-center rounded-12 bg-surface-default text-text-primary shadow-sm">
              <ArrowLeft size={18} />
            </button>
          ) : (
            <AureliaLogo iconSize={32} markOnly />
          )}
          <div className="flex flex-1 items-center gap-4" aria-hidden="true">
            {index >= 0 && order.map((s, i) => <span key={s} className={`h-4 flex-1 rounded-full ${i <= index ? 'bg-[#331B04]' : 'bg-[#331B04]/12'}`} />)}
          </div>
          {index >= 0 ? (
            <button type="button" onClick={skip} className="u-tap shrink-0 text-[14px] leading-[21px] text-text-secondary">
              Skip
            </button>
          ) : (
            <span className="w-32 shrink-0" />
          )}
        </header>

        <main key={step} className="u-fade flex flex-1 flex-col px-20 pb-24">
          {step === 'sentence' && (
            <form
              className="flex flex-1 flex-col"
              onSubmit={(e) => {
                e.preventDefault()
                if (answers.sentence.trim()) setStep('strength')
              }}
            >
              <h1 className="v9-title mt-24 text-[28px] font-normal leading-[36px] text-text-primary">{Q.sentence.question}</h1>
              <textarea
                autoFocus
                rows={3}
                value={answers.sentence}
                onChange={(e) => setAnswers((a) => ({ ...a, sentence: e.target.value }))}
                aria-label={Q.sentence.question}
                placeholder="I can’t switch off at night"
                className="mt-24 w-full resize-none rounded-16 border border-border-subtle bg-surface-default p-16 text-[17px] leading-[24px] text-text-primary outline-none placeholder:text-text-secondary focus:border-[#331B04]"
              />
              <div className="flex-1" />
              <Primary disabled={!answers.sentence.trim()}>Continue</Primary>
            </form>
          )}

          {(step === 'strength' || step === 'minutes') && (
            <div className="flex flex-1 flex-col">
              <h1 className="v9-title mt-24 text-[28px] font-normal leading-[36px] text-text-primary">{Q[step].question}</h1>
              <div className={`mt-24 grid gap-12 ${step === 'minutes' ? 'grid-cols-4' : 'grid-cols-1'}`} role="radiogroup" aria-label={Q[step].question}>
                {(Q[step].kind === 'choice' ? Q[step].options : []).map((o) => {
                  const on = step === 'strength' ? answers.strength === o.id : answers.minutes === Number(o.id)
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => {
                        if (step === 'strength') {
                          setAnswers((a) => ({ ...a, strength: o.id as FirstAnswers['strength'] }))
                          setStep('minutes')
                        } else {
                          const next = { ...answers, minutes: Number(o.id) }
                          setAnswers(next)
                          run(next)
                        }
                      }}
                      className={`u-press flex h-56 items-center justify-center rounded-16 border text-[17px] leading-[22px] ${on ? 'border-[#331B04] bg-[#FFF8EC]' : 'border-border-subtle bg-surface-default'} text-text-primary`}
                    >
                      {o.label}
                    </button>
                  )
                })}
              </div>
              {step === 'minutes' && <p className="mt-16 text-[14px] leading-[20px] text-text-secondary">Your first chapter is 3 minutes.</p>}
            </div>
          )}

          {step === 'clarify' && (
            <div className="flex flex-1 flex-col">
              <h1 className="v9-title mt-24 text-[28px] font-normal leading-[36px] text-text-primary">Which one is closer?</h1>
              <div className="mt-24 flex flex-col gap-12">
                {options.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => run({ ...answers, chosenFlip: o.id })}
                    className="u-press flex min-h-56 flex-col items-start justify-center rounded-16 border border-border-subtle bg-surface-default px-16 py-12 text-left"
                  >
                    <span className="text-[17px] leading-[22px] text-text-primary">{o.bad}</span>
                    <span className="text-[14px] leading-[20px] text-text-secondary">Toward {o.good.toLowerCase()}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'help' && (
            <div className="mt-24 flex flex-1 flex-col">
              <HelpRouteV10 country={answers.country} />
              <div className="flex-1" />
              <button type="button" onClick={() => navigate('/home', { replace: true })} className="u-tap mt-24 self-center text-[14px] leading-[20px] text-text-secondary">
                Not now
              </button>
            </div>
          )}

          {(step === 'wait' || step === 'ready') && chapter && (
            <div className="flex flex-1 flex-col">
              <p className="mt-24 text-[13px] font-medium uppercase leading-[18px] tracking-[0.08em] text-[#8A5A1E]">{plainFlip(chapter.flip)}</p>
              <h1 className="v9-title mt-8 text-[28px] font-normal leading-[36px] text-text-primary">{step === 'wait' ? 'Making your first chapter' : 'Your first chapter is ready'}</h1>
              <ul className="mt-24 flex flex-col gap-10" aria-live="polite">
                {drivers.slice(0, 4).map((d, i) => (
                  <li key={d.id + d.role} className={`flex items-center gap-12 rounded-16 border border-border-subtle bg-surface-default p-14 transition-opacity ${i < shown ? 'opacity-100' : 'opacity-40'}`}>
                    <span className={`flex size-28 shrink-0 items-center justify-center rounded-full ${i < shown ? 'bg-[#331B04] text-white' : 'bg-[#FFF1DB] text-[#331B04]'}`}>
                      {i < shown ? <Check size={14} /> : <Loader2 size={14} className="animate-spin" />}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[12px] leading-[16px] text-text-secondary">{d.role === 'Leads' ? 'Practice' : d.role === 'Supports' ? 'Support' : d.role}</span>
                      <span className="truncate text-[16px] leading-[22px] text-text-primary">{d.name}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {step === 'wait' ? (
                <p className="mt-16 text-[14px] leading-[20px] text-text-secondary">
                  {elapsed} s. Usually about {Math.round(timing.p50)} s; a ready-made one plays after {FIRST_CHAPTER_BUDGET_SECONDS} s.
                </p>
              ) : (
                <p className="mt-16 text-[15px] leading-[22px] text-text-secondary">{chapter.line}</p>
              )}
              {v11 && offline && <StateNoticeV11 kind="offline" className="mt-16" />}
              {v11 && !offline && step === 'ready' && chapter.source === 'ready-made' && <StateNoticeV11 kind="slow" className="mt-16" />}
              {chapter.adjusted.length > 0 && step === 'ready' && <p className="mt-8 text-[13px] leading-[19px] text-text-secondary">Left out for your safety: {chapter.adjusted.length}.</p>}
              <div className="flex-1" />
              {step === 'ready' && (
                <button type="button" onClick={play} className="u-press mt-24 flex h-56 w-full items-center justify-center rounded-16 bg-[#331B04] text-[17px] text-white">
                  Play · {chapter.minutes} min
                </button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function Primary({ children, disabled }: { children: string; disabled?: boolean }) {
  return (
    <button type="submit" disabled={disabled} className="u-press mt-24 flex h-56 w-full items-center justify-center rounded-16 bg-[#331B04] text-[17px] text-white disabled:opacity-40">
      {children}
    </button>
  )
}
