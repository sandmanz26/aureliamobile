import type { ReactNode } from 'react'
import { CONSENT_STATES, CONSENT_TEXT, GDPR_NOTES, GDPR_REVIEW, STORAGE_RULES } from '../data/dataConsent'
import { RULES } from '../data/signalRules'
import { SIGNALS } from '../data/signals'
import { CATEGORY_LABEL, DATA_SOURCES, PRIVACY_PROMISE, approvedSources, existingSources, removedSources, sourceDecisions, type DataSource } from '../data/sourceRegistry'
import { Badge, PageHeader, Panel, StatCard } from '../components/ui'

const PLATFORM_TEXT: Record<DataSource['platform'], string> = {
  'native-ios': 'iPhone app',
  'native-android': 'Android app',
  'web-oauth': 'Web (OAuth)',
  server: 'Our server',
  internal: 'Internal',
}

const th = 'border-b border-adm-line px-10 py-8 text-left text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted'
const td = 'border-b border-adm-line/60 px-10 py-8 align-top text-[13px] text-adm-ink-2'

function Table({ head, children, label }: { head: string[]; children: ReactNode; label: string }) {
  return (
    <div className="min-w-0 overflow-x-auto">
      <table aria-label={label} className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>{head.map((h) => <th key={h} className={th}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

/**
 * Admin → AI brain → Data sources (U299): the business owner's Data Sources &
 * Open API Integrations brief as the brain's model: the registry, the unified
 * signals and how each source maps to them, the rules, consent, and the
 * removed list with reasons. Staging only (RELEASES.brainDataSources).
 */
export function BrainDataSourcesPage() {
  const live = [...approvedSources(), ...existingSources()]
  return (
    <>
      <PageHeader
        eyebrow="AI brain"
        title="Data sources"
        version={false}
        description={`Every source the AI brain can read, the signals it turns them into, what each signal changes, and the consent behind it. ${PRIVACY_PROMISE}`}
      />

      <div className="mt-20 grid grid-cols-2 gap-12 lg:grid-cols-4">
        <StatCard label="Approved" value={String(approvedSources().length)} hint="from the brief" />
        <StatCard label="Existing, to decide" value={String(existingSources().length)} hint="in the prototype, not in the brief" />
        <StatCard label="Removed" value={String(removedSources().length)} hint="no open public API" />
        <StatCard label="Signals" value={String(SIGNALS.length)} hint="one model for every source" />
      </div>

      <div className="mt-20 flex flex-col gap-20">
        <Panel id="ds-registry" title="Registry" description="Approved sources in the brief’s priority (Apple Health and Health Connect first), then the prototype’s existing sources. Sync cadences are our assumption.">
          <Table label="Source registry" head={['#', 'Source', 'Category', 'Access', 'Auth', 'Platform', 'Status', 'Cadence (assumption)', 'Privacy']}>
            {live.map((s) => (
              <tr key={s.id} data-source={s.id}>
                <td className={td}>{s.priority ?? '–'}</td>
                <td className={`${td} font-medium text-adm-ink`}>{s.name}</td>
                <td className={td}>{CATEGORY_LABEL[s.category]}</td>
                <td className={td}>{s.access}</td>
                <td className={td}>{s.auth}</td>
                <td className={td}>{PLATFORM_TEXT[s.platform]}</td>
                <td className={td}>{s.status === 'approved' ? <Badge tone="good">Approved</Badge> : <Badge tone="warning">Existing · decide</Badge>}</td>
                <td className={td}>{s.cadence?.text ?? '–'}</td>
                <td className={td}>{s.privacy}</td>
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel id="ds-decisions" title="For your decision" description="Sources already in the prototype that the brief does not list. Nothing is removed until you decide.">
          <ul className="flex flex-col gap-8">
            {sourceDecisions().map((d) => (
              <li key={d.id} className="rounded-12 border border-adm-line px-12 py-10 text-[13px] text-adm-ink-2">
                <span className="font-semibold text-adm-ink">{d.name}.</span> {d.question}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel id="ds-signals" title="Signals and mappings" description="One canonical set the brain understands. Where two sources give the same signal on the same day, the more specific device wins over a hub, then the most recent sync. Fields marked illustrative must be confirmed against the partner documentation.">
          <Table label="Signals" head={['Signal', 'Unit', 'Range', 'Mapped from']}>
            {SIGNALS.map((s) => (
              <tr key={s.id}>
                <td className={`${td} font-medium text-adm-ink`}><code className="text-12">{s.id}</code><div className="text-12 text-adm-muted">{s.label}</div></td>
                <td className={td}>{s.unit}</td>
                <td className={td}>{s.range[0]}–{s.range[1]}</td>
                <td className={td}>
                  {Object.entries(s.mapping).map(([src, field]) => (
                    <div key={src}><span className="font-medium text-adm-ink">{DATA_SOURCES.find((d) => d.id === src)?.name ?? src}</span>: {field}</div>
                  ))}
                </td>
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel id="ds-rules" title="What each signal changes" description="Rules from a person’s recent summaries and bad state to the brain’s decisions. Every threshold is our assumption until signed off.">
          <Table label="Rules" head={['Rule', 'Threshold', 'Source', 'Review']}>
            {RULES.map((r) => (
              <tr key={r.id}>
                <td className={`${td} font-medium text-adm-ink`}>{r.label}</td>
                <td className={td}>{r.threshold}</td>
                <td className={td}>{r.source}</td>
                <td className={td}>{r.needsReview ? <Badge tone="warning">Needs review</Badge> : <Badge tone="good">Rule</Badge>}</td>
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel id="ds-consent" title="Consent and storage" description="The brain reads only connected sources; a paused source gives no readings and no insight.">
          <Table label="Consent states" head={['State', 'Brain uses it', 'What is kept']}>
            {CONSENT_STATES.map((s) => (
              <tr key={s}>
                <td className={`${td} font-medium text-adm-ink`}>{CONSENT_TEXT[s].label}</td>
                <td className={td}>{CONSENT_TEXT[s].brainUses ? 'Yes' : 'No'}</td>
                <td className={td}>{CONSENT_TEXT[s].keeps}</td>
              </tr>
            ))}
          </Table>
          <Table label="Storage and retention" head={['What', 'Kept', 'Source', 'Review']}>
            {STORAGE_RULES.map((r) => (
              <tr key={r.what}>
                <td className={`${td} font-medium text-adm-ink`}>{r.what}</td>
                <td className={td}>{r.keep}</td>
                <td className={td}>{r.source}</td>
                <td className={td}>{r.needsReview ? <Badge tone="warning">Needs review</Badge> : '–'}</td>
              </tr>
            ))}
          </Table>
          <div>
            <p className="mb-8"><Badge tone="warning">{GDPR_REVIEW}</Badge></p>
            <ul className="flex flex-col gap-6 text-[13px] text-adm-ink-2">
              {GDPR_NOTES.map((n) => <li key={n.topic}><span className="font-semibold text-adm-ink">{n.topic}.</span> {n.note}</li>)}
            </ul>
          </div>
        </Panel>

        <Panel id="ds-removed" title="Removed: no open public API" description="Kept on record with the brief’s reason; never shown to users.">
          <Table label="Removed sources" head={['Source', 'Reason']}>
            {removedSources().map((s) => (
              <tr key={s.id}>
                <td className={`${td} font-medium text-adm-ink`}>{s.name}</td>
                <td className={td}>{s.reason}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      </div>
    </>
  )
}
