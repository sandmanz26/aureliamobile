import { ArrowUp, ChevronRight, Play } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { JourneyMomentV15 } from '../v15/JourneyV15'
import { KICK_FLIPS, flipName } from '../v15/kickstart'
import { NextMilestoneLine } from '../v15/MilestonePathV15'
import { applySampleFromSearch, logEvent } from '../v15/store'
import { useCoachAction } from '../v15/useCoachAction'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { HealthCardV16 } from '../v16/JourneyV16'

/**
 * Design v17 (J484): Tonight, the home. One sentence for where you are and one action in thumb reach; before a plan,
 * the first question. No hero, no sample history, no floating ask: asking is the field above the action.
 * Findings A1 to A3, A6 and A8 to A11 in docs/design/v17-ux-audit.md. Four type sizes: 13, 16, 20 and 32.
 */
const GOLD = 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)'
const INK = 'text-[#2B1A0B]'
const SOFT = 'text-[#6B5A49]'

function Ask({ placeholder }: { placeholder: string }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim()) navigate('/chat', { state: { ask: text.trim() } })
  }
  return (
    <form role="search" aria-label="Ask Aurelia" onSubmit={send} className="flex h-52 items-center gap-8 rounded-full border border-[#E6DCCD] bg-white pl-18 pr-6">
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="send" className={`min-w-0 flex-1 bg-transparent text-[16px] leading-[24px] outline-none placeholder:text-[#8C7B69] ${INK}`} />
      <button type="submit" aria-label="Send" disabled={!text.trim()} className="u-press flex size-40 shrink-0 items-center justify-center rounded-full bg-[#2B1A0B] text-white disabled:bg-[#EDE6DB] disabled:text-[#8C7B69]">
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </form>
  )
}

export default function TonightV17() {
  const [, setTick] = useState(0)
  // A review sample in the address (`?journey=tonight`) loads before the first read.
  useState(() => applySampleFromSearch(window.location.search))
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const navigate = useNavigate()
  const flip = j.flip
  useEffect(() => {
    logEvent('coach.shown', { c: j.coach.kind, at: 'create' })
  }, [j.coach.kind])
  const n = flip ? Math.min((j.progress?.done ?? 0) + 1, flip.shape.chapters) : 0
  const play = j.coach.action.to === 'play'

  return (
    <div data-v17-tonight={flip ? 'plan' : 'new'} className="flex min-h-[calc(100dvh-var(--staging-bar,0px)-72px)] flex-col bg-[#FBF8F3] px-20 pb-16 pt-16 lg:mx-auto lg:min-h-0 lg:max-w-[560px] lg:rounded-24 lg:px-32 lg:py-32">
      <PageMeta title="Tonight" />
      <header className="flex items-center justify-between">
        <AureliaLogo iconSize={28} markOnly />
        <Link to="/help-now" className={`u-tap text-[13px] leading-[18px] underline underline-offset-4 ${SOFT}`}>Need someone now?</Link>
      </header>

      {flip ? (
        <>
          <section aria-labelledby="v17-title" className="mt-40">
            <p className={`text-[13px] font-semibold uppercase leading-[18px] tracking-[0.08em] ${SOFT}`}>{flipName(flip)} · Chapter {n} of {flip.shape.chapters}</p>
            <h1 id="v17-title" className={`mt-10 text-[32px] font-medium leading-[38px] tracking-[-0.02em] ${INK}`}>{j.coach.title}</h1>
            <p className={`mt-12 max-w-[34ch] text-[16px] leading-[24px] ${SOFT}`}>{j.coach.line}</p>
            {j.progress && <div className="mt-16"><NextMilestoneLine progress={j.progress} onOpen={() => navigate('/wellness', { state: { tab: 'Path' } })} /></div>}
          </section>
          <HealthCardV16 />
          <div className="mt-auto flex flex-col gap-10 pt-32">
            <Ask placeholder="Ask Aurelia anything" />
            <button
              type="button"
              data-v17-primary={j.coach.action.to}
              onClick={() => {
                logEvent('coach.tap', { c: j.coach.kind, at: 'create' })
                act(j.coach)
              }}
              className="u-press flex h-64 w-full items-center gap-14 rounded-full bg-[#2B1A0B] pl-10 pr-24 text-left text-white"
            >
              <span className="flex size-44 shrink-0 items-center justify-center rounded-full text-[#2B1A0B]" style={{ background: GOLD }}>
                {play ? <Play size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
              </span>
              <span className="text-[20px] font-semibold leading-[26px]">{j.coach.action.label}</span>
            </button>
          </div>
        </>
      ) : (
        <>
          <section aria-labelledby="v17-title" className="mt-40">
            <p className={`text-[13px] font-semibold uppercase leading-[18px] tracking-[0.08em] ${SOFT}`}>Start here</p>
            <h1 id="v17-title" className={`mt-10 text-[32px] font-medium leading-[38px] tracking-[-0.02em] ${INK}`}>What would you like to change?</h1>
            <p className={`mt-12 text-[16px] leading-[24px] ${SOFT}`}>Pick one. One more question, then your first chapter.</p>
            <ul className="mt-24 flex flex-col gap-10">
              {KICK_FLIPS.map((k) => (
                <li key={k.id}>
                  <button
                    type="button"
                    data-v17-goal={k.id}
                    onClick={() => {
                      logEvent('coach.tap', { c: 'kickstart', at: 'create' })
                      navigate('/start', { state: { goal: k.id } })
                    }}
                    className={`u-press flex min-h-[60px] w-full items-center justify-between gap-12 rounded-16 border border-[#E6DCCD] bg-white px-18 text-left text-[16px] font-medium leading-[24px] ${INK}`}
                  >
                    {k.choice}
                    <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#8C7B69]" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <div className="mt-auto pt-32">
            <Ask placeholder="Or say it in your own words" />
          </div>
        </>
      )}

      <nav aria-label="More" className={`mt-6 flex items-center justify-center gap-24 text-[13px] leading-[18px] ${SOFT}`}>
        <Link to="/explore" className="u-tap inline-flex min-h-[44px] items-center">Library</Link>
        <Link to="/sessions" className="u-tap inline-flex min-h-[44px] items-center">Made by me</Link>
      </nav>
      <JourneyMomentV15 j={{ ...j, refresh: () => { j.refresh(); setTick((x) => x + 1) } }} />
    </div>
  )
}
