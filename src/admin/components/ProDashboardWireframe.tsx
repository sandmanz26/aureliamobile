import { Download, LifeBuoy, Lock, Users } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Aurelia Pro mock plan: a low-fidelity wireframe of the HR admin dashboard,
 * drawn in HTML/CSS with the admin tokens (Roadmap → Phases → Aurelia Pro).
 * Every figure is an example to show the layout, never a measurement. The
 * rules it illustrates are the privacy promise: aggregate only, a team under
 * 10 people is never shown, no person's answers reach the employer.
 */

const TILES = [
  { label: 'Seat activation', value: '34%', note: '44 of 128 invited seats, day 30' },
  { label: 'Monthly active seats', value: '22%', note: 'Seats with a chapter this month' },
  { label: 'Wellbeing trend', value: '+0.8', note: 'Team check-in mean, of 5, since week 1' },
  { label: 'Top StateFlip', value: 'Stress', note: 'Then sleep, then burnout' },
]
const WEEKS = [2.9, 3.0, 3.1, 3.1, 3.3, 3.4, 3.5, 3.7]
const TEAMS: { team: string; seats: string; active: string; trend: string; hidden?: true }[] = [
  { team: 'Engineering', seats: '46', active: '26%', trend: '+0.9' },
  { team: 'Sales', seats: '31', active: '19%', trend: '+0.6' },
  { team: 'Operations', seats: '24', active: '21%', trend: '+0.7' },
  { team: 'Two smaller teams', seats: 'Under 10 each', active: 'Hidden', trend: 'Hidden', hidden: true },
]

function Box({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`min-w-0 rounded-12 border border-dashed border-adm-line bg-adm-surface p-12 ${className}`}>{children}</div>
}

export function ProDashboardWireframe() {
  return (
    <div className="flex flex-col gap-12" data-pro-wireframe="">
      <p className="text-[14px] leading-[1.5] text-adm-ink-2">A mock plan of what an HR or People lead sees in Aurelia Pro. Example figures only, to show the layout.</p>
      <div className="flex min-w-0 flex-col gap-10 rounded-16 border border-adm-line bg-adm-bg p-12">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-8">
          <div className="flex min-w-0 flex-col">
            <span className="text-[16px] font-semibold text-adm-ink">Example Company · Team wellbeing</span>
            <span className="text-[13px] text-adm-muted">128 seats · pilot week 8 · single sign-on on</span>
          </div>
          <span className="inline-flex h-32 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-10 text-[13px] font-semibold text-adm-ink"><Download size={14} aria-hidden="true" /> Quarterly report</span>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-8">
          {TILES.map((t) => (
            <Box key={t.label}>
              <span className="block text-[13px] text-adm-muted">{t.label}</span>
              <span className="block text-[22px] font-semibold tabular-nums text-adm-ink">{t.value}</span>
              <span className="block text-[13px] leading-[1.4] text-adm-ink-2">{t.note}</span>
            </Box>
          ))}
        </div>

        <Box>
          <span className="block text-[13px] font-semibold text-adm-ink">Team check-in mean by week (of 5)</span>
          <div className="mt-8 flex h-[72px] items-end gap-6" aria-label="Example trend rising from 2.9 to 3.7 over 8 weeks" role="img">
            {WEEKS.map((v, i) => (
              <span key={i} className="flex-1 rounded-t-4 bg-adm-s6/60" style={{ height: `${((v - 2.5) / 1.5) * 100}%` }} />
            ))}
          </div>
          <div className="mt-4 flex justify-between text-[13px] text-adm-muted"><span>Week 1</span><span>Week 8</span></div>
        </Box>

        <Box className="p-0">
          <div className="flex items-center gap-6 px-12 pt-10 text-[13px] font-semibold text-adm-ink"><Users size={14} aria-hidden="true" /> By team</div>
          <div className="mt-6 flex flex-col">
            <div className="grid grid-cols-[1.3fr_1fr_0.8fr_0.7fr] gap-6 px-12 pb-4 text-[13px] text-adm-muted"><span>Team</span><span>Seats</span><span>Active</span><span>Trend</span></div>
            {TEAMS.map((r) => (
              <div key={r.team} className={`grid grid-cols-[1.3fr_1fr_0.8fr_0.7fr] gap-6 border-t border-adm-line px-12 py-8 text-[13px] ${r.hidden ? 'text-adm-muted' : 'text-adm-ink'}`}>
                <span className="font-semibold">{r.team}</span><span>{r.seats}</span><span className="tabular-nums">{r.active}</span><span className="tabular-nums">{r.trend}</span>
              </div>
            ))}
          </div>
        </Box>

        <div className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2">
          <Box>
            <span className="block text-[13px] font-semibold text-adm-ink">Manager resources</span>
            <span className="block text-[13px] leading-[1.45] text-adm-ink-2">A one-page guide to talking about sleep and stress; two team sessions to book.</span>
          </Box>
          <Box>
            <span className="flex items-center gap-6 text-[13px] font-semibold text-adm-ink"><LifeBuoy size={14} aria-hidden="true" /> Need help now?</span>
            <span className="block text-[13px] leading-[1.45] text-adm-ink-2">Employees are routed to your EAP or a crisis line. HR sees how often the route is shown, never who.</span>
          </Box>
        </div>

        <div className="flex items-start gap-8 rounded-12 bg-adm-hover p-10 text-[13px] leading-[1.45] text-adm-ink">
          <Lock size={14} aria-hidden="true" className="mt-2 shrink-0" />
          <span>Aggregate and anonymous: a team under 10 people is never shown, no answer or session is visible to the employer, and each person can leave without telling HR.</span>
        </div>
      </div>
    </div>
  )
}
