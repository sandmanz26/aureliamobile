import { ArrowDown, ArrowRight } from 'lucide-react'
import { Badge, PageHeader } from '../components/ui'
import { V9_SCREENS } from '../data/v9Simplicity'

/*
 * Admin → v9 before / after (A93). Design version 9 is v8 made simple:
 * three onboarding questions, no coins, one Progress view, fewer share
 * buttons and about half the words. Screens are staging at 402px in v8
 * (before) and v9 (after), saved in public/admin/versions/v9/. Word counts
 * are the visible words on each screen, measured in the browser.
 * Staging only (RELEASES.uiV9).
 */

const IMG = '/admin/versions/v9'

export function V9BeforeAfterPage() {
  const before = V9_SCREENS.reduce((n, s) => n + s.before, 0)
  const after = V9_SCREENS.reduce((n, s) => n + s.after, 0)
  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="v9 before / after"
        description="Design version 9 on staging: the app made calm. Fewer words, fewer cards and one thing to do on each screen."
        actions={<Badge tone="warning">Staging only · for approval</Badge>}
      />

      <section aria-label="Words per screen" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">Words on screen, v8 → v9</h2>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface">
          <table className="w-full min-w-[520px] text-left text-13">
            <thead className="border-b border-adm-line text-11 uppercase tracking-wider text-adm-muted">
              <tr>
                <th className="px-12 py-8 font-semibold">Screen</th>
                <th className="px-12 py-8 font-semibold">v8</th>
                <th className="px-12 py-8 font-semibold">v9</th>
                <th className="px-12 py-8 font-semibold">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-adm-line">
              {V9_SCREENS.map((s) => (
                <tr key={s.id}>
                  <td className="px-12 py-10 font-medium text-adm-ink">{s.name}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">{s.before}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">{s.after}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink-2">{s.before ? `−${Math.round((1 - s.after / s.before) * 100)}%` : '—'}</td>
                </tr>
              ))}
              <tr className="font-semibold">
                <td className="px-12 py-10 text-adm-ink">All</td>
                <td className="px-12 py-10 tabular-nums text-adm-ink">{before}</td>
                <td className="px-12 py-10 tabular-nums text-adm-ink">{after}</td>
                <td className="px-12 py-10 tabular-nums text-adm-ink">−{Math.round((1 - after / before) * 100)}%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-12 text-adm-ink-2">Visible words at 402px, measured in the browser; the staging bar and the tab bar are not counted.</p>
      </section>

      {V9_SCREENS.filter((s) => s.shot).map((s) => (
        <section key={s.id} aria-label={s.name} className="flex min-w-0 flex-col gap-12">
          <h2 className="text-19 font-semibold text-adm-ink">{s.name}</h2>
          <div className="grid min-w-0 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
            <figure className="flex min-w-0 flex-col gap-8 rounded-16 border border-adm-line bg-adm-hover p-16">
              <figcaption className="text-11 font-semibold uppercase tracking-wider text-adm-muted">Before · v8</figcaption>
              <img src={`${IMG}/before-${s.id}.webp`} alt={`${s.name} in v8`} loading="lazy" width={402} height={874} className="mx-auto h-auto w-full max-w-[260px] rounded-16 border border-adm-line" />
            </figure>
            <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
            <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
            <figure className="flex min-w-0 flex-col gap-8 rounded-16 border border-adm-ink-2 bg-adm-surface p-16">
              <figcaption className="text-11 font-semibold uppercase tracking-wider text-adm-muted">After · v9</figcaption>
              <img src={`${IMG}/after-${s.id}.webp`} alt={`${s.name} in v9`} loading="lazy" width={402} height={874} className="mx-auto h-auto w-full max-w-[260px] rounded-16 border border-adm-line" />
              <p className="text-13 text-adm-ink">{s.change}</p>
            </figure>
          </div>
        </section>
      ))}
    </div>
  )
}
