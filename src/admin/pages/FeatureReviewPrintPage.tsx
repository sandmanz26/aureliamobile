import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { FileDown } from 'lucide-react'
import { APP_FEATURES, ASSUMPTIONS, METHOD, SCREENSHOTS, TOP_COUNT, impactOf, pctText, ptsText, ranked, topFeatures, waterfalls, chanceText } from '../data/featureReviewV2'
import { mockupOf } from '../data/featureMockups'
import { FEATURES, PERSONAS } from '../data/featureReview'
import { METRIC_LABEL } from '../data/productGoals'
import { FeatureDetail } from '../components/featureReview/FeatureDetail'
import { FeatureTable } from '../components/featureReview/FeatureTable'
import { ForestPlot, GoalWaterfall, ImpactEffortChart } from '../components/featureReview/ImpactCharts'
import { MockupPlanView, ScreenshotFrame } from '../components/featureReview/PhoneWireframe'
import { BUILD } from '../../lib/build'

/**
 * /admin/feature-review/print (staging only, RELEASES.featureReview): the
 * Feature review as a clean A4 report for the business owner. Rendered
 * through a portal outside the app shell (index.css hides #root while it is
 * open, so no admin chrome, staging bar or overlay prints), always light.
 * "Export PDF" on the review opens it with ?print=1, which calls
 * window.print(); scripts/report/feature-review-pdf.mjs prints the same view
 * to docs/reports/ with Playwright.
 */

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`frp-page flex flex-col gap-14 ${className}`}>{children}</section>
}

function H2({ children }: { children: string }) {
  return <h2 className="border-b border-adm-line pb-6 text-[22px] font-semibold leading-[1.25] text-adm-ink">{children}</h2>
}

const p = 'text-[14px] leading-[1.55] text-adm-ink-2'

