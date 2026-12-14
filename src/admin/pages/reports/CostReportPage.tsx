import { plainText } from '../../data/glossary'
import { PageTabs } from '../../components/PageTabs'
import { costBrief } from '../../data/reportBriefs'
import { ReportHeaderCard } from './ReportHeaderCard'
import { DonutChart, GroupedColumnChart } from './ReportCharts'
import { CHART_TONES } from './reportColors'
import { DataSources } from './DataSources'
import { AlertTriangle, ExternalLink } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Badge, PageHeader, Panel, inputClass, type Tone } from '../../components/ui'
import {
  ANCHORS, ASSUME, DEFAULT_GOAL, DEFAULT_WPM, GRAPH_EDGES, GRAPH_NODES, LENGTHS, MEASURED_2025, MEDIA, MEDIA_LABEL,
  NUMBER_LABEL_TEXT, PERSONALISATION_LABEL, PRESETS, STAGES, SUPPLIERS, chapterCost, conditionName, dominant, downstream,
  goal, measuredAverage, presetInputs, revenue, supplier, total,
  type Anchor, type CostInputs, type GoalInputs, type Media, type MediaCost, type NodeId, type NumberLabel, type Personalisation, type Stage,
} from '../../data/costModel'
import { COST_FINDINGS } from '../../data/reportSources'
import { DIMENSIONS, DIMENSION_LABEL, type Dimension } from '../../data/personaConditionV4'
import { stateFlipCosts } from '../../data/stateFlipCosts'
import { SourcesSection } from './ReportParts'
import { buildIterationMap, mapFor } from '../../data/iterationMap'
import { DetailDrawerProvider } from './DetailDrawer'
import { IterationMapView } from './IterationMapView'
import { Details, SummaryBlock } from './ReportSummary'
import { CostFunctionPanel } from './SummaryCharts'
import { costFunction, costSummary } from '../../data/reportSummaries'
import { COHORT_CHART, HOW_CALCULATED, planFlip, sleepFlip, type FlipNumbers } from '../../data/flipModel'
import { FLIP_WINDOW_WEEKS, metricLines } from '../../data/metricLines'
import { Link } from 'react-router-dom'
import { RELEASES } from '../../../versions/releases'
import { MetricLinesOverTime } from '../lab/FlipDepth'

/*
 * Admin → Reports → Cost report (U117, J172). Part 1: what a chapter costs,
 * by media and supplier, in several variations, against the 2025 measured
 * costs. Part 2: the bad-to-good sleep journey as a connected graph. Every
 * formula lives in data/costModel.ts; this page only lays it out.
 */

const MEDIA_FILL: Record<Media, string> = { script: 'fill-adm-s1', voice: 'fill-adm-s2', music: 'fill-adm-s3', image: 'fill-adm-s4', video: 'fill-adm-ink-2' }
const MEDIA_BG: Record<Media, string> = { script: 'bg-adm-s1', voice: 'bg-adm-s2', music: 'bg-adm-s3', image: 'bg-adm-s4', video: 'bg-adm-ink-2' }
const NUM_TONE: Record<NumberLabel, Tone> = { measured: 'good', 'company-price': 'info', 'third-party': 'neutral', estimate: 'serious', scenario: 'critical' }

function NumBadge({ label }: { label: NumberLabel }) {
  return <Badge tone={NUM_TONE[label]}>{NUMBER_LABEL_TEXT[label]}</Badge>
}

const usd = (x: number) => (!isFinite(x) ? '—' : `${x < 0 ? '−' : ''}$${Math.abs(x) < 0.1 && x !== 0 ? Math.abs(x).toFixed(4) : Math.abs(x).toFixed(2)}`)
const eur = (x: number) => `€${x.toFixed(2)}`
const pct = (x: number) => `${Math.round(x * 100)}%`

interface State {
  cost: CostInputs
  goal: GoalInputs
}

const INITIAL: State = {
  cost: { minutes: 10, wordsPerMinute: DEFAULT_WPM, models: PRESETS[1].models, personalisation: 'full', cacheHit: 0.5 },
  goal: DEFAULT_GOAL,
}

function nodeValues(s: State): Record<NodeId, string> {
  const r = goal(s.goal, s.cost)
  const m = s.cost.models
  return {
    condition: `${s.goal.baseline} → ${s.goal.target} (${conditionName(s.goal.baseline)})`,
    adherence: `${s.goal.chaptersPerWeek} a week`,
    length: `${s.cost.minutes} min · ${s.cost.minutes * s.cost.wordsPerMinute} words`,
    personalisation: PERSONALISATION_LABEL[s.cost.personalisation],
    models: `${supplier(m.script).name.replace('Claude ', '')} · ${supplier(m.voice).name.split(' (')[0]}`,
    stage: `${STAGES[s.goal.stage].name}, ${STAGES[s.goal.stage].sessions}`,
    uplift: `+${r.uplift.toFixed(2)} points`,
    chapters: `${r.chapters} chapters`,
    flip: pct(r.flipProbability),
    weeks: `${r.weeks.toFixed(1)} weeks`,
    costChapter: usd(r.costPerChapter),
    costJourney: usd(r.costPerJourney),
    costFlip: usd(r.costPerFlip),
    anchor: `${ANCHORS[s.goal.anchor].label} → ${usd(r.revenuePerJourney)}`,
    profit: usd(r.profitPerFlip),
  }
}

export function CostReportPage() {
  return (
    <DetailDrawerProvider>
      <CostReport />
    </DetailDrawerProvider>
  )
}

