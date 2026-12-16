import { useMemo, useState } from 'react'
import { Chip, DetailDrawer, DetailList, KeyFact, KeyFacts, ReadHeader, ReadPage, Section } from '../components/read'
import { READ } from '../components/read/type'
import { METRIC_LABEL } from '../data/productGoals'
import { conversion, fill, jumpToChapter, SAMPLE_PATHS, start, tokens, walk, type SamplePathId } from '../../v14/proto/engine'
import { BOX, layoutGraph } from '../../v14/proto/graphLayout'
import { FLIP_KEYS, isRouter, MILESTONES, nodeById, scenarioGraph, STAGES, type FlipKey, type ScenarioNode } from '../../v14/proto/scenarioGraph'

const FLIP_NAME: Record<FlipKey, string> = { sleep: 'Sleep', stress: 'Stress', anxiety: 'Anxiety', 'low-mood': 'Low mood' }
const BRIEF_PICK: Record<FlipKey, string> = { sleep: 'sleep', stress: 'stress', anxiety: 'anxiety', 'low-mood': 'low' }

/**
 * Admin → Overview → Journey graph (U290, J386): the v14 prototype's scenario
 * graph as the product sitemap from the first visit to the StateFlip and four
 * weeks beyond. Moments grouped by stage, choices as lines, drop-offs in red,
 * milestones in gold, a sample path drawn over it, and the conversion pathway
 * a thousand simulated walks give. Every count comes from src/v14/proto.
 */