export function FeatureReviewPrintPage() {
  const [params] = useSearchParams()
  const top = topFeatures()
  const all = ranked()
  const [date] = useState(() => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))
  const d7 = waterfalls().find((w) => w.metric === 'd7')
  const first = impactOf(top[0])

  useEffect(() => {
    const root = document.documentElement
    const before = root.getAttribute('data-theme')
    root.setAttribute('data-theme', 'light')
    document.title = 'Feature review · report'
    let t: number | undefined
    if (params.get('print') === '1') t = window.setTimeout(() => window.print(), 900)
    return () => {
      if (t) window.clearTimeout(t)
      if (before === null) root.removeAttribute('data-theme')
      else root.setAttribute('data-theme', before)
    }
  }, [params])

  return createPortal(
    <div className="frp adm-root bg-white text-adm-ink" data-print-report="">
      <div className="frp-noprint sticky top-0 z-20 flex flex-wrap items-center justify-between gap-8 border-b border-adm-line bg-adm-surface px-16 py-8">
        <Link to="/admin/feature-review" className="text-[14px] font-semibold text-adm-ink hover:underline">← Back to the review</Link>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-6 rounded-8 bg-adm-s1-solid px-12 py-6 text-[14px] font-semibold text-adm-on-solid">
          <FileDown size={16} aria-hidden="true" /> Print or save as PDF
        </button>
      </div>

      <div className="frp-body mx-auto flex max-w-[794px] flex-col px-16 py-16 print:max-w-none print:p-0">
        {/* Cover */}
        <Page className="frp-cover justify-between">
          <div className="flex flex-col gap-12 pt-48">
            <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-adm-muted">Aurelia · consumer app</span>
            <h1 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.02em] text-adm-ink">Feature review</h1>
            <p className="max-w-[520px] text-[18px] leading-[1.5] text-adm-ink-2">Every feature of the consumer app, existing and recommended: where it lives, what is wrong, what to build, and what it could move, with mockup plans for the top {TOP_COUNT}.</p>
          </div>
          <div className="flex flex-col gap-6 border-t border-adm-line pt-12">
            <p className={p}><span className="font-semibold text-adm-ink">Prepared for:</span> the business owner</p>
            <p className={p}><span className="font-semibold text-adm-ink">Date:</span> {date} · version {BUILD.version}</p>
            <p className="rounded-8 border border-adm-warning bg-adm-warning/10 px-10 py-8 text-[14px] leading-[1.5] text-adm-ink">All figures are simulated from our models (persona agents, buyer agents and a Monte Carlo of 2,000 draws). No real user has used these features yet; the closed pilot will replace them with measured results.</p>
          </div>
        </Page>

        {/* Executive summary */}
        <Page>
          <H2>Executive summary</H2>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[
              [APP_FEATURES.length, `features reviewed (${FEATURES.length} existing, ${APP_FEATURES.length - FEATURES.length} new)`],
              [PERSONAS.length, 'personas, from 1,000 simulated people'],
              [APP_FEATURES.filter((f) => f.priority === 'Must').length, 'must-haves'],
              [TOP_COUNT, 'top features with a mockup plan'],
            ].map(([v, l]) => (
              <div key={String(l)} className="rounded-8 border border-adm-line p-10">
                <div className="text-[26px] font-semibold tabular-nums text-adm-ink">{v}</div>
                <div className="text-[13px] leading-[1.35] text-adm-ink-2">{l}</div>
              </div>
            ))}
          </div>
          <ul className="flex list-disc flex-col gap-6 pl-18">
            <li className={p}><span className="font-semibold text-adm-ink">Biggest single lever: {top[0].name.toLowerCase()}.</span> {METRIC_LABEL[top[0].metric]} from {pctText(first.baseline.p50)} to {pctText(first.withFeature.p50)} (likely {pctText(first.withFeature.p10)} to {pctText(first.withFeature.p90)}), {ptsText(first.meanLift)} on average.</li>
            <li className={p}><span className="font-semibold text-adm-ink">The top {TOP_COUNT}:</span> {top.map((f) => `${f.name} (${ptsText(impactOf(f).meanLift)})`).join('; ')}.</li>
            {d7 && <li className={p}><span className="font-semibold text-adm-ink">Coming back is the hardest goal.</span> “{METRIC_LABEL.d7}” starts near {d7.start.toFixed(1)}%; even with {d7.steps.length} features it reaches about {d7.end.toFixed(1)}%, short of the {d7.target.toFixed(0)}% target. Retention needs more than features: real sessions and a real reason to return.</li>}
            <li className={p}><span className="font-semibold text-adm-ink">Safety comes first regardless of its rank.</span> There is no safety screen or crisis route today; it is a must-have because of the risk, not the uplift.</li>
            <li className={p}><span className="font-semibold text-adm-ink">Remove rather than add where nobody needs it:</span> coins are gone in design v9, and sharing stays on one card only.</li>
          </ul>
          <h3 className="text-[16px] font-semibold text-adm-ink">Method</h3>
          <ul className="flex flex-col gap-4">
            {METHOD.map((m) => <li key={m.title} className={p}><span className="font-semibold text-adm-ink">{m.title}.</span> {m.line}</li>)}
          </ul>
        </Page>

        {/* Impact charts */}
        <Page>
          <H2>Impact against effort</H2>
          <p className={p}>Each dot is a feature, numbered by rank. Up is more uplift on its goal; left is less effort. The range bars show how much each feature moves its goal across the simulated draws.</p>
          <ImpactEffortChart />
          <ForestPlot />
        </Page>

        <Page>
          <H2>How the top features add up, per goal</H2>
          <p className={p}>Today’s median value of each goal, then each feature’s average uplift, against the closed pilot target.</p>
          <div className="flex flex-col gap-10">
            {waterfalls().map((w) => <GoalWaterfall key={w.metric} metric={w.metric} />)}
          </div>
        </Page>

        <Page>
          <H2>All features</H2>
          <FeatureTable print />
        </Page>

        {/* Per feature */}
        {all.map((f, i) => {
          const isTop = top.includes(f)
          const plan = mockupOf(f.id)
          const shot = SCREENSHOTS[f.id]
          const im = impactOf(f)
          return (
            <Page key={f.id}>
              <div className="flex flex-col gap-2 border-b border-adm-line pb-6">
                <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-adm-muted">{i + 1} of {all.length} · {f.status === 'new' ? 'New feature' : 'Existing feature'} · {f.priority}</span>
                <h2 className="text-[22px] font-semibold leading-[1.25] text-adm-ink">{f.name}</h2>
                <p className="text-[14px] text-adm-ink-2">{METRIC_LABEL[f.metric]}: {pctText(im.baseline.p50)} → {pctText(im.withFeature.p50)} · {ptsText(im.meanLift)} · target chance {chanceText(im.chanceBase)} → {chanceText(im.chanceWith)}</p>
              </div>
              <ForestPlot features={[f]} />
              <FeatureDetail f={f} showMockup={false} />
              {isTop && (plan || shot) && (
                <div className="frp-mock flex flex-col gap-8">
                  <h3 className="text-[16px] font-semibold text-adm-ink">{plan ? 'Mockup plan' : 'In design v9 today'}</h3>
                  {plan ? <MockupPlanView plan={plan} /> : <ScreenshotFrame src={shot!.src} caption={shot!.caption} />}
                </div>
              )}
            </Page>
          )
        })}

        <Page>
          <H2>Assumptions and limits</H2>
          <ul className="flex list-disc flex-col gap-6 pl-18">
            {ASSUMPTIONS.map((a) => <li key={a} className={p}>{a}</li>)}
          </ul>
        </Page>
      </div>
    </div>,
    document.body,
  )
}
