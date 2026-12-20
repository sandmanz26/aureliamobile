import { ArrowRight, CircleDashed, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PreparedHeader } from '../PreparedHeader'
import { nextPath, PREP_PACKAGES, PREP_STATUS_TEXT, type PrepStatus } from '../registry'

const STATUS_STYLE: Record<PrepStatus, string> = {
  prepared: 'bg-adm-good/12 text-adm-good-ink',
  'waiting on approval': 'bg-adm-s1/12 text-adm-info-ink',
  adopted: 'bg-adm-good/12 text-adm-good-ink',
}

export function NextHubPage() {
  const waiting = PREP_PACKAGES.filter((p) => p.status === 'waiting on approval').length
  return (
    <div className="flex flex-col gap-24">
      <PreparedHeader
        back={false}
        title="Prepared for approval"
        description="Work built ahead of the business owner’s yes. Each package reads the live data and shows what would change; nothing here is live, and nothing here changes the live pages."
      />
      <p className="text-13 text-adm-ink-2">
        {PREP_PACKAGES.length} packages, all built · {waiting} waiting on the business owner’s approval. When he says yes, a package is switched on as it is: no extra build.
      </p>
      <ul className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-2">
        {PREP_PACKAGES.map((p) => (
          <li key={p.slug} className="flex min-w-0 flex-col gap-12 rounded-12 border border-adm-line bg-adm-surface p-16" data-prep-package={p.slug}>
            <div className="flex flex-wrap items-center gap-8">
              <span className="rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-ink-2">{p.area}</span>
              <span className={`inline-flex items-center gap-4 rounded-full px-8 py-2 text-11 font-medium ${STATUS_STYLE[p.status]}`}>
                {p.status === 'prepared' ? <CircleDashed size={12} aria-hidden /> : <Clock size={12} aria-hidden />}
                {PREP_STATUS_TEXT[p.status]}
              </span>
            </div>
            <div>
              <h2 className="text-15 font-semibold text-adm-ink">{p.title}</h2>
              <p className="mt-4 text-13 text-adm-ink-2">{p.summary}</p>
            </div>
            <div>
              <h3 className="text-11 font-medium uppercase tracking-wider text-adm-muted">What changes on approval</h3>
              <ul className="mt-6 flex list-disc flex-col gap-4 pl-16 text-13 text-adm-ink">
                {p.changes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <p className="text-12 text-adm-muted">Waits on: {p.waitsOn}</p>
            <Link to={nextPath(p.slug)} className="mt-auto inline-flex w-fit items-center gap-6 rounded-8 bg-adm-ink px-12 py-8 text-13 font-medium text-adm-surface hover:opacity-90">
              Open {p.title.toLowerCase()} <ArrowRight size={14} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
