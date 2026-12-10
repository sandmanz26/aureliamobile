import { ArrowDown, ArrowRight } from 'lucide-react'
import { Badge, PageHeader } from '../components/ui'
import { V10_SCREENS } from '../data/v10Features'

/*
 * Admin → v10 before / after (U261, J350). Design version 10 is v9 plus the
 * seven approved features on screen. Screens are staging at 402px in v9
 * (before) and v10 (after), saved in public/versions/v9|v10/. Word counts are
 * the visible words on each screen, measured in the browser.
 * Staging only (RELEASES.uiV10).
 */

export function V10BeforeAfterPage() {
  const before = V10_SCREENS.reduce((n, s) => n + s.before, 0)
  const after = V10_SCREENS.reduce((n, s) => n + s.after, 0)
  return (
    <div className="flex flex-col gap-40">
      <PageHeader
        title="v10 before / after"
        description="Design version 10 on staging: v9 plus the seven approved features, each on one screen with one action."
        actions={<Badge tone="warning">Staging only · for approval</Badge>}
      />

      <section aria-label="Words per screen" className="flex min-w-0 flex-col gap-12">
        <h2 className="text-19 font-semibold text-adm-ink">Feature, screen and words on screen, v9 → v10</h2>
        <div className="min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface">
          <table className="w-full min-w-[620px] text-left text-13">
            <thead className="border-b border-adm-line text-11 uppercase tracking-wider text-adm-muted">
              <tr>
                <th className="px-12 py-8 font-semibold">Screen</th>
                <th className="px-12 py-8 font-semibold">Feature</th>
                <th className="px-12 py-8 font-semibold">v9</th>
                <th className="px-12 py-8 font-semibold">v10</th>
                <th className="px-12 py-8 font-semibold">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-adm-line">
              {V10_SCREENS.map((s) => (
                <tr key={s.id}>
                  <td className="px-12 py-10 font-medium text-adm-ink">{s.name}</td>
                  <td className="px-12 py-10 text-adm-ink-2">{s.feature}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">{s.before}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink">{s.after}</td>
                  <td className="px-12 py-10 tabular-nums text-adm-ink-2">{s.after >= s.before ? `+${s.after - s.before}` : `−${s.before - s.after}`}</td>
                </tr>
              ))}
              <tr className="font-semibold">
                <td className="px-12 py-10 text-adm-ink">All</td>
                <td />
                <td className="px-12 py-10 tabular-nums text-adm-ink">{before}</td>
                <td className="px-12 py-10 tabular-nums text-adm-ink">{after}</td>
                <td className="px-12 py-10 tabular-nums text-adm-ink">{after >= before ? `+${after - before}` : `−${before - after}`}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-12 text-adm-ink-2">Visible words at 402px, measured in the browser; the staging bar and the tab bar are not counted. v10 adds features, so some screens have more words than v9; each new block is one sentence and one action.</p>
      </section>

      {V10_SCREENS.map((s) => (
        <section key={s.id} aria-label={s.name} className="flex min-w-0 flex-col gap-12">
          <h2 className="text-19 font-semibold text-adm-ink">
            {s.name} <span className="text-13 font-normal text-adm-muted">· {s.feature}</span>
          </h2>
          <div className="grid min-w-0 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
            <figure className="flex min-w-0 flex-col gap-8 rounded-16 border border-adm-line bg-adm-hover p-16">
              <figcaption className="text-11 font-semibold uppercase tracking-wider text-adm-muted">Before · v9</figcaption>
              <img src={s.beforeShot} alt={`${s.name} in v9`} loading="lazy" width={402} height={874} className="mx-auto h-auto w-full max-w-[260px] rounded-16 border border-adm-line" />
            </figure>
            <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
            <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
            <figure className="flex min-w-0 flex-col gap-8 rounded-16 border border-adm-ink-2 bg-adm-surface p-16">
              <figcaption className="text-11 font-semibold uppercase tracking-wider text-adm-muted">After · v10</figcaption>
              <img src={s.afterShot} alt={`${s.name} in v10`} loading="lazy" width={402} height={874} className="mx-auto h-auto w-full max-w-[260px] rounded-16 border border-adm-line" />
              <p className="text-13 text-adm-ink">{s.change}</p>
            </figure>
          </div>
        </section>
      ))}
    </div>
  )
}
