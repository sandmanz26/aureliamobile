import { Star, Target } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, Section } from '../components/read'
import { READ, type ChipTone } from '../components/read/type'
import { GOALS, GROUPS, NORTH_STAR, PHASE_IDS, PHASE_NAME, SHORTLIST, goal, type Goal, type MetricId } from '../data/productGoals'
import { DesignCompare } from '../components/DesignCompare'
import { LIVE_DESIGN } from '../data/buyerSim'
import { GOAL_STATUS_LABEL, currentValues, featuresFor, formatValue, northStarNow, statusOf, type GoalStatus } from '../data/productGoalsLive'

/**
 * Admin → Overview → Product goals (U249, staging only, RELEASES.productGoals).
 * The North Star, the metric tree, every goal with its targets per phase and
 * the features that feed it. Data: data/productGoals.ts and productGoalsLive.ts.
 */

const STATUS_TONE: Record<GoalStatus, ChipTone> = { met: 'good', below: 'warning', alarm: 'accent', unmeasured: 'neutral' }
const KIND_LABEL = { simulated: 'Simulated', sample: 'Sample data', computed: 'Computed', real: 'Real', 'not measured': 'Not measured' } as const

export function StatusChip({ s }: { s: GoalStatus }) {
  return <Chip tone={STATUS_TONE[s]} dashed={s === 'unmeasured'}>{GOAL_STATUS_LABEL[s]}</Chip>
}

const targetText = (g: Goal) => (g.better === 'down' && g.target > 0 ? `${formatValue(g, g.target)} or less` : `${formatValue(g, g.target)}`)

function GoalCard({ g, onOpen }: { g: Goal; onOpen: (id: MetricId) => void }) {
  const c = currentValues()[g.id]
  const s = statusOf(g, c.value)
  return (
    <button type="button" data-goal={g.id} onClick={() => onOpen(g.id)} className={`${READ.card} flex w-full min-w-0 flex-col gap-6 p-12 text-left hover:bg-adm-hover`}>
      <span className="text-[15px] font-semibold leading-[1.35] text-adm-ink">{g.label}</span>
      <span className="flex items-baseline gap-6">
        <span className="text-[22px] font-semibold tabular-nums text-adm-ink">{formatValue(g, c.value)}</span>
        <span className="text-[13px] text-adm-muted">target {targetText(g)}</span>
      </span>
      <span className="flex flex-wrap gap-6"><StatusChip s={s} />{c.kind !== 'not measured' && <Chip>{KIND_LABEL[c.kind]}</Chip>}</span>
    </button>
  )
}

function GoalDrawer({ id, onClose }: { id: MetricId | null; onClose: () => void }) {
  const g = id ? goal(id) : null
  const c = id ? currentValues()[id] : null
  const feeds = id ? featuresFor(id) : []
  return (
    <DetailDrawer open={!!g} title={g?.label ?? ''} kicker={g ? GROUPS.find((x) => x.id === g.group)!.label : ''} icon={<Target size={20} />} meta={g && c ? <StatusChip s={statusOf(g, c.value)} /> : undefined} onClose={onClose}>
      {g && c && (
        <DetailList
          rows={[
            { label: 'Definition', value: g.definition },
            { label: 'Formula', value: g.formula },
            { label: 'Now', value: `${formatValue(g, c.value)} · ${KIND_LABEL[c.kind]}: ${c.note}` },
            {
              label: 'Target per phase',
              value: (
                <ul className="flex flex-col gap-4">
                  {PHASE_IDS.map((p) => <li key={p} className="flex justify-between gap-12"><span className="text-adm-ink-2">{PHASE_NAME[p]}</span><span className="font-semibold tabular-nums">{g.phases[p]}</span></li>)}
                </ul>
              ),
            },
            { label: 'Guardrail', value: `${formatValue(g, g.guardrail)}: ${g.guardrailNote}` },
            { label: 'Owner', value: g.owner },
            { label: 'Data source', value: `${g.source} ${g.needsBackend ? 'Needs the backend for a real value.' : 'No backend needed.'}` },
            { label: 'Where the target comes from', value: `${g.origin === 'new' ? 'New: ' : ''}${g.originNote}` },
            { label: 'Features that feed it', value: feeds.length ? feeds.map((f) => f.title).join(' · ') : 'None planned yet' },
          ]}
        />
      )}
    </DetailDrawer>
  )
}

