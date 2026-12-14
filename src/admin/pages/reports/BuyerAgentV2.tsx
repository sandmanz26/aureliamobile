import { useMemo } from 'react'
import { Panel } from '../../components/ui'
import { DonutChart, GroupedColumnChart, HorizontalBarChart } from './ReportCharts'
import { CHART_PALETTE, CHART_TONES } from './reportColors'
import {
  ASSUMPTIONS, BUYER_AGENT_VERSIONS, CHANGED_ASSUMPTIONS, NEW_VARIABLES, OBJECTION_LABEL, OFFER_OF, buyerStateRows, v2Deltas, v2Findings, v2Tallies, type BusinessSegment, type RankRow,
} from '../../data/buyerAgentV2'

/**
 * Buyer agent v2 (U197, J270): the view of buyerAgentV2.ts. Every number is
 * computed there; this file only lays it out. Every figure is simulated.
 */

const usd = (x: number) => `$${x.toFixed(2).replace(/\.00$/, '')}`
const pc = (x: number) => `${Math.round(x * 100)}%`

/** The v1 ↔ v2 switch. */
export function BuyerVersionSwitch({ version, onChange }: { version: 1 | 2; onChange: (v: 1 | 2) => void }) {
  return (
    <div role="group" aria-label="Buyer agent version" className="inline-flex rounded-8 border border-adm-line bg-adm-surface p-2">
      {BUYER_AGENT_VERSIONS.map((v) => (
        <button
          key={v.version}
          type="button"
          aria-pressed={version === v.version}
          onClick={() => onChange(v.version as 1 | 2)}
          className={`rounded-4 px-12 py-6 text-12 font-medium ${version === v.version ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}
        >
          v{v.version}
        </button>
      ))}
    </div>
  )
}

function Table({ head, rows, min = 520 }: { head: string[]; rows: (string | number)[][]; min?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-12" style={{ minWidth: min }}>
        <thead className="text-11 uppercase tracking-wider text-adm-muted">
          <tr className="border-b border-adm-line">{head.map((h) => <th key={h} className="py-6 pr-12 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-adm-line align-top last:border-0">
              {r.map((c, j) => <td key={j} className={`py-6 pr-12 ${j === 0 ? 'font-medium text-adm-ink' : 'tabular-nums text-adm-ink-2'}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Bars({ items }: { items: { label: string; value: number; note?: string }[] }) {
  const max = Math.max(1, ...items.map((x) => x.value))
  return (
    <ul className="flex flex-col gap-6">
      {items.map((x) => (
        <li key={x.label} className="grid grid-cols-[120px_1fr_40px] items-center gap-8 text-12 lg:grid-cols-[160px_1fr_48px]">
          <span className="truncate text-adm-ink-2" title={x.label}>{x.label}</span>
          <span className="h-8 rounded-full bg-adm-bg"><span className="block h-8 rounded-full bg-adm-s1" style={{ width: `${(x.value / max) * 100}%` }} /></span>
          <span className="text-right tabular-nums text-adm-ink">{x.value}</span>
        </li>
      ))}
    </ul>
  )
}

const rankRows = (rs: RankRow[], name: (k: string) => string = (k) => k) =>
  rs.map((r) => [name(r.key), r.n, pc(r.conversion), pc(r.meanP), usd(r.meanMargin), usd(r.score)])
const RANK_HEAD = ['', 'Buyers', 'Buy', 'Mean chance', 'Margin if bought', 'Margin × likelihood']

export function BuyerAgentV2() {
  const x = useMemo(() => v2Tallies(), [])
  const findings = useMemo(() => v2Findings(), [])
  const deltas = useMemo(() => v2Deltas(), [])
  const states = useMemo(() => buyerStateRows(), [])
  const bestOffer = x.business[0]

  return (
    <div className="flex flex-col gap-16">
      <p className="text-12 text-adm-muted">
        Buyer agent v2. Every figure is simulated: {x.n} synthetic buyers ({x.clusters} Audience CNN clusters × 5 v4 personas each), seeded, so every run gives the same answer. Nothing here is measured.
      </p>

      <dl className="grid grid-cols-2 gap-10 lg:grid-cols-4">
        {[
          ['Buy (simulated)', `${pc(x.conversion)}`, `${x.buyers} of ${x.n}`],
          ['Best tested price', `$${x.bestPrice}/yr`, 'most expected revenue per buyer'],
          ['Best offer', bestOffer ? OFFER_OF[bestOffer.key as BusinessSegment] : '—', bestOffer ? `${usd(bestOffer.score)} margin × likelihood` : ''],
          ['Expected margin', `${usd(x.expectedMarginPerBuyer)}`, 'per buyer, one year'],
        ].map(([l, v, n]) => (
          <div key={l} className="flex min-w-0 flex-col gap-4 rounded-12 border border-adm-line bg-adm-surface p-14 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-adm-muted">{l}</dt>
            <dd className="text-[24px] font-semibold leading-tight tracking-[-0.02em] tabular-nums text-adm-ink">{v}</dd>
            <dd className="text-12 text-adm-ink-2">{n}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-16 lg:grid-cols-2">
        <GroupedColumnChart
          title="Price sensitivity across annual tiers"
          subtitle="Share of buyers willing to pay (%) vs expected revenue per buyer ($)."
          categories={x.prices.map((p) => `$${p.price}/yr`)}
          formatValue={(v) => `${Math.round(v)}`}
          series={[
            {
              id: 'willing-pct',
              label: 'Willing %',
              color: CHART_TONES.info,
              values: x.prices.map((p) => Math.round((p.willing / Math.max(1, p.n)) * 100)),
            },
            {
              id: 'rev',
              label: 'Rev / buyer ($)',
              color: CHART_TONES.gold,
              values: x.prices.map((p) => Number(p.revenuePerBuyer.toFixed(1))),
            },
          ]}
        />
        <DonutChart
          title="Why non-buyers say no"
          subtitle="Primary objection recorded for each synthetic buyer who declines."
          centerValue={`${x.objections.reduce((sum, o) => sum + o.count, 0)}`}
          centerLabel="Non-buyers"
          slices={x.objections.map((o, idx) => ({
            id: o.objection,
            label: OBJECTION_LABEL[o.objection],
            value: o.count,
            color: CHART_PALETTE[idx % CHART_PALETTE.length],
          }))}
        />
      </div>

      <HorizontalBarChart
        title="Offer performance by business segment"
        subtitle="Expected yearly margin × likelihood per buyer ($ USD)."
        items={x.business.map((r, idx) => ({
          id: r.key,
          label: OFFER_OF[r.key as BusinessSegment],
          value: Number(r.score.toFixed(2)),
          displayValue: usd(r.score),
          note: `${pc(r.conversion)} buy · ${r.n} buyers`,
          highlight: idx === 0,
          color: idx === 0 ? CHART_TONES.gold : CHART_TONES.info,
        }))}
      />

      <Panel id="v2-findings" title="What v2 finds (simulated)" description="Computed from the buyers below.">
        <ul className="flex list-disc flex-col gap-6 pl-16 text-13 text-adm-ink">{findings.map((f) => <li key={f}>{f}</li>)}</ul>
      </Panel>

      <Panel id="v2-changed" title="What changed from v1" description="The new variables v2 reads, the assumptions that changed, and how the results moved. v1 is unchanged: switch to v1 above to see it.">
        <div className="flex flex-col gap-16">
          <section className="flex flex-col gap-6">
            <h3 className="text-11 font-semibold uppercase tracking-wider text-adm-muted">New variables</h3>
            <Table head={['Variable', 'From', 'Used for']} rows={NEW_VARIABLES.map((v) => [v.name, v.from, v.used])} min={600} />
          </section>
          <section className="flex flex-col gap-6">
            <h3 className="text-11 font-semibold uppercase tracking-wider text-adm-muted">Changed assumptions</h3>
            <Table head={['', 'v1', 'v2']} rows={CHANGED_ASSUMPTIONS.map((a) => [a.what, a.v1, a.v2])} min={600} />
          </section>
          <section className="flex flex-col gap-6">
            <h3 className="text-11 font-semibold uppercase tracking-wider text-adm-muted">Result deltas (simulated)</h3>
            <Table head={['', 'v1 (test 9)', 'v2', 'Change']} rows={deltas.map((d) => [d.label, d.v1, d.v2, d.delta])} min={640} />
          </section>
        </div>
      </Panel>

      <div className="grid gap-16 lg:grid-cols-2 lg:items-start">
        <Panel id="v2-price" title={`Price test: $${x.bestPrice} a year earns most per buyer`} description="Simulated. B2C and B2B2C buyers; willing = willingness to pay at or above the price; revenue after the store fee.">
          <Table head={['Price / yr', 'Willing', 'Expected buyers', 'Revenue per buyer']} rows={x.prices.map((p) => [`$${p.price}`, `${p.willing} of ${p.n}`, p.expectedBuyers.toFixed(0), usd(p.revenuePerBuyer)])} min={360} />
        </Panel>
        <Panel id="v2-offers" title="Which offer" description="Simulated. The offer follows the cluster’s business segment (our mapping, to review).">
          <Table head={['Offer', 'Buyers', 'Buy', 'Margin × likelihood']} rows={x.business.map((r) => [OFFER_OF[r.key as BusinessSegment], r.n, pc(r.conversion), usd(r.score)])} min={360} />
        </Panel>
        <Panel id="v2-objections" title="Their objection" description="Simulated. The first that applies to each buyer who does not buy.">
          <Bars items={x.objections.map((o) => ({ label: OBJECTION_LABEL[o.objection], value: o.count }))} />
        </Panel>
        <Panel id="v2-states" title="Buyer emotional state, doubtful → trusting" description="Simulated. The Buyer StateFlip ladder; each state is a row of his Audience Emotions sheet.">
          <Bars items={x.states.map((s) => ({ label: `${s.name} (${s.akp})`, value: s.n }))} />
          <p className="mt-8 text-11 text-adm-muted">{states.map((s) => `${s.akp} ${s.sheetName}: ${s.transition}`).join(' · ')}</p>
        </Panel>
      </div>

      <Panel id="v2-ranking" title="Segments and clusters by margin × likelihood" description="Simulated. Margin × likelihood = the mean of chance to buy × (yearly revenue − cost per StateFlip).">
        <div className="flex flex-col gap-16">
          <Table head={['Segment', ...RANK_HEAD.slice(1)]} rows={rankRows(x.segments)} />
          <section className="flex flex-col gap-6">
            <h3 className="text-11 font-semibold uppercase tracking-wider text-adm-muted">Top 10 clusters</h3>
            <Table head={['Cluster', ...RANK_HEAD.slice(1)]} rows={rankRows(x.clusters_.slice(0, 10))} />
          </section>
          <section className="flex flex-col gap-6">
            <h3 className="text-11 font-semibold uppercase tracking-wider text-adm-muted">Bottom 5 clusters</h3>
            <Table head={['Cluster', ...RANK_HEAD.slice(1)]} rows={rankRows(x.clusters_.slice(-5))} />
          </section>
        </div>
      </Panel>

      <Panel id="v2-assumptions" title="Every assumption, labelled" description="Source = read from a file in this app. Ours = our assumption, to calibrate on a real test.">
        <Table head={['Assumption', 'Value', 'Kind', 'From']} rows={ASSUMPTIONS.map((a) => [a.label, a.value, a.kind === 'ours' ? 'ours' : 'source', a.from])} min={720} />
      </Panel>

      <Panel id="v2-versions" title="Versions" description="Each buyer agent model with its module. The next one is v3.">
        <Table head={['Version', 'Date', 'Update', 'Module', 'What']} rows={BUYER_AGENT_VERSIONS.map((v) => [`v${v.version}`, v.date, v.uid, v.module, v.summary])} min={720} />
      </Panel>
    </div>
  )
}
