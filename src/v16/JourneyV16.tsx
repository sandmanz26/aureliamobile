import { Check, ChevronRight, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { readConditions, writeConditions, type ConditionId } from '../v10/store'
import { CoachEyebrow } from '../v15/CoachCardV15'
import { KICK_FLIPS } from '../v15/kickstart'
import { logEvent } from '../v15/store'
import { useCoachAction } from '../v15/useCoachAction'
import { useJourneyV15 } from '../v15/useJourneyV15'
import { HEALTH_TAPS, markHealthAsked, readHealthAsked } from './store'

/**
 * Design v16 (J483): what the simulations found, on Create. Each part names its finding in
 * docs/design/v16-simulation-insights.md.
 */

/**
 * S1. Before a plan: the first question itself, as a list, where v15 had a pill ("New here? Start with two
 * questions") that simulated people passed over as a banner. A tap answers question one and opens question two.
 */
export function StartChoicesV16() {
  const j = useJourneyV15()
  const navigate = useNavigate()
  const first = !j.flip
  useEffect(() => {
    if (first) logEvent('coach.shown', { c: 'kickstart', at: 'create' })
  }, [first])
  if (!first) return null
  return (
    <section data-v16-start="" aria-labelledby="v16-start" className="mt-28 text-left">
      <h2 id="v16-start" className="text-[20px] font-medium leading-[26px] tracking-[-0.01em] text-text-primary">Or pick what you would like to change</h2>
      <p className="mt-4 text-[14px] leading-[20px] text-text-secondary">One more question after this, then your first chapter.</p>
      <ul className="mt-14 flex flex-col gap-8">
        {KICK_FLIPS.map((k) => (
          <li key={k.id}>
            <button
              type="button"
              data-v16-start-goal={k.id}
              onClick={() => {
                logEvent('coach.tap', { c: 'kickstart', at: 'create' })
                navigate('/start', { state: { goal: k.id } })
              }}
              className="u-press flex min-h-[56px] w-full items-center justify-between gap-12 rounded-16 border border-[#EADFCF] bg-white px-16 text-left text-[16px] leading-[22px] text-text-primary"
            >
              {k.choice}
              <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#A0611A]" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * S2. With a plan: tonight's chapter one thumb away. In v15 Play sat at the top of Create, the hard zone for a
 * one-handed thumb (89 hard-reach taps in the app run). Phones only; desktop keeps the button on the card.
 */
export function PlayDockV16() {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    const on = (e: FocusEvent) => setTyping(e.type === 'focusin' && e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))
    document.addEventListener('focusin', on)
    document.addEventListener('focusout', on)
    return () => {
      document.removeEventListener('focusin', on)
      document.removeEventListener('focusout', on)
    }
  }, [])
  if (!j.flip || j.coach.action.to !== 'play' || typing) return null
  const n = Math.min((j.progress?.done ?? 0) + 1, j.flip.shape.chapters)
  return createPortal(
    <div className="u-play-dock lg:hidden" data-v16-play-dock="">
      <button
        type="button"
        onClick={() => {
          logEvent('coach.tap', { c: j.coach.kind, at: 'create' })
          act(j.coach)
        }}
        className="u-press flex h-56 w-full items-center gap-12 rounded-full bg-[#331B04] pl-8 pr-20 text-left text-white shadow-[0_8px_24px_rgba(51,27,4,0.28)]"
      >
        <span className="flex size-40 shrink-0 items-center justify-center rounded-full text-[#331B04]" style={{ background: 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)' }}>
          <Play size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-[16px] font-semibold leading-[20px]">{j.coach.action.label}</span>
          <span className="block truncate text-[12px] leading-[16px] text-white/75">Chapter {n} of {j.flip.shape.chapters}</span>
        </span>
      </button>
    </div>,
    document.body,
  )
}

/**
 * S4. After the first chapter: the health question as taps. In the AI-coach runs it was a typed question, and three
 * of twenty people never answered it. Asked once; "Rather not say" is an answer. Kept as the health notes in Settings.
 */
export function HealthCardV16() {
  const j = useJourneyV15()
  const [asked, setAsked] = useState(() => !!readHealthAsked())
  const [picked, setPicked] = useState<ConditionId[]>(readConditions)
  const [saved, setSaved] = useState(false)
  if (!j.flip || j.checkIns.length < 1 || (asked && !saved)) return null
  if (saved) {
    return (
      <p role="status" data-v16-health="saved" className="mt-12 flex items-center gap-8 rounded-16 bg-[#FFF7EA] px-16 py-12 text-left text-[14px] leading-[20px] text-text-primary">
        <Check size={16} aria-hidden="true" className="shrink-0 text-[#8A4B08]" />
        Noted. You can change this in Settings.
      </p>
    )
  }
  const done = (answer: 'shared' | 'none' | 'passed', list: ConditionId[]) => {
    if (answer !== 'passed') writeConditions(list)
    markHealthAsked(answer)
    logEvent('coach.tap', { c: 'health', at: 'create' })
    setAsked(true)
    setSaved(answer !== 'passed')
  }
  const toggle = (id: ConditionId) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  return (
    <section data-v16-health="ask" aria-labelledby="v16-health" className="mt-12 rounded-24 border border-[#F1DDB4] bg-[#FFFBF3] p-16 text-left">
      <CoachEyebrow>One question</CoachEyebrow>
      <h2 id="v16-health" className="mt-4 text-[18px] font-medium leading-[24px] text-text-primary">Anything Aurelia should work around?</h2>
      <p className="mt-4 text-[14px] leading-[20px] text-[#6B5A49]">Tap what applies. It only changes which practices you get.</p>
      <div role="group" aria-label="Health notes" className="mt-12 flex flex-wrap gap-8">
        {HEALTH_TAPS.map((h) => {
          const on = picked.includes(h.id)
          return (
            <button key={h.id} type="button" aria-pressed={on} onClick={() => toggle(h.id)} className={`u-press inline-flex min-h-[44px] items-center gap-6 rounded-full border px-14 text-[14px] leading-[20px] ${on ? 'border-[#F2B705] bg-[#FFF1CC] font-semibold text-text-primary' : 'border-[#EADFCF] bg-white text-text-primary'}`}>
              {on && <Check size={14} aria-hidden="true" />}
              {h.label}
            </button>
          )
        })}
      </div>
      <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="button" onClick={() => (picked.length ? done('shared', picked) : done('none', []))} className="u-press inline-flex h-44 items-center rounded-full bg-[#331B04] px-18 text-[15px] font-semibold text-white">
          {picked.length ? 'Save' : 'None of these'}
        </button>
        <button type="button" onClick={() => done('passed', [])} className="u-press inline-flex h-44 items-center rounded-full px-14 text-[15px] text-text-secondary">
          Rather not say
        </button>
      </div>
    </section>
  )
}
