import { TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, Section } from '../../components/read'
import { READ } from '../../components/read/type'
import { goal, NORTH_STAR, PHASE_NAME, type MetricId } from '../../data/productGoals'
import { currentValues, formatValue } from '../../data/productGoalsLive'
import {
  AGENT_GAP, CORE, DRAWS, FUNCTION_LABEL, FUNCTIONS, MODEL_GAP, PHASE_STAGE, UNKNOWN_CHANCE,
  candidates, drivers, evaluateSet, phaseForecast, presets, rankFeatures, targetText, type Band, type FunctionId,
} from '../../data/predictions'
import { DesignCompare, DesignPicker } from '../../components/DesignCompare'
import { CURRENT_DESIGN, scoreDesignLabel, type ScoreDesign } from '../../data/buyerSim'
import { perThousandView, VALUE_PER_FLIP, type Per1000 } from '../../data/perThousand'

/**
 * Admin → Overview → Predictions (U251; A51, A1, A5, A59; staging only,
 * RELEASES.brainPredict). Data: data/predictions.ts and data/perThousand.ts.
 * Targets come from productGoals.ts only. Everything here is simulated.
 */

const pct = (x: number) => `${Math.round(x * 100)}%`
const usd = (x: number) => (x >= 100 ? `$${Math.round(x).toLocaleString('en-US')}` : `$${x.toFixed(2)}`)
const num = (x: number) => Math.round(x).toLocaleString('en-US')
const fmt = (id: MetricId, v: number) => formatValue(goal(id), v)
const FN_COLOR: Record<FunctionId, string> = { product: 'bg-adm-s1', wellness: 'bg-adm-s3', business: 'bg-adm-s4' }

