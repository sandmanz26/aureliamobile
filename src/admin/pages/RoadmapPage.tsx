import { GitFork, Map as MapIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { RouteVersionTag } from '../components/VersionTag'
import { Chip, DetailDrawer, DetailList, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage, ScanList, Section } from '../components/read'
import { READ } from '../components/read/type'
import {
  ASSUMPTIONS,
  BARS,
  BRANCHES,
  DECISIONS,
  HORIZON_WEEKS,
  LANES,
  MARKETING,
  NEXT_TWO_WEEKS,
  PERSONAS,
  PHASES,
  RISKS,
  gateRanges,
  monthLabel,
  schedule,
  weekDate,
  whereWeAre,
  type Branch,
  type LaneId,
  type Phase,
} from '../data/roadmap'

/**
 * Admin → AI brain → Roadmap (staging only, RELEASES.roadmap). A proposal from
 * head of product to the business owner: where we are, four phases with gates,
 * a swimlane timeline with worst-case branches at each gate, marketing per
 * phase, risks, decisions and the next two weeks. Data in data/roadmap.ts.
 */

const LANE_COLOR: Record<LaneId, string> = {
  product: 'var(--color-adm-s1)',
  brain: 'var(--color-adm-s5)',
  content: 'var(--color-adm-s3)',
  growth: 'var(--color-adm-s2)',
}

const weeksText = (w: [number, number]) => `${w[0]}–${w[1]} weeks`
const fmtDate = (w: number) => weekDate(w).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/* ------------------------------------------------------------ Timeline */

const LABEL_W = 176
const PX = 20
const AXIS_H = 34
const PHASE_H = 56
const LANE_H = 84
const BRANCH_ROW_H = 132
const BOX_W = 290
const W = LABEL_W + HORIZON_WEEKS * PX + 24
const x = (w: number) => LABEL_W + Math.min(w, HORIZON_WEEKS) * PX

/** Splits text into lines of at most `max` characters, on spaces. */
function wrap(text: string, max: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    if (line && (line + ' ' + word).length > max) {
      out.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) out.push(line)
  return out
}

function Timeline({ onBranch, onPhase }: { onBranch: (id: string) => void; onPhase: (id: string) => void }) {
  const sched = schedule()
  const ranges = gateRanges()
  const lanesTop = AXIS_H + PHASE_H + 8
  const lanesBottom = lanesTop + LANES.length * LANE_H
  const branchTop = lanesBottom + 44
  const H = branchTop + 4 * BRANCH_ROW_H + 8

  // Month ticks.
  const months: { w: number; label: string }[] = []
  for (let w = 0; w <= HORIZON_WEEKS; w += 1) {
    const d = weekDate(w)
    const prev = weekDate(w - 1)
    if (w === 0 || d.getUTCMonth() !== prev.getUTCMonth()) months.push({ w, label: d.getUTCMonth() === 0 || w === 0 ? monthLabel(d) : d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) })
  }

  const gates = PHASES.map((p, i) => ({ phase: p, at: sched[i].end, range: ranges[i] }))
  // Gates 0 and 2 branch into the upper rows, gates 1 and 3 into the lower rows;
  // gates 0 and 3 open to the left so no gate's line crosses another's boxes.
  const rowOf = (gi: number, bi: number) => (gi % 2 === 0 ? 0 : 2) + bi
  const leftOf = (gi: number) => gi === 0 || gi === PHASES.length - 1

  return (
    <div className="-mx-16 overflow-x-auto px-16 lg:mx-0 lg:px-0" data-roadmap-timeline="">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="roadmap-tl-title" className="block rounded-16 border border-adm-line bg-adm-surface" style={{ fontFamily: 'inherit' }}>
        <title id="roadmap-tl-title">Roadmap timeline: four swimlanes over four phases, four gates, and a worst-case branch from each gate to its contingency path</title>

        {/* Month grid */}
        {months.map((m) => (
          <g key={m.w}>
            <line x1={x(m.w)} x2={x(m.w)} y1={AXIS_H - 6} y2={lanesBottom} stroke="var(--color-adm-line)" />
            <text x={x(m.w) + 4} y={20} fontSize={13} fill="var(--color-adm-muted)">{m.label}</text>
          </g>
        ))}

        {/* Phase band */}
        {PHASES.map((p, i) => {
          const s = sched[i]
          const x0 = x(s.start)
          const x1 = x(s.end)
          return (
            <g key={p.id} role="button" tabIndex={0} aria-label={`Phase ${p.n}, ${p.name}, details`} onClick={() => onPhase(p.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPhase(p.id)} className="cursor-pointer focus:outline-none" data-tl-phase={p.id}>
              <rect x={x0 + 2} y={AXIS_H} width={Math.max(0, x1 - x0 - 4)} height={PHASE_H - 4} rx={8} fill="var(--color-adm-hover)" stroke="var(--color-adm-line)" />
              <text x={x0 + 12} y={AXIS_H + 21} fontSize={14} fontWeight={600} fill="var(--color-adm-ink)">{`Phase ${p.n} · ${p.name}`}</text>
              <text x={x0 + 12} y={AXIS_H + 40} fontSize={13} fill="var(--color-adm-muted)">{weeksText(p.weeks)}</text>
            </g>
          )
        })}

        {/* Lanes (gate lines first, so the bars sit on top of them) */}
        {LANES.map((l, li) => <rect key={l.id} x={0} y={lanesTop + li * LANE_H} width={W} height={LANE_H} fill={li % 2 ? 'transparent' : 'var(--color-adm-bg)'} opacity={0.6} />)}
        {gates.map((g) => g.at <= HORIZON_WEEKS && <line key={g.phase.gate.id} x1={x(g.at)} x2={x(g.at)} y1={AXIS_H + PHASE_H} y2={lanesBottom + 14} stroke="var(--color-adm-ink)" strokeWidth={1.5} strokeDasharray="4 4" />)}
        {LANES.map((l, li) => {
          const y0 = lanesTop + li * LANE_H
          return (
            <g key={l.id}>
              <rect x={12} y={y0 + 14} width={4} height={LANE_H - 28} rx={2} fill={LANE_COLOR[l.id]} />
              {wrap(l.label, 16).map((t, i) => (
                <text key={i} x={24} y={y0 + 32 + i * 18} fontSize={14} fontWeight={600} fill="var(--color-adm-ink)">{t}</text>
              ))}
              {BARS.filter((b) => b.lane === l.id).map((b) => {
                const by = y0 + 10 + b.track * 34
                return (
                  <g key={b.label} data-tl-bar="">
                    <rect x={x(b.from) + 2} y={by} width={Math.max(4, x(b.to) - x(b.from) - 4)} height={28} rx={6} fill="var(--color-adm-surface)" />
                    <rect x={x(b.from) + 2} y={by} width={Math.max(4, x(b.to) - x(b.from) - 4)} height={28} rx={6} fill={LANE_COLOR[l.id]} fillOpacity={0.14} stroke={LANE_COLOR[l.id]} strokeOpacity={0.6} />
                    <text x={x(b.from) + 10} y={by + 19} fontSize={13} fill="var(--color-adm-ink)">{b.label}</text>
                  </g>
                )
              })}
            </g>
          )
        })}

        {/* Gates: a line through the lanes, the range as a whisker, a diamond at the foot. */}
        {gates.map((g, gi) => {
          const gx = x(g.at)
          const beyond = g.at > HORIZON_WEEKS
          return (
            <g key={g.phase.gate.id} data-tl-gate={g.phase.gate.id}>
              <line x1={x(g.range.lo)} x2={x(g.range.hi)} y1={lanesBottom + 14} y2={lanesBottom + 14} stroke="var(--color-adm-ink-2)" strokeWidth={2} />
              <line x1={x(g.range.lo)} x2={x(g.range.lo)} y1={lanesBottom + 9} y2={lanesBottom + 19} stroke="var(--color-adm-ink-2)" strokeWidth={2} />
              {!beyond && <line x1={x(g.range.hi)} x2={x(g.range.hi)} y1={lanesBottom + 9} y2={lanesBottom + 19} stroke="var(--color-adm-ink-2)" strokeWidth={2} />}
              <rect x={gx - 8} y={lanesBottom + 6} width={16} height={16} transform={`rotate(45 ${gx} ${lanesBottom + 14})`} fill="var(--color-adm-ink)" />
              <text x={beyond ? gx - 14 : gx + 14} y={lanesBottom + 34} fontSize={13} fontWeight={600} textAnchor={beyond ? 'end' : 'start'} fill="var(--color-adm-ink)">
                {`Gate ${gi} · wk ${g.range.lo}–${g.range.hi}`}
              </text>
              {/* Branches from this gate */}
              {BRANCHES.filter((b) => b.gate === g.phase.gate.id).map((b, bi) => {
                const row = rowOf(gi, bi)
                const by = branchTop + row * BRANCH_ROW_H
                const left = leftOf(gi)
                const bx = left ? gx - 26 - BOX_W : gx + 26
                const lines = wrap(`If ${b.trigger.charAt(0).toLowerCase()}${b.trigger.slice(1)}`, 40).slice(0, 3)
                const pathLines = wrap(`→ ${b.path}`, 38).slice(0, 2)
                const boxH = BRANCH_ROW_H - 12
                return (
                  <g key={b.id} role="button" tabIndex={0} aria-label={`${b.risk}: ${b.path}, details`} onClick={() => onBranch(b.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onBranch(b.id)} className="cursor-pointer focus:outline-none" data-tl-branch={b.id}>
                    <path d={left ? `M ${gx} ${lanesBottom + 22} L ${gx} ${by + boxH / 2 - 14} Q ${gx} ${by + boxH / 2} ${gx - 14} ${by + boxH / 2} L ${bx + BOX_W} ${by + boxH / 2}` : `M ${gx} ${lanesBottom + 22} L ${gx} ${by + boxH / 2 - 14} Q ${gx} ${by + boxH / 2} ${gx + 14} ${by + boxH / 2} L ${bx} ${by + boxH / 2}`} fill="none" stroke="var(--color-adm-s2)" strokeWidth={1.75} strokeDasharray="5 4" />
                    <rect x={bx} y={by} width={BOX_W} height={boxH} rx={10} fill="var(--color-adm-surface)" stroke="var(--color-adm-s2)" strokeOpacity={0.7} />
                    <rect x={bx} y={by} width={5} height={boxH} rx={2} fill="var(--color-adm-s2)" />
                    <text x={bx + 16} y={by + 22} fontSize={14} fontWeight={600} fill="var(--color-adm-ink)">{b.risk}</text>
                    {lines.map((t, i) => (
                      <text key={i} x={bx + 16} y={by + 42 + i * 17} fontSize={13} fill="var(--color-adm-muted)">{t}</text>
                    ))}
                    {pathLines.map((t, i) => (
                      <text key={i} x={bx + 16} y={by + 44 + lines.length * 17 + i * 17} fontSize={13} fontWeight={600} fill="var(--color-adm-ink-2)">{t}</text>
                    ))}
                  </g>
                )
              })}
            </g>
          )
        })}

        {/* Start marker */}
        <line x1={x(0)} x2={x(0)} y1={AXIS_H} y2={lanesBottom} stroke="var(--color-adm-accent)" strokeWidth={2} />
        <text x={16} y={branchTop - 10} fontSize={12} fontWeight={600} letterSpacing="0.08em" fill="var(--color-adm-muted)">WORST-CASE BRANCHES</text>
      </svg>
    </div>
  )
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-16 gap-y-8 text-[14px] text-adm-ink-2">
      {LANES.map((l) => (
        <span key={l.id} className="inline-flex items-center gap-6">
          <span aria-hidden="true" className="size-12 rounded-4" style={{ background: LANE_COLOR[l.id] }} />
          {l.label}
        </span>
      ))}
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="size-10 rotate-45 bg-adm-ink" />
        Gate, with its earliest and latest week
      </span>
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="h-0 w-20 border-t-2 border-dashed border-adm-s2" />
        Worst-case branch
      </span>
      <span className="text-adm-muted lg:hidden">Scroll sideways to see the whole year.</span>
    </div>
  )
}

/* ------------------------------------------------------------ Drawers */

function PhaseBody({ p }: { p: Phase }) {
  const s = schedule().find((x) => x.id === p.id)!
  const g = gateRanges().find((x) => x.id === p.gate.id)!
  const m = MARKETING.find((x) => x.phase === p.id)!
  return (
    <div className="flex flex-col gap-20">
      <p className={READ.body}>{p.goal}</p>
      <DetailList
        rows={[
          { label: 'Duration', value: `${weeksText(p.weeks)}; middle of the range ${fmtDate(s.start)} to ${fmtDate(s.end)}` },
          { label: 'Gate', value: `${p.gate.name}, between ${fmtDate(g.lo)} and ${fmtDate(g.hi)}` },
          { label: 'Team (assumption)', value: <>{p.headcount}<ul className="mt-6 list-disc pl-20">{p.team.map((t) => <li key={t}>{t}</li>)}</ul></> },
          { label: 'Real readiness at the gate', value: `${p.realAtExit[0]}–${p.realAtExit[1]} of 100` },
        ]}
      />
      {LANES.map((l) => (
        <div key={l.id} className="flex flex-col gap-6">
          <span className={READ.eyebrow}>{l.label}</span>
          <ul className="list-disc pl-20 text-[16px] leading-[1.6] text-adm-ink">{p.deliverables[l.id].map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      ))}
      <div className="flex flex-col gap-6">
        <span className={READ.eyebrow}>Exit criteria and success metrics</span>
        <ul className="list-disc pl-20 text-[16px] leading-[1.6] text-adm-ink">{p.exit.map((e) => <li key={e.text}>{e.text}{e.dimension && <span className="text-adm-muted"> · {e.dimension}</span>}</li>)}</ul>
      </div>
      <DetailList
        rows={[
          { label: 'Go / no-go question', value: p.gate.question },
          { label: 'Go', value: p.gate.go },
          { label: 'No-go', value: p.gate.noGo },
          { label: 'Marketing in this phase', value: m.positioning },
        ]}
      />
      <div className="flex flex-col gap-6">
        <span className={READ.eyebrow}>Assumptions</span>
        <ul className="list-disc pl-20 text-[16px] leading-[1.6] text-adm-ink">{p.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
      </div>
    </div>
  )
}

function BranchBody({ b }: { b: Branch }) {
  const gi = PHASES.findIndex((p) => p.gate.id === b.gate)
  return (
    <DetailList
      rows={[
        { label: 'At', value: PHASES[gi].gate.name },
        { label: 'Trigger metric', value: b.trigger },
        { label: 'Contingency path', value: b.path },
        { label: 'What we would do', value: b.detail },
        { label: 'What it costs', value: b.cost },
      ]}
    />
  )
}

/* ------------------------------------------------------------ Page */

export function RoadmapPage() {
  const now = useMemo(() => whereWeAre(), [])
  const [phase, setPhase] = useState<string | null>(null)
  const [branch, setBranch] = useState<string | null>(null)
  const p = PHASES.find((x) => x.id === phase)
  const b = BRANCHES.find((x) => x.id === branch)
  const g = gateRanges()
  const dim = (id: string) => now.dimensions.find((d) => d.id === id)!

  return (
    <ReadPage>
      <ReadHeader
        title="Roadmap proposal"
        purpose="From a designed prototype to a product real people use and pay for: four phases, each ending in a go / no-go gate, with a worst-case branch at every gate. Durations are ranges and every target is stated with its assumption."
        meta={<><Chip tone="info">Proposal</Chip><RouteVersionTag /></>}
      />

      <Section id="today" eyebrow="Where we are today" title="A complete design, nothing real yet" summary={`Real-market readiness is ${now.real} of 100 against ${now.built} for the design. Aurelia is a ${now.stage.toLowerCase()}: no backend, no connected supplier, no real user and no safety floor. ${now.next ? `${now.next} needs a real score of ${now.pilotRealAt}.` : ''}`}>
        <KeyFacts>
          <KeyFact value={`${now.real} / 100`} label="Real-market readiness" note={`Design ${now.built} / 100`} />
          <KeyFact value={now.world.realUsers} label="Real users" note={`${now.world.interviews} interviews held`} />
          <KeyFact value={now.world.suppliersConnected} label="Suppliers connected" note={`${now.world.sessionsGenerated} sessions generated`} />
          <KeyFact value={`${now.world.safetyPiecesLive} of ${now.world.safetyPiecesNeeded}`} label="Safety pieces live" note={`Backend ${now.world.backendHoursBuilt} of ~${now.world.backendHoursPlanned} hours`} />
        </KeyFacts>
        <p className={READ.body}>
          The design side is strong: the knowledge base, the sleep chapter plan, {now.personas.toLocaleString('en-US')} personas from {now.clusters} audience clusters and the buyer simulations. The real side is where market fit is decided, and it is close to zero: backend {dim('backend').real}, safety {dim('safety').real}, measurement {dim('measure').real}, content {dim('content').real} of 100. The roadmap below spends its first phase entirely on that gap.
        </p>
      </Section>

      <Section id="timeline" eyebrow="The plan at a glance" title="Timeline, gates and worst-case branches" summary={`Each phase is drawn at the middle of its range from ${fmtDate(0)}. Gate 1, the first go / no-go on real people, falls between ${fmtDate(g[1].lo)} and ${fmtDate(g[1].hi)}. Tap a phase or a branch for the detail.`}>
        <Legend />
        <Timeline onBranch={setBranch} onPhase={setPhase} />
      </Section>

      <Section id="phases" eyebrow="Phased roadmap" title="Four phases, four gates" summary="Each phase has one goal, deliverables in all four lanes, a team assumption, exit criteria tied to the funnel targets and the readiness score, and a go / no-go gate.">
        <ScanList
          label="Phases"
          onOpen={setPhase}
          items={PHASES.map((x) => ({
            id: x.id,
            title: `Phase ${x.n} · ${x.name}`,
            line: x.goal,
            lead: <span aria-hidden="true" className="flex size-40 shrink-0 items-center justify-center rounded-full bg-adm-hover text-[15px] font-semibold text-adm-ink">{x.n}</span>,
            chips: (
              <>
                <Chip>{weeksText(x.weeks)}</Chip>
                <Chip>{x.headcount.split(' (')[0]}</Chip>
                <Chip tone="info">Real readiness {x.realAtExit[0]}–{x.realAtExit[1]}</Chip>
              </>
            ),
            label: `Phase ${x.n}, ${x.name}, details`,
          }))}
        />
      </Section>

      <Section id="branches" eyebrow="If things go wrong" title="Worst-case branches" summary="Every gate has a fork. Each branch has the number that triggers it, the contingency path and what it costs in time.">
        <ScanList
          label="Worst-case branches"
          onOpen={setBranch}
          items={BRANCHES.map((x) => ({
            id: x.id,
            title: x.risk,
            line: `If ${x.trigger.charAt(0).toLowerCase()}${x.trigger.slice(1)} → ${x.path.toLowerCase()}`,
            lead: <span aria-hidden="true" className="flex size-40 shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-ink"><GitFork size={18} /></span>,
            chips: (
              <>
                <Chip tone="warning">Gate {PHASES.findIndex((ph) => ph.gate.id === x.gate)}</Chip>
                <Chip>{x.cost}</Chip>
              </>
            ),
            label: `${x.risk}, details`,
          }))}
        />
      </Section>

      <Section id="marketing" eyebrow="Marketing strategy" title="Who we talk to, where, and what we test" summary="Positioning narrows to sleep first. Each phase has its own audience, channels, message, price and the hypotheses it must prove, with funnel targets from the Business funnel.">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {PERSONAS.map((x) => (
            <div key={x.name} className={`${READ.card} flex flex-col gap-8`} data-persona="">
              <div className="flex flex-wrap items-center gap-8">
                <h3 className={READ.h3}>{x.name}</h3>
                <Chip>{x.segment}</Chip>
              </div>
              <p className="text-[16px] leading-[1.6] text-adm-ink-2">{x.who}</p>
              <p className="text-[16px] leading-[1.6] text-adm-ink">{x.why}</p>
              <p className={READ.caption}>Reach: {x.channel}</p>
            </div>
          ))}
        </div>
        <p className={READ.caption}>Personas are drawn from four of the five segments of persona set v5 ({now.bySegment.map(([s, n]) => `${s} ${n}`).join(' · ')} of {now.personas.toLocaleString('en-US')}); they describe who we recruit, they are not measured people.</p>
        {MARKETING.map((m) => {
          const ph = PHASES.find((x) => x.id === m.phase)!
          return (
            <Disclosure key={m.phase} label={`Phase ${ph.n} · ${ph.name}`} hint={m.channels.length + ' channels'} defaultOpen={m.phase === 'p1'}>
              <DetailList
                rows={[
                  { label: 'Positioning', value: m.positioning },
                  { label: 'Ideal customer', value: m.icp },
                  { label: 'Channels', value: <ul className="list-disc pl-20">{m.channels.map((c) => <li key={c}>{c}</li>)}</ul> },
                  { label: 'Message', value: m.message },
                  { label: 'Pricing', value: m.pricing },
                  { label: 'Hypotheses to test', value: <ul className="list-disc pl-20">{m.hypotheses.map((c) => <li key={c}>{c}</li>)}</ul> },
                ]}
              />
              <div className="flex flex-col gap-8">
                <span className={READ.eyebrow}>Funnel metrics</span>
                <div className="grid grid-cols-2 gap-8 lg:grid-cols-3">
                  {m.funnel.map((f) => (
                    <div key={f.metric} className="flex flex-col gap-4 rounded-12 border border-adm-line p-12">
                      <span className="text-[14px] text-adm-ink-2">{f.metric}</span>
                      <span className="text-[16px] font-semibold tabular-nums text-adm-ink">{f.target}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Disclosure>
          )
        })}
      </Section>

      <Section id="risks" eyebrow="Risks and assumptions" title="What could break the plan" summary="The two highest risks are the backend estimate and the quality of generated chapters; both are watched weekly from the first week.">
        <ul className="flex flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
          {RISKS.map((r) => (
            <li key={r.risk} className="flex flex-col gap-6 border-b border-adm-line px-16 py-14 last:border-0 lg:px-20" data-risk="">
              <div className="flex flex-wrap items-center gap-8">
                <span className="text-[16px] font-semibold text-adm-ink">{r.risk}</span>
                <Chip tone={r.likelihood === 'High' ? 'warning' : 'neutral'}>Likelihood {r.likelihood.toLowerCase()}</Chip>
                <Chip tone={r.impact === 'High' ? 'accent' : 'neutral'}>Impact {r.impact.toLowerCase()}</Chip>
              </div>
              <span className="text-[14px] leading-[1.5] text-adm-ink-2">{r.mitigation}</span>
            </li>
          ))}
        </ul>
        <Disclosure label="Assumptions behind every date and number">
          <ul className="list-disc pl-20 text-[16px] leading-[1.6] text-adm-ink">{ASSUMPTIONS.map((a) => <li key={a}>{a}</li>)}</ul>
        </Disclosure>
      </Section>

      <Section id="decisions" eyebrow="Decisions needed" title="Seven decisions for the business owner" summary="The first three unblock the backend this month; the rest are needed before Gate 0.">
        <ol className="flex flex-col gap-12">
          {DECISIONS.map((d) => (
            <li key={d.id} className={`${READ.card} flex flex-col gap-6`} data-decision="">
              <div className="flex flex-wrap items-center gap-8">
                <Chip tone="info">{d.id}</Chip>
                <span className={READ.h3}>{d.question}</span>
                <Chip>{d.by}</Chip>
              </div>
              <span className="text-[14px] leading-[1.5] text-adm-muted">Options: {d.options}</span>
              <span className="text-[16px] leading-[1.6] text-adm-ink">We recommend: {d.recommend}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="next" eyebrow="Next two weeks" title="What starts now" summary="Nothing here waits for another model version.">
        <ol className="flex flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
          {NEXT_TWO_WEEKS.map((n) => (
            <li key={n.what} className="flex flex-col gap-4 border-b border-adm-line px-16 py-14 last:border-0 lg:flex-row lg:items-baseline lg:gap-16 lg:px-20" data-next="">
              <span className="w-[96px] shrink-0 text-[14px] font-semibold tabular-nums text-adm-ink-2">{n.when}</span>
              <span className="flex-1 text-[16px] leading-[1.6] text-adm-ink">{n.what}</span>
              <span className="text-[14px] text-adm-muted">{n.owner}</span>
            </li>
          ))}
        </ol>
      </Section>

      <DetailDrawer open={!!p} title={p ? `Phase ${p.n} · ${p.name}` : ''} kicker="Phase" icon={<MapIcon size={18} />} onClose={() => setPhase(null)}>
        {p && <PhaseBody p={p} />}
      </DetailDrawer>
      <DetailDrawer open={!!b} title={b?.risk ?? ''} kicker="Worst-case branch" icon={<GitFork size={18} />} onClose={() => setBranch(null)}>
        {b && <BranchBody b={b} />}
      </DetailDrawer>
    </ReadPage>
  )
}