export function JourneyGraphPage() {
  const graph = scenarioGraph()
  const layout = useMemo(() => layoutGraph(graph), [graph])
  const [flip, setFlip] = useState<FlipKey>('sleep')
  const [path, setPath] = useState<SamplePathId>('flip')
  const [open, setOpen] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const plan = graph.plans[flip]

  const sample = useMemo(() => {
    const base = SAMPLE_PATHS[path].policy
    return walk((node, s, r) => (node.id === 'brief' ? BRIEF_PICK[flip] : base(node, s, r)))
  }, [path, flip])
  const onPath = useMemo(() => new Set(sample.nodes), [sample])
  const pathEdges = useMemo(() => new Set(sample.edges), [sample])
  const funnel = useMemo(() => conversion(flip, 1000), [flip])
  const example = useMemo(() => tokens(jumpToChapter(start(0).state, 9, 0).state), [])

  const choices = graph.nodes.reduce((t, n) => t + n.choices.length, 0)
  const drops = graph.nodes.filter((n) => n.dropOff).length
  const focus = hover ?? open
  const node = open ? nodeById(open) : null

  return (
    <ReadPage>
      <ReadHeader
        title="Journey graph"
        purpose="Every moment from a first open to the StateFlip and four weeks beyond: what Aurelia does, what the person can choose, and where people leave. The v14 prototype walks this graph on staging."
        meta={
          <>
            <Chip tone="accent">Prototype</Chip>
            <Chip>Graph v{graph.version}</Chip>
            <Chip tone="warning">Simulated, no backend</Chip>
          </>
        }
      />

      <KeyFacts>
        <KeyFact value={graph.nodes.length} label="Moments" note={`${graph.nodes.filter(isRouter).length} of them decide by themselves`} />
        <KeyFact value={choices} label="Choices" note="Each with a set outcome" />
        <KeyFact value={drops} label="Drop-offs" note="Each with one win-back" />
        <KeyFact value={`${plan.flipChapter}`} label="Chapters to the StateFlip" note={`${FLIP_NAME[flip]}: plan of ${plan.planChapters}, about ${plan.days} days`} />
      </KeyFacts>

      <Section
        eyebrow="The map"
        title="From the first visit to the StateFlip"
        summary="Lines are choices; dashed boxes decide on their own from the journey. Hover or tap a moment to see where it leads."
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <label className="flex items-center gap-6 text-[14px] text-adm-ink-2">
              StateFlip
              <select aria-label="StateFlip" value={flip} onChange={(e) => setFlip(e.target.value as FlipKey)} className="h-36 rounded-8 border border-adm-line bg-adm-surface px-10 text-[14px] text-adm-ink">
                {FLIP_KEYS.map((k) => <option key={k} value={k}>{FLIP_NAME[k]}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-6 text-[14px] text-adm-ink-2">
              Sample path
              <select aria-label="Sample path" value={path} onChange={(e) => setPath(e.target.value as SamplePathId)} className="h-36 rounded-8 border border-adm-line bg-adm-surface px-10 text-[14px] text-adm-ink">
                {(Object.keys(SAMPLE_PATHS) as SamplePathId[]).map((k) => <option key={k} value={k}>{SAMPLE_PATHS[k].label}</option>)}
              </select>
            </label>
          </div>
        }
      >
        <div className="flex flex-wrap gap-x-16 gap-y-6 text-[14px] text-adm-ink-2" aria-label="Legend">
          <Legend swatch="border-adm-critical bg-adm-critical/10">Drop-off</Legend>
          <Legend swatch="border-adm-gold bg-adm-gold/25">Milestone</Legend>
          <Legend swatch="border-dashed border-adm-axis bg-adm-bg">Decides by itself</Legend>
          <Legend swatch="border-adm-s1 bg-adm-surface border-2">On the sample path</Legend>
        </div>
        <p className={`${READ.caption} mt-6`}>
          Sample path: {sample.end === 'kept' ? 'StateFlip reached and kept' : sample.end === 'lost' ? 'lost' : 'stopped'} after {sample.state.done} chapters on day {sample.state.day}, {sample.nodes.length} steps.
        </p>
        <div className="-mx-16 mt-12 overflow-x-auto px-16 lg:mx-0 lg:px-0" data-journey-graph="">
          <svg viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} className="block h-auto max-w-none lg:w-full lg:max-w-full" role="img" aria-label={`Journey graph: ${graph.nodes.length} moments in ${STAGES.length} stages`}>
            {layout.stages.map((s) => {
              const info = STAGES.find((x) => x.id === s.id)!
              return (
                <g key={s.id}>
                  <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={12} className="fill-adm-hover/60 stroke-adm-line" />
                  <text x={s.x + 12} y={s.y + 22} className="fill-adm-muted text-[12px] font-semibold uppercase tracking-[0.08em]">{info.label}</text>
                </g>
              )
            })}
            {layout.edges.map((e) => {
              const hot = pathEdges.has(`${e.from}>${e.to}`)
              const lit = focus !== null && (e.from === focus || e.to === focus)
              return (
                <path
                  key={e.id}
                  d={e.d}
                  fill="none"
                  strokeDasharray={e.kind === 'route' ? '4 4' : undefined}
                  className={lit ? 'stroke-adm-ink' : hot ? 'stroke-adm-s1' : 'stroke-adm-axis'}
                  strokeWidth={lit ? 1.8 : hot ? 2.2 : 1}
                  opacity={lit || hot ? 0.95 : focus ? 0.12 : 0.35}
                />
              )
            })}
            {layout.nodes.map((p) => {
              const n = nodeById(p.id)!
              const tone = n.dropOff || n.terminal === 'lost' ? 'fill-adm-critical/10 stroke-adm-critical' : n.milestone ? 'fill-adm-gold/25 stroke-adm-gold' : n.terminal === 'kept' ? 'fill-adm-good/10 stroke-adm-good' : isRouter(n) ? 'fill-adm-bg stroke-adm-axis' : 'fill-adm-surface stroke-adm-line'
              const on = onPath.has(p.id)
              return (
                <g
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  data-graph-node={p.id}
                  aria-label={`${n.title}, ${STAGES.find((s) => s.id === n.stage)!.label}${n.dropOff ? ', drop-off' : ''}${n.milestone ? ', milestone' : ''}`}
                  onClick={() => setOpen(p.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(p.id) } }}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer outline-none"
                >
                  <rect x={p.x} y={p.y} width={BOX.w} height={BOX.h} rx={8} className={tone} strokeWidth={on ? 2.5 : 1} strokeDasharray={isRouter(n) ? '4 3' : undefined} style={on && !n.dropOff && !n.milestone ? { stroke: 'var(--color-adm-s1)' } : undefined} />
                  <text x={p.x + 10} y={p.y + 24} className="fill-adm-ink text-[13px] font-medium">{n.title}</text>
                  <text x={p.x + BOX.w - 8} y={p.y + 24} textAnchor="end" className="fill-adm-muted text-[11px]">{isRouter(n) ? 'auto' : n.screen === 'none' ? '' : n.screen}</text>
                </g>
              )
            })}
          </svg>
        </div>
      </Section>

      <Section eyebrow="Conversion pathway" title="Where a thousand simulated people get to" summary={`${FLIP_NAME[flip]}, 1,000 seeded walks through the graph. The choice weights are our assumptions; the simulation will replace them with persona v5 behaviour.`}>
        <ol className="flex flex-col gap-8" data-journey-funnel="">
          {funnel.steps.map((s) => (
            <li key={s.id} className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)_48px] items-center gap-12 lg:grid-cols-[220px_minmax(0,1fr)_56px]">
              <span className="text-[14px] text-adm-ink-2">{s.label}</span>
              <span className="h-12 overflow-hidden rounded-full bg-adm-hover" aria-hidden="true">
                <span className="block h-full rounded-full bg-adm-s1" style={{ width: `${Math.max(1, s.share * 100)}%` }} />
              </span>
              <span className="text-right text-[14px] font-semibold tabular-nums text-adm-ink">{Math.round(s.share * 1000) / 10}%</span>
            </li>
          ))}
        </ol>
        <p className={`${READ.caption} mt-8`}>Simulated. The steepest step is between hearing chapter 1 and coming back for chapter 2, the stop the business owner described.</p>
      </Section>

      <Section eyebrow="The plan behind it" title={`${FLIP_NAME[flip]}: when each milestone lands`} summary="Chapter counts and days come from the AI brain: the chapter plan and the repetition schedule, unchanged.">
        <KeyFacts>
          <KeyFact value={plan.learnt} label="Learnt (belt Yellow)" note="Chapter" />
          <KeyFact value={plan.halfway} label="Halfway" note="Chapter" />
          <KeyFact value={plan.easier} label="It feels easier" note="Chapter (belt Green)" />
          <KeyFact value={plan.flipChapter} label="Flipped" note={`Range ${plan.range[0]}–${plan.range[1]}`} />
        </KeyFacts>
        <p className={`${READ.body} mt-12`}>
          Lighter chapters (deloads) at {plan.deloads.join(', ')}. Chapter 1 leads with {plan.firstLead.toLowerCase()}. Milestones: {MILESTONES.map((m) => m.label).join(', ')}.
        </p>
      </Section>

      <Section eyebrow="Every moment" title="Moments by stage" summary="The same graph as a list. Tap a moment for its words, choices and metrics.">
        <div className="grid gap-12 lg:grid-cols-3">
          {STAGES.map((s) => (
            <div key={s.id} className={READ.card}>
              <h3 className="text-[16px] font-semibold text-adm-ink">{s.label}</h3>
              <p className={READ.caption}>{s.line}</p>
              <ul className="mt-8 flex flex-col">
                {graph.nodes.filter((n) => n.stage === s.id).map((n) => (
                  <li key={n.id}>
                    <button type="button" onClick={() => setOpen(n.id)} className="flex min-h-[40px] w-full items-center gap-8 border-t border-adm-line text-left text-[14px] text-adm-ink hover:bg-adm-hover">
                      <span className="min-w-0 flex-1 truncate">{n.title}</span>
                      {n.dropOff && <Chip tone="accent">Drop-off</Chip>}
                      {n.milestone && <Chip tone="warning">Milestone</Chip>}
                      {isRouter(n) && <Chip>Auto</Chip>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="For the simulation and the backend" title="One graph, three readers" summary="The prototype in the app, this page and the export all read src/v14/proto/scenarioGraph.ts.">
        <ul className={`${READ.body} flex list-disc flex-col gap-4 pl-20`}>
          <li><a className="text-adm-info-ink underline" href="/proto/scenario-graph.json" target="_blank" rel="noreferrer">scenario-graph.json</a>: every moment, choice, route, effect and metric, and each StateFlip’s chapters (npm run build:proto-graph; a test fails when it is behind).</li>
          <li>The engine (src/v14/proto/engine.ts) is pure: start, choose, the routes, time skips and seeded walks. The simulation can port it as is.</li>
          <li>Try it: switch Design to v14 on staging, then Try the journey on Create or Me.</li>
        </ul>
      </Section>

      {node && <NodeDrawer node={node} tokens={example} onClose={() => setOpen(null)} onOpen={setOpen} onPath={onPath.has(node.id)} />}
    </ReadPage>
  )
}

function Legend({ swatch, children }: { swatch: string; children: string }) {
  return (
    <span className="flex items-center gap-6">
      <span aria-hidden="true" className={`inline-block h-14 w-22 rounded-4 border ${swatch}`} />
      {children}
    </span>
  )
}

function NodeDrawer({ node, tokens: tk, onClose, onOpen, onPath }: { node: ScenarioNode; tokens: Record<string, string>; onClose: () => void; onOpen: (id: string) => void; onPath: boolean }) {
  const stage = STAGES.find((s) => s.id === node.stage)!
  return (
    <DetailDrawer open title={node.title} kicker={stage.label} onClose={onClose} meta={<>{node.dropOff && <Chip tone="accent">Drop-off</Chip>}{node.milestone && <Chip tone="warning">Milestone</Chip>}{onPath && <Chip tone="info">On the sample path</Chip>}</>}>
      <DetailList
        rows={[
          { label: 'Screen', value: isRouter(node) ? 'None: decides from the journey' : `${node.screen} · ${node.time}` },
          ...(node.copy ? [{ label: 'Aurelia says', value: fill(node.copy, tk) }] : []),
          { label: 'What Aurelia does', value: <code className="block whitespace-pre-wrap break-words text-[13px] text-adm-ink-2">{node.system}</code> },
          { label: 'Product metric', value: METRIC_LABEL[node.productMetric] },
          { label: 'Wellness metric', value: METRIC_LABEL[node.wellnessMetric] },
          ...(node.coach ? [{ label: 'Coach message', value: node.coach }] : []),
          ...(node.milestone ? [{ label: 'Milestone', value: MILESTONES.find((m) => m.id === node.milestone)!.when }] : []),
        ]}
      />
      {node.choices.length > 0 && (
        <div className="mt-20">
          <h3 className={READ.eyebrow}>Choices and their set outcomes</h3>
          <ul className="mt-8 flex flex-col gap-8">
            {node.choices.map((c) => (
              <li key={c.id} className="rounded-8 border border-adm-line p-10">
                <p className="text-[15px] font-medium text-adm-ink">{c.label} <span className="font-normal text-adm-muted">· {Math.round(c.weight * 100)}% assumed</span></p>
                <p className="text-[14px] text-adm-ink-2">{c.outcome}</p>
                <button type="button" onClick={() => onOpen(c.next)} className="mt-4 text-[14px] text-adm-info-ink underline">→ {nodeById(c.next)!.title}</button>
                {c.effect && <code className="mt-4 block break-words text-[12px] text-adm-muted">{JSON.stringify(c.effect)}</code>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {node.routes && (
        <div className="mt-20">
          <h3 className={READ.eyebrow}>Routes, first that holds</h3>
          <ol className="mt-8 flex flex-col gap-6">
            {node.routes.map((r, i) => (
              <li key={i} className="text-[14px] text-adm-ink-2">
                {i + 1}. {r.why} →{' '}
                <button type="button" onClick={() => onOpen(r.to)} className="text-adm-info-ink underline">{nodeById(r.to)!.title}</button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </DetailDrawer>
  )
}
