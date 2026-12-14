import { PageTabs } from '../../components/PageTabs'
import { uxBrief } from '../../data/reportBriefs'
import { ReportHeaderCard } from './ReportHeaderCard'
import { DonutChart, HorizontalBarChart } from './ReportCharts'
import { CHART_TONES } from './reportColors'
import { useMemo, useState } from 'react'
import { PageHeader, Panel } from '../../components/ui'
import { plainText } from '../../data/glossary'
import { buildIterationMap, mapFor } from '../../data/iterationMap'
import { UX_FEEDBACK_FINDINGS } from '../../data/reportSources'
import { uxFeedbackSummary } from '../../data/reportSummaries'
import { COHORTS, buildParticipants, studyWeek } from '../../data/study'
import { FeedbackGroupViews } from '../ExperimentationV2Page'
import { DetailDrawerProvider } from './DetailDrawer'
import { IterationMapView } from './IterationMapView'
import { SourcesSection } from './ReportParts'
import { Details, SummaryBlock } from './ReportSummary'
import { DataSources } from './DataSources'

/**
 * Admin → Reports → UX feedback report (U129, J182): the latest feedback
 * group view (it was Product lab → Feedback group · v2) under the same
 * summary-first top as the other reports. Every figure is sample data until
 * the study runs on real accounts.
 */
export function UxFeedbackReportPage() {
  const [week] = useState(() => Math.max(0, Math.min(8, studyWeek(Date.now()))))
  const participants = useMemo(() => buildParticipants(week), [week])
  const summary = useMemo(() => uxFeedbackSummary(participants, week), [participants, week])
  const map = useMemo(() => mapFor(buildIterationMap(Math.max(1, week)), 'ux'), [week])

  const brief = useMemo(() => uxBrief(participants, week), [participants, week])
  const statusSlices = useMemo(() => {
    const counts = { active: 0, completed: 0, paused: 0, withdrawn: 0 }
    for (const p of participants) counts[p.status] += 1
    return [
      { id: 'active', label: 'Active', value: counts.active, color: CHART_TONES.good },
      { id: 'completed', label: 'Completed', value: counts.completed, color: CHART_TONES.gold },
      { id: 'paused', label: 'Paused', value: counts.paused, color: CHART_TONES.warning },
      { id: 'withdrawn', label: 'Withdrawn', value: counts.withdrawn, color: CHART_TONES.critical },
    ]
  }, [participants])

  const cohortBars = useMemo(
    () =>
      COHORTS.map((c, idx) => {
        const members = participants.filter((p) => p.cohort === c.id)
        const totalSessions = members.reduce(
          (sum, p) => sum + p.sessionsByWeek.reduce((a, b) => a + b, 0),
          0,
        )
        const lifts = members.map((p) => p.moodLift).filter((x): x is number => x !== null)
        const avgLift = lifts.length ? lifts.reduce((a, b) => a + b, 0) / lifts.length : null
        return {
          id: c.id,
          label: c.goal,
          value: totalSessions,
          displayValue: `${totalSessions} sessions`,
          note: avgLift !== null ? `avg lift +${avgLift.toFixed(1)}` : `${members.length} users`,
          highlight: idx === 0,
        }
      }).sort((a, b) => b.value - a.value),
    [participants],
  )
  const summaryBlock = (
        <SummaryBlock s={summary} />
  )

  return (
    <DetailDrawerProvider>
      <div className="flex flex-col gap-16">
        <PageHeader
          eyebrow="Reports · User Experience"
          title="UX feedback report"
          description={plainText(summary.intro ?? '')}
        />

        <PageTabs
          summary={
            <div className="flex flex-col gap-16">
              <ReportHeaderCard route="/admin/reports/ux-feedback" brief={brief} />
              <div className="grid gap-16 lg:grid-cols-2">
                <DonutChart
                  title="Pilot participant status"
                  subtitle={`Week ${week} snapshot across ${participants.length} enrolled participants (sample).`}
                  centerValue={`${participants.length}`}
                  centerLabel="Enrolled"
                  slices={statusSlices}
                />
                <HorizontalBarChart
                  title="Sessions played by wellness cohort"
                  subtitle="Cumulative listening activity & average session mood lift."
                  items={cohortBars}
                />
              </div>
            </div>
          }
        >
      {summaryBlock}

        <section id="ux-views" className="flex min-w-0 scroll-mt-16 flex-col gap-16">
          <FeedbackGroupViews participants={participants} week={week} />
        </section>

        <Details title="Sources used" hint="what this report learns from, and what came out of it">
          <Panel title="Sources used" description="Left: the kinds of source this report reads. Right: what it has led to so far. Click a box for details.">
            <IterationMapView map={map} label="Sources used by the UX feedback report, and what it led to." />
          </Panel>
          <SourcesSection
            findings={UX_FEEDBACK_FINDINGS}
            labels={['sample']}
            limits={[
              'Every person, score and session here is sample data, made up to look real. The study has not started.',
              'Wins can only show at week 8: the questionnaires are asked at weeks 0, 4 and 8.',
              'More use going with more change is a hint, not proof.',
            ]}
          />
        </Details>
        <DataSources route="/admin/reports/ux-feedback" full />
        </PageTabs>
      </div>
    </DetailDrawerProvider>
  )
}
