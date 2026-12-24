import { ArrowUp, ChevronRight, HeartPulse, Moon, Play, Sun, Wind, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { buildChatStateUrl } from '../v13/chatParams'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { KICK_FLIPS } from '../v15/kickstart'
import { NextMilestoneLine } from '../v15/MilestonePathV15'
import { applySampleFromSearch, logEvent } from '../v15/store'
import { useCoachAction } from '../v15/useCoachAction'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { HealthCardV16 } from '../v16/JourneyV16'
import { LIGHTER_ASK, greeting, lightCaption } from './tonight'

/**
 * Design v17: Tonight, the home (J484; the look in J485).
 *
 * Who it is for: someone lying awake, wound up or low, often in bed, often with one hand, with little energy to read or
 * choose. So the screen is a calm room with one warm light. The light is the brand's own sun; it breathes slowly
 * (four seconds in, six out), which gives the eyes somewhere to rest, and it is the one thing to tap. Words are few,
 * large and kind; nothing counts, ranks or scolds; help is always in the same corner; saying "not tonight" is offered.
 * docs/design/v17-ux-audit.md, sections 2 and 7.
 */
const INK = 'text-[#2B1A0B]'
const SOFT = 'text-[#6B5A49]'
const ICONS: Record<string, LucideIcon> = { sleep: Moon, stress: Wind, worry: HeartPulse, mood: Sun }

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function Ask({ placeholder }: { placeholder: string }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim()) navigate('/chat', { state: { ask: text.trim() } })
  }
  return (
    <form role="search" aria-label="Ask Aurelia" onSubmit={send} className="flex h-56 items-center gap-8 rounded-full border border-[#E9DECC] bg-white/80 pl-20 pr-8">
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="send" className={`min-w-0 flex-1 bg-transparent text-[17px] leading-[26px] outline-none placeholder:text-[#75644F] ${INK}`} />
      <button type="submit" aria-label="Send" disabled={!text.trim()} className="u-press flex size-40 shrink-0 items-center justify-center rounded-full bg-[#2B1A0B] text-white disabled:bg-[#EFE7DA] disabled:text-[#8C7B69]">
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </form>
  )
}

/** The light. As a button it is the one action; without `onPress` it is company beside the first question. */
function Light({ size, label, onPress, icon }: { size: 'lg' | 'sm'; label?: string; onPress?: () => void; icon?: 'play' | 'next' }) {
  const core = <span className="v17-light-core" aria-hidden="true">{icon === 'play' ? <Play size={30} fill="currentColor" strokeWidth={0} /> : icon === 'next' ? <ChevronRight size={32} /> : null}</span>
  const rings = <><span className="v17-light-ring v17-light-ring-2" aria-hidden="true" /><span className="v17-light-ring" aria-hidden="true" /></>
  if (!onPress) return <span className={`v17-light v17-light-${size}`} aria-hidden="true">{rings}{core}</span>
  return (
    <button type="button" data-v17-primary={icon === 'play' ? 'play' : 'next'} aria-label={label} onClick={onPress} className={`v17-light v17-light-${size} u-press`}>
      {rings}
      {core}
    </button>
  )
}