function CostReport() {
  const [state, setState] = useState<State>(INITIAL)
  const [map] = useState(() => mapFor(buildIterationMap(), 'cost'))
  const [changed, setChanged] = useState<{ from: NodeId | null; nodes: Set<NodeId> }>({ from: null, nodes: new Set() })
  const [selected, setSelected] = useState<NodeId>('costFlip')
  const [summary] = useState(() => costSummary())
  const [fn] = useState(() => costFunction(1))

  function update(from: NodeId, next: State) {
    const before = nodeValues(state)
    const after = nodeValues(next)
    const nodes = new Set((Object.keys(after) as NodeId[]).filter((k) => after[k] !== before[k] && downstream(from).has(k)))
    setChanged({ from, nodes })
    setState(next)
  }
  const setCost = (from: NodeId, patch: Partial<CostInputs>) => update(from, { ...state, cost: { ...state.cost, ...patch } })
  const setGoal = (from: NodeId, patch: Partial<GoalInputs>) => update(from, { ...state, goal: { ...state.goal, ...patch } })
  const setModel = (m: Media, id: string) => setCost('models', { models: { ...state.cost.models, [m]: id } })

  const result = goal(state.goal, state.cost)
  const values = nodeValues(state)
  const stages = ([1, 2, 3] as Stage[]).map((st) => ({ st, r: goal({ ...state.goal, stage: st }, state.cost) }))
  const models = useMemo(() => ({ 1: sleepFlip(1), 2: sleepFlip(2), 3: sleepFlip(3) }) as Record<Stage, FlipNumbers>, [])
  // Cost per StateFlip is linear in the cost per chapter, so the model follows your selection by that ratio.
  const scale = (st: Stage) => stages.find((x) => x.st === st)!.r.costPerChapter / models[st].costPerChapter
  const modelCost = (st: Stage) => models[st].costPerFlip * scale(st)

  const brief = useMemo(() => costBrief(), [])
  const currentChapter = chapterCost(state.cost)
  const chapterTotal = total(currentChapter)
  const mediaColors: Record<Media, string> = {
    script: CHART_TONES.info,
    voice: CHART_TONES.gold,
    music: CHART_TONES.good,
    image: CHART_TONES.violet,
    video: CHART_TONES.critical,
  }
  const summaryBlock = (
      <SummaryBlock s={summary} />
  )

  return (
    <div className="flex flex-col gap-16">
      <PageHeader
        eyebrow="Reports · Unit Economics"
        title="Cost report"
        description={plainText(summary.intro ?? '')}
      />

      <PageTabs
        summary={
          <div className="flex flex-col gap-16">
            <ReportHeaderCard route="/admin/reports/cost" brief={brief} />
            <div className="grid gap-16 lg:grid-cols-2">
              <DonutChart
                title="Chapter cost breakdown by media"
                subtitle={`10-minute chapter (${usd(chapterTotal)}) with active supplier selection.`}
                centerValue={usd(chapterTotal)}
                centerLabel="Per chapter"
                formatValue={(v) => usd(v)}
                slices={MEDIA.map((m) => ({
                  id: m,
                  label: MEDIA_LABEL[m],
                  value: Number(currentChapter[m].toFixed(4)),
                  displayValue: usd(currentChapter[m]),
                  color: mediaColors[m],
                }))}
              />
              <GroupedColumnChart
                title="Cost vs profit per StateFlip"
                subtitle="Across Causal AI learning stages 1 → 3 ($ USD per flip)."
                categories={stages.map(({ st }) => `Stage ${st}`)}
                formatValue={(v) => `$${v.toFixed(0)}`}
                series={[
                  {
                    id: 'cost',
                    label: 'Cost / flip',
                    color: CHART_TONES.critical,
                    values: stages.map(({ r }) => Number(r.costPerFlip.toFixed(1))),
                  },
                  {
                    id: 'profit',
                    label: 'Profit / flip',
                    color: CHART_TONES.good,
                    values: stages.map(({ r }) => Math.max(0, Number(r.profitPerFlip.toFixed(1)))),
                  },
                ]}
              />
            </div>
          </div>
        }
      >
      {summaryBlock}

      <section id="cost-function" className="scroll-mt-16">
        <Panel title="How the cost of helping one person adds up" description="Left: where each number comes from. Middle: the sum. Right: the result. Click a line to see its source.">
          <CostFunctionPanel f={fn} />
        </Panel>
      </section>

      <Details title="Part 1 · Cost per chapter" hint="supplier catalogue, your selection, presets, 2025 measured">

      <section id="cost-catalogue" className="scroll-mt-16">
        <Panel title="Supplier catalogue" description="Candidate models for each media element of a chapter, with the price as stated, its date and source, and what each is good and bad at. “Use” puts it in your selection below.">
          <div className="flex flex-col gap-16">
            {MEDIA.map((m) => (
              <div key={m} className="flex flex-col gap-8">
                <h3 className="flex items-center gap-8 text-13 font-semibold text-adm-ink">
                  <span className={`size-10 rounded-2 ${MEDIA_BG[m]}`} aria-hidden="true" />
                  {MEDIA_LABEL[m]}
                  {m === 'video' && <span className="text-11 font-normal text-adm-muted">optional, off by default</span>}
                </h3>
                <ul className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                  {SUPPLIERS.filter((s) => s.media === m).map((s) => {
                    const on = state.cost.models[m] === s.id
                    return (
                      <li key={s.id} className={`flex min-w-0 flex-col gap-6 rounded-8 border p-12 ${on ? 'border-adm-ink bg-adm-bg' : 'border-adm-line'}`}>
                        <div className="flex flex-wrap items-start justify-between gap-6">
                          <div className="min-w-0">
                            <p className="text-13 font-semibold text-adm-ink">{s.name}</p>
                            <p className="text-11 text-adm-muted">{s.vendor}</p>
                          </div>
                          <NumBadge label={s.label} />
                        </div>
                        <p className="text-12 font-semibold tabular-nums text-adm-ink">{s.price}</p>
                        <p className="text-11 text-adm-muted">
                          {s.date} ·{' '}
                          <a href={s.sourceUrl} target={s.sourceUrl.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="inline-flex items-center gap-2 underline decoration-adm-axis underline-offset-2 hover:text-adm-ink">
                            {s.source} <ExternalLink size={10} aria-hidden="true" />
                          </a>
                        </p>
                        <div className="grid grid-cols-2 gap-8 text-11">
                          <ul className="flex flex-col gap-2 text-adm-ink-2">
                            <li className="font-semibold text-adm-good-ink">Pros</li>
                            {s.pros.map((p) => <li key={p}>+ {p}</li>)}
                          </ul>
                          <ul className="flex flex-col gap-2 text-adm-ink-2">
                            <li className="font-semibold text-adm-critical-ink">Cons</li>
                            {s.cons.map((p) => <li key={p}>− {p}</li>)}
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={() => setModel(m, s.id)}
                          aria-pressed={on}
                          className={`mt-auto self-start rounded-8 border px-10 py-4 text-11 font-medium ${on ? 'border-adm-ink bg-adm-ink text-adm-surface' : 'border-adm-line text-adm-ink hover:bg-adm-hover'}`}
                        >
                          {on ? 'In your selection' : 'Use'}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Panel>
      </section>

      <section id="cost-variations" className="scroll-mt-16 flex flex-col gap-16">
        <Panel title="Your selection" description="Change the variables; the chapter cost, the variations and Part 2 all follow. Estimates: supplier prices × the assumptions listed under the chart.">
          <div className="grid gap-12 md:grid-cols-2 xl:grid-cols-3">
            <Field label="Chapter length">
              <Segmented options={LENGTHS.map((l) => ({ v: l, t: `${l} min` }))} value={state.cost.minutes} onChange={(v) => setCost('length', { minutes: v })} />
            </Field>
            <Field label={`Words per minute: ${state.cost.wordsPerMinute}`} hint="Spoken slowly with pauses; the wiki notes put a 10-minute session at 900–1,200 words.">
              <input type="range" min={70} max={150} step={5} value={state.cost.wordsPerMinute} onChange={(e) => setCost('length', { wordsPerMinute: Number(e.target.value) })} className="w-full accent-adm-ink" aria-label="Words per minute" />
            </Field>
            <Field label="Personalisation" hint={`Inserts: ${pct(ASSUME.insertShare)} of the words personal, the rest shared by ${ASSUME.reuseAcross} people. Cached: one chapter for ${ASSUME.reuseAcross}.`}>
              <select className={inputClass} value={state.cost.personalisation} onChange={(e) => setCost('personalisation', { personalisation: e.target.value as Personalisation })} aria-label="Personalisation">
                {(Object.keys(PERSONALISATION_LABEL) as Personalisation[]).map((p) => (
                  <option key={p} value={p}>{PERSONALISATION_LABEL[p]}</option>
                ))}
              </select>
            </Field>
            <Field label={`Cache hit, music and image: ${pct(state.cost.cacheHit)}`} hint="The share of music and images served again instead of generated.">
              <input type="range" min={0} max={1} step={0.05} value={state.cost.cacheHit} onChange={(e) => setCost('models', { cacheHit: Number(e.target.value) })} className="w-full accent-adm-ink" aria-label="Cache hit rate" />
            </Field>
            {MEDIA.map((m) => (
              <Field key={m} label={MEDIA_LABEL[m]}>
                <select className={inputClass} value={state.cost.models[m]} onChange={(e) => setModel(m, e.target.value)} aria-label={`Model for ${MEDIA_LABEL[m]}`}>
                  {SUPPLIERS.filter((s) => s.media === m).map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </Field>
            ))}
          </div>
          <SelectionSummary cost={state.cost} />
        </Panel>

        <Panel title="Cost per chapter, several variations" description="One chapter for one person, split by media, at 3, 5 and 10 minutes. Lean, Balanced and Premium are fixed presets at your words per minute; “Your selection” follows the controls. Estimates.">
          <div className="grid gap-12 md:grid-cols-2 xl:grid-cols-4">
            {[...PRESETS.map((p) => ({ id: p.id, name: p.name, blurb: p.blurb, make: (min: number) => presetInputs(p, min, state.cost.wordsPerMinute) })), { id: 'yours', name: 'Your selection', blurb: `${PERSONALISATION_LABEL[state.cost.personalisation]}, ${pct(state.cost.cacheHit)} cache hit.`, make: (min: number) => ({ ...state.cost, minutes: min }) }].map((v) => (
              <VariationCard key={v.id} name={v.name} blurb={v.blurb} costs={LENGTHS.map((min) => ({ min, c: chapterCost(v.make(min)) }))} />
            ))}
          </div>
          <MediaLegend />
          <Measured2025 />
          <p className="text-12 text-adm-ink-2">
            Assumptions (estimates): {ASSUME.charsPerWord} characters and {ASSUME.tokensPerWord} output tokens a word, {ASSUME.promptTokens.toLocaleString('en-US')} prompt tokens, {ASSUME.imagesPerChapter} image a chapter, one Stable Audio generation covers 3 minutes, a video clip is {ASSUME.videoSeconds} seconds. TTS bills characters, so pauses are free. Hosting, storage, CDN, licences and payment fees are not included.
          </p>
        </Panel>
      </section>

      </Details>

      <Details title="Part 2 · From bad to good" hint="the connected graph, the three stages, the metric lines">

      <section id="goal-graph" className="scroll-mt-16">
        <Panel title="Bad sleep to good sleep: our model, and the plan’s flat sum as a connected graph" description="The first row is the answer: the StateFlips model for the sleep group, the same numbers as StateFlips and the AI brain, at your stage and chapter cost. Below it, the plan’s flat sum for one person at the sliders’ values: change a variable and every node downstream updates. Click a node for its formula and source.">
          <ModelRow stage={state.goal.stage} model={models[state.goal.stage]} cost={modelCost(state.goal.stage)} />
          <div className="grid gap-12 md:grid-cols-2 xl:grid-cols-5">
            <Field label={`Starting level: ${state.goal.baseline} (${conditionName(state.goal.baseline)})`} hint="The user’s condition today, 0 = worst sleep.">
              <input type="range" min={0} max={80} step={5} value={state.goal.baseline} onChange={(e) => setGoal('condition', { baseline: Number(e.target.value) })} className="w-full accent-adm-ink" aria-label="Starting level" />
            </Field>
            <Field label={`Target: ${state.goal.target}`} hint="Good sleep. The spec uses 85.">
              <input type="range" min={50} max={100} step={5} value={state.goal.target} onChange={(e) => setGoal('condition', { target: Number(e.target.value) })} className="w-full accent-adm-ink" aria-label="Target level" />
            </Field>
            <Field label={`Adherence: ${state.goal.chaptersPerWeek} chapters a week`}>
              <input type="range" min={1} max={7} step={1} value={state.goal.chaptersPerWeek} onChange={(e) => setGoal('adherence', { chaptersPerWeek: Number(e.target.value) })} className="w-full accent-adm-ink" aria-label="Chapters a week" />
            </Field>
            <Field label="Causal AI stage (scenario)">
              <Segmented options={([1, 2, 3] as Stage[]).map((s) => ({ v: s, t: `Stage ${s}` }))} value={state.goal.stage} onChange={(v) => setGoal('stage', { stage: v })} />
            </Field>
            <Field label="Price anchor">
              <select className={inputClass} value={state.goal.anchor} onChange={(e) => setGoal('anchor', { anchor: e.target.value as Anchor })} aria-label="Price anchor">
                {(Object.keys(ANCHORS) as Anchor[]).map((a) => (
                  <option key={a} value={a}>{ANCHORS[a].label}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex flex-wrap gap-8 text-12">
            <span className="text-adm-muted">Quick condition:</span>
            {[{ t: 'Severe (15)', v: 15 }, { t: 'Moderate (40)', v: 40 }, { t: 'Mild (60)', v: 60 }, { t: 'Spec default (25)', v: 25 }].map((q) => (
              <button key={q.t} type="button" onClick={() => setGoal('condition', { baseline: q.v })} className="rounded-full border border-adm-line px-10 py-2 text-adm-ink hover:bg-adm-hover">{q.t}</button>
            ))}
          </div>
          <ConnectedGraph values={values} changed={changed.nodes} from={changed.from} selected={selected} onSelect={setSelected} />
          <NodeExplain id={selected} value={values[selected]} />
          <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <Stat label="Chapters to flip, flat sum" value={`${result.chapters}`} note={`${result.weeks.toFixed(1)} weeks; one person at the sliders`} lab="scenario" />
            <Stat label="Chance it works, flat sum" value={pct(result.flipProbability)} note="The plan’s stage success × adherence" lab="scenario" />
            <Stat label="Cost per StateFlip, flat sum" value={usd(result.costPerFlip)} note={`journey ${usd(result.costPerJourney)}`} lab="estimate" />
            <Stat label="Profit per StateFlip, flat sum" value={usd(result.profitPerFlip)} note={`${ANCHORS[state.goal.anchor].label}; before fees, CAC, fixed costs`} lab="scenario" />
          </dl>
        </Panel>
      </section>

      <section id="goal-stages" className="scroll-mt-16">
        <Panel title="As the Causal AI learns: cost falls, uplift rises, profit appears" description="The sleep group in our model at the three stages of the spec (scenario: the business owner’s assumptions until real sessions exist), at your chapter cost. The plan’s own figures are in brackets; the chart shows the flat sum at your sliders.">
          <StageChart stages={stages} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-12">
              <thead className="text-11 uppercase tracking-wider text-adm-muted">
                <tr className="border-b border-adm-line">
                  <th className="py-6 pr-12 font-semibold">Stage</th>
                  <th className="py-6 pr-12 font-semibold">Uplift / chapter (plan)</th>
                  <th className="py-6 pr-12 font-semibold">Chapters, middle person (plan)</th>
                  <th className="py-6 pr-12 font-semibold">Chance it works (plan)</th>
                  <th className="py-6 pr-12 font-semibold">Cost / chapter</th>
                  <th className="py-6 pr-12 font-semibold">Cost / StateFlip (plan)</th>
                  <th className="py-6 font-semibold">Profit / StateFlip</th>
                </tr>
              </thead>
              <tbody>
                {stages.map(({ st, r }) => (
                  <tr key={st} className="border-b border-adm-line last:border-0 tabular-nums">
                    <td className="py-8 pr-12 text-adm-ink">{STAGES[st].name} <span className="text-adm-muted">· {STAGES[st].sessions}</span></td>
                    <td className="py-8 pr-12">+{r.uplift.toFixed(2)} <span className="text-adm-muted">(+{STAGES[st].uplift})</span></td>
                    <td className="py-8 pr-12">{models[st].chapters} <span className="text-adm-muted">({STAGES[st].specChapters})</span></td>
                    <td className="py-8 pr-12">{pct(models[st].chance)} <span className="text-adm-muted">({pct(STAGES[st].success)})</span></td>
                    <td className="py-8 pr-12">{usd(r.costPerChapter)}</td>
                    <td className="py-8 pr-12">{usd(modelCost(st))} <span className="text-adm-muted">({usd(STAGES[st].specCostPerFlip)})</span></td>
                    <td className="py-8 font-semibold">{usd(modelProfit(state.goal.anchor, models[st], modelCost(st)))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-12 text-adm-ink-2">
            The plan’s cost per StateFlip is lower than ours mainly because its chapter cost is fixed at its own model mix ($0.059–0.178 a chapter); ours follows your selection ({usd(result.costPerChapter)} a chapter). Profit per StateFlip uses our model’s chance and chapters played. {ANCHORS[state.goal.anchor].note}
          </p>
        </Panel>
      </section>

      <section id="metric-lines" className="flex scroll-mt-16 flex-col gap-16">
        <MetricLines stages={stages} scale={scale} />
        {RELEASES.stateFlipDepth && (
          <Panel id="metric-lines-time" title="The three lines over time" description="The same lines by chapter or by calendar week, for the sleep group.">
            <MetricLinesOverTime />
            <Link to="/admin/stateflips?tab=detail&view=any" className="self-start text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">Any StateFlip: trajectory and cost per chapter</Link>
          </Panel>
        )}
      </section>

      <section id="cost-per-stateflip" className="scroll-mt-16">
        <StateFlipCostSection />
      </section>

      </Details>

      <Details title="Notes, sources and limits">
      <div className="flex flex-wrap items-center gap-8 text-12 text-adm-ink-2">
        <span className="font-medium text-adm-ink">Every number is labelled:</span>
        {(Object.keys(NUMBER_LABEL_TEXT) as NumberLabel[]).map((l) => (
          <NumBadge key={l} label={l} />
        ))}
      </div>

      <Panel title="Sources used" description="Left: the kinds of source this report reads. Right: what it has led to so far: nothing yet. Click a box for details.">
        <IterationMapView map={map} label="Sources used by the Cost report. It has not led to a decision yet." />
      </Panel>

      <Panel title="Read this first" description="Plain-language notes.">
        <ul className="flex list-disc flex-col gap-6 pl-18 text-13 text-adm-ink-2">
          <li>“Therapeutic”, “flip” and “medical range” are internal metric names. Nothing on this page is a medical claim; public copy stays wellness.</li>
          <li>The stage curve (uplift 1.43 → 2.73, success 54 → 89%, cost × 1 → 0.26) is the business owner’s assumption from the spec until real sessions exist. It is shown to see where it leads, not as a finding.</li>
          <li>The only measured costs are the 2025 test sessions (€40.27). Every 2026 cost is a supplier price times our assumptions.</li>
          <li>Voice is the largest cost in almost every variation: TTS is billed per character and a chapter is mostly words. Choosing the voice decides more than choosing the script model.</li>
        </ul>
      </Panel>

      <SourcesSection
        findings={COST_FINDINGS}
        labels={['measured', 'company-price', 'third-party', 'estimate', 'scenario', 'document']}
        limits={[
          'No real user has heard a chapter, so no uplift, flip or therapeutic figure here is measured.',
          'Prices change often; each is dated. Google TTS and OpenAI’s per-image price could not be read and are estimates.',
          'Cost covers model calls only: not hosting, storage, CDN, music licences, people, payment or store fees, or CAC.',
          'The 2025 campaigns did not record their length, so the measured baseline is per session, not per minute.',
          'The condition, length, personalisation and adherence factors are this report’s assumptions, chosen to be simple and visible.',
          'Profit per StateFlip uses the whole price; a retreat ticket is shared with the creator.',
        ]}
      />
      </Details>
      <DataSources route="/admin/reports/cost" full />
      </PageTabs>
    </div>
  )
}

/* ----------------------------------------------------------------- Parts */

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-4 text-12">
      <span className="font-medium text-adm-ink">{label}</span>
      {children}
      {hint && <span className="text-11 text-adm-muted">{hint}</span>}
    </label>
  )
}

function Segmented<T extends number>({ options, value, onChange }: { options: { v: T; t: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-8 border border-adm-line p-2" role="group">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          aria-pressed={o.v === value}
          onClick={() => onChange(o.v)}
          className={`rounded-4 px-10 py-4 text-12 font-medium ${o.v === value ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}
        >
          {o.t}
        </button>
      ))}
    </div>
  )
}

function Stat({ label, value, note, lab }: { label: string; value: string; note?: string; lab: NumberLabel }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-8 bg-adm-bg p-10">
      <dt className="flex flex-wrap items-center justify-between gap-4 text-11 text-adm-muted">
        {label} <NumBadge label={lab} />
      </dt>
      <dd className="text-18 font-semibold tabular-nums text-adm-ink">{value}</dd>
      {note && <dd className="text-11 text-adm-ink-2">{note}</dd>}
    </div>
  )
}

function SelectionSummary({ cost }: { cost: CostInputs }) {
  const c = chapterCost(cost)
  const d = dominant(c)
  return (
    <div className="flex flex-wrap items-baseline gap-x-16 gap-y-4 border-t border-adm-line pt-12 text-13">
      <span className="text-adm-ink">
        One {cost.minutes}-minute chapter: <strong className="tabular-nums">{usd(total(c))}</strong> <NumBadge label="estimate" />
      </span>
      <span className="text-adm-ink-2">
        {MEDIA.filter((m) => c[m] > 0).map((m) => `${MEDIA_LABEL[m].split(' ')[0]} ${usd(c[m])}`).join(' · ')}
      </span>
      {total(c) > 0 && <span className="text-adm-ink-2">Largest: {MEDIA_LABEL[d.media]} at {pct(d.share)}.</span>}
    </div>
  )
}

function MediaLegend() {
  return (
    <div className="flex flex-wrap gap-x-14 gap-y-4 text-12 text-adm-ink-2">
      {MEDIA.map((m) => (
        <span key={m} className="inline-flex items-center gap-6">
          <span className={`size-8 rounded-2 ${MEDIA_BG[m]}`} aria-hidden="true" />
          {MEDIA_LABEL[m]}
        </span>
      ))}
    </div>
  )
}

function StackedBar({ c, max, label }: { c: MediaCost; max: number; label: string }) {
  const W = 200
  const xs = MEDIA.map((_, i) => MEDIA.slice(0, i).reduce((s, m) => s + (max ? (c[m] / max) * W : 0), 0))
  return (
    <svg viewBox={`0 0 ${W} 14`} className="block h-14 w-full" role="img" aria-label={label} preserveAspectRatio="none">
      <rect x={0} y={0} width={W} height={14} rx={2} className="fill-adm-hover" />
      {MEDIA.map((m, i) => (
        <rect key={m} x={xs[i]} y={0} width={max ? (c[m] / max) * W : 0} height={14} className={MEDIA_FILL[m]} />
      ))}
    </svg>
  )
}

function VariationCard({ name, blurb, costs }: { name: string; blurb: string; costs: { min: number; c: MediaCost }[] }) {
  const max = Math.max(...costs.map((x) => total(x.c)))
  const d = dominant(costs[costs.length - 1].c)
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-8 border border-adm-line p-12">
      <div className="flex items-center justify-between gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">{name}</h3>
        <NumBadge label="estimate" />
      </div>
      <p className="text-11 text-adm-ink-2">{blurb}</p>
      {costs.map(({ min, c }) => (
        <div key={min} className="flex flex-col gap-2">
          <div className="flex justify-between text-12">
            <span className="text-adm-muted">{min} min</span>
            <span className="font-semibold tabular-nums text-adm-ink">{usd(total(c))}</span>
          </div>
          <StackedBar c={c} max={max} label={`${name}, ${min} minutes: ${usd(total(c))}`} />
        </div>
      ))}
      <p className="text-11 text-adm-ink-2">
        {total(costs[0].c) > 0 ? `Dominated by ${MEDIA_LABEL[d.media].toLowerCase()} (${pct(d.share)} at ${costs[costs.length - 1].min} min).` : 'Nothing generated.'}
      </p>
    </div>
  )
}

function Measured2025() {
  const avg = measuredAverage()
  const t = MEASURED_2025.total
  return (
    <div className="flex flex-col gap-8 rounded-8 border border-adm-good/40 p-12">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h3 className="text-13 font-semibold text-adm-ink">2025 measured: the real baseline from the old admin</h3>
        <NumBadge label="measured" />
      </div>
      <p className="text-12 text-adm-ink-2">
        {eur(t)} for all 2025 test sessions; the ten costliest averaged {eur(avg)} a session. Length was not recorded. Voice {pct(MEASURED_2025.byMedia.voice / t)} and video {pct(MEASURED_2025.byMedia.video / t)} of the total: the 2026 variations above leave video out by default for that reason.
      </p>
      <StackedBar c={MEASURED_2025.byMedia} max={t} label={`2025 measured, ${eur(t)} by media`} />
      <p className="text-11 text-adm-ink-2">{MEDIA.map((m) => `${MEDIA_LABEL[m].split(' ')[0]} ${eur(MEASURED_2025.byMedia[m])}`).join(' · ')}</p>
      <details className="text-12">
        <summary className="cursor-pointer font-medium text-adm-ink-2 hover:text-adm-ink">The ten costliest campaigns (a campaign is a session)</summary>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left tabular-nums">
            <thead className="text-11 uppercase tracking-wider text-adm-muted">
              <tr className="border-b border-adm-line">
                {['Campaign', 'Text', 'Voice', 'Image', 'Music', 'Video', 'Total'].map((h) => <th key={h} className="py-4 pr-10 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {MEASURED_2025.campaigns.map((c, i) => (
                <tr key={i} className="border-b border-adm-line last:border-0">
                  <td className="py-4 pr-10 text-adm-ink">{c.name}</td>
                  {[c.script, c.voice, c.image, c.music, c.video].map((v, j) => <td key={j} className="py-4 pr-10 text-adm-ink-2">{eur(v)}</td>)}
                  <td className="py-4 font-semibold text-adm-ink">{eur(c.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

/* ------------------------------------------------------ The connected graph */

const GW = 1180
const NW = 196
const NH = 54
const COLX = [8, 262, 516, 770, 980]
const rowY = (r: number) => 40 + r * 70

function ConnectedGraph({ values, changed, from, selected, onSelect }: { values: Record<NodeId, string>; changed: Set<NodeId>; from: NodeId | null; selected: NodeId; onSelect: (id: NodeId) => void }) {
  const pos = new Map(GRAPH_NODES.map((n) => [n.id, { x: COLX[n.col], y: rowY(n.row) }]))
  const H = rowY(5) + NH + 16
  const hot = (id: NodeId) => changed.has(id) || id === from
  return (
    <div className="overflow-x-auto rounded-8 border border-adm-line bg-adm-bg">
      <svg viewBox={`0 0 ${GW} ${H}`} width={GW} height={H} role="img" aria-label="Graph: the variables on the left feed uplift, chapters, flip probability and cost, then cost per StateFlip, the price anchor and profit per StateFlip." className="block min-w-[1100px] max-w-none">
        <text x={8} y={22} className="fill-adm-muted text-11 font-semibold uppercase tracking-wider">Variables</text>
        <text x={COLX[1]} y={22} className="fill-adm-muted text-11 font-semibold uppercase tracking-wider">Per chapter</text>
        <text x={COLX[2]} y={22} className="fill-adm-muted text-11 font-semibold uppercase tracking-wider">Per journey</text>
        <text x={COLX[3]} y={22} className="fill-adm-muted text-11 font-semibold uppercase tracking-wider">Per StateFlip</text>
        <text x={COLX[4]} y={22} className="fill-adm-muted text-11 font-semibold uppercase tracking-wider">Outcome</text>
        {GRAPH_EDGES.map(([a, b]) => {
          const p = pos.get(a)!
          const q = pos.get(b)!
          const back = q.x <= p.x
          const x1 = back ? p.x + NW / 2 : p.x + NW
          const y1 = back ? p.y : p.y + NH / 2
          const x2 = back ? q.x + NW / 2 : q.x
          const y2 = back ? q.y + NH : q.y + NH / 2
          const mid = (x1 + x2) / 2
          const lit = hot(a) && hot(b)
          const d = back ? `M ${x1} ${y1} C ${x1} ${y1 - 30}, ${x2} ${y2 + 30}, ${x2} ${y2}` : `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`
          return <path key={`${a}-${b}`} d={d} fill="none" className={lit ? 'stroke-adm-s2' : 'stroke-adm-axis'} strokeWidth={lit ? 2.5 : 1.25} opacity={lit ? 1 : 0.8} />
        })}
        {GRAPH_NODES.map((n) => {
          const p = pos.get(n.id)!
          const isHot = hot(n.id)
          const isSel = selected === n.id
          return (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-label={`${n.label}: ${values[n.id]}. Show its formula.`}
              aria-pressed={isSel}
              onClick={() => onSelect(n.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(n.id)
                }
              }}
              className="cursor-pointer outline-none"
            >
              <rect x={p.x} y={p.y} width={NW} height={NH} rx={8} className={`${n.input ? 'fill-adm-surface' : 'fill-adm-hover'} ${isHot ? 'stroke-adm-s2' : isSel ? 'stroke-adm-ink' : 'stroke-adm-line'}`} strokeWidth={isHot || isSel ? 2 : 1} />
              <text x={p.x + 10} y={p.y + 20} className="fill-adm-muted text-11 font-semibold">{n.label}</text>
              <text x={p.x + 10} y={p.y + 40} className="fill-adm-ink text-12 font-semibold">{values[n.id].length > 28 ? `${values[n.id].slice(0, 27)}…` : values[n.id]}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function NodeExplain({ id, value }: { id: NodeId; value: string }) {
  const n = GRAPH_NODES.find((x) => x.id === id)!
  return (
    <div className="flex flex-col gap-4 rounded-8 border border-adm-line p-12 text-12" aria-live="polite">
      <div className="flex flex-wrap items-center gap-8">
        <span className="text-13 font-semibold text-adm-ink">{n.label}</span>
        <span className="font-semibold tabular-nums text-adm-ink">{value}</span>
        <NumBadge label={n.label2} />
      </div>
      <p className="text-adm-ink-2"><span className="font-medium text-adm-ink">Formula: </span>{n.formula}</p>
      <p className="text-adm-muted">Source: {n.source}</p>
      <p className="text-11 text-adm-muted">Orange boxes and lines: what your last change moved.</p>
    </div>
  )
}

/* ------------------------------------------------------------ Stage chart */

function StageChart({ stages }: { stages: { st: Stage; r: ReturnType<typeof goal> }[] }) {
  const W = 640
  const H = 220
  const L = 56
  const R = 48
  const B = 30
  const T = 16
  const vals = stages.flatMap(({ r }) => [r.costPerFlip, r.profitPerFlip].filter(isFinite))
  const maxV = Math.max(1, ...vals)
  const minV = Math.min(0, ...vals)
  const y = (v: number) => T + ((maxV - v) / (maxV - minV)) * (H - T - B)
  const maxU = Math.max(...stages.map((s) => s.r.uplift)) * 1.2
  const yU = (u: number) => T + (1 - u / maxU) * (H - T - B)
  const slot = (W - L - R) / stages.length
  const bw = 34
  return (
    <div className="flex flex-col gap-8">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full max-w-[720px] min-w-[480px]" role="img" aria-label="Chart: cost per StateFlip and profit per StateFlip in dollars as bars, uplift per chapter as a line, for stages 1 to 3.">
          {[minV, 0, maxV / 2, maxV].map((v, i) => (
            <g key={i}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className={v === 0 ? 'stroke-adm-axis' : 'stroke-adm-grid'} />
              <text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-adm-muted text-10 tabular-nums">{usd(v)}</text>
            </g>
          ))}
          <text x={W - R + 6} y={T + 4} className="fill-adm-muted text-10">pts</text>
          {stages.map(({ st, r }, i) => {
            const cx = L + slot * i + slot / 2
            const cost = isFinite(r.costPerFlip) ? r.costPerFlip : 0
            const prof = isFinite(r.profitPerFlip) ? r.profitPerFlip : 0
            return (
              <g key={st}>
                <rect x={cx - bw - 2} y={Math.min(y(cost), y(0))} width={bw} height={Math.abs(y(0) - y(cost))} className="fill-adm-s2" />
                <rect x={cx + 2} y={Math.min(y(prof), y(0))} width={bw} height={Math.abs(y(0) - y(prof))} className={prof >= 0 ? 'fill-adm-s3' : 'fill-adm-critical'} />
                <text x={cx} y={H - 10} textAnchor="middle" className="fill-adm-ink text-11 font-medium">{STAGES[st].name}</text>
              </g>
            )
          })}
          <polyline
            fill="none"
            className="stroke-adm-s1"
            strokeWidth={2.5}
            points={stages.map(({ r }, i) => `${L + slot * i + slot / 2},${yU(r.uplift)}`).join(' ')}
          />
          {stages.map(({ st, r }, i) => (
            <g key={st}>
              <circle cx={L + slot * i + slot / 2} cy={yU(r.uplift)} r={4} className="fill-adm-s1" />
              <text x={L + slot * i + slot / 2 + 8} y={yU(r.uplift) - 6} className="fill-adm-s1 text-11 font-semibold">+{r.uplift.toFixed(2)}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-14 gap-y-4 text-12 text-adm-ink-2">
        <span className="inline-flex items-center gap-6"><span className="size-8 rounded-2 bg-adm-s2" aria-hidden="true" />Cost per StateFlip (estimate × scenario)</span>
        <span className="inline-flex items-center gap-6"><span className="size-8 rounded-2 bg-adm-s3" aria-hidden="true" />Profit per StateFlip (scenario)</span>
        <span className="inline-flex items-center gap-6"><span className="h-2 w-12 bg-adm-s1" aria-hidden="true" />Uplift per chapter, points (scenario)</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Metric lines */

function MetricLines({ stages, scale }: { stages: { st: Stage; r: ReturnType<typeof goal> }[]; scale: (st: Stage) => number }) {
  const lines = metricLines()
  const s = (f: (x: (typeof lines)[number]) => string) => lines.map(f).join(' → ')
  const c = (f: (x: (typeof stages)[number]) => string) => stages.map(f).join(' → ')
  const rows: { line: string; metric: string; now: string; target: string; measurable: string; lab: NumberLabel }[] = [
    { line: '1 · Compute cost', metric: 'Cost per chapter', now: c((x) => usd(x.r.costPerChapter)), target: 'Falls with the stage cost factor 1 → 0.58 → 0.26', measurable: 'Yes, once the backend logs supplier calls (2025 admin did: €40.27)', lab: 'estimate' },
    { line: '1 · Compute cost', metric: 'Cost per StateFlip, sleep group', now: s((x) => usd(x.costPerFlip * scale(x.stage))), target: 'Plan: $4.98 → $2.04 → $0.58', measurable: 'Cost yes; “per StateFlip” needs real StateFlips', lab: 'estimate' },
    { line: '2 · Causal AI', metric: 'Chapters to flip, middle person', now: s((x) => `${x.chapters}`), target: 'Plan: 42 → 32 → 22 (everyone from 25)', measurable: 'No: needs real journeys', lab: 'scenario' },
    { line: '2 · Causal AI', metric: 'Density (DCI, 0–1)', now: s((x) => x.density.toFixed(2)), target: 'Plan: 0.22 → 0.61 → 0.91 (assumed; no definition we can compute yet)', measurable: 'No: not defined', lab: 'scenario' },
    { line: '2 · Causal AI', metric: 'Velocity (VCI, 0–1)', now: s((x) => x.velocity.toFixed(2)), target: 'Plan: 0.35 → 0.72 → 0.94 (assumed)', measurable: 'No: not defined', lab: 'scenario' },
    { line: '3 · Therapeutic', metric: `Flipped within ${FLIP_WINDOW_WEEKS} weeks`, now: s((x) => pct(x.flipped)), target: `The planned study lasts ${FLIP_WINDOW_WEEKS} weeks`, measurable: 'No: no real users yet', lab: 'scenario' },
    { line: '3 · Therapeutic', metric: 'Chance it works (flipped in the end)', now: s((x) => pct(x.flippedEnd)), target: 'Plan: 54% → 74.5% → 89%', measurable: 'No: no real users yet', lab: 'scenario' },
    { line: '3 · Therapeutic', metric: 'Uplift per chapter (plan, before each person’s pace)', now: c((x) => `+${x.r.uplift.toFixed(2)}`), target: 'Plan: +1.43 → +1.88 → +2.73', measurable: 'No: needs pre- and post-chapter scores', lab: 'scenario' },
    { line: '3 · Therapeutic', metric: 'Real-user outcome', now: '—', target: 'A measured StateFlip in the feedback group', measurable: 'No: the study’s numbers are sample data', lab: 'scenario' },
  ]
  return (
    <Panel title="Three metric lines, with targets" description={`Compute cost, Causal AI and therapeutic, as the business owner asked. Values at stage 1 → 2 → 3 from the one StateFlips model (stage 1 equals StateFlips and the AI brain), cost at your chapter cost. “Flipped within ${FLIP_WINDOW_WEEKS} weeks” is the planned study’s window; “in the end” is the chance it works. None of the therapeutic line is measurable yet.`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-12">
          <thead className="text-11 uppercase tracking-wider text-adm-muted">
            <tr className="border-b border-adm-line">
              {['Line', 'Metric', 'This model, stage 1 → 2 → 3', 'Target', 'Measurable now?', 'Label'].map((h) => <th key={h} className="py-6 pr-12 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.metric} className="border-b border-adm-line align-top last:border-0">
                <td className="py-8 pr-12 text-adm-muted">{r.line}</td>
                <td className="py-8 pr-12 font-medium text-adm-ink">{r.metric}</td>
                <td className="py-8 pr-12 tabular-nums text-adm-ink">{r.now}</td>
                <td className="py-8 pr-12 text-adm-ink-2">{r.target}</td>
                <td className="py-8 pr-12 text-adm-ink-2">
                  {r.measurable.startsWith('No') && <AlertTriangle size={11} className="mr-4 inline text-adm-serious-ink" aria-hidden="true" />}
                  {r.measurable}
                </td>
                <td className="py-8"><NumBadge label={r.lab} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link to={COHORT_CHART.to} className="self-start text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">{COHORT_CHART.label}: the same group over time</Link>
    </Panel>
  )
}

/** Profit per StateFlip on our model: (revenue per person who starts − cost of the chapters they play) ÷ chance it works. */
function modelProfit(anchor: Anchor, m: FlipNumbers, costPerFlip: number) {
  const journey = costPerFlip * m.chance
  return (revenue(anchor, m.chapters / 3, m.chance) - journey) / m.chance
}

/** The answer row: the StateFlips model's chapters, chance and cost per StateFlip, the plan's beside each. */
function ModelRow({ stage, model, cost }: { stage: Stage; model: FlipNumbers; cost: number }) {
  const plan = planFlip(stage)
  return (
    <div className="flex flex-col gap-8 rounded-8 border border-adm-line bg-adm-surface p-12" data-model-row>
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h3 className="text-13 font-semibold text-adm-ink">Our model: the sleep group ({model.people} people), {STAGES[stage].name}</h3>
        <Link to={HOW_CALCULATED.to} className="text-12 font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">{HOW_CALCULATED.label}</Link>
      </div>
      <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
        <Stat label="Chapters to good sleep, middle person" value={`${model.chapters}`} note={`The plan’s assumption: ${plan.chapters} for everyone`} lab="estimate" />
        <Stat label="Chapters played, on average" value={model.chaptersPlayed.toFixed(1)} note="People who stop cost what they played" lab="estimate" />
        <Stat label="Chance it works" value={pct(model.chance)} note={`The plan’s assumption: ${pct(plan.chance)}`} lab="estimate" />
        <Stat label="Cost per StateFlip" value={usd(cost)} note={`At your chapter cost. The plan’s assumption: ${usd(plan.costPerFlip)}`} lab="estimate" />
      </dl>
    </div>
  )
}

/* ------------------------------------------- Cost per StateFlip (U145, J206) */

const FLIP_SOURCES: { what: string; where: string }[] = [
  { what: 'The 125 StateFlips and who each is for', where: 'src/admin/data/stateFlips.ts and stateFlipDetails.ts (cohorts of StateFlips 11–25)' },
  { what: 'The 1,000 people and their condition', where: 'src/admin/data/personasV4.ts and personaConditionV4.ts (population-weighted draw)' },
  { what: 'Chapters, chance it works, drop-out', where: 'src/admin/data/stateFlipFormulas.ts (the sleep formulas, generalised); sleep itself from stateFlipSleep.ts' },
  { what: 'Population-weighted cost per person', where: 'personaConditionV4.populationCost (main need’s chapters + half of the others’, Balanced, stage 1)' },
  { what: 'Cost per chapter', where: 'src/admin/data/costModel.ts: Balanced preset, 10 minutes, stage 1, from the supplier catalogue above' },
  { what: 'Supplier prices', where: 'costModel.ts SUPPLIERS: each price as stated, with its date and link (the Supplier catalogue panel)' },
  { what: 'Stage uplift, success and cost factor', where: 'The spec PDF (the business owner’s plan, §5): scenario, not measured' },
  { what: 'StateFlip names, needs and DOJO links', where: 'The business owner’s workbooks in docs/briefs/*.xlsx (DOJO, Deeksha, Grand 4 layers), read by scripts/akp/extract.py' },
]

function StateFlipCostSection() {
  const c = stateFlipCosts()
  const [dim, setDim] = useState<Dimension | 'all'>('all')
  const [sort, setSort] = useState<'id' | 'cost'>('cost')
  const rows = c.rows.filter((r) => dim === 'all' || r.flip.dimension === dim).sort((a, b) => (sort === 'cost' ? a.costPerFlip - b.costPerFlip : a.flip.id.localeCompare(b.flip.id)))
  const max = Math.max(...c.rows.map((r) => r.costPerFlip))
  const p = c.population
  return (
    <Panel title="Cost per StateFlip" description="What it costs to flip one person, for each of the 125 StateFlips, by dimension, and the average cost per person across the population. Stage 1, Balanced, 10-minute chapters. Computed from the persona set; nothing measured.">
      <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
        <Stat label="Average cost per StateFlip, all 125" value={usd(c.overallCostPerFlip)} note="Weighted by the people in each StateFlip’s group" lab="estimate" />
        <Stat label="Average cost per person (population)" value={usd(p.averageCost)} note={`${p.people} people, ${p.excluded} risk-flagged left out`} lab="estimate" />
        <Stat label="Cost per chapter" value={usd(c.costPerChapter)} note="Balanced, 10 minutes, stage 1" lab="estimate" />
        <Stat label="Cheapest → dearest StateFlip" value={`${usd(Math.min(...c.rows.map((r) => r.costPerFlip)))} → ${usd(max)}`} note="Per StateFlip" lab="estimate" />
      </dl>

      <h3 className="text-13 font-semibold text-adm-ink">By dimension</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-12" data-flip-cost-dims>
          <thead className="text-11 uppercase tracking-wider text-adm-muted">
            <tr className="border-b border-adm-line">
              {['Dimension', 'StateFlips', 'People in groups', 'Cost per StateFlip (weighted)', 'Cheapest', 'Dearest', 'Population cost per person, main need here'].map((h) => (
                <th key={h} className="py-6 pr-12 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.byDimension.map((d) => (
              <tr key={d.dimension} className="border-b border-adm-line tabular-nums last:border-0">
                <td className="py-8 pr-12 font-semibold text-adm-ink">{DIMENSION_LABEL[d.dimension]}</td>
                <td className="py-8 pr-12">{d.flips}</td>
                <td className="py-8 pr-12">{d.people.toLocaleString('en')}</td>
                <td className="py-8 pr-12 font-semibold">{usd(d.costPerFlip)}</td>
                <td className="py-8 pr-12" title={d.cheapest.flip.title}>
                  {d.cheapest.flip.id} {usd(d.cheapest.costPerFlip)}
                </td>
                <td className="py-8 pr-12" title={d.dearest.flip.title}>
                  {d.dearest.flip.id} {usd(d.dearest.costPerFlip)}
                </td>
                <td className="py-8">
                  {usd(p.byNeed[d.dimension].averageCost)} <span className="text-adm-muted">({p.byNeed[d.dimension].people} people)</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="text-13 font-semibold text-adm-ink">Every StateFlip</h3>
      <div className="flex flex-wrap items-end gap-8">
        <label className="flex flex-col gap-4 text-11 font-medium text-adm-muted">
          Dimension
          <select value={dim} onChange={(e) => setDim(e.target.value as Dimension | 'all')} className={inputClass}>
            <option value="all">All five</option>
            {DIMENSIONS.map((d) => (
              <option key={d} value={d}>
                {DIMENSION_LABEL[d]}
              </option>
            ))}
          </select>
        </label>
        <Segmented<number> options={[{ v: 0, t: 'Cheapest first' }, { v: 1, t: 'By id' }]} value={sort === 'cost' ? 0 : 1} onChange={(v) => setSort(v === 0 ? 'cost' : 'id')} />
      </div>
      <div className="max-h-[480px] overflow-auto rounded-8 border border-adm-line">
        <table className="w-full min-w-[680px] text-left text-12" data-flip-cost-table>
          <thead className="sticky top-0 bg-adm-surface text-11 text-adm-muted">
            <tr className="border-b border-adm-line">
              {['StateFlip', 'People', 'Chapters (middle)', 'Played', 'Chance', 'Cost per StateFlip'].map((h) => (
                <th key={h} className="px-8 py-6 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.flip.id} className="border-b border-adm-line tabular-nums last:border-0">
                <td className="px-8 py-6 text-adm-ink">
                  <span className="text-adm-muted">{r.flip.id}</span> {r.flip.title}
                </td>
                <td className="px-8 py-6">{r.group}</td>
                <td className="px-8 py-6">{r.medianChapters}</td>
                <td className="px-8 py-6">{r.chaptersPlayed.toFixed(1)}</td>
                <td className="px-8 py-6">{pct(r.meanChance)}</td>
                <td className="px-8 py-6">
                  <span className="flex items-center gap-6">
                    <span className="h-6 rounded-full bg-adm-s1" style={{ width: `${Math.max(4, (r.costPerFlip / max) * 80)}px` }} aria-hidden="true" />
                    <span className="font-semibold">{usd(r.costPerFlip)}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-6 rounded-8 border border-adm-line bg-adm-bg p-12 text-12 text-adm-ink-2" data-flip-cost-formulas>
        <h3 className="text-13 font-semibold text-adm-ink">Formulas</h3>
        <p>
          <span className="font-semibold text-adm-ink">Cost per StateFlip</span> = cost per chapter ({usd(c.costPerChapter)}) × chapters played per person on average ÷ the group’s mean chance it works. Chapters played counts each chapter a person is still going at, so people who stop cost what they used.
        </p>
        <p>
          <span className="font-semibold text-adm-ink">Per dimension</span> = Σ (people in a StateFlip’s group × its cost per StateFlip) ÷ Σ people, over its 25 StateFlips. A person in two groups counts in both.
        </p>
        <p>
          <span className="font-semibold text-adm-ink">Average cost per person (population)</span> = Σ each person’s cost to reach their target ÷ {p.people} people (risk-flagged left out). Each person’s cost = (their main need’s chapters + 0.5 × the other dimensions’) × the Balanced chapter cost. The persona set is drawn from population weights, so the plain mean is the population-weighted mean. It answers a different question from cost per StateFlip: one person’s whole journey, without dividing by the chance it works.
        </p>
      </div>

      <div className="flex flex-col gap-6" data-flip-cost-sources>
        <h3 className="text-13 font-semibold text-adm-ink">Where these numbers come from</h3>
        <ul className="flex flex-col gap-4 text-12 text-adm-ink-2">
          {FLIP_SOURCES.map((s) => (
            <li key={s.what} className="grid gap-2 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)] lg:gap-12">
              <span className="font-medium text-adm-ink">{s.what}</span>
              <span>{s.where}</span>
            </li>
          ))}
        </ul>
        <p className="text-11 text-adm-muted">No real person has used Aurelia yet: chapters and chance are modelled, the stage figures are the spec’s scenario, prices are suppliers’ list prices.</p>
      </div>
    </Panel>
  )
}
