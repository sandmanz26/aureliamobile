import { ChevronRight } from 'lucide-react'
import type { Journey } from '../lib/journey'
import { allPlans, switchPlan } from './plans'

const chapters = (n: number) => (n === 0 ? 'Not started' : n === 1 ? '1 chapter' : `${n} chapters`)

/**
 * Design 24 (J533): every plan the person has, one for each need. The one they are on is marked; a tap on another
 * goes to it, with its own chapters and check-ins. Shown from the second plan on. Design 8's rows.
 */
export function PlansV24({ onSwitch }: { onSwitch: (journey: Journey) => void }) {
  const plans = allPlans()
  if (plans.length < 2) return null
  return (
    <section data-v24-plans="" aria-labelledby="v24-plans" className="mt-24">
      <h2 id="v24-plans" className="text-style-label text-text-secondary">Your plans</h2>
      <ul className="mt-8">
        {plans.map((p, i) => (
          <li key={p.goal ?? p.name} className={i ? 'border-t border-border-subtle' : ''}>
            <button
              type="button"
              data-v24-plan={i === 0 ? 'now' : 'kept'}
              data-v24-clear=""
              aria-current={i === 0 ? 'true' : undefined}
              disabled={i === 0}
              onClick={() => { const j = switchPlan(p.goal); if (j) onSwitch(j) }}
              className="u-press flex min-h-[52px] w-full items-center gap-8 text-left"
            >
              <span className="text-style-body min-w-0 flex-1 text-text-primary">{p.name}</span>
              <span className="text-style-body-small text-text-secondary">{i === 0 ? `${chapters(p.checkIns.length)} · on this now` : chapters(p.checkIns.length)}</span>
              {i > 0 && <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