function Tree({ onOpen }: { onOpen: (id: MetricId) => void }) {
  const cur = currentValues()
  return (
    <div className="flex min-w-0 flex-col items-center gap-0">
      <div className="rounded-12 border-2 border-adm-s1/60 bg-adm-s1/10 px-16 py-10 text-center">
        <span className="block text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted">North Star</span>
        <span className="text-[16px] font-semibold text-adm-ink">{NORTH_STAR.label}</span>
      </div>
      <span aria-hidden="true" className="h-16 w-2 bg-adm-line" />
      <div className="grid w-full min-w-0 grid-cols-1 gap-8 border-t-2 border-adm-line pt-16 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {GROUPS.map((gr) => (
          <div key={gr.id} data-tree-group={gr.id} className={`flex min-w-0 flex-col gap-6 rounded-12 border bg-adm-surface p-10 ${gr.guardrail ? 'border-dashed border-adm-s2/60' : 'border-adm-line'}`}>
            <span className="text-[14px] font-semibold leading-[1.3] text-adm-ink">{gr.label}</span>
            {GOALS.filter((g) => g.group === gr.id).map((g) => {
              const s = statusOf(g, cur[g.id].value)
              return (
                <button key={g.id} type="button" onClick={() => onOpen(g.id)} className="flex min-w-0 items-center gap-6 rounded-8 px-4 py-2 text-left text-[13px] leading-[1.35] text-adm-ink-2 hover:bg-adm-hover">
                  <span aria-hidden="true" className={`size-8 shrink-0 rounded-full ${s === 'met' ? 'bg-adm-s3' : s === 'below' ? 'bg-adm-s4' : s === 'alarm' ? 'bg-adm-s2' : 'border border-adm-muted'}`} />
                  <span className="min-w-0 flex-1">{g.label}</span>
                  <span className="sr-only">{GOAL_STATUS_LABEL[s]}</span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProductGoalsPage() {
  const [open, setOpen] = useState<MetricId | null>(null)
  const ns = useMemo(() => northStarNow(), [])
  const ns5 = useMemo(() => northStarNow(LIVE_DESIGN), [])
  const cur = currentValues()
  const counts = GOALS.reduce((acc, g) => { const s = statusOf(g, cur[g.id].value); acc[s] = (acc[s] ?? 0) + 1; return acc }, {} as Record<GoalStatus, number>)

  return (
    <ReadPage>
      <ReadHeader
        title="Product goals"
        purpose="One North Star, the metrics under it and a target for each phase of the roadmap. Every feature names the goal it moves; when it meets it, we iterate again. Values are simulated or sample until real people use the product, and each says which."
        meta={<Chip tone="warning">Targets</Chip>}
      />

      <div data-north-star="" className={`${READ.card} flex flex-col gap-10 border-adm-s1/50 p-16 lg:flex-row lg:items-center lg:gap-24`}>
        <div className="flex min-w-0 flex-col gap-4 lg:w-[300px] lg:shrink-0">
          <span className="flex items-center gap-6 text-[13px] font-semibold uppercase tracking-[0.06em] text-adm-muted"><Star size={14} aria-hidden="true" /> North Star</span>
          <span className="text-[22px] font-semibold leading-[1.25] text-adm-ink">{NORTH_STAR.label}</span>
          <span className="text-[14px] text-adm-ink-2">{NORTH_STAR.short}</span>
          <span className="mt-4 flex items-baseline gap-8">
            <span className="text-[36px] font-semibold leading-none tabular-nums text-adm-ink">{ns.value}</span>
            <span className="text-[14px] text-adm-muted">current design (v10, staging), simulated · target {NORTH_STAR.target}</span>
          </span>
          <span data-live="" className="text-[14px] tabular-nums text-adm-muted">Live on production (v5): {ns5.value}</span>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <p className="text-[14px] leading-[1.5] text-adm-ink-2"><span className="font-semibold text-adm-ink">How it is counted:</span> {NORTH_STAR.formula}. The target is back after a week (15%) × feels better (60%), the two goals it is built from.</p>
          <ul className="flex list-disc flex-col gap-4 pl-18 text-[14px] leading-[1.5] text-adm-ink-2">{NORTH_STAR.why.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      </div>

      <KeyFacts>
        <KeyFact value={GOALS.length} label="Goals in the tree" />
        <KeyFact value={counts.met ?? 0} label="At target" />
        <KeyFact value={(counts.below ?? 0) + (counts.alarm ?? 0)} label="Below target" note={`${counts.alarm ?? 0} past the guardrail`} />
        <KeyFact value={counts.unmeasured ?? 0} label="Not measured yet" note="Need the pilot" />
      </KeyFacts>

      <DesignCompare title="Every simulated number, by design" />

      <Section id="tree" eyebrow="Metric tree" title="What moves the North Star" summary="Six groups under the North Star; safety is a guardrail, not a goal to grow. Tap a metric for its definition and targets.">
        <Tree onOpen={setOpen} />
      </Section>

      {GROUPS.map((gr) => (
        <Section key={gr.id} id={`g-${gr.id}`} eyebrow={gr.guardrail ? 'Guardrail' : 'Goals'} title={gr.label} summary={gr.line}>
          <div className="grid min-w-0 grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {GOALS.filter((g) => g.group === gr.id).map((g) => <GoalCard key={g.id} g={g} onOpen={setOpen} />)}
          </div>
        </Section>
      ))}

      <Section id="phases" eyebrow="Roadmap" title="Targets per phase" summary="The same targets the roadmap’s gates use.">
        <div className="hidden min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface lg:block">
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-adm-line">
                <th scope="col" className="px-12 py-8 font-semibold text-adm-ink-2">Goal</th>
                {PHASE_IDS.map((p) => <th key={p} scope="col" className="px-8 py-8 font-semibold text-adm-ink-2">{PHASE_NAME[p]}</th>)}
                <th scope="col" className="px-8 py-8 font-semibold text-adm-ink-2">Owner</th>
              </tr>
            </thead>
            <tbody>
              {GOALS.map((g) => (
                <tr key={g.id} className="border-b border-adm-line last:border-0">
                  <th scope="row" className="px-12 py-6 font-semibold text-adm-ink">{g.label}</th>
                  {PHASE_IDS.map((p) => <td key={p} className="px-8 py-6 tabular-nums text-adm-ink-2">{g.phases[p]}</td>)}
                  <td className="px-8 py-6 text-adm-ink-2">{g.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[14px] text-adm-ink-2 lg:hidden">Each goal’s targets per phase are in its card above.</p>
      </Section>

      <Disclosure label="The business owner’s ten metrics, placed in the tree" hint="Eight goals, two diagnostics">
        <ul className="flex flex-col gap-6">
          {SHORTLIST.map((s) => (
            <li key={s.n} className="flex flex-col gap-2 text-[14px] leading-[1.5]">
              <span className="font-semibold text-adm-ink">{s.n}. {s.label} → {s.goal ? goal(s.goal).label : 'Diagnostic, not a goal'}</span>
              <span className="text-adm-ink-2">{s.note}</span>
            </li>
          ))}
        </ul>
      </Disclosure>

      <GoalDrawer id={open} onClose={() => setOpen(null)} />
    </ReadPage>
  )
}
