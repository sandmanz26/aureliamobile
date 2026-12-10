import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BarChart, LineChart } from '../components/Charts'
import { Legend, PageHeader, Panel, StatCard, StatusBadge } from '../components/ui'
import { AI_TIMESERIES, AUDIT_LOG, REPORTS, ROLES, SESSIONS, USERS } from '../data/mock'
import { RELEASES } from '../../versions/releases'
import { YourAsks } from './YourAsks'
import { ShippedReport } from '../components/ShippedReport'
import { GLOSSARY, type TermId } from '../data/glossary'

const TRAFFIC_SERIES = [{ key: 'requests', label: 'AI requests', color: 'var(--color-adm-s1)' }]

export function DashboardPage() {
  const spend30 = AI_TIMESERIES.reduce((sum, day) => sum + day.opus + day.sonnet + day.haiku, 0)
  const openReports = REPORTS.filter((r) => r.status === 'open' || r.status === 'in_review')
  const published = SESSIONS.filter((s) => s.status === 'published')
  const recentAudit = [...AUDIT_LOG].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6)

  const topSessions = [...SESSIONS]
    .filter((s) => s.status === 'published')
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 6)
    .map((s) => ({ label: s.title, value: s.plays }))

  return (
    <>
      {RELEASES.adminNav2 ? (
        <>
          <PageHeader title="Start here" description="Where the team's work lives in this admin, and which figures are sample data." />
          <StartHere />
          <ShippedReport compact />
          <YourAsks />
          <h2 className="text-15 font-semibold text-adm-ink">
            Platform health <span className="font-normal text-adm-muted">· sample data for a backend that does not exist yet</span>
          </h2>
        </>
      ) : (
        <PageHeader
          title="Dashboard"
          description="Platform health at a glance. Every figure links through to the module that owns it."
        />
      )}

      <div className="grid grid-cols-2 gap-12 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Users" value={USERS.length.toLocaleString()} delta={6.2} hint="30d" />
        <StatCard label="Published sessions" value={published.length.toLocaleString()} delta={14.7} />
        <StatCard label="AI spend (30d)" value={`$${spend30.toLocaleString('en-US', { maximumFractionDigits: 0 })}`} delta={12.4} inverse />
        <StatCard label={RELEASES.adminNav2 ? 'Open moderation reports' : 'Open reports'} value={openReports.length.toLocaleString()} delta={-8.2} inverse />
        <StatCard label="Staff accounts" value={ROLES.reduce((sum, r) => sum + r.members, 0).toLocaleString()} hint="across 5 roles" />
        <StatCard label="Audit entries" value={AUDIT_LOG.length.toLocaleString()} hint="30d" />
      </div>

      <div className="grid gap-16 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="AI request volume"
          description="Daily generation and chat calls across all models."
          actions={<Legend items={TRAFFIC_SERIES.map((s) => ({ label: s.label, color: s.color }))} />}
        >
          <LineChart
            data={AI_TIMESERIES}
            xKey="date"
            series={TRAFFIC_SERIES}
            format={(v) => `${(v / 1000).toFixed(0)}k`}
          />
        </Panel>

        <Panel title="Most played sessions" description="Published catalogue, by lifetime plays.">
          <BarChart data={topSessions} format={(v) => `${(v / 1000).toFixed(1)}k`} />
        </Panel>
      </div>

      <div className="grid gap-16 xl:grid-cols-2">
        <Panel
          title="Needs attention"
          description="Queues that are past target or trending the wrong way."
          actions={
            <Link to="/admin/moderation" className="u-tap flex items-center gap-4 text-12 font-medium text-adm-ink hover:underline">
              Moderation <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="flex flex-col gap-2">
            {openReports.slice(0, 5).map((report) => (
              <div key={report.id} className="flex items-center gap-10 border-b border-adm-line py-8 last:border-0">
                <StatusBadge status={report.severity} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-13 text-adm-ink">{report.sessionTitle}</p>
                  <p className="text-12 text-adm-muted">{report.reason}</p>
                </div>
                <span
                  className={`shrink-0 text-12 tabular-nums ${report.slaHoursLeft < 0 ? 'font-medium text-adm-critical-ink' : 'text-adm-ink-2'}`}
                >
                  {report.slaHoursLeft < 0
                    ? `${Math.abs(report.slaHoursLeft).toFixed(0)}h over`
                    : `${report.slaHoursLeft.toFixed(0)}h left`}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Recent admin activity"
          description="Latest privileged actions."
          actions={
            <Link to="/admin/audit" className="u-tap flex items-center gap-4 text-12 font-medium text-adm-ink hover:underline">
              Audit log <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="flex flex-col gap-2">
            {recentAudit.map((entry) => (
              <div key={entry.id} className="flex items-center gap-10 border-b border-adm-line py-8 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-13 text-adm-ink">
                    <span className="font-medium">{entry.actor}</span>{' '}
                    <code className="text-12 text-adm-ink-2">{entry.action}</code>
                  </p>
                  <p className="truncate text-12 text-adm-muted">{entry.target}</p>
                </div>
                <StatusBadge status={entry.result} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  )
}

/**
 * adminNav2 (U142, J203): the first thing on /admin is where the real work is
 * (the AI brain, the decision reports, the research), not the health figures
 * of an operation that does not run yet. Those stay below, labelled sample.
 */
const START: { title: string; text: string; to: string; link: string }[] = [
  { title: 'AI brain', text: 'AKPs (the building blocks, the Foundation 1,000 marked), StateFlips, the Wellness map, the user journey, personas and the business funnel: what the AI knows.', to: '/admin/ai-brain', link: 'Open the AI brain' },
  { title: 'Reports & decisions', text: 'One report per decision, each with its answer, its next steps and its sources.', to: '/admin/reports', link: 'Open all reports' },
  { title: 'Research', text: 'The desk research behind the reports, in the team wiki.', to: '/wiki/research', link: 'Open research' },
]

/*
 * U152 (J209): a first visit needs an order to read in, and the handful of
 * words every page leans on. The words come from the shared glossary
 * (data/glossary.ts), the same list the report tooltips use, so a term means
 * the same thing here as on every page.
 */
const FIRST_VISIT: { to: string; label: string; why: string }[] = [
  { to: '/admin/akps', label: 'AKPs', why: 'the main item: the building blocks, the Foundation 1,000 marked, to read, edit and download' },
  { to: '/admin/ai-brain', label: 'AI brain', why: 'how far each function is towards its MVP goals, and what to build next' },
  { to: '/admin/stateflips', label: 'StateFlips', why: 'the product: sleep in full, all 125 StateFlips, chapters and chance it works' },
  { to: '/admin/reports', label: 'All reports', why: 'one report per decision, each with its answer and next steps' },
  { to: '#your-asks', label: 'Your asks', why: 'below: everything you asked for, its status and the page that answers it' },
]
const WORDS: TermId[] = ['stateflip', 'akp', 'chapter', 'chance-it-works', 'cost-per-flip', 'persona', 'simulated', 'assumption', 'measured']

function StartHere() {
  return (
    <>
    <section aria-label="First visit" className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-16" data-first-visit>
      <h2 className="text-15 font-semibold text-adm-ink">First visit? Read in this order</h2>
      <ol className="grid gap-8 text-13 text-adm-ink-2 lg:grid-cols-4">
        {FIRST_VISIT.map((s, i) => (
          <li key={s.to} className="flex min-w-0 gap-8">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-adm-ink text-11 font-semibold text-adm-surface" aria-hidden="true">{i + 1}</span>
            <span className="min-w-0">
              {s.to.startsWith('#') ? (
                <a href={s.to} className="font-semibold text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">{s.label}</a>
              ) : (
                <Link to={s.to} className="font-semibold text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">{s.label}</Link>
              )}
              : {s.why}.
            </span>
          </li>
        ))}
      </ol>
      <details className="text-12 text-adm-ink-2">
        <summary className="cursor-pointer font-medium text-adm-ink">Words used on every page</summary>
        <dl className="mt-8 grid gap-x-16 gap-y-6 lg:grid-cols-3">
          {WORDS.map((id) => (
            <div key={id} className="min-w-0">
              <dt className="font-semibold text-adm-ink">{GLOSSARY[id].term}</dt>
              <dd>{GLOSSARY[id].plain}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
    <section aria-label="Start here" className="grid gap-12 lg:grid-cols-3">
      {START.map((c) => (
        <Link key={c.title} to={c.to} className="group flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-16 hover:border-adm-ink-2 focus-visible:outline-2 focus-visible:outline-adm-accent">
          <span className="text-15 font-semibold text-adm-ink">{c.title}</span>
          <span className="text-13 text-adm-ink-2">{c.text}</span>
          <span className="mt-auto inline-flex items-center gap-4 pt-4 text-13 font-medium text-adm-ink group-hover:underline">
            {c.link} <ArrowRight size={13} aria-hidden="true" />
          </span>
        </Link>
      ))}
    </section>
    </>
  )
}
