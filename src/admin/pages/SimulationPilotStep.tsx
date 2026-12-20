import { ArrowRight, ClipboardCheck, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PILOT_PLAN } from '../data/pilot/pilotPlan'
import { InfoTip } from './SimulationInfoTip'

/**
 * Simulation Board → Next iteration (U317, J424): after Iteration 4th the product owner chose real check-ins over more
 * simulated iterations. One card, first on the tab of the newest iteration, linking to the pilot and its plan.
 */
export function PilotNextStep() {
  return (
    <div className="flex min-w-0 items-center gap-12 rounded-12 border border-adm-s1/40 bg-adm-brand-soft px-16 py-14" data-sim-pilot-next="">
      <span className="inline-flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-surface text-adm-info-ink"><ClipboardCheck size={16} aria-hidden="true" /></span>
      <Link to="/admin/pilot" className="min-w-0 flex-1 hover:underline">
        <span className="flex items-center gap-6 text-13 font-semibold text-adm-ink">Next step: real check-in pilot<ArrowRight size={14} aria-hidden="true" className="shrink-0 text-adm-muted" /></span>
        <span className="mt-2 block text-12 text-adm-ink-2">{PILOT_PLAN.people.min}–{PILOT_PLAN.people.max} invited people, {PILOT_PLAN.weeks.min}–{PILOT_PLAN.weeks.max} weeks: real check-ins replace our assumed responses.</span>
        <span className="mt-2 flex items-center gap-4 break-all text-11 text-adm-muted"><FileText size={11} aria-hidden="true" className="shrink-0" />{PILOT_PLAN.doc}</span>
      </Link>
      <InfoTip label="Real check-in pilot">Iteration 4th showed that guessing more AKPs without real data makes the result worse. The product owner chose to collect real check-ins: a small invite-only pilot on staging, pre-registered before any data. Recruiting, the clinical review and go-live stay with the product owner and the business owner.</InfoTip>
    </div>
  )
}
