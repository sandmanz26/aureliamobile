import { MessageSquareWarning, CircleDollarSign, Handshake, Layers, ShoppingCart, Tag, TrendingUp, Users } from 'lucide-react'
import { useMemo } from 'react'
import { Panel } from '../../components/ui'
import { OBJECTION_LABEL, type Objection, type RankRow } from '../../data/buyerAgentV2'
import { ApprovalLine, CompareGrid, LIVE_TONE, PairBar, PREP_TONE, SideLegend } from '../Compare'
import { compareBuyers, dimName, OBJECTION_DIM, OFFER_DIM } from '../buyers/buyerAgentV3'
import { PreparedHeader } from '../PreparedHeader'

const fmt = (n: number) => n.toLocaleString('en-GB')
const pct = (x: number) => `${Math.round(x * 100)}%`
const usd = (x: number) => `$${x.toFixed(2)}`

/** One colour per objection, the same on every bar. */
const OBJECTION_TONE: Record<Exclude<Objection, 'none'>, string> = {
  language: 'bg-adm-s1',
  'not now': 'bg-adm-s2',
  trust: 'bg-adm-s3',
  price: 'bg-adm-s4',
  time: 'bg-adm-s5',
  fit: 'bg-adm-s6',
}

function TopList({ title, live, prepared }: { title: string; live: RankRow[]; prepared: RankRow[] }) {
  const col = (rows: RankRow[], tone: string, side: string) => (
    <div className="flex min-w-0 flex-col gap-6">
      <span className="inline-flex items-center gap-6 text-11 font-medium uppercase tracking-wider text-adm-muted"><span className={`size-8 rounded-full ${tone}`} aria-hidden />{side}</span>
      <ol className="flex flex-col gap-4">
        {rows.map((r, i) => (
          <li key={r.key} className="flex min-w-0 items-baseline justify-between gap-8 text-13">
            <span className="min-w-0 truncate text-adm-ink"><span className="tabular-nums text-adm-muted">{i + 1}. </span>{r.key}</span>
            <span className="shrink-0 tabular-nums text-adm-ink-2">${r.score.toFixed(2)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12">
      <h3 className="text-13 font-semibold text-adm-ink">{title}</h3>
      <div className="grid min-w-0 grid-cols-1 gap-12 sm:grid-cols-2">
        {col(live, LIVE_TONE, 'v2 live')}
        {col(prepared, PREP_TONE, 'v3 prepared')}
      </div>
      <span className="text-12 text-adm-muted">Ranked by expected margin per buyer (margin × chance to buy).</span>
    </div>
  )
}

export function BuyersV3Page() {
  const c = useMemo(() => compareBuyers(), [])
  const a = c.v2
  const b = c.v3
  const objMax = Math.max(...c.v2Tallies.objections.map((o) => o.count / c.v2Tallies.n), ...c.v3Tallies.objections.map((o) => o.count / c.v3Tallies.n))
  const objections = c.v3Tallies.objections.map((o) => ({ o: o.objection as Exclude<Objection, 'none'>, v3: o.count, v2: c.v2Tallies.objections.find((x) => x.objection === o.objection)?.count ?? 0 }))

  return (
    <div className="flex flex-col gap-24">
      <PreparedHeader
        title="Buyer agent v3 on AKP 2.1"
        description="Buyer agent v2’s engine run on persona set v5, each person with their own StateFlip, with offers and objections read through the 18 Business dimensions. Set beside v2, same outputs."
        actions={<span className="rounded-full bg-adm-hover px-8 py-2 text-11 font-medium text-adm-ink-2" data-version>v{c.version.version} · {c.version.status}</span>}
      />
      <ApprovalLine>the buyer agent page gains v3 as its current run, and v2 stays beside it as the previous version.</ApprovalLine>

      <Panel id="summary" title="v2 live vs v3 prepared" description="Every figure is a prediction about synthetic people, never a measurement. Conversion is buyers ÷ people offered." actions={<SideLegend live="v2 live" prepared="v3 prepared" />}>
        <CompareGrid
          items={[
            { icon: ShoppingCart, label: 'Conversion', live: `${pct(a.conversion)}`, prepared: `${pct(b.conversion)}`, note: `${fmt(a.buyers)} of ${fmt(a.n)} → ${fmt(b.buyers)} of ${fmt(b.n)} buy.` },
            { icon: Tag, label: 'Best price', live: `$${a.bestPrice}/yr`, prepared: `$${b.bestPrice}/yr`, note: 'Most expected revenue per buyer of the four prices tested.' },
            { icon: Handshake, label: 'Best offer', live: a.bestOffer ?? '—', prepared: b.bestOffer ?? '—', note: `${usd(a.bestOfferScore)} → ${usd(b.bestOfferScore)} expected margin per buyer.` },
            { icon: CircleDollarSign, label: 'Expected margin per buyer', live: usd(a.expectedMarginPerBuyer), prepared: usd(b.expectedMarginPerBuyer), note: `If all bought: ${usd(a.meanMargin)} → ${usd(b.meanMargin)}. Below cost: ${a.negativeMargin} → ${b.negativeMargin}.` },
            { icon: Users, label: 'People', live: fmt(a.n), prepared: fmt(b.n), note: '195 clusters × 5 v4 personas → the 1,000 v5 people, 1 to 12 per cluster.', changed: true },
            { icon: Layers, label: 'StateFlips in play', live: fmt(a.flips), prepared: fmt(b.flips), note: 'The cluster’s first StateFlip → each person’s own.', changed: true },
            { icon: TrendingUp, label: 'Top segment', live: a.topSegments[0]?.key ?? '—', prepared: b.topSegments[0]?.key ?? '—', note: `${usd(a.topSegments[0]?.score ?? 0)} → ${usd(b.topSegments[0]?.score ?? 0)} expected per buyer.` },
            { icon: MessageSquareWarning, label: 'Top objection', live: OBJECTION_LABEL[a.topObjections[0].objection], prepared: OBJECTION_LABEL[b.topObjections[0].objection], note: `${fmt(a.topObjections[0].count)} → ${fmt(b.topObjections[0].count)} people · ${dimName(OBJECTION_DIM[b.topObjections[0].objection as Exclude<Objection, 'none'>])}.` },
          ]}
        />
      </Panel>

      <Panel id="objections" title="Objections" description="Share of people who give each reason, v2 over v3, and the 2.1 Business dimension whose AKPs answer it." actions={<SideLegend live="v2 live" prepared="v3 prepared" />}>
        <ul className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
          {objections.map((r) => (
            <li key={r.o} className="flex min-w-0 flex-col gap-6" data-objection={r.o}>
              <span className="inline-flex flex-wrap items-center gap-6 text-12 text-adm-muted">
                <span className={`size-8 rounded-full ${OBJECTION_TONE[r.o]}`} aria-hidden />
                {dimName(OBJECTION_DIM[r.o])}
              </span>
              <PairBar label={OBJECTION_LABEL[r.o]} live={r.v2 / c.v2Tallies.n} prepared={r.v3 / c.v3Tallies.n} max={objMax} format={pct} />
              <span className="text-12 text-adm-muted">{fmt(r.v2)} → {fmt(r.v3)} people</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel id="offers" title="Offers by Business dimension" description="Who was offered what, and who bought, filed under 2.1’s dimensions.">
        <ul className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-3">
          {c.v3Dims.offers.map((o) => {
            const v2 = c.v2Dims.offers.find((x) => x.offer === o.offer)!
            return (
              <li key={o.offer} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line bg-adm-surface p-12" data-offer={o.offer}>
                <span className="text-11 font-medium uppercase tracking-wider text-adm-muted">{dimName(OFFER_DIM[o.offer])}</span>
                <span className="text-15 font-semibold text-adm-ink">{o.offer}</span>
                <span className="text-13 tabular-nums text-adm-ink-2">Buys: {fmt(v2.buyers)} of {fmt(v2.n)} ({pct(v2.buyers / Math.max(1, v2.n))}) → {fmt(o.buyers)} of {fmt(o.n)} ({pct(o.buyers / Math.max(1, o.n))})</span>
              </li>
            )
          })}
        </ul>
      </Panel>

      <div className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-2">
        <TopList title="Top segments" live={a.topSegments} prepared={b.topSegments} />
        <TopList title="Top clusters" live={a.topClusters} prepared={b.topClusters} />
      </div>

      <Panel id="method" title="What v3 changes">
        <ul className="flex flex-col gap-8 text-13 text-adm-ink">
          <li><span className="font-semibold">Same engine.</span> Every buyer goes through v2’s own model: the same buyer states, prices, chance to buy, margin and constants. Only who buys and how results are filed change.</li>
          <li><span className="font-semibold">People.</span> v5 generates people from the clusters (more people where his segments are larger), so a cluster no longer counts five times regardless of its size.</li>
          <li><span className="font-semibold">Problem.</span> Each person brings their own primary StateFlip, so {fmt(b.flips)} StateFlips are in play instead of {fmt(a.flips)}.</li>
          <li><span className="font-semibold">2.1 terms.</span> Each offer and objection sits under one of the 18 Business dimensions, the place its AKPs would live.</li>
        </ul>
      </Panel>
    </div>
  )
}