/** A range bar: the band over a scale from 0 to max, with the target as a dashed line. */
function BandBar({ id, b, max }: { id: MetricId; b: Band; max: number }) {
  const g = goal(id)
  const x = (v: number) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`
  return (
    <span className="relative block h-8 w-full rounded-full bg-adm-hover" aria-hidden="true">
      <span className="absolute inset-y-0 rounded-full bg-adm-s1/45" style={{ left: x(b.low), width: `calc(${x(b.high)} - ${x(b.low)})` }} />
      <span className="absolute -inset-y-2 w-2 bg-adm-ink" style={{ left: x(b.mid) }} />
      <span className="absolute -inset-y-4 border-l-2 border-dashed border-adm-s2" style={{ left: x(g.target) }} />
    </span>
  )
}

function MetricRow({ id, design, onOpen }: { id: MetricId; design: ScoreDesign; onOpen: (id: MetricId) => void }) {
  const fc = phaseForecast(design)
  const g = goal(id)
  const now = currentValues(design)[id]
  const max = Math.max(g.target, ...fc.map((p) => p.result.metrics[id].high)) * 1.1
  return (
    <button type="button" data-metric={id} onClick={() => onOpen(id)} className="grid w-full min-w-0 grid-cols-1 gap-8 border-b border-adm-line px-4 py-10 text-left last:border-0 hover:bg-adm-hover lg:grid-cols-[220px_repeat(4,minmax(0,1fr))] lg:gap-12">
      <span className="flex min-w-0 flex-col gap-2">
        <span className="text-[14px] font-semibold leading-[1.35] text-adm-ink">{g.label}</span>
        <span className="text-[13px] text-adm-muted">Now {now.value === null ? '—' : fmt(id, now.value)} · target {targetText(id)}</span>
      </span>
      <span className="grid min-w-0 grid-cols-2 gap-8 lg:contents">
        {fc.map((p) => {
          const b = p.result.metrics[id]
          return (
            <span key={p.phase} className="flex min-w-0 flex-col gap-4">
              <span className="text-[13px] text-adm-muted lg:hidden">{p.name}</span>
              <span className="text-[14px] tabular-nums text-adm-ink">{fmt(id, b.low)}–{fmt(id, b.high)}</span>
              <BandBar id={id} b={b} max={max} />
              <span className="text-[13px] tabular-nums text-adm-ink-2">{pct(b.chance)} chance</span>
            </span>
          )
        })}
      </span>
    </button>
  )
}

function DriverDrawer({ id, design, onClose }: { id: MetricId | null; design: ScoreDesign; onClose: () => void }) {
  const g = id ? goal(id) : null
  const ds = id ? drivers(id, design) : []
  const unit = g?.unit === 'share' ? 'points' : g?.unit === 'usd' ? 'dollars' : ''
  return (
    <DetailDrawer open={!!g} title={g?.label ?? ''} kicker="Drivers" icon={<TrendingUp size={20} />} meta={<Chip tone="warning">Simulated</Chip>} onClose={onClose}>
      {g && id && (
        <DetailList
          rows={[
            { label: 'Target', value: `${targetText(id)} (closed pilot, from Product goals)` },
            { label: 'Now', value: `${currentValues(design)[id].note}` },
            {
              label: `What moves it (expected, ${unit})`,
              value: (
                <ul className="flex flex-col gap-6">
                  {ds.map((d) => (
                    <li key={d.id} className="flex flex-col gap-2">
                      <span className="flex justify-between gap-12"><span className="font-semibold text-adm-ink">{d.label}</span><span className="tabular-nums">{d.effect >= 0 ? '+' : '−'}{Math.abs(d.effect).toFixed(g.unit === 'usd' ? 2 : 1)}</span></span>
                      <span className="text-[13px] text-adm-muted">{d.note}</span>
                    </li>
                  ))}
                </ul>
              ),
            },
          ]}
        />
      )}
    </DetailDrawer>
  )
}

function Selector({ design }: { design: ScoreDesign }) {
  const cs = candidates()
  const ps = presets(design)
  const [picked, setPicked] = useState<string[]>(ps[1].ids)
  const r = useMemo(() => evaluateSet(picked, 1, design), [picked, design])
  const toggle = (id: string) => setPicked((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))
  return (
    <div className={`${READ.card} flex min-w-0 flex-col gap-12 p-16`} data-selector="">
      <div className="flex flex-wrap gap-6">
        {ps.map((p) => (
          <button key={p.id} type="button" onClick={() => setPicked(p.ids)} className="rounded-full border border-adm-line px-10 py-4 text-[13px] font-semibold text-adm-ink-2 hover:bg-adm-hover">{p.label}</button>
        ))}
      </div>
      <fieldset className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="sr-only">Features that ship</legend>
        {cs.map((c) => (
          <label key={c.id} className="flex min-w-0 items-start gap-8 rounded-8 px-4 py-4 text-[14px] leading-[1.35] text-adm-ink hover:bg-adm-hover">
            <input type="checkbox" checked={picked.includes(c.id)} onChange={() => toggle(c.id)} className="mt-2 size-16 shrink-0 accent-[var(--color-adm-s1)]" />
            <span className="min-w-0">{c.title}</span>
          </label>
        ))}
      </fieldset>
      <div className="grid min-w-0 grid-cols-2 gap-8 border-t border-adm-line pt-12 lg:grid-cols-5" aria-live="polite">
        <div className="flex flex-col gap-2"><span className="text-[24px] font-semibold tabular-nums text-adm-ink">{pct(r.mean)}</span><span className="text-[13px] text-adm-muted">average chance per target</span></div>
        <div className="flex flex-col gap-2"><span className="text-[24px] font-semibold tabular-nums text-adm-ink">{r.expectedMet.toFixed(1)}</span><span className="text-[13px] text-adm-muted">of {CORE.product.length + CORE.wellness.length + CORE.business.length} targets met, expected</span></div>
        {FUNCTIONS.map((f) => (
          <div key={f} className="flex flex-col gap-2"><span className="text-[24px] font-semibold tabular-nums text-adm-ink">{pct(r.functions[f])}</span><span className="text-[13px] text-adm-muted">{FUNCTION_LABEL[f]}</span></div>
        ))}
      </div>
      <p className="text-[13px] text-adm-muted">Chance all ten are met at once: {r.all < 0.005 ? 'under 1%' : pct(r.all)}. North Star {num(r.northStar.low)}–{num(r.northStar.high)} per 1,000 sign-ups (target {NORTH_STAR.target}). Closed-pilot stage; simulated.</p>
    </div>
  )
}

function Ranking({ design }: { design: ScoreDesign }) {
  const rows = rankFeatures(design)
  return (
    <ol className="flex min-w-0 flex-col rounded-12 border border-adm-line bg-adm-surface" data-ranking="">
      {rows.map((r, i) => {
        const c = r.candidate
        return (
          <li key={c.id} className="grid min-w-0 grid-cols-[24px_minmax(0,1fr)] gap-x-8 gap-y-4 border-b border-adm-line px-12 py-10 last:border-0 lg:grid-cols-[24px_minmax(0,1fr)_180px_160px]">
            <span className="text-[14px] font-semibold tabular-nums text-adm-muted">{i + 1}</span>
            <span className="flex min-w-0 flex-col gap-2">
              <span className="text-[14px] font-semibold text-adm-ink">{c.title}</span>
              <span className="text-[13px] text-adm-muted">{goal(c.metric).label} · +{c.uplift[0]}–{c.uplift[1]} points · {PHASE_NAME[c.phase]} · {c.from.join(' + ')}</span>
            </span>
            <span className="col-start-2 flex flex-col gap-2 lg:col-start-auto">
              <span className="text-[14px] tabular-nums text-adm-ink">{pct(c.chance)} delivers</span>
              <span className="text-[13px] text-adm-muted">{c.chanceNote}</span>
            </span>
            <span className="col-start-2 flex flex-col gap-2 lg:col-start-auto">
              <span className="text-[14px] tabular-nums text-adm-ink">{r.own ? `${pct(r.own.without)} → ${pct(r.own.with)}` : 'Not a core target'}</span>
              <span className="text-[13px] text-adm-muted">{r.own ? `its goal, without → with it (+${(r.gain * 100).toFixed(1)} pts overall)` : 'Moves safety or quality'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function Per1000Table({ rows }: { rows: Per1000[] }) {
  const cols: { label: string; get: (l: Per1000) => string }[] = [
    { label: 'Cost / 1,000 sessions', get: (l) => usd(l.per1000Sessions.cost) },
    { label: 'StateFlips won / 1,000 sessions', get: (l) => num(l.per1000Sessions.flips) },
    { label: 'Value / 1,000 sessions', get: (l) => usd(l.per1000Sessions.value) },
    { label: 'Cost / 1,000 StateFlips', get: (l) => usd(l.per1000Flips.cost) },
    { label: 'Sessions / 1,000 StateFlips', get: (l) => num(l.per1000Flips.sessions) },
    { label: 'StateFlips / 1,000 sign-ups', get: (l) => num(l.per1000Signups.flips) },
    { label: 'Cost / 1,000 sign-ups', get: (l) => usd(l.per1000Signups.cost) },
    { label: 'StateFlips per $1,000', get: (l) => num(l.flipsPerUsd1000) },
  ]
  return (
    <>
      <div className="hidden min-w-0 overflow-x-auto rounded-12 border border-adm-line bg-adm-surface lg:block">
        <table className="w-full border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-adm-line">
              <th scope="col" className="px-12 py-8 font-semibold text-adm-ink-2">Stage</th>
              {cols.map((c) => <th key={c.label} scope="col" className="px-8 py-8 text-right font-semibold text-adm-ink-2">{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="border-b border-adm-line last:border-0">
                <th scope="row" className="px-12 py-6 font-semibold text-adm-ink">{l.label}</th>
                {cols.map((c) => <td key={c.label} className="px-8 py-6 text-right tabular-nums text-adm-ink-2">{c.get(l)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-8 lg:hidden">
        {rows.map((l) => (
          <div key={l.id} className={`${READ.card} p-12`}>
            <span className="text-[14px] font-semibold text-adm-ink">{l.label}</span>
            <dl className="mt-6 grid grid-cols-2 gap-x-12 gap-y-4">
              {cols.map((c) => (
                <div key={c.label} className="flex min-w-0 flex-col"><dt className="text-[13px] text-adm-muted">{c.label}</dt><dd className="text-[14px] tabular-nums text-adm-ink">{c.get(l)}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  )
}

export function PredictionsPage() {
  const [open, setOpen] = useState<MetricId | null>(null)
  const [lensSrc, setLensSrc] = useState<'model' | 'plan'>('model')
  const [design, setDesign] = useState<ScoreDesign>(CURRENT_DESIGN)
  const fc = phaseForecast(design)
  const pt = perThousandView()
  const top = rankFeatures(design).slice(0, 3)
  const topSet = useMemo(() => evaluateSet(top.map((r) => r.candidate.id), 1, design), [top, design])
  const last = fc[fc.length - 1].result

  return (
    <ReadPage>
      <ReadHeader
        title="Predictions"
        purpose="Product, Wellness and Business forecast the same way: a range per roadmap phase, what drives it and the chance of reaching each target. Then which features raise that chance, and what each 1,000 sessions buys."
        meta={<Chip tone="warning">Simulated</Chip>}
      />

      <div className="flex min-w-0 flex-col gap-8" data-design-scored={design}>
        <span className="text-[13px] font-semibold text-adm-ink-2">Scored on: {scoreDesignLabel(design)}</span>
        <DesignPicker value={design} onChange={setDesign} />
      </div>
      <DesignCompare only={['north-star', 'activation', 'completion', 'd7', 'd30', 'felt', 'ellis', 'plus', 'cap']} title="Today’s start values by design" />

      <KeyFacts>
        <KeyFact value={`${pct(fc[0].result.mean)} → ${pct(last.mean)}`} label="Average chance per target" note="Today → end of the roadmap" />
        <KeyFact value={`${num(fc[1].result.northStar.low)}–${num(fc[2].result.northStar.high)}`} label="North Star, pilot to soft launch" note={`Target ${NORTH_STAR.target} per 1,000 sign-ups`} />
        <KeyFact value={pct(topSet.mean)} label="If the top 3 ship" note="The three ranked first below" />
        <KeyFact value={`${num(pt.model[0].flipsPerUsd1000)} → ${num(pt.model[2].flipsPerUsd1000)}`} label="StateFlips per $1,000 of AI" note="Causal AI stage 1 → 3, our model" />
      </KeyFacts>

      <Section id="forecast" eyebrow="Forecast" title="Each function over the roadmap" summary={`Range = 10th to 90th percentile of ${DRAWS.toLocaleString('en-US')} simulated draws; tick = most likely; dashed line = target. Tap a metric for its drivers.`}>
        <div className="hidden min-w-0 grid-cols-[220px_repeat(4,minmax(0,1fr))] gap-12 px-4 text-[13px] font-semibold text-adm-ink-2 lg:grid">
          <span>Metric</span>
          {fc.map((p) => <span key={p.phase}>{p.name}{PHASE_STAGE[p.phase] === 2 ? ' · Causal AI stage 2' : ''}</span>)}
        </div>
        {FUNCTIONS.map((f) => (
          <div key={f} className="flex min-w-0 flex-col gap-4" data-function={f}>
            <div className="flex items-center gap-8">
              <span aria-hidden="true" className={`size-10 rounded-full ${FN_COLOR[f]}`} />
              <h3 className={READ.h2Compact}>{FUNCTION_LABEL[f]}</h3>
              <span className="text-[13px] text-adm-muted">{pct(fc[1].result.functions[f])} at the pilot → {pct(last.functions[f])} at scale</span>
            </div>
            <div className="min-w-0 rounded-12 border border-adm-line bg-adm-surface px-8">
              {CORE[f].map((id) => <MetricRow key={id} id={id} design={design} onOpen={setOpen} />)}
            </div>
          </div>
        ))}
      </Section>

      <Section id="features" eyebrow="Features" title="Which features raise the chance" summary="Every feature from What’s next and the feature review, ranked by what it adds when the rest of the plan ships. The chance each one delivers comes from the persona agents.">
        <Ranking design={design} />
        <h3 className={READ.h2Compact}>Pick features, see the chance</h3>
        <Selector key={design} design={design} />
      </Section>

      <Section
        id="per-1000"
        eyebrow="Per 1,000"
        title="What 1,000 sessions buy"
        summary={`Like CPM: cost, StateFlips won and value (at ${usd(VALUE_PER_FLIP)} per StateFlip) per 1,000 sessions, per 1,000 won StateFlips and per 1,000 sign-ups. Output per dollar rises ${pt.modelGain.toFixed(1)}× from stage 1 to 3 in our model, ${pt.planGain.toFixed(1)}× in the plan.`}
        actions={
          <div className="flex gap-4" role="group" aria-label="Source">
            {(['model', 'plan'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={lensSrc === s} onClick={() => setLensSrc(s)} className={`rounded-full border px-10 py-4 text-[13px] font-semibold ${lensSrc === s ? 'border-adm-s1/60 bg-adm-s1/10 text-adm-info-ink' : 'border-adm-line text-adm-ink-2 hover:bg-adm-hover'}`}>{s === 'model' ? 'Our model' : 'The plan'}</button>
            ))}
          </div>
        }
      >
        <Per1000Table rows={lensSrc === 'model' ? pt.model : pt.plan} />
        <p className={READ.caption}>
          {lensSrc === 'model'
            ? `Our StateFlips model, sleep group: chapters played per starter (drop-outs count what they used) × cost per chapter. Sign-ups → starters at ${pct(pt.activation)} (activation now, simulated).`
            : 'The business owner’s plan: $4.98 → $2.04 → $0.58 per StateFlip, 42 / 32 / 22 chapters, 54 / 74.5 / 89% success. Each stage stands for more sessions learned and a denser AKP base.'}
        </p>
      </Section>

      <Disclosure label="How it is calculated" hint="Method and assumptions">
        <ul className="flex list-disc flex-col gap-6 pl-18 text-[14px] leading-[1.5] text-adm-ink-2">
          <li>Targets come from Product goals only (the closed pilot’s Gate 1); this page sets none.</li>
          <li>Start values: buyer agents (agent v3) walking the chosen design for the funnel, design v10 on staging by default and production v3 (staging v5) beside it; the StateFlips model for the StateFlip chance and its cost. On v10 the seven approved features are on screen, so they are in the start and their uplift is not added again. Screens on example data or a stand-in count at half weight.</li>
          <li>Simulated is not real: each draw multiplies a buyer-agent value by {AGENT_GAP[0]}–{AGENT_GAP[2]} (most likely {AGENT_GAP[1]}), a model value by {MODEL_GAP[0]}–{MODEL_GAP[2]}. Our assumption.</li>
          <li>Each feature moves its goal by its assumed range with the chance it delivers: the feature review’s persona score, else the persona simulation’s quality gain, else {pct(UNKNOWN_CHANCE)}.</li>
          <li>Features reach people in the phase their horizon or priority names; the StateFlip chance and cost follow Causal AI stage 2 in scale and monetise.</li>
          <li>The same random draws serve every feature set, so a difference comes from the features alone. Nothing here is measured on real people.</li>
        </ul>
      </Disclosure>

      <DriverDrawer id={open} design={design} onClose={() => setOpen(null)} />
    </ReadPage>
  )
}