export default function TonightV17() {
  const [, setTick] = useState(0)
  // A review sample in the address (`?journey=tonight`) loads before the first read.
  useState(() => applySampleFromSearch(window.location.search))
  const [hello] = useState(() => greeting(new Date().getHours()))
  const [still] = useState(reducedMotion)
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const navigate = useNavigate()
  const flip = j.flip
  useEffect(() => {
    logEvent('coach.shown', { c: j.coach.kind, at: 'create' })
  }, [j.coach.kind])
  const n = flip ? Math.min((j.progress?.done ?? 0) + 1, flip.shape.chapters) : 0
  const play = j.coach.action.to === 'play'
  const go = () => {
    logEvent('coach.tap', { c: j.coach.kind, at: 'create' })
    act(j.coach)
  }

  return (
    <div data-v17-tonight={flip ? 'plan' : 'new'} className="v17-room -mt-[30px] flex min-h-[calc(100dvh-var(--staging-bar,0px)-72px)] flex-col px-24 pb-8 pt-[46px] lg:mx-auto lg:mt-24 lg:min-h-[640px] lg:max-w-[520px] lg:rounded-32 lg:px-40 lg:py-32">
      <PageMeta title="Tonight" />
      <header className="flex items-center justify-between">
        <AureliaLogo iconSize={26} markOnly />
        <Link to="/help-now" className={`u-tap text-[14px] leading-[20px] underline decoration-[#C9B79F] underline-offset-4 ${SOFT}`}>Need someone now?</Link>
      </header>

      {flip ? (
        <>
          <section aria-labelledby="v17-title" className="mt-32">
            <p className={`text-[14px] leading-[20px] ${SOFT}`}>{hello}</p>
            <h1 id="v17-title" className={`mt-8 text-[34px] font-light leading-[41px] tracking-[-0.02em] ${INK}`}>{j.coach.title}</h1>
            <p className={`mt-12 max-w-[32ch] text-[17px] leading-[26px] ${SOFT}`}>{j.coach.line}</p>
          </section>
          <HealthCardV16 />

          <div className="flex flex-1 flex-col items-center justify-center py-24 text-center">
            <Light size="lg" icon={play ? 'play' : 'next'} label={play ? `${j.coach.action.label}, chapter ${n} of ${flip.shape.chapters}` : j.coach.action.label} onPress={go} />
            <p className={`mt-20 text-[20px] font-medium leading-[26px] ${INK}`}>{j.coach.action.label}</p>
            <p className={`mt-4 text-[14px] leading-[20px] ${SOFT}`}>{play ? `Chapter ${n} of ${flip.shape.chapters}` : 'One step'}</p>
            {play && <p data-v17-caption="" className={`mt-12 max-w-[26ch] text-[14px] leading-[20px] ${SOFT}`}>{lightCaption(still)}</p>}
          </div>

          {j.progress && <NextMilestoneLine progress={j.progress} onOpen={() => navigate('/wellness', { state: { tab: 'Path' } })} />}
          <div className="mt-8">
            <Ask placeholder="Ask Aurelia anything" />
          </div>
          <nav aria-label="More" className={`mt-4 flex items-center justify-center gap-24 text-[14px] leading-[20px] ${SOFT}`}>
            {play && (
              <Link to={buildChatStateUrl({ state: 'empty', from: 'coach', ask: LIGHTER_ASK })} data-v17-lighter="" className="u-tap inline-flex min-h-[44px] items-center">Not up to it tonight?</Link>
            )}
            <Link to="/explore" className="u-tap inline-flex min-h-[44px] items-center">Library</Link>
          </nav>
        </>
      ) : (
        <>
          <section aria-labelledby="v17-title" className="mt-20">
            <Light size="sm" />
            <p className={`mt-14 text-[14px] leading-[20px] ${SOFT}`}>{hello}</p>
            <h1 id="v17-title" className={`mt-8 text-[34px] font-light leading-[41px] tracking-[-0.02em] ${INK}`}>What would you like to change?</h1>
            <p className={`mt-12 text-[17px] leading-[26px] ${SOFT}`}>Pick the one that is closest. There is no wrong answer.</p>
            <ul className="mt-20 flex flex-col gap-8">
              {KICK_FLIPS.map((k) => {
                const Icon = ICONS[k.id] ?? Sun
                return (
                  <li key={k.id}>
                    <button
                      type="button"
                      data-v17-goal={k.id}
                      aria-label={k.choice}
                      onClick={() => {
                        logEvent('coach.tap', { c: 'kickstart', at: 'create' })
                        navigate('/start', { state: { goal: k.id } })
                      }}
                      className="u-press flex min-h-[68px] w-full items-center gap-14 rounded-24 border border-[#EFE4D3] bg-white/80 px-16 text-left"
                    >
                      <span className="flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FFF3D6] text-[#8A4B08]" aria-hidden="true"><Icon size={20} strokeWidth={1.6} /></span>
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
          <div className="mt-auto pt-16">
            <Ask placeholder="Or say it in your own words" />
          </div>
          <nav aria-label="More" className={`mt-4 flex items-center justify-center gap-24 text-[14px] leading-[20px] ${SOFT}`}>
            <Link to="/explore" className="u-tap inline-flex min-h-[44px] items-center">Library</Link>
          </nav>
        </>
      )}
      <JourneyMomentV15 j={{ ...j, refresh: () => { j.refresh(); setTick((x) => x + 1) } }} />
    </div>
  )
}
