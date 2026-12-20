import { DetailsCue } from './ReportParts'
import { useMemo, useState } from 'react'
import { PageHeader, Panel } from '../../components/ui'
import { b2b2cSummary } from '../../data/b2b2cReport'
import { buildIterationMap } from '../../data/iterationMap'
import { buyerSummary, combinationSummary, costSummary, uxFeedbackSummary } from '../../data/reportSummaries'
import { buildParticipants, studyWeek } from '../../data/study'
import { DetailDrawerProvider, useDetail } from './DetailDrawer'
import { reportItem } from './detailItems'
import { IterationMapView } from './IterationMapView'
import { plainText } from '../../data/glossary'
import { buildMetrics, metricsReportSummary } from '../../data/reportMetrics'
import { RELEASES } from '../../../versions/releases'
import { DataSources } from './DataSources'
import { MetricLinesPanel } from './MetricLinesChart'
import { PageTabs } from '../../components/PageTabs'
import { overviewBrief } from '../../data/reportBriefs'
import { ReportHeaderCard } from './ReportHeaderCard'
import { DonutChart, HorizontalBarChart } from './ReportCharts'
import { CHART_TONES } from './reportColors'

/**
 * Admin → Reports → Overview (U129, J182). How Aurelia improves, in one
 * paragraph and one map: the sources we learn from, the reports and tests
 * that read them, and the decisions and versions that came out. A click on
 * a report card or a box opens the drawer; the page does not change.
 */
export function ReportsOverviewPage() {
  return (
    <DetailDrawerProvider>
      <Overview />
    </DetailDrawerProvider>
  )
}

function Overview() {
  const open = useDetail()
  const [week] = useState(() => Math.max(1, Math.min(8, studyWeek(Date.now()))))
  const map = useMemo(() => buildIterationMap(week), [week])
  const reports = useMemo(() => {
    const participants = buildParticipants(week)
    return [
      { title: 'Buyer agent report', to: '/admin/reports/buyer-agent', s: buyerSummary() },
      { title: 'UX feedback report', to: '/admin/reports/ux-feedback', s: uxFeedbackSummary(participants, week) },
      { title: 'Cost report', to: '/admin/reports/cost', s: costSummary() },
      { title: 'B2B2C report', to: '/admin/reports/b2b2c', s: b2b2cSummary() },
      { title: 'Combination report', to: '/admin/reports/combination', s: combinationSummary(week) },
      // U135 (J186): staging only (RELEASES).
      ...(RELEASES.reportMetrics ? [{ title: 'Number checks', to: '/admin/reports/metrics', s: metricsReportSummary(buildMetrics(week)) }] : []),
    ]
  }, [week])
  const brief = useMemo(() => overviewBrief(week), [week])
  const count = (c: string) => map.nodes.filter((n) => n.column === c).length
  const statusCounts = useMemo(() => {
    let onTrack = 0
    let atRisk = 0
    let notMeasured = 0
    for (const r of reports) {
      if (r.s.status === 'on-track') onTrack += 1
      else if (r.s.status === 'at-risk') atRisk += 1
      else notMeasured += 1
    }
    return { onTrack, atRisk, notMeasured }
  }, [reports])

  return (
    <div className="flex flex-col gap-16">
      <PageHeader
        eyebrow="Reports · Overview"
        title="Reports"
        description="Every report in one place, and how they connect. Click anything to see it in a side panel."
      />

      <PageTabs
        summary={
          <div className="flex flex-col gap-16">
            <ReportHeaderCard route="/admin/reports" brief={brief} />
            <div className="grid gap-16 lg:grid-cols-2">
              <DonutChart
                title="Report readiness status"
                subtitle="How current analytical reports stand against targets."
                centerValue={`${reports.length}`}
                centerLabel="Core reports"
                slices={[
                  { id: 'on-track', label: 'On track', value: statusCounts.onTrack, color: CHART_TONES.good },
                  { id: 'at-risk', label: 'At risk', value: statusCounts.atRisk, color: CHART_TONES.critical },
                  { id: 'not-measured', label: 'Not measured yet', value: statusCounts.notMeasured, color: CHART_TONES.gold },
                ]}
              />
              <HorizontalBarChart
                title="Evidence-to-release pipeline"
                subtitle="Live count of sources, reports, logged decisions, and shipped versions."
                items={[
                  { id: 'sources', label: 'Evidence sources', value: count('source'), color: CHART_TONES.info },
                  { id: 'reports', label: 'Reports & tests', value: count('report'), color: CHART_TONES.gold, highlight: true },
                  { id: 'decisions', label: 'Decisions logged', value: count('decision'), color: CHART_TONES.violet },
                  { id: 'versions', label: 'App versions', value: count('version'), color: CHART_TONES.good },
                ]}
              />
            </div>
          </div>
        }
      >

      <section aria-labelledby="how-title" className="flex flex-col gap-10 rounded-14 border border-adm-line bg-adm-surface p-18 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:p-22">
        <h2 id="how-title" className="flex items-center gap-8 text-[18px] font-semibold leading-[1.3] tracking-[-0.015em] text-adm-ink">
          <span className="h-[16px] w-[3px] shrink-0 rounded-full bg-adm-gold" aria-hidden="true" />
          How Aurelia improves: sources → tests → decisions → a new version
        </h2>
        <p className="max-w-[780px] text-14 leading-[1.6] text-adm-ink-2">
          We learn from many sources: made-up people played by AI, the business owner’s documents, what the team has written in the wiki, what users tell us, and what things cost. Each report or test reads some of them and finds something. A finding becomes a decision in the decision log. Decisions that are built go into a new version of the app, and the next test starts from that version.
        </p>
      </section>

      <section aria-label="The reports" className="grid gap-12 lg:grid-cols-2 2xl:grid-cols-3">
        {reports.map((r) => (
          <button
            key={r.to}
            type="button"
            data-report-card={r.to}
            onClick={() => open(reportItem(r.title, r.to, r.s))}
            className="group flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16 text-left hover:border-adm-ink-2 hover:bg-adm-hover focus-visible:outline-2 focus-visible:outline-adm-accent"
          >
            <span className="flex items-center justify-between gap-8">
              <span className="text-[16px] font-semibold tracking-[-0.01em] text-adm-ink">{r.title}</span>
              <DetailsCue />
            </span>
            <span className="text-13 leading-[1.45] text-adm-ink">
              <span className="font-semibold uppercase tracking-[0.07em] text-adm-brand-ink text-[11px]">Goal · </span>
              {r.s.goal}
            </span>
            <span className="text-12 text-adm-ink-2">
              {plainText(r.s.question)}
            </span>
          </button>
        ))}
      </section>

      <MetricLinesPanel />

      <Panel
        title="The iteration map"
        description={`${count('source')} kinds of source → ${count('report')} reports and tests → ${count('outcome')} decisions and versions. Hover a box to follow its lines; click it for details.`}
      >
        <IterationMapView map={map} label="Iteration map: the sources on the left feed the reports and tests in the middle, which led to the decisions and product versions on the right." />
      </Panel>

      <DataSources route="/admin/reports" full />
      </PageTabs>
    </div>
  )
}
