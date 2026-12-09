import { Link } from 'react-router-dom'
import { READ } from './read/type'
import { NORTH_STAR, goal } from '../data/productGoals'
import { DASH_GOALS, currentValues, formatValue, northStarNow, statusOf } from '../data/productGoalsLive'
import { StatusChip } from '../pages/ProductGoalsPage'

/** The Dashboard's Goals strip (U249): the North Star and five key goals with their status. */
export function GoalsStrip() {
  const ns = northStarNow()
  const cur = currentValues()
  return (
    <section aria-labelledby="goals-h" data-goals-strip="" className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-8 border-b border-adm-line pb-8">
        <div className="flex flex-col gap-2">
          <span className={READ.eyebrow}>Goals</span>
          <h2 id="goals-h" className={READ.h2Compact}>North Star and key goals</h2>
        </div>
        <Link to="/admin/product-goals" className="text-[14px] font-semibold text-adm-info-ink underline">All goals</Link>
      </div>
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6">
        <div className="col-span-2 flex min-w-0 flex-col gap-4 rounded-12 border border-adm-s1/50 bg-adm-s1/10 p-12 sm:col-span-1">
          <span className="text-[13px] font-semibold leading-[1.3] text-adm-ink">{NORTH_STAR.label}</span>
          <span className="text-[24px] font-semibold leading-none tabular-nums text-adm-ink">{ns.value}<span className="text-[14px] font-normal text-adm-muted"> / {NORTH_STAR.target}</span></span>
          <span className="text-[13px] text-adm-muted">per 1,000 sign-ups, simulated</span>
        </div>
        {DASH_GOALS.map((id) => {
          const g = goal(id)
          const v = cur[id].value
          return (
            <div key={id} data-goal-tile={id} className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-12">
              <span className="text-[13px] font-semibold leading-[1.3] text-adm-ink">{g.label}</span>
              <span className="text-[20px] font-semibold leading-none tabular-nums text-adm-ink">{formatValue(g, v)}<span className="text-[13px] font-normal text-adm-muted"> / {formatValue(g, g.target)}</span></span>
              <span><StatusChip s={statusOf(g, v)} /></span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
