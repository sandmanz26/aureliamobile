import { ArrowLeft, Clock, Flag, MessageCircle, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { buildChatStateUrl } from '../v13/chatParams'
import { CoachOrb } from './CoachCardV15'
import { KICK_FLIPS, MINUTE_CHOICES, flipName, whatItTakes, type KickFlip } from './kickstart'
import { milestonesFor } from './milestones'
import { beginFlip, logEvent } from './store'
import { useV16 } from '../v16/useV16'

type Step = 'goal' | 'time' | 'plan'
const ORDER: Step[] = ['goal', 'time', 'plan']

/**
 * Design v15: Start your first StateFlip (`/start`). Two questions, then one
 * StateFlip in plain words with why and what it takes, and a single Begin
 * that plays chapter 1. "Something else" hands over to the chat, where the
 * brief is matched by meaning and the safety screen applies.
 */
export default function KickstartV15() {
  const navigate = useNavigate()
  // v16: Create asks the first question itself, so a goal can arrive already chosen.
  const goal = (useLocation().state as { goal?: string } | null)?.goal
  const chosen = KICK_FLIPS.find((k) => k.id === goal) ?? null
  const v16 = useV16()
  const [step, setStep] = useState<Step>(chosen ? 'time' : 'goal')
  const [flip, setFlip] = useState<KickFlip | null>(chosen)
  const [minutes, setMinutes] = useState<number>(10)
  useEffect(() => logEvent('kick.open'), [])
  const index = ORDER.indexOf(step)

  function begin() {
    if (!flip) return
    beginFlip(flip.id, minutes)
    logEvent('kick.begin', { flip: flip.id, min: minutes })
    logEvent('ch.play', { n: 1, src: 'kick', flip: flip.id })
    navigate(`/play/${flip.slug}`, { replace: true, state: { as: { title: `Chapter 1 · ${flipName(flip)}`, author: 'Aurelia' } } })
  }

  return (
    <div data-v15-kickstart={step} className="flex min-h-dvh flex-col bg-[radial-gradient(120%_60%_at_50%_0%,#FFF1DB_0%,#FFFFFF_62%)] lg:items-center lg:justify-center lg:py-40">
      <PageMeta title="Start your first plan" />
      <div className="flex w-full flex-1 flex-col lg:max-w-[520px] lg:flex-none lg:rounded-24 lg:bg-white lg:shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
        <header className="flex h-64 shrink-0 items-center gap-12 px-20">
          <button
            type="button"
            aria-label={index > 0 ? 'Back' : 'Close'}
            onClick={() => (index > 0 ? setStep(ORDER[index - 1]) : navigate('/home'))}
            className="u-press flex size-40 shrink-0 items-center justify-center rounded-12 bg-white text-text-primary shadow-sm"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex flex-1 items-center gap-4" aria-hidden="true">
            {ORDER.map((s, i) => (
              <span key={s} className={`h-4 flex-1 rounded-full ${i <= index ? 'bg-[#331B04]' : 'bg-[#331B04]/12'}`} />
            ))}
          </div>
          {/* v16: "Not now" sits at the bottom, in thumb reach (the app run: hard to reach one-handed at the top). */}
          {v16 ? <span className="w-8 shrink-0 lg:hidden" /> : null}
          <button type="button" onClick={() => navigate('/home')} className={`u-tap shrink-0 text-[14px] leading-[21px] text-text-secondary ${v16 ? 'hidden lg:block' : ''}`}>
            Not now
          </button>
        </header>

        <main className="flex flex-1 flex-col px-20 pb-[max(24px,env(safe-area-inset-bottom))] pt-12">
          {step === 'goal' && (
            <>
              <CoachOrb size={36} />
              <h1 className="mt-18 text-[28px] font-medium leading-[34px] tracking-[-0.02em] text-text-primary">What would you most like to change?</h1>
              <p className="mt-8 text-[15px] leading-[22px] text-text-secondary">Pick one. You can add another later.</p>
              <ul className="mt-24 flex flex-col gap-10">
                {KICK_FLIPS.map((k) => (
                  <li key={k.id}>
                    <button
                      type="button"
                      data-v15-kick-goal={k.id}
                      onClick={() => {
                        setFlip(k)
                        logEvent('kick.step', { s: 'goal', v: k.id })
                        setStep('time')
                      }}
                      className="u-press flex min-h-[60px] w-full items-center justify-between gap-12 rounded-16 border border-[#EADFCF] bg-white px-18 text-left text-[17px] leading-[24px] text-text-primary"
                    >
                      {k.choice}
                      <span className="text-[13px] text-text-secondary">{k.good.charAt(0).toUpperCase() + k.good.slice(1)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  logEvent('kick.step', { s: 'goal', v: 'other' })
                  navigate(buildChatStateUrl({ state: 'empty', from: 'kickstart' }))
                }}
                className="u-press mt-14 inline-flex items-center gap-8 self-start py-8 text-[15px] font-medium text-[#8A4B08]"
              >
                <MessageCircle size={16} aria-hidden="true" />
                Something else? Tell Aurelia
              </button>
            </>
          )}

          {step === 'time' && flip && (
            <>
              <CoachOrb size={36} />
              <h1 className="mt-18 text-[28px] font-medium leading-[34px] tracking-[-0.02em] text-text-primary">How much time do you have most evenings?</h1>
              <p className="mt-8 text-[15px] leading-[22px] text-text-secondary">Chapters fit the minutes you have.</p>
              <div role="group" aria-label="Minutes a night" className="mt-24 grid grid-cols-3 gap-10">
                {MINUTE_CHOICES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    data-v15-kick-minutes={m}
                    aria-pressed={minutes === m}
                    onClick={() => {
                      setMinutes(m)
                      logEvent('kick.step', { s: 'time', v: m })
                      setStep('plan')
                    }}
                    className={`u-press flex h-88 flex-col items-center justify-center rounded-16 border ${minutes === m ? 'border-[#F2B705] bg-[#FFF7E6]' : 'border-[#EADFCF] bg-white'}`}
                  >
                    <span className="text-[26px] font-medium leading-[30px] text-text-primary">{m}</span>
                    <span className="text-[13px] text-text-secondary">min</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'plan' && flip && <Recommendation flip={flip} minutes={minutes} onBegin={begin} onOther={() => setStep('goal')} plain={v16} />}
          {v16 && step !== 'plan' && (
            <button type="button" data-v16-not-now="" onClick={() => navigate('/home')} className="u-press mx-auto mt-auto flex min-h-[48px] items-center px-24 text-[15px] text-text-secondary lg:hidden">
              Not now
            </button>
          )}
        </main>
      </div>
    </div>
  )
}

function Recommendation({ flip, minutes, onBegin, onOther, plain = false }: { flip: KickFlip; minutes: number; onBegin: () => void; onOther: () => void; plain?: boolean }) {
  const takes = whatItTakes(minutes, flip.shape)
  const path = milestonesFor(flip)
  return (
    <div data-v15-kick-plan={flip.id} className="flex flex-1 flex-col">
      <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#A0611A]">Your first plan</p>
      <h1 className="mt-6 text-[30px] font-medium leading-[36px] tracking-[-0.02em] text-text-primary">{flipName(flip)}</h1>
      <p className="mt-10 text-[15px] leading-[22px] text-[#6B5A49]">{flip.why}</p>

      <div className="mt-18 flex flex-col gap-8">
        <p className="flex items-center gap-10 text-[15px] leading-[22px] text-text-primary">
          <Clock size={18} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
          {takes.line}
        </p>
        <p className="flex items-center gap-10 text-[15px] leading-[22px] text-text-primary">
          <Flag size={18} aria-hidden="true" className="shrink-0 text-[#C98A00]" />5 milestones on the way
        </p>
        {/* v16: the AI-coach runs used “chapter” with people who were never told what it is. */}
        {plain && (
          <p data-v16-chapter-means="" className="flex items-center gap-10 text-[15px] leading-[22px] text-text-primary">
            <Play size={18} aria-hidden="true" className="shrink-0 text-[#C98A00]" />A chapter is one short session you listen to
          </p>
        )}
      </div>

      <ol aria-label="The milestones" className="mt-14 flex flex-col gap-6 rounded-16 bg-[#FFF7EA] p-14">
        {path.map((m) => (
          <li key={m.id} className="flex items-baseline gap-10 text-[14px] leading-[20px]">
            <span className="w-14 shrink-0 font-semibold text-[#C98A00]">{m.n}</span>
            <span className="text-text-primary">{m.name}</span>
          </li>
        ))}
      </ol>

      <div className="mt-auto pt-24">
        <button type="button" data-v15-begin="" onClick={onBegin} className="u-press flex h-56 w-full items-center justify-center gap-10 rounded-full bg-[#331B04] text-[17px] font-semibold text-white">
          <span className="flex size-32 items-center justify-center rounded-full text-[#331B04]" style={{ background: 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)' }}>
            <Play size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          </span>
          Begin chapter 1
        </button>
        <button type="button" onClick={onOther} className="u-press mx-auto mt-10 block py-8 text-[14px] text-text-secondary">
          Choose another
        </button>
      </div>
    </div>
  )
}
