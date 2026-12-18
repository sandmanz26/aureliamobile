import { ArrowRight, Coins, Dices, Layers, Scale, Target, TrendingUp, Trophy, Zap, type LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import { beatsRandom, paired, seedBand, type ArmMeasures, type PickStats, type SeedArm, type SeedRow, type VariantFile } from '../data/simulation/learning'
import { SUPPORT_SHARE } from '../data/simulation/learningLoop'
import { signed, usd } from '../data/simulation/sessionScore'
import { Big } from './SimulationScore'
import { InfoTip } from './SimulationInfoTip'

/**
 * Simulation Board (U309, J415): the credit-rule change (before / after) and the learned-weights variant against its
 * control under many seeds, shown as a median with a 10–90% band and one dot per seed. Reads only the variant file the
 * generator wrote; computes nothing that changes it.
 */

const HEAD = 'flex items-center gap-6 text-11 font-semibold uppercase tracking-[0.08em] text-adm-muted'
const CARD = 'rounded-8 border border-adm-line bg-adm-surface px-12 py-10'
const pct = (x: number) => `${Math.round(x * 100)}%`
const r2 = (x: number) => Math.round(x * 100) / 100

const ARM_LABEL: Record<SeedArm, string> = { control: 'Control', variant: 'Variant · lead only', variantEqual: 'Variant · equal split' }
const ARM_DOT: Record<SeedArm, string> = { control: 'fill-adm-axis', variant: 'fill-adm-s1', variantEqual: 'fill-adm-s3' }
const ARM_BAND: Record<SeedArm, string> = { control: 'fill-adm-axis/30', variant: 'fill-adm-s1/25', variantEqual: 'fill-adm-s3/25' }
const ARM_KEY: Record<SeedArm, string> = { control: 'bg-adm-axis', variant: 'bg-adm-s1', variantEqual: 'bg-adm-s3' }

interface Measure { id: string; icon: LucideIcon; label: string; get: (m: ArmMeasures) => number | null | undefined; show: (x: number) => string; up: boolean; arms: SeedArm[] }
const ALL: SeedArm[] = ['control', 'variant', 'variantEqual']
const PICK: SeedArm[] = ['variant', 'variantEqual']
const SEED_MEASURES: Measure[] = [
  { id: 'flip', icon: Trophy, label: 'StateFlips (of 10)', get: (m) => m.flip, show: (x) => `${x}`, up: true, arms: ALL },
  { id: 'uplift', icon: Zap, label: 'Mood uplift (pts)', get: (m) => m.uplift, show: (x) => `${x}`, up: true, arms: ALL },
  { id: 'goal', icon: TrendingUp, label: 'Goal score', get: (m) => m.goal, show: (x) => signed(r2(x)), up: true, arms: ALL },
  { id: 'usd', icon: Coins, label: 'AI cost', get: (m) => m.usd, show: (x) => usd(x), up: false, arms: ALL },
  { id: 'perDollar', icon: Coins, label: 'Uplift per $', get: (m) => m.perDollar, show: (x) => x.toFixed(2), up: true, arms: ALL },
  { id: 'top', icon: Target, label: 'Picked the best AKP', get: (m) => m.topShare, show: pct, up: true, arms: PICK },
  { id: 'resp', icon: Scale, label: 'Response of the picks', get: (m) => m.chosen, show: (x) => signed(r2(x)), up: true, arms: PICK },
]

/** One row: per arm a band (10–90%), a median tick and a dot per seed, on one shared axis. */
function BandRow({ rows, m }: { rows: SeedRow[]; m: Measure }) {
  const bands = m.arms.map((a) => ({ a, b: seedBand(rows, a, m.get) }))
  const random = m.id === 'top' ? seedBand(rows, 'variant', (x) => x.randomTopShare) : m.id === 'resp' ? seedBand(rows, 'variant', (x) => x.random) : null
  const lo = Math.min(...bands.map((x) => x.b.min), random?.min ?? Infinity), hi = Math.max(...bands.map((x) => x.b.max), random?.max ?? -Infinity)
  const pad = (hi - lo) * 0.06 || 1
  const W = 420, rowH = 16, H = m.arms.length * rowH + 8
  const x = (v: number) => 8 + ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (W - 16)
  return (
    <tr className="border-t border-adm-line" data-sim-seed-row={m.id}>
      <td className="py-6 pr-8 align-top"><span className="inline-flex items-center gap-6 text-13 text-adm-ink"><m.icon size={13} className="text-adm-muted" aria-hidden="true" />{m.label}</span></td>
      <td className="min-w-[240px] py-4 pr-8">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${m.label}: ${bands.map(({ a, b }) => `${ARM_LABEL[a]} median ${m.show(b.median)}, 10–90% ${m.show(b.lo)} to ${m.show(b.hi)}`).join('; ')}`}>
          {random && <g><line x1={x(random.median)} x2={x(random.median)} y1={0} y2={H} className="stroke-adm-critical-ink" strokeDasharray="3 3" /><title>{`Random picking: median ${m.show(random.median)}`}</title></g>}
          {bands.map(({ a, b }, i) => {
            const y = 4 + i * rowH + rowH / 2
            return (
              <g key={a}>
                <rect x={x(b.lo)} y={y - 5} width={Math.max(2, x(b.hi) - x(b.lo))} height={10} rx={5} className={ARM_BAND[a]} />
                {b.values.map((v, k) => <circle key={k} cx={x(v)} cy={y} r={2.2} className={ARM_DOT[a]} opacity={0.75}><title>{`${ARM_LABEL[a]}, ${rows[k]?.seed ?? ''}: ${m.show(v)}`}</title></circle>)}
                <line x1={x(b.median)} x2={x(b.median)} y1={y - 7} y2={y + 7} className="stroke-adm-ink" strokeWidth={2} />
              </g>
            )
          })}
        </svg>
      </td>
      {ALL.map((a) => {
        const b = m.arms.includes(a) ? bands.find((x) => x.a === a)!.b : null
        return (
          <td key={a} className="whitespace-nowrap py-4 pr-8 align-top tabular-nums">
            {b ? <><b className="text-14 text-adm-ink">{m.show(b.median)}</b><span className="block text-11 text-adm-muted">{m.show(b.lo)} … {m.show(b.hi)}</span></> : <span className="text-11 text-adm-muted">–</span>}
          </td>
        )
      })}
      <td className="py-4 align-top text-12"><Duel rows={rows} m={m} /></td>
    </tr>
  )
}

/** Variant (lead only) against control, seed by seed; on the pick rows, against random picking. */
function Duel({ rows, m }: { rows: SeedRow[]; m: Measure }) {
  if (m.id === 'top') {
    const b = beatsRandom(rows, 'variant')
    return <span className={b.seeds > b.of / 2 ? 'text-adm-good-ink' : 'text-adm-critical-ink'}>beats random in <b>{b.seeds} of {b.of}</b><span className="block text-11 text-adm-muted">sign test p {b.p}</span></span>
  }
  if (m.id === 'resp') {
    const p = paired(rows, 'variant', 'variantEqual', m.get)
    return <span className="text-adm-ink-2">vs equal split: <b>{p.better}</b> better, <b>{p.worse}</b> worse<span className="block text-11 text-adm-muted">sign test p {p.p}</span></span>
  }
  const p = paired(rows, 'variant', 'control', m.get, m.up)
  const cls = p.p <= 0.05 ? (p.better > p.worse ? 'text-adm-good-ink' : 'text-adm-critical-ink') : 'text-adm-ink-2'
  return <span className={cls}>better in <b>{p.better}</b>, worse in <b>{p.worse}</b>, same {p.same}<span className="block text-11 text-adm-muted">median {m.show(p.median)} · sign test p {p.p}</span></span>
}

export function MultiSeed({ v }: { v: VariantFile }) {
  const rows = useMemo(() => v.seeds?.rows ?? [], [v])
  if (!rows.length) return <p className={`${CARD} text-12 text-adm-muted`}>Not measured in this iteration: one seed only.</p>
  const top = beatsRandom(rows, 'variant'), topEq = beatsRandom(rows, 'variantEqual')
  const up = paired(rows, 'variant', 'control', (m) => m.uplift)
  const fl = paired(rows, 'variant', 'control', (m) => m.flip)
  const vsEq = paired(rows, 'variant', 'variantEqual', (m) => m.chosen)
  const med = (a: SeedArm, g: Measure['get']) => seedBand(rows, a, g).median
  return (
    <section aria-label="Many seeds" className="space-y-12" data-sim-seeds>
      <h2 className={HEAD}><Layers size={12} aria-hidden="true" /> {rows.length} seeds · median and 10–90% band<InfoTip label="Many seeds">{v.seeds!.note} Bar = where the middle 80% of seeds landed; black tick = median; dots = one seed each. The red dashed line on the pick rows = random picking. Sign test = how likely a split this uneven would be if the variant were no better (two-sided). Seed “iter1” is the committed run.</InfoTip></h2>
      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        <Big icon={Target} label="Picks beat random" value={`${top.seeds} of ${top.of}`} cls={top.p <= 0.05 ? 'text-adm-good-ink' : 'text-adm-ink'} sub={`seeds · median ${pct(med('variant', (m) => m.topShare))} vs ${pct(med('variant', (m) => m.randomTopShare))} random`} tip={`Share of choices where the picked lead AKP was the best candidate under the hidden table, against random picking. Equal split (U308): ${topEq.seeds} of ${topEq.of}.`} />
        <Big icon={Zap} label="Uplift vs control" value={`${up.better} of ${rows.length}`} cls={up.p <= 0.05 ? 'text-adm-good-ink' : 'text-adm-ink'} sub={`seeds better · median ${signed(up.median)} pts · p ${up.p}`} />
        <Big icon={Trophy} label="StateFlips vs control" value={`${fl.better} : ${fl.worse}`} cls={fl.p <= 0.05 ? 'text-adm-good-ink' : 'text-adm-ink'} sub={`seeds more : fewer · ${fl.same} same · p ${fl.p}`} />
        <Big icon={Scale} label="Lead only vs equal split" value={`${vsEq.better} : ${vsEq.worse}`} sub={`seeds with better picks · p ${vsEq.p}`} tip="Mean assumed response of the picked AKPs, lead-only credit against U308’s equal split, seed by seed." />
      </div>
      <div className={`${CARD} overflow-x-auto`}>
        <table className="w-full text-13" aria-label="Control and variants over many seeds">
          <thead>
            <tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted">
              <th className="py-4 font-semibold">Measure</th>
              <th className="font-semibold"><span className="flex flex-wrap gap-10 normal-case tracking-normal">{ALL.map((a) => <span key={a} className="inline-flex items-center gap-4"><span className={`size-8 rounded-full ${ARM_KEY[a]}`} />{ARM_LABEL[a]}</span>)}</span></th>
              {ALL.map((a) => <th key={a} className="font-semibold">{ARM_LABEL[a]}</th>)}
              <th className="font-semibold">Variant vs control</th>
            </tr>
          </thead>
          <tbody>{SEED_MEASURES.map((m) => <BandRow key={m.id} rows={rows} m={m} />)}</tbody>
        </table>
      </div>
    </section>
  )
}

/** Before (U308, equal split) and after (lead only), same seed, and the same comparison over many seeds. */
export function CreditChange({ v, picks }: { v: VariantFile; picks: PickStats }) {
  const eq = v.variantEqual
  if (!eq || !v.credit) return null
  const rows = v.seeds?.rows ?? []
  const b = rows.length ? { lead: beatsRandom(rows, 'variant'), eq: beatsRandom(rows, 'variantEqual') } : null
  const medTop = (a: SeedArm) => (rows.length ? seedBand(rows, a, (m) => m.topShare).median : null)
  const cells: { label: string; before: string; after: string; good: boolean | null }[] = [
    { label: 'Picked the best AKP · seed iter1', before: pct(eq.topShare ?? 0), after: pct(picks.topShare), good: picks.topShare > (eq.topShare ?? 0) },
    { label: 'Random would be', before: pct(eq.randomTopShare ?? 0), after: pct(picks.randomTopShare), good: null },
    { label: 'Response of the picks · seed iter1', before: signed(r2(eq.chosen ?? 0)), after: signed(r2(picks.chosen)), good: picks.chosen > (eq.chosen ?? 0) },
    ...(b ? [
      { label: `Seeds where picks beat random · of ${b.lead.of}`, before: `${b.eq.seeds}`, after: `${b.lead.seeds}`, good: b.lead.seeds > b.eq.seeds },
      { label: `Picked the best · median of ${rows.length} seeds`, before: pct(medTop('variantEqual') ?? 0), after: pct(medTop('variant') ?? 0), good: (medTop('variant') ?? 0) > (medTop('variantEqual') ?? 0) },
    ] : []),
  ]
  return (
    <section aria-label="Credit rule before and after" className="space-y-8" data-sim-credit>
      <h2 className={HEAD}><Dices size={12} aria-hidden="true" /> Credit rule · before → after<InfoTip label="Credit rule">Before (U308): {v.credit.before.label}. After (U309): {v.credit.label}. Supporting AKPs get {SUPPORT_SHARE} of the lead’s credit (assumption, set before looking). Replies, taps and change-sheet moments now only teach the agents. Same seed, people, assumption and everything else.</InfoTip></h2>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className={`${CARD} grid grid-cols-[1fr_auto_1fr] items-center gap-8 text-center`}>
          <div><p className="text-11 font-semibold uppercase tracking-[0.06em] text-adm-muted">Before · equal split</p><p className="mt-4 text-12 text-adm-ink-2">every AKP in the chapter gets the chapter’s whole ± score</p></div>
          <ArrowRight size={18} className="text-adm-muted" aria-hidden="true" />
          <div><p className="text-11 font-semibold uppercase tracking-[0.06em] text-adm-s1">After · lead only</p><p className="mt-4 text-12 text-adm-ink-2">lead AKP ← mood change after it + next chapter played; others × {SUPPORT_SHARE}</p></div>
        </div>
        <div className={CARD}>
        <table className="w-full text-13" aria-label="Credit rule before and after">
          <thead><tr className="text-left text-11 uppercase tracking-[0.06em] text-adm-muted"><th className="py-4 font-semibold">Measure</th><th className="font-semibold">Before</th><th className="font-semibold">After</th></tr></thead>
          <tbody>
            {cells.map((c) => (
              <tr key={c.label} className="border-t border-adm-line" data-sim-credit-row>
                <td className="py-5 pr-8 text-adm-ink">{c.label}</td>
                <td className="tabular-nums text-adm-muted">{c.before}</td>
                <td className={`tabular-nums font-semibold ${c.good === null ? 'text-adm-ink' : c.good ? 'text-adm-good-ink' : 'text-adm-critical-ink'}`}>{c.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </section>
  )
}
