import { Compass, ExternalLink, FileDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, PageHeader, Panel } from '../../components/ui'
import {
  AURELIA_BEHIND,
  AURELIA_BORROW,
  AURELIA_DIFFERENT,
  COMPARE_ROWS,
  COMPETITORS,
  COMPETITORS_DATE,
  COMPETITORS_DOC,
  COMPETITOR_SUMMARY,
  GA_DOC,
  type Competitor,
} from '../../data/competitorsReport'
import { DataSources } from './DataSources'
import { competitorsBrief } from '../../data/reportBriefs'
import { ReportHeaderCard } from './ReportHeaderCard'
import { GroupedColumnChart, HorizontalBarChart } from './ReportCharts'
import { CHART_TONES } from './reportColors'
import { PageTabs } from '../../components/PageTabs'

/**
 * Admin → Reports → Competitors (A13): Calm, Headspace and Waking Up against
 * Aurelia. Summary first, then the comparison table, the per-competitor
 * cards and what it means for Aurelia; a short Google Analytics note (A14)
 * closes it. Data in data/competitorsReport.ts; the full report with every
 * source is docs/research/competitors-calm-headspace-wakingup.md.
 * Staging only (RELEASES.competitorsReport).
 */

const linkCls = 'inline-flex min-w-0 items-center gap-4 break-words font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink'

function Field({ label, children }: { label: string; children: string }) {
  return (
    <>
      <dt className="text-adm-muted">{label}</dt>
      <dd className="min-w-0 text-adm-ink-2">{children}</dd>
    </>
  )
}

