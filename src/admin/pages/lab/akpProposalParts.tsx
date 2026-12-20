import { ArrowDown, ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '../../components/ui'
import { EXAMPLE_ID, EXAMPLES, familyRows, GROUP_FILL, GROUP_NAME, NEW_STEPS, spanOf, type ProposalGroup } from '../../data/akpProposal'
import { baseAkpById, baseAkps } from '../../data/akps'
import { LEVELS, trees, type Tree } from '../../data/akpProposal2'

/*
 * Proposal 1.0's "after" blocks (U174), shared since U184 (J244): /admin/akp-proposal
 * draws them as its AFTER and /admin/akp-proposal-2 as its BEFORE · 1.0, so the two
 * pages cannot drift. Numbers come from the 1.0 snapshot (coreAkps(), 3,106).
 */

const n = (x: number) => x.toLocaleString('en-US')

export type Side = { big: string; small: string; body: ReactNode }

export function Compare({ id, title, before, after, beforeTag = 'Before', afterTag = 'After', children }: { id: string; title: string; before: Side; after: Side; beforeTag?: string; afterTag?: string; children?: ReactNode }) {
  const side = (tag: string, { big, small, body }: Side, accent: boolean) => (
    <div className={`flex min-w-0 flex-col gap-16 rounded-16 border p-20 ${accent ? 'border-adm-ink-2 bg-adm-surface' : 'border-adm-line bg-adm-hover'}`}>
      <div className="flex flex-col gap-4">
        <span className="text-11 font-semibold uppercase tracking-wider text-adm-muted">{tag}</span>
        <span className="flex flex-wrap items-baseline gap-8">
          <span className="text-32 leading-none font-semibold tabular-nums text-adm-ink">{big}</span>
          <span className="text-14 text-adm-ink-2">{small}</span>
        </span>
      </div>
      {body}
    </div>
  )
  return (
    <section id={id} aria-label={title} className="flex min-w-0 flex-col gap-12">
      <h2 className="text-19 font-semibold text-adm-ink">{title}</h2>
      <div className="grid min-w-0 items-stretch gap-12 lg:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)]">
        {side(beforeTag, before, false)}
        <ArrowRight className="mx-auto hidden self-center text-adm-muted lg:block" aria-hidden="true" />
        <ArrowDown className="mx-auto text-adm-muted lg:hidden" size={20} aria-hidden="true" />
        {side(afterTag, after, true)}
      </div>
      {children}
    </section>
  )
}

export function Field({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-[96px_minmax(0,1fr)] gap-8 border-b border-adm-line py-6 text-12 last:border-b-0">
      <span className="font-mono text-adm-muted">{k}</span>
      <span className="min-w-0 break-words text-adm-ink">{v}</span>
    </div>
  )
}

/** 1.0 · Structure, after: 4 functions + Analysis, each with the families it takes in. */
export function ProposalFunctions() {
  const rows = familyRows()
  const ana = rows.filter((r) => r.group === 'analysis')
  const groups: ProposalGroup[] = ['wellness', 'product', 'business', 'brand']
  return (
    <div className="flex flex-col gap-8" data-testid="p1-functions">
      <div className="grid grid-cols-2 gap-8">
        {groups.map((g) => {
          const mine = rows.filter((r) => r.group === g)
          return (
            <div key={g} className="flex min-w-0 flex-col gap-4 rounded-12 border-t-4 bg-adm-hover p-12" style={{ borderTopColor: GROUP_FILL[g] }}>
              <span className="text-14 font-semibold text-adm-ink">{GROUP_NAME[g]}</span>
              <span className="text-24 leading-none font-semibold tabular-nums text-adm-ink">{n(mine.reduce((s, r) => s + r.count, 0))}</span>
              <span className="text-11 text-adm-ink-2">← {mine.map((r) => r.label).join(', ')}</span>
            </div>
          )
        })}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
        <strong className="font-semibold text-adm-ink">Analysis</strong>
        <span className="text-adm-ink-2">math for all four · ← {ana.map((r) => `${r.label} ${n(r.count)}`).join(', ')}</span>
      </div>
    </div>
  )
}

/** 1.0 · Build steps, after: 8 steps, each with the old steps it takes in. */
export function ProposalSteps({ mark }: { mark?: number }) {
  return (
    <ol className="flex flex-col gap-6" data-testid="p1-steps">
      {NEW_STEPS.map((s) => (
        <li key={s.n} className={`flex min-w-0 items-center gap-10 rounded-8 px-10 py-8 text-13 ${s.n === mark ? 'bg-adm-surface ring-2 ring-adm-ink-2' : 'bg-adm-hover'}`}>
          <span className="w-16 shrink-0 text-right font-semibold tabular-nums text-adm-ink">{s.n}</span>
          <span className="min-w-0 flex-1 font-medium text-adm-ink">{s.name}</span>
          <span className="shrink-0 text-12 tabular-nums text-adm-ink-2">{s.from.length ? `← ${spanOf(s.from)}` : 'new'}</span>
        </li>
      ))}
    </ol>
  )
}

/** 1.0 · One AKP, after: the eight universal fields on a real AKP. */
export function ProposalOneAkp() {
  const a = baseAkpById(EXAMPLE_ID)
  const ex = EXAMPLES.find((e) => e.legacyId === EXAMPLE_ID)!
  const newId = `WL-${ex.layer.slice(0, 3).toUpperCase()}-001`
  return (
    <div className="flex flex-col gap-10" data-testid="p1-one">
      <div className="flex flex-col rounded-12 bg-adm-hover px-12 py-4">
        <Field k="id" v={newId} />
        <Field k="function" v="Wellness" />
        <Field k="layer" v={ex.layer} />
        <Field k="name" v={a?.name ?? EXAMPLE_ID} />
        <Field k="role" v={a?.causalRole ?? ''} />
        <Field k="transition" v={ex.transition} />
        <Field k="signal" v={a?.signal ?? 'Next check-in: steadier or not'} />
        <Field k="example" v={ex.example} />
      </div>
      <div className="flex flex-wrap gap-6"><Badge tone="info">media: {ex.media}</Badge><Badge>legacy_id: {EXAMPLE_ID}</Badge></div>
    </div>
  )
}

/*
 * Proposal 2.0's "after" structure, shared since U199 (J275): /admin/akp-proposal-2
 * draws it as its AFTER · 2.0 and /admin/akp-proposal-2-1 as its BEFORE · 2.0.
 */

export function Steps({ items }: { items: readonly string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-6 text-12">
      {items.map((s, i) => (
        <li key={s} className="flex items-center gap-6">
          <span className="rounded-full border border-adm-line bg-adm-hover px-10 py-4 text-adm-ink">{s}</span>
          {i < items.length - 1 && <ArrowRight size={14} className="text-adm-muted" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}

/** One function as a tree: root on the left, branches, leaves under each. Plain HTML so it wraps on a phone. */
export function TreeCard({ tree, compact = false }: { tree: Tree; compact?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-12 border-t-4 bg-adm-hover p-12" style={{ borderTopColor: GROUP_FILL[tree.fn] }}>
      <div className="flex flex-wrap items-baseline gap-8">
        <span className="text-14 font-semibold text-adm-ink">{tree.name}</span>
        <span className="text-11 text-adm-ink-2">{tree.purpose}</span>
      </div>
      <ul className="flex flex-col gap-4 border-l-2 border-adm-line pl-10">
        {tree.branches.map((b) => (
          <li key={b.name} className="relative flex min-w-0 flex-col gap-2 text-12 before:absolute before:top-9 before:-left-10 before:h-0 before:w-8 before:border-t-2 before:border-adm-line">
            <span className="flex items-baseline gap-6">
              <span className="font-medium text-adm-ink">{b.name}</span>
              {b.count !== undefined && <span className="tabular-nums text-adm-ink-2">{n(b.count)}</span>}
            </span>
            {!compact && <span className="text-11 text-adm-ink-2">{b.leaves.join(' · ')}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 2.0 · Structure, after: the five levels, the four knowledge trees (compact) and Analysis. Headline: structureHeadline(). */
export function Proposal2Structure() {
  const ts = trees()
  const all = baseAkps()
  const signals = all.filter((a) => a.family === 'analysis').length
  const identity = all.filter((a) => a.family === 'identity').length
  return (
    <div className="flex flex-col gap-10">
      <Steps items={LEVELS.map((l) => l.id)} />
      <div className="grid min-w-0 gap-8 sm:grid-cols-2">
        {ts.map((tr) => <TreeCard key={tr.fn} tree={tr} compact />)}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-8 rounded-12 border-l-4 bg-adm-hover px-12 py-10 text-12" style={{ borderLeftColor: GROUP_FILL.analysis }}>
        <strong className="font-semibold text-adm-ink">Analysis</strong>
        <span className="text-adm-ink-2">math for all four · signals {n(signals)} · person context {n(identity)}</span>
      </div>
    </div>
  )
}