function CompetitorCard({ c }: { c: Competitor }) {
  return (
    <article data-competitor={c.id} className="flex min-w-0 flex-col gap-10 rounded-12 border border-adm-line bg-adm-surface p-16">
      <div className="flex flex-col gap-2">
        <h3 className="text-15 font-semibold text-adm-ink">{c.name}</h3>
        <p className="text-12 text-adm-muted">{c.tagline}</p>
      </div>
      <dl className="grid grid-cols-[88px_1fr] gap-x-10 gap-y-6 text-12">
        <Field label="Positioning">{c.positioning}</Field>
        <Field label="Product">{c.product}</Field>
        <Field label="Onboarding">{c.onboarding}</Field>
        <Field label="Price">{c.pricing}</Field>
        <Field label="B2B">{c.b2b}</Field>
        <Field label="Evidence">{c.evidence}</Field>
        <Field label="Scale">{c.scale}</Field>
        <Field label="Loved">{c.loved}</Field>
        <Field label="Disliked">{c.disliked}</Field>
      </dl>
      <ul className="flex flex-col gap-4 border-t border-adm-line pt-10 text-12">
        {c.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer" className={linkCls}>
              {s.title}
              <ExternalLink size={11} aria-hidden="true" className="shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </article>
  )
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-6 pl-18 text-13 text-adm-ink-2">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

export function CompetitorsReportPage() {
  return (
    <div className="flex flex-col gap-16">
      <PageHeader
        eyebrow="Reports · Direct Benchmark"
        title="Competitors"
        description="Calm, Headspace and Waking Up, against Aurelia’s model: where we are different, where we are behind, and what to borrow."
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <Link
              to="/admin/reports/competitor-research"
              className="inline-flex h-36 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-12 font-medium text-adm-ink hover:bg-adm-hover"
            >
              <Compass size={14} aria-hidden="true" />
              Full 2026 research (8 rivals)
            </Link>
            <Link
              to="/admin/reports/competitor-research/print?print=1"
              className="inline-flex h-36 items-center gap-6 rounded-8 bg-adm-s1-solid px-14 text-13 font-semibold text-adm-on-solid hover:opacity-95"
            >
              <FileDown size={15} aria-hidden="true" />
              Export PDF
            </Link>
          </div>
        }
      />

      <PageTabs
        summary={
          <div className="flex flex-col gap-16">
            <ReportHeaderCard route="/admin/reports/competitors" brief={competitorsBrief()} />
            <div className="grid gap-16 lg:grid-cols-2">
              <HorizontalBarChart
                title="Annual subscription price ($/yr)"
                subtitle="Published US annual pricing vs Aurelia target tier."
                maxValue={130}
                items={[
                  { id: 'wakingup', label: 'Waking Up', value: 120, displayValue: '$119.99/yr', color: CHART_TONES.violet },
                  { id: 'aurelia', label: 'Aurelia (Target)', value: 89, displayValue: '$79–$99/yr', highlight: true, color: CHART_TONES.gold },
                  { id: 'calm', label: 'Calm', value: 70, displayValue: '$69.99/yr', color: CHART_TONES.info },
                  { id: 'headspace', label: 'Headspace', value: 70, displayValue: '$69.99/yr', color: CHART_TONES.info },
                ]}
              />
              <GroupedColumnChart
                title="Closed-loop product depth (0–5)"
                subtitle="Comparing personalization, adaptive audio generation, and outcome proof."
                categories={['Personalization', 'Adaptive audio', 'Outcome proof']}
                maxValue={5}
                formatValue={(v) => `${v}/5`}
                series={[
                  { id: 'calm', label: 'Calm', color: CHART_TONES.slate, values: [2, 1, 1] },
                  { id: 'headspace', label: 'Headspace', color: CHART_TONES.info, values: [3, 2, 3] },
                  { id: 'wakingup', label: 'Waking Up', color: CHART_TONES.violet, values: [1, 1, 1] },
                  { id: 'aurelia', label: 'Aurelia', color: CHART_TONES.gold, values: [5, 5, 5] },
                ]}
              />
            </div>
            <Panel title="Key findings" description={`Public information read ${COMPETITORS_DATE}. Company figures are their own claims or analysts’ estimates.`}>
              <ol className="flex list-decimal flex-col gap-8 pl-18 text-13 leading-relaxed text-adm-ink-2">
                {COMPETITOR_SUMMARY.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </Panel>
          </div>
        }
      >
      <Panel title="Side by side" description="Scroll sideways on a phone.">
        <div className="-mx-16 overflow-x-auto px-16">
          <table className="w-full min-w-[640px] border-collapse text-left text-12">
            <thead>
              <tr className="border-b border-adm-line text-adm-muted">
                <th scope="col" className="py-6 pr-10 font-medium" />
                <th scope="col" className="py-6 pr-10 font-medium">Calm</th>
                <th scope="col" className="py-6 pr-10 font-medium">Headspace</th>
                <th scope="col" className="py-6 pr-10 font-medium">Waking Up</th>
                <th scope="col" className="py-6 font-semibold text-adm-ink">Aurelia</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((r) => (
                <tr key={r.label} className="border-b border-adm-line align-top last:border-0">
                  <th scope="row" className="py-8 pr-10 font-medium text-adm-ink">{r.label}</th>
                  <td className="py-8 pr-10 text-adm-ink-2">{r.calm}</td>
                  <td className="py-8 pr-10 text-adm-ink-2">{r.headspace}</td>
                  <td className="py-8 pr-10 text-adm-ink-2">{r.wakingup}</td>
                  <td className="py-8 font-medium text-adm-ink">{r.aurelia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <section aria-label="Each competitor" className="grid gap-12 lg:grid-cols-3">
        {COMPETITORS.map((c) => (
          <CompetitorCard key={c.id} c={c} />
        ))}
      </section>

      <Panel title="What this means for Aurelia">
        <div className="grid gap-16 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-8">
            <Badge tone="good">Where we are different</Badge>
            <List items={AURELIA_DIFFERENT} />
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <Badge tone="serious">Where we are behind</Badge>
            <List items={AURELIA_BEHIND} />
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <Badge tone="info">What to borrow</Badge>
            <List items={AURELIA_BORROW} />
          </div>
        </div>
      </Panel>

      <Panel title="Google Analytics against our admin" description="A14, researched alongside.">
        <p className="text-13 leading-relaxed text-adm-ink-2">
          The app has no Google Analytics today; our own click insights record screens and taps, never what people type. Recommended: GA4 only for where visitors come from on the landing pages, behind a consent banner; everything inside the app, and every therapeutic number, stays in our own events. Nothing was switched on: it needs a property ID, a consent decision and a wider security policy first.
        </p>
        <p className="text-12 text-adm-muted">
          Full write-up: <span className="break-all font-mono">{GA_DOC}</span>
        </p>
      </Panel>

      <p className="text-12 text-adm-muted">
        Full report with every source: <span className="break-all font-mono">{COMPETITORS_DOC}</span>
      </p>

      <DataSources route="/admin/reports/competitors" full />
      </PageTabs>
    </div>
  )
}
