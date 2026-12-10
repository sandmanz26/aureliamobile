import { Briefcase, CalendarRange, ChartNoAxesColumn, GitFork, Layers, LayoutDashboard, ListChecks, Map as MapIcon, Megaphone } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RouteVersionTag } from '../components/VersionTag'
import { Chip, DetailDrawer, Disclosure, KeyFact, KeyFacts, ReadHeader, ReadPage } from '../components/read'
import {
  ASSUMPTIONS,
  BARS,
  BRANCHES,
  DECISIONS,
  DEPENDENCIES,
  GTM,
  HORIZON_WEEKS,
  LANES,
  MARKETING,
  NEXT_TWO_WEEKS,
  PERSONAS,
  PHASES,
  PHASE_METRICS,
  PHASE_PLANS,
  POSITIONING,
  PRO_BRANCHES,
  PRO_COMPETITORS,
  PRO_GTM,
  PRO_METRICS,
  PRO_TRACK,
  RACI,
  RISKS,
  blockedBy,
  criticalPath,
  gateRanges,
  milestones,
  monthLabel,
  schedule,
  weekDate,
  whereWeAre,
  type Branch,
  type LaneId,
  type Phase,
  type ProPhase,
} from '../data/roadmap'
import { ProDashboardWireframe } from '../components/ProDashboardWireframe'

/**
 * Admin → AI brain → Roadmap (staging only, RELEASES.roadmap). v2: one page,
 * six views behind a sticky switcher remembered in ?view= — Timeline (Gantt on
 * desktop, a vertical timeline on a phone), Phases, Marketing, Risks and
 * branches, Milestones and Metrics. Data in data/roadmap.ts.
 *
 * Phone rule: nothing on this page may be wider than the viewport. The Gantt
 * is desktop only (lg:); below lg the same phases, gates and branches are a
 * vertical list, and every table is a stack of cards.
 */

const LANE_COLOR: Record<LaneId, string> = {
  product: 'var(--color-adm-s1)',
  brain: 'var(--color-adm-s5)',
  content: 'var(--color-adm-s3)',
  growth: 'var(--color-adm-s2)',
  pro: 'var(--color-adm-s6)',
}
const laneLabel = (id: LaneId) => LANES.find((l) => l.id === id)!.label

const weeksText = (w: [number, number]) => `${w[0]}–${w[1]} weeks`
const fmtDate = (w: number) => weekDate(w).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const fmtMonth = (w: number) => weekDate(w).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const money = (k: number) => (k >= 1000 ? `$${(k / 1000).toFixed(k % 1000 ? 1 : 0)}M` : `$${k}k`)
const moneyRange = (r: [number, number]) => `${money(r[0])}–${money(r[1])}`
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const gateIndex = (id: string) => PHASES.findIndex((p) => p.gate.id === id)
const planOf = (id: Phase['id']) => PHASE_PLANS.find((x) => x.phase === id)!
const proOf = (id: Phase['id']) => PRO_TRACK.find((x) => x.phase === id)!

/* ------------------------------------------------------------ Type helpers (nothing under 13px) */

const EYEBROW = 'text-[13px] font-semibold uppercase leading-[18px] tracking-[0.08em] text-adm-muted'
const H2 = 'text-[22px] leading-[28px] lg:text-[24px] lg:leading-[32px] font-semibold tracking-[-0.01em] text-adm-ink'
const H3 = 'text-[17px] leading-[24px] font-semibold text-adm-ink'
const BODY = 'text-[16px] leading-[1.6] text-adm-ink-2'
const SMALL = 'text-[14px] leading-[1.5] text-adm-ink-2'
const CARD = 'min-w-0 rounded-16 border border-adm-line bg-adm-surface p-16 lg:p-20'
const LIST = 'flex list-disc flex-col gap-4 pl-20 text-[14px] leading-[1.5] text-adm-ink'

function Block({ id, eyebrow, title, summary, children }: { id: string; eyebrow: string; title: string; summary?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="flex min-w-0 flex-col gap-12">
      <div className="flex min-w-0 flex-col gap-4">
        <span className={EYEBROW}>{eyebrow}</span>
        <h2 id={`${id}-t`} className={H2}>{title}</h2>
        {summary && <p className={`${BODY} max-w-[72ch]`}>{summary}</p>}
      </div>
      {children}
    </section>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <span className={EYEBROW}>{children}</span>
}

/** Label above value; the phone-friendly replacement for a two-column table. */
function Facts({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid min-w-0 grid-cols-1 gap-x-20 gap-y-10 sm:grid-cols-2">
      {rows.map((r) => (
        <div key={r.label} className="flex min-w-0 flex-col gap-2">
          <dt className={EYEBROW}>{r.label}</dt>
          <dd className="text-[15px] leading-[1.5] text-adm-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function LaneDot({ lane }: { lane: LaneId }) {
  return <span aria-hidden="true" className="mt-6 size-10 shrink-0 rounded-full" style={{ background: LANE_COLOR[lane] }} />
}

/* ------------------------------------------------------------ Views */

const VIEWS = [
  { id: 'timeline', label: 'Timeline', icon: CalendarRange },
  { id: 'phases', label: 'Phases', icon: Layers },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'risks', label: 'Risks and branches', icon: GitFork },
  { id: 'milestones', label: 'Milestones', icon: ListChecks },
  { id: 'metrics', label: 'Metrics', icon: ChartNoAxesColumn },
] as const
type ViewId = (typeof VIEWS)[number]['id']

function ViewSwitcher({ view, onChange }: { view: ViewId; onChange: (v: ViewId) => void }) {
  return (
    <div className="sticky top-0 z-10 -mx-16 border-b border-adm-line bg-adm-bg/95 px-16 py-8 backdrop-blur lg:-mx-0 lg:rounded-12 lg:border lg:px-6 lg:py-6" data-roadmap-switcher="">
      <div className="overflow-x-auto [scrollbar-width:none]">
        <div role="tablist" aria-label="Roadmap views" className="flex w-max gap-4">
          {VIEWS.map((v) => {
            const on = v.id === view
            const Icon = v.icon
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="roadmap-view"
                data-view-tab={v.id}
                onClick={() => onChange(v.id)}
                className={`inline-flex h-36 shrink-0 items-center gap-6 whitespace-nowrap rounded-8 px-12 text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-adm-accent ${on ? 'bg-adm-ink text-adm-surface' : 'text-adm-ink-2 hover:bg-adm-hover'}`}
              >
                <Icon size={16} aria-hidden="true" />
                {v.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Timeline: desktop Gantt */

const LABEL_W = 176
const PX = 20
const AXIS_H = 34
const PHASE_H = 56
const LANE_H = 84
/** The Pro lane carries a third row for its own gates. */
const PRO_GATE_ROW = 30
const laneH = (id: LaneId) => (id === 'pro' ? LANE_H + PRO_GATE_ROW : LANE_H)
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

function Gantt({ onBranch, onPhase, onPro }: { onBranch: (id: string) => void; onPhase: (id: string) => void; onPro: (id: string) => void }) {
  const sched = schedule()
  const ranges = gateRanges()
  const lanesTop = AXIS_H + PHASE_H + 8
  const laneTop = (li: number) => lanesTop + LANES.slice(0, li).reduce((t, l) => t + laneH(l.id), 0)
  const lanesBottom = laneTop(LANES.length)
  const branchTop = lanesBottom + 44
  const H = branchTop + 4 * BRANCH_ROW_H + 8
  const barY = (b: (typeof BARS)[number]) => laneTop(LANES.findIndex((l) => l.id === b.lane)) + 10 + b.track * 34

  const months: { w: number; label: string }[] = []
  for (let w = 0; w <= HORIZON_WEEKS; w += 1) {
    const d = weekDate(w)
    const prev = weekDate(w - 1)
    if (w === 0 || d.getUTCMonth() !== prev.getUTCMonth()) months.push({ w, label: d.getUTCMonth() === 0 || w === 0 ? monthLabel(d) : d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) })
  }

  const gates = PHASES.map((p, i) => ({ phase: p, at: sched[i].end, range: ranges[i] }))
  const rowOf = (gi: number, bi: number) => (gi % 2 === 0 ? 0 : 2) + bi
  const leftOf = (gi: number) => gi === 0 || gi === PHASES.length - 1
  const crit = criticalPath()

  return (
    <div className="overflow-x-auto rounded-16 border border-adm-line bg-adm-surface" data-roadmap-timeline="">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="roadmap-tl-title" className="block" style={{ fontFamily: 'inherit' }}>
        <title id="roadmap-tl-title">Roadmap timeline: five swimlanes over four phases, including the Aurelia Pro corporate track with its own gates, the critical path in bold, four gates, and a worst-case branch from each gate to its contingency path</title>
        <defs>
          <marker id="rm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-adm-accent)" />
          </marker>
        </defs>

        {months.map((m) => (
          <g key={m.w}>
            <line x1={x(m.w)} x2={x(m.w)} y1={AXIS_H - 6} y2={lanesBottom} stroke="var(--color-adm-line)" />
            <text x={x(m.w) + 4} y={20} fontSize={13} fill="var(--color-adm-muted)">{m.label}</text>
          </g>
        ))}

        {PHASES.map((p, i) => {
          const s = sched[i]
          const x0 = x(s.start)
          const x1 = x(s.end)
          return (
            <g key={p.id} role="button" tabIndex={0} aria-label={`Phase ${p.n}, ${p.name}, details`} onClick={() => onPhase(p.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPhase(p.id)} className="cursor-pointer focus:outline-none" data-tl-phase={p.id}>
              <rect x={x0 + 2} y={AXIS_H} width={Math.max(0, x1 - x0 - 4)} height={PHASE_H - 4} rx={8} fill="var(--color-adm-hover)" stroke="var(--color-adm-line)" />
              <text x={x0 + 12} y={AXIS_H + 21} fontSize={14} fontWeight={600} fill="var(--color-adm-ink)">{`Phase ${p.n} · ${p.name}`}</text>
              <text x={x0 + 12} y={AXIS_H + 40} fontSize={13} fill="var(--color-adm-muted)">{`${weeksText(p.weeks)} · ${moneyRange(planOf(p.id).budget)}`}</text>
            </g>
          )
        })}

        {LANES.map((l, li) => <rect key={l.id} x={0} y={laneTop(li)} width={W} height={laneH(l.id)} fill={li % 2 ? 'transparent' : 'var(--color-adm-bg)'} opacity={0.6} />)}
        {gates.map((g) => g.at <= HORIZON_WEEKS && <line key={g.phase.gate.id} x1={x(g.at)} x2={x(g.at)} y1={AXIS_H + PHASE_H} y2={lanesBottom + 14} stroke="var(--color-adm-ink)" strokeWidth={1.5} strokeDasharray="4 4" />)}
        {LANES.map((l, li) => {
          const y0 = laneTop(li)
          return (
            <g key={l.id}>
              <rect x={12} y={y0 + 14} width={4} height={laneH(l.id) - 28} rx={2} fill={LANE_COLOR[l.id]} />
              {wrap(l.label, 16).map((t, i) => (
                <text key={i} x={24} y={y0 + 32 + i * 18} fontSize={14} fontWeight={600} fill="var(--color-adm-ink)">{t}</text>
              ))}
              {BARS.filter((b) => b.lane === l.id).map((b) => {
                const by = barY(b)
                const w = Math.max(4, x(b.to) - x(b.from) - 4)
                return (
                  <g key={b.id} data-tl-bar={b.id} data-critical={b.critical ? '' : undefined}>
                    <title>{`${b.label}${b.critical ? ' (critical path)' : ''}${blockedBy(b.id).length ? `. Blocked by ${blockedBy(b.id).join(', ')}` : ''}`}</title>
                    <rect x={x(b.from) + 2} y={by} width={w} height={28} rx={6} fill="var(--color-adm-surface)" />
                    <rect x={x(b.from) + 2} y={by} width={w} height={28} rx={6} fill={LANE_COLOR[l.id]} fillOpacity={0.14} stroke={b.critical ? 'var(--color-adm-accent)' : LANE_COLOR[l.id]} strokeOpacity={b.critical ? 1 : 0.6} strokeWidth={b.critical ? 2.5 : 1} />
                    <text x={x(b.from) + 10} y={by + 19} fontSize={13} fontWeight={b.critical ? 600 : 400} fill="var(--color-adm-ink)">{b.label}</text>
                  </g>
                )
              })}
            </g>
          )
        })}

        {/* Aurelia Pro gates, on the Pro lane's third row */}
        {PRO_TRACK.map((t, i) => {
          const at = sched[i].end
          if (at > HORIZON_WEEKS) return null
          const gy = laneTop(LANES.findIndex((l) => l.id === 'pro')) + 10 + 2 * 34 + 12
          const gx = x(at) - 12
          return (
            <g key={t.phase} role="button" tabIndex={0} aria-label={`${t.gate.name}, details`} onClick={() => onPro(t.phase)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPro(t.phase)} className="cursor-pointer focus:outline-none" data-tl-pro-gate={t.phase}>
              <rect x={gx - 6} y={gy - 6} width={12} height={12} transform={`rotate(45 ${gx} ${gy})`} fill="var(--color-adm-surface)" stroke={LANE_COLOR.pro} strokeWidth={2} />
              <text x={gx - 14} y={gy + 5} fontSize={13} fontWeight={600} textAnchor="end" fill="var(--color-adm-ink)">{t.gate.name}</text>
            </g>
          )
        })}

        {/* Critical-path arrows */}
        {crit.slice(1).map((b, i) => {
          const a = crit[i]
          const x1 = x(a.to) - 2
          const y1 = barY(a) + 14
          const x2 = x(b.from) + 2
          const y2 = barY(b) + 14
          const mx = Math.max(x1, x2) + 14
          return <path key={b.id} d={`M ${x1} ${y1} C ${mx} ${y1} ${x2 - 18} ${y2} ${x2} ${y2}`} fill="none" stroke="var(--color-adm-accent)" strokeWidth={2} markerEnd="url(#rm-arrow)" data-tl-critical-arrow="" />
        })}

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
              {BRANCHES.filter((b) => b.gate === g.phase.gate.id).map((b, bi) => {
                const row = rowOf(gi, bi)
                const by = branchTop + row * BRANCH_ROW_H
                const left = leftOf(gi)
                const bx = left ? gx - 26 - BOX_W : gx + 26
                const lines = wrap(`If ${lower(b.trigger)}`, 40).slice(0, 3)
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

        <line x1={x(0)} x2={x(0)} y1={AXIS_H} y2={lanesBottom} stroke="var(--color-adm-accent)" strokeWidth={2} />
        <text x={16} y={branchTop - 10} fontSize={13} fontWeight={600} letterSpacing="0.08em" fill="var(--color-adm-muted)">WORST-CASE BRANCHES</text>
      </svg>
    </div>
  )
}

function Legend() {
  return (
    <div className="hidden flex-wrap items-center gap-x-16 gap-y-8 text-[14px] text-adm-ink-2 lg:flex">
      {LANES.map((l) => (
        <span key={l.id} className="inline-flex items-center gap-6">
          <span aria-hidden="true" className="size-12 rounded-4" style={{ background: LANE_COLOR[l.id] }} />
          {l.label}
        </span>
      ))}
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="h-12 w-20 rounded-4 border-2 border-adm-accent" />
        Critical path
      </span>
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="size-10 rotate-45 bg-adm-ink" />
        Gate, earliest to latest week
      </span>
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="size-10 rotate-45 border-2 border-adm-s6 bg-adm-surface" />
        Aurelia Pro gate
      </span>
      <span className="inline-flex items-center gap-6">
        <span aria-hidden="true" className="h-0 w-20 border-t-2 border-dashed border-adm-s2" />
        Worst-case branch
      </span>
    </div>
  )
}

/* ------------------------------------------------------------ Timeline: phone, vertical */

function VerticalTimeline({ onBranch, onPhase, onPro }: { onBranch: (id: string) => void; onPhase: (id: string) => void; onPro: (id: string) => void }) {
  const sched = schedule()
  const ranges = gateRanges()
  return (
    <ol className="flex min-w-0 flex-col lg:hidden" data-roadmap-vertical="" aria-label="Roadmap timeline">
      {PHASES.map((p, i) => {
        const s = sched[i]
        const bars = BARS.filter((b) => b.from < s.end && b.to > s.start && b.from >= s.start - 0.01)
        const branches = BRANCHES.filter((b) => b.gate === p.gate.id)
        return (
          <li key={p.id} className="relative flex min-w-0 flex-col gap-10 border-l-2 border-adm-line pb-20 pl-16 last:pb-0" data-vt-phase={p.id}>
            <span aria-hidden="true" className="absolute top-2 -left-[11px] flex size-20 items-center justify-center rounded-full bg-adm-ink text-[13px] font-semibold text-adm-surface">{p.n}</span>
            <button type="button" onClick={() => onPhase(p.id)} className="flex min-w-0 flex-col gap-2 text-left" aria-label={`Phase ${p.n}, ${p.name}, details`}>
              <span className={EYEBROW}>{`${fmtMonth(s.start)} – ${fmtMonth(s.end)} · ${weeksText(p.weeks)}`}</span>
              <span className={H3}>{`Phase ${p.n} · ${p.name}`}</span>
              <span className={SMALL}>{p.goal}</span>
            </button>
            <ul className="flex min-w-0 flex-col gap-6">
              {bars.map((b) => (
                <li key={b.id} className="flex min-w-0 items-start gap-8 text-[14px] leading-[1.45] text-adm-ink">
                  <LaneDot lane={b.lane} />
                  <span className={`min-w-0 ${b.critical ? 'font-semibold' : ''}`}>
                    {b.label}
                    {b.critical && <span className="ml-6 text-[13px] font-semibold text-adm-accent">critical path</span>}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex min-w-0 items-start gap-8 rounded-12 border border-adm-line bg-adm-surface p-12" data-vt-gate={p.gate.id}>
              <span aria-hidden="true" className="mt-4 size-10 shrink-0 rotate-45 bg-adm-ink" />
              <div className="flex min-w-0 flex-col gap-2">
                <span className="text-[15px] font-semibold text-adm-ink">{p.gate.name}</span>
                <span className="text-[13px] text-adm-muted">{`Weeks ${ranges[i].lo}–${ranges[i].hi} · ${fmtDate(ranges[i].lo)} to ${fmtDate(ranges[i].hi)}`}</span>
              </div>
            </div>
            <button type="button" onClick={() => onPro(p.id)} className="flex min-w-0 items-start gap-8 rounded-12 border border-adm-s6/60 bg-adm-surface p-12 text-left" data-vt-pro-gate={p.id} aria-label={`${proOf(p.id).gate.name}, details`}>
              <span aria-hidden="true" className="mt-4 size-10 shrink-0 rotate-45 border-2 border-adm-s6 bg-adm-surface" />
              <span className="flex min-w-0 flex-col gap-2">
                <span className="text-[15px] font-semibold text-adm-ink">{proOf(p.id).gate.name}</span>
                <span className="text-[13px] leading-[1.45] text-adm-muted">{`Aurelia Pro · ${proOf(p.id).motion}`}</span>
              </span>
            </button>
            {branches.length > 0 && (
              <ul className="ml-12 flex min-w-0 flex-col gap-8 border-l-2 border-dashed border-adm-s2 pl-12">
                {branches.map((b) => (
                  <li key={b.id}>
                    <button type="button" onClick={() => onBranch(b.id)} className="flex w-full min-w-0 flex-col gap-2 rounded-12 border border-adm-line bg-adm-surface p-12 text-left" data-vt-branch={b.id} aria-label={`${b.risk}: ${b.path}, details`}>
                      <span className="inline-flex items-center gap-6 text-[15px] font-semibold text-adm-ink"><GitFork size={14} aria-hidden="true" className="text-adm-serious-ink" />{b.risk}</span>
                      <span className="text-[13px] leading-[1.45] text-adm-muted">If {lower(b.trigger)}</span>
                      <span className="text-[14px] font-semibold leading-[1.45] text-adm-ink-2">→ {b.path}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function TimelineView({ onBranch, onPhase, onPro }: { onBranch: (id: string) => void; onPhase: (id: string) => void; onPro: (id: string) => void }) {
  const g = gateRanges()
  const crit = criticalPath()
  return (
    <>
      <Block id="timeline" eyebrow="The plan at a glance" title="Timeline, gates and worst-case branches" summary={`Each phase is drawn at the middle of its range from ${fmtDate(0)}. Gate 1, the first go / no-go on real people, falls between ${fmtDate(g[1].lo)} and ${fmtDate(g[1].hi)}. The Aurelia Pro lane runs beside the consumer plan with its own gate at each phase end. Tap a phase, a Pro gate or a branch for the detail.`}>
        <Legend />
        <div className="hidden lg:block"><Gantt onBranch={onBranch} onPhase={onPhase} onPro={onPro} /></div>
        <VerticalTimeline onBranch={onBranch} onPhase={onPhase} onPro={onPro} />
      </Block>

      <Block id="critical" eyebrow="Critical path" title={`${crit.length} pieces of work set the pilot date`} summary="A week late on any of these is a week late at the gate. Everything else has slack, so it gives way first when the team is stretched.">
        <ol className="flex min-w-0 flex-col gap-8 lg:flex-row lg:items-stretch" data-critical-path="">
          {crit.map((b, i) => (
            <li key={b.id} className="flex min-w-0 flex-1 items-center gap-8">
              <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-12 border-2 border-adm-accent bg-adm-surface p-12">
                <span className="text-[13px] font-semibold text-adm-muted">{`${laneLabel(b.lane)} · wk ${b.from}–${b.to}`}</span>
                <span className="text-[15px] font-semibold text-adm-ink">{b.label}</span>
              </div>
              {i < crit.length - 1 && <span aria-hidden="true" className="hidden text-[18px] text-adm-accent lg:inline">→</span>}
            </li>
          ))}
        </ol>
        <p className={SMALL}>{`${DEPENDENCIES.length} dependencies link the ${LANES.length} workstreams; the Milestones view lists what each piece waits for.`}</p>
      </Block>

      <Block id="raci" eyebrow="Who owns what" title="Owner role per workstream" summary="Roles, not names: one accountable role per workstream, the people who do the work, who is asked and who is told.">
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2" data-raci="">
          {RACI.map((r) => (
            <div key={r.lane} className={`${CARD} flex flex-col gap-10`}>
              <div className="flex items-center gap-8"><LaneDot lane={r.lane} /><h3 className={H3}>{laneLabel(r.lane)}</h3></div>
              <Facts rows={[{ label: 'Accountable', value: r.accountable }, { label: 'Responsible', value: r.responsible }, { label: 'Consulted', value: r.consulted }, { label: 'Informed', value: r.informed }]} />
            </div>
          ))}
        </div>
      </Block>

      <Block id="decisions" eyebrow="Decisions needed" title={`${DECISIONS.length} decisions for the business owner`} summary="The first three unblock the backend this month; the rest are needed before Gate 0.">
        <ol className="flex min-w-0 flex-col gap-8">
          {DECISIONS.map((d) => (
            <li key={d.id} className={`${CARD} flex flex-col gap-6`} data-decision="">
              <div className="flex flex-wrap items-center gap-8">
                <Chip tone="info">{d.id}</Chip>
                <span className={H3}>{d.question}</span>
                <Chip>{d.by}</Chip>
              </div>
              <span className={SMALL}>Options: {d.options}</span>
              <span className="text-[15px] leading-[1.5] text-adm-ink">We recommend: {d.recommend}</span>
            </li>
          ))}
        </ol>
      </Block>

      <Block id="next" eyebrow="Next two weeks" title="What starts now" summary="Nothing here waits for another model version.">
        <ol className="flex min-w-0 flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
          {NEXT_TWO_WEEKS.map((n) => (
            <li key={n.what} className="flex min-w-0 flex-col gap-2 border-b border-adm-line px-16 py-12 last:border-0 lg:flex-row lg:items-baseline lg:gap-16 lg:px-20" data-next="">
              <span className="w-[96px] shrink-0 text-[14px] font-semibold tabular-nums text-adm-ink-2">{n.when}</span>
              <span className="min-w-0 flex-1 text-[15px] leading-[1.5] text-adm-ink">{n.what}</span>
              <span className="text-[14px] text-adm-muted">{n.owner}</span>
            </li>
          ))}
        </ol>
      </Block>
    </>
  )
}

/* ------------------------------------------------------------ Phases view */

function PhaseCard({ p }: { p: Phase }) {
  const i = PHASES.indexOf(p)
  const s = schedule()[i]
  const g = gateRanges()[i]
  const plan = planOf(p.id)
  return (
    <article className={`${CARD} flex flex-col gap-16`} data-phase-card={p.id} aria-labelledby={`ph-${p.id}`}>
      <header className="flex min-w-0 flex-col gap-6">
        <span className={EYEBROW}>{`Phase ${p.n} · ${fmtMonth(s.start)} – ${fmtMonth(s.end)}`}</span>
        <h3 id={`ph-${p.id}`} className={H2}>{p.name}</h3>
        <p className={BODY}>{p.goal}</p>
        <div className="flex flex-wrap gap-6">
          <Chip>{weeksText(p.weeks)}</Chip>
          <Chip>{moneyRange(plan.budget)}</Chip>
          <Chip>{p.headcount.split(' (')[0]}</Chip>
          <Chip tone="info">{`Readiness ${p.realAtExit[0]}–${p.realAtExit[1]}`}</Chip>
        </div>
      </header>

      <div className="flex min-w-0 flex-col gap-8">
        <Label>Deliverables by workstream</Label>
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
          {LANES.map((l) => (
            <div key={l.id} className="flex min-w-0 flex-col gap-6 rounded-12 border border-adm-line p-12">
              <div className="flex items-start gap-8"><LaneDot lane={l.id} /><span className="text-[15px] font-semibold text-adm-ink">{l.label}</span></div>
              <span className="text-[13px] text-adm-muted">Accountable: {RACI.find((r) => r.lane === l.id)!.accountable}</span>
              <ul className={LIST}>{p.deliverables[l.id].map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8">
          <Label>Exit criteria</Label>
          <ul className={LIST}>{p.exit.map((e) => <li key={e.text}>{e.text}</li>)}</ul>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <Label>{`Gate ${p.n} · weeks ${g.lo}–${g.hi}`}</Label>
          <p className="text-[15px] font-semibold leading-[1.5] text-adm-ink">{p.gate.question}</p>
          <p className={SMALL}><strong className="text-adm-ink">Go:</strong> {p.gate.go}</p>
          <p className={SMALL}><strong className="text-adm-ink">No-go:</strong> {p.gate.noGo}</p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <Label>KPIs at the gate</Label>
        <div className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line" data-gate-kpis="">
          <div className="hidden grid-cols-[1.4fr_1fr_1.4fr] gap-12 bg-adm-hover px-12 py-8 lg:grid">
            <span className={EYEBROW}>KPI</span><span className={EYEBROW}>Target</span><span className={EYEBROW}>Branch below</span>
          </div>
          {plan.gateKpis.map((k) => (
            <div key={k.kpi} className="grid min-w-0 grid-cols-1 gap-2 border-t border-adm-line px-12 py-10 first:border-t-0 lg:grid-cols-[1.4fr_1fr_1.4fr] lg:gap-12 lg:first:border-t">
              <span className="text-[15px] font-semibold text-adm-ink">{k.kpi}</span>
              <span className="text-[14px] tabular-nums text-adm-ink"><span className="text-adm-muted lg:hidden">Target: </span>{k.target}</span>
              <span className="text-[14px] text-adm-ink-2"><span className="text-adm-muted lg:hidden">Branch below: </span>{k.branchBelow}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8">
          <Label>{`Team and hiring · ${p.headcount}`}</Label>
          <ul className="flex min-w-0 flex-col gap-6">
            {plan.hiring.map((h) => (
              <li key={h.role} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-12 gap-y-2 border-b border-adm-line pb-6 last:border-0">
                <span className="min-w-0 text-[14px] font-semibold text-adm-ink">{h.role}</span>
                <span className="text-[13px] text-adm-muted">{`${h.when} · ${h.type}`}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <Label>{`Budget · ${moneyRange(plan.budget)}`}</Label>
          <ul className={LIST}>{plan.budgetSplit.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-8 rounded-12 bg-adm-hover p-12" data-not-do="">
          <Label>What we will not do</Label>
          <ul className={LIST}>{plan.notDo.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
        <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-dashed border-adm-line p-12">
          <Label>Assumptions</Label>
          <ul className={LIST}>{p.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      </div>
    </article>
  )
}

function PhasesView({ onPro, onWireframe }: { onPro: (id: string) => void; onWireframe: () => void }) {
  const total = PHASE_PLANS.reduce<[number, number]>((a, p) => [a[0] + p.budget[0], a[1] + p.budget[1]], [0, 0])
  const toGate1 = [PHASE_PLANS[0].budget[0] + PHASE_PLANS[1].budget[0], PHASE_PLANS[0].budget[1] + PHASE_PLANS[1].budget[1]] as [number, number]
  return (
    <>
    <Block id="phases" eyebrow="Phased roadmap" title="Four phases, four gates" summary={`About ${moneyRange(toGate1)} to reach Gate 1 and ${moneyRange(total)} for all four phases. Every figure is a range; the assumptions are under each phase and at the foot of the Risks view.`}>
      <div className="flex min-w-0 flex-col gap-12">{PHASES.map((p) => <PhaseCard key={p.id} p={p} />)}</div>
    </Block>
    <ProTrackBlock onPro={onPro} onWireframe={onWireframe} />
    </>
  )
}

/* ------------------------------------------------------------ Marketing view */

function MarketingView() {
  const now = useMemo(() => whereWeAre(), [])
  return (
    <>
      <Block id="positioning" eyebrow="Positioning" title="Sleep first, one promise" summary={POSITIONING.statement}>
        <div className={CARD}>
          <Facts rows={[{ label: 'Category', value: POSITIONING.category }, { label: 'Against', value: POSITIONING.against }, { label: 'Proof', value: POSITIONING.proof }, { label: 'Claims rule', value: 'Wellness words only: “helps you wind down”, never “treats insomnia”.' }]} />
        </div>
      </Block>

      <Block id="personas" eyebrow="ICP and personas" title="Who we recruit first" summary={`Drawn from four of the five segments of the persona set (${now.bySegment.map(([s, n]) => `${s} ${n}`).join(' · ')} of ${now.personas.toLocaleString('en-US')}). They describe who we recruit; they are not measured people.`}>
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
          {PERSONAS.map((x) => (
            <div key={x.name} className={`${CARD} flex flex-col gap-6`} data-persona="">
              <div className="flex flex-wrap items-center gap-8">
                <h3 className={H3}>{x.name}</h3>
                <Chip>{x.segment}</Chip>
              </div>
              <p className={SMALL}>{x.who}</p>
              <p className="text-[15px] leading-[1.5] text-adm-ink">{x.why}</p>
              <p className="text-[13px] text-adm-muted">Reach: {x.channel}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block id="gtm" eyebrow="Go-to-market per phase" title="Channels, budget, funnel and tests" summary="Each phase has its own audience, message, channel plan with a budget range, funnel targets, pricing experiments, content themes, launch moments, partnerships and press beats. Marketing spend sits inside the phase budget.">
        <div className="flex min-w-0 flex-col gap-8">
          {GTM.map((g) => {
            const ph = PHASES.find((x) => x.id === g.phase)!
            const m = MARKETING.find((x) => x.phase === g.phase)!
            return (
              <Disclosure key={g.phase} label={`Phase ${ph.n} · ${ph.name}`} hint={`${moneyRange(g.budget)} marketing`} defaultOpen={g.phase === 'p1'}>
                <div className="flex min-w-0 flex-col gap-16" data-gtm={g.phase}>
                  <Facts rows={[{ label: 'Positioning', value: m.positioning }, { label: 'Ideal customer', value: m.icp }, { label: 'Message', value: m.message }, { label: 'Pricing', value: m.pricing }]} />
                  <div className="flex min-w-0 flex-col gap-8">
                    <Label>{`Channel plan · ${moneyRange(g.budget)}`}</Label>
                    <div className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line">
                      {g.channelPlan.map((c) => (
                        <div key={c.channel} className="grid min-w-0 grid-cols-1 gap-2 border-t border-adm-line px-12 py-10 first:border-t-0 lg:grid-cols-[1.4fr_0.6fr_1.4fr] lg:gap-12">
                          <span className="text-[15px] font-semibold text-adm-ink">{c.channel}</span>
                          <span className="text-[14px] tabular-nums text-adm-ink">{c.budget}</span>
                          <span className="text-[14px] text-adm-ink-2">{c.goal}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-col gap-8">
                    <Label>Funnel targets</Label>
                    <div className="grid min-w-0 grid-cols-2 gap-8 lg:grid-cols-3">
                      {m.funnel.map((f) => (
                        <div key={f.metric} className="flex min-w-0 flex-col gap-2 rounded-12 border border-adm-line p-10">
                          <span className="text-[13px] text-adm-ink-2">{f.metric}</span>
                          <span className="text-[15px] font-semibold tabular-nums text-adm-ink">{f.target}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
                    {([
                      ['Pricing experiments', g.pricingExperiments],
                      ['Hypotheses to test', m.hypotheses],
                      ['Content calendar themes', g.contentThemes],
                      ['Launch moments', g.launchMoments],
                      ['Partnerships', g.partnerships],
                      ['Brand and PR', g.brandPr],
                    ] as const).map(([label, items]) => (
                      <div key={label} className="flex min-w-0 flex-col gap-6">
                        <Label>{label}</Label>
                        <ul className={LIST}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
                      </div>
                    ))}
                  </div>
                </div>
              </Disclosure>
            )
          })}
        </div>
      </Block>

      <ProGtmBlock />
    </>
  )
}

/* ------------------------------------------------------------ Risks view */

function BranchCard({ b, onOpen }: { b: Branch; onOpen: (id: string) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16" data-risk-branch={b.id}>
      <button type="button" onClick={() => onOpen(b.id)} className="flex min-w-0 items-center gap-6 text-left text-[16px] font-semibold text-adm-ink hover:underline" aria-label={`${b.risk}, details`}>
        <GitFork size={15} aria-hidden="true" className="shrink-0 text-adm-serious-ink" />
        {b.risk}
      </button>
      <Facts
        rows={[
          { label: 'Trigger metric', value: b.trigger },
          { label: 'Early warning', value: b.earlyWarning },
          { label: 'Contingency', value: b.path },
          { label: 'Owner', value: b.owner },
          { label: 'Time impact', value: b.cost },
          { label: 'Cost impact', value: b.costImpact },
        ]}
      />
      <div className="ml-8 flex min-w-0 flex-col gap-2 border-l-2 border-dashed border-adm-s2 pl-12" data-risk-then="">
        <span className="text-[13px] font-semibold text-adm-muted">If that fails too: {lower(b.then.trigger)}</span>
        <span className="text-[14px] font-semibold text-adm-ink-2">→ {b.then.path}</span>
      </div>
    </div>
  )
}

function RisksView({ onBranch }: { onBranch: (id: string) => void }) {
  return (
    <>
      <Block id="tree" eyebrow="Decision tree" title="Worst cases at every gate" summary="Each gate forks into its worst cases. Each has the number that triggers it, the signal we watch weekly before that, the contingency, what it costs in time and money, the role that owns it, and the next fork if the contingency fails too.">
        <ol className="flex min-w-0 flex-col gap-16" data-risk-tree="">
          {PHASES.map((p, i) => (
            <li key={p.id} className="flex min-w-0 flex-col gap-8">
              <div className="flex min-w-0 items-center gap-8">
                <span aria-hidden="true" className="size-12 shrink-0 rotate-45 bg-adm-ink" />
                <h3 className={H3}>{p.gate.name}</h3>
                <span className="text-[13px] text-adm-muted">{`weeks ${gateRanges()[i].lo}–${gateRanges()[i].hi}`}</span>
              </div>
              <div className="ml-4 flex min-w-0 flex-col gap-8 border-l-2 border-adm-line pl-12 lg:ml-6 lg:pl-20">
                {BRANCHES.filter((b) => b.gate === p.gate.id).map((b) => <BranchCard key={b.id} b={b} onOpen={onBranch} />)}
              </div>
            </li>
          ))}
        </ol>
      </Block>

      <ProRisksBlock />

      <Block id="register" eyebrow="Risk register" title="What could break the plan" summary="The two highest risks are the backend estimate and the quality of generated chapters; both are watched weekly from the first week.">
        <ul className="flex min-w-0 flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface">
          {RISKS.map((r) => (
            <li key={r.risk} className="flex min-w-0 flex-col gap-6 border-b border-adm-line px-16 py-12 last:border-0 lg:px-20" data-risk="">
              <div className="flex flex-wrap items-center gap-6">
                <span className="text-[15px] font-semibold text-adm-ink">{r.risk}</span>
                <Chip tone={r.likelihood === 'High' ? 'warning' : 'neutral'}>{`Likelihood ${r.likelihood.toLowerCase()}`}</Chip>
                <Chip tone={r.impact === 'High' ? 'accent' : 'neutral'}>{`Impact ${r.impact.toLowerCase()}`}</Chip>
              </div>
              <span className={SMALL}><strong className="text-adm-ink">Trigger:</strong> {r.trigger}</span>
              <span className={SMALL}><strong className="text-adm-ink">Contingency:</strong> {r.mitigation}</span>
              <span className="text-[13px] text-adm-muted">Owner: {r.owner}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="assumptions" eyebrow="Assumptions" title="What every date and number rests on">
        <ul className={`${CARD} ${LIST} pl-36 lg:pl-40`} data-assumptions="">{ASSUMPTIONS.map((a) => <li key={a}>{a}</li>)}</ul>
      </Block>
    </>
  )
}

/* ------------------------------------------------------------ Milestones view */

function MilestonesView() {
  const rows = milestones()
  return (
    <Block id="milestones" eyebrow="Month by month" title="What ships, and what it waits for" summary="A piece of work ships in the month its bar ends on the timeline (the middle of each range). Critical-path items are marked; “Blocked by” names what must land first.">
      <ol className="flex min-w-0 flex-col overflow-hidden rounded-16 border border-adm-line bg-adm-surface" data-milestones="">
        {rows.map((r) => (
          <li key={r.month} className="grid min-w-0 grid-cols-1 gap-8 border-b border-adm-line px-16 py-12 last:border-0 lg:grid-cols-[120px_1fr] lg:gap-20 lg:px-20" data-month={r.month}>
            <span className="text-[15px] font-semibold tabular-nums text-adm-ink">{r.month}</span>
            <div className="flex min-w-0 flex-col gap-8">
              {r.gates.map((g) => (
                <div key={g} className="flex min-w-0 items-center gap-8 rounded-8 bg-adm-hover px-10 py-6">
                  <span aria-hidden="true" className="size-10 shrink-0 rotate-45 bg-adm-ink" />
                  <span className="min-w-0 text-[14px] font-semibold text-adm-ink">{g}</span>
                </div>
              ))}
              {r.ships.map((s) => (
                <div key={s.id} className="flex min-w-0 items-start gap-8" data-ship={s.id}>
                  <LaneDot lane={s.lane} />
                  <div className="flex min-w-0 flex-col gap-2">
                    <span className="text-[15px] leading-[1.4] text-adm-ink">
                      <span className={s.critical ? 'font-semibold' : ''}>{s.label}</span>
                      {s.critical && <span className="ml-6 text-[13px] font-semibold text-adm-accent">critical path</span>}
                    </span>
                    <span className="text-[13px] text-adm-muted">{laneLabel(s.lane)}{s.blockedBy.length ? ` · Blocked by ${s.blockedBy.join(', ')}` : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Block>
  )
}

/* ------------------------------------------------------------ Metrics view */

function MetricsView() {
  return (
    <Block id="metrics" eyebrow="Targets per phase" title="Activation, retention, NPS, paid share and readiness" summary="Funnel targets are the Business funnel’s own; NPS and the sleep outcome are our judgement. Before the pilot nothing is measured on strangers, so Phase 0 reads “internal only”. Each is a target, not a forecast.">
      <div className="hidden min-w-0 overflow-hidden rounded-16 border border-adm-line bg-adm-surface lg:block">
        <table className="w-full text-left" data-metrics-table="">
          <thead className="bg-adm-hover">
            <tr>
              <th scope="col" className={`${EYEBROW} px-16 py-10`}>Metric</th>
              {PHASES.map((p) => <th key={p.id} scope="col" className={`${EYEBROW} px-16 py-10`}>{`Phase ${p.n} · ${p.name}`}</th>)}
            </tr>
          </thead>
          <tbody>
            {PHASE_METRICS.map((m) => (
              <tr key={m.id} className="border-t border-adm-line">
                <th scope="row" className="px-16 py-10 text-[15px] font-semibold text-adm-ink">{m.label}</th>
                {PHASES.map((p) => <td key={p.id} className="px-16 py-10 text-[14px] tabular-nums text-adm-ink">{m.values[p.id]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex min-w-0 flex-col gap-8 lg:hidden" data-metrics-cards="">
        {PHASES.map((p) => (
          <div key={p.id} className={`${CARD} flex flex-col gap-10`}>
            <h3 className={H3}>{`Phase ${p.n} · ${p.name}`}</h3>
            <Facts rows={PHASE_METRICS.map((m) => ({ label: m.label, value: m.values[p.id] }))} />
          </div>
        ))}
      </div>
      <ProMetrics />
    </Block>
  )
}

/* ------------------------------------------------------------ Drawers */

function PhaseBody({ p }: { p: Phase }) {
  const s = schedule().find((x) => x.id === p.id)!
  const g = gateRanges().find((x) => x.id === p.gate.id)!
  const plan = planOf(p.id)
  return (
    <div className="flex flex-col gap-16">
      <p className={BODY}>{p.goal}</p>
      <Facts
        rows={[
          { label: 'Duration', value: `${weeksText(p.weeks)}; middle of the range ${fmtDate(s.start)} to ${fmtDate(s.end)}` },
          { label: 'Gate', value: `${p.gate.name}, between ${fmtDate(g.lo)} and ${fmtDate(g.hi)}` },
          { label: 'Budget', value: moneyRange(plan.budget) },
          { label: 'Team (assumption)', value: p.headcount },
          { label: 'Go', value: p.gate.go },
          { label: 'No-go', value: p.gate.noGo },
        ]}
      />
      {LANES.map((l) => (
        <div key={l.id} className="flex flex-col gap-6">
          <Label>{l.label}</Label>
          <ul className={LIST}>{p.deliverables[l.id].map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      ))}
      <div className="flex flex-col gap-6">
        <Label>What we will not do</Label>
        <ul className={LIST}>{plan.notDo.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>
    </div>
  )
}

function BranchBody({ b }: { b: Branch }) {
  return (
    <div className="flex flex-col gap-16">
      <Facts
        rows={[
          { label: 'At', value: PHASES[gateIndex(b.gate)].gate.name },
          { label: 'Owner', value: b.owner },
          { label: 'Trigger metric', value: b.trigger },
          { label: 'Early warning', value: b.earlyWarning },
          { label: 'Contingency path', value: b.path },
          { label: 'Time impact', value: b.cost },
          { label: 'Cost impact', value: b.costImpact },
          { label: 'If that fails too', value: `${b.then.trigger} → ${b.then.path}` },
        ]}
      />
      <div className="flex flex-col gap-6">
        <Label>What we would do</Label>
        <p className={BODY}>{b.detail}</p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Aurelia Pro (corporate) */

const proTotal = PRO_TRACK.reduce<[number, number]>((a, t) => [a[0] + t.budget[0], a[1] + t.budget[1]], [0, 0])

function KpiRows({ rows }: { rows: { kpi: string; target: string; branchBelow: string }[] }) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line" data-pro-kpis="">
      <div className="hidden grid-cols-[1.4fr_1fr_1.4fr] gap-12 bg-adm-hover px-12 py-8 lg:grid">
        <span className={EYEBROW}>KPI</span><span className={EYEBROW}>Target</span><span className={EYEBROW}>Branch below</span>
      </div>
      {rows.map((k) => (
        <div key={k.kpi} className="grid min-w-0 grid-cols-1 gap-2 border-t border-adm-line px-12 py-10 first:border-t-0 lg:grid-cols-[1.4fr_1fr_1.4fr] lg:gap-12 lg:first:border-t">
          <span className="text-[15px] font-semibold text-adm-ink">{k.kpi}</span>
          <span className="text-[14px] tabular-nums text-adm-ink"><span className="text-adm-muted lg:hidden">Target: </span>{k.target}</span>
          <span className="text-[14px] text-adm-ink-2"><span className="text-adm-muted lg:hidden">Branch below: </span>{k.branchBelow}</span>
        </div>
      ))}
    </div>
  )
}

function ProTrackBlock({ onPro, onWireframe }: { onPro: (id: string) => void; onWireframe: () => void }) {
  return (
    <Block id="pro" eyebrow="Aurelia Pro (corporate)" title="Corporate wellness, a planned track" summary={`Team plans for employers, sold to HR and People leads, built on the consumer engine. Design partners first, then paid pilots, then contracts. About ${moneyRange(proTotal)} across the four phases, inside the phase budgets. HR only ever sees aggregate, anonymous figures.`}>
      <div className="flex min-w-0 flex-col gap-12" data-pro-track="">
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-4">
          {PRO_TRACK.map((t) => {
            const ph = PHASES.find((x) => x.id === t.phase)!
            return (
              <button key={t.phase} type="button" onClick={() => onPro(t.phase)} className={`${CARD} flex flex-col gap-8 text-left hover:bg-adm-hover`} data-pro-phase={t.phase} aria-label={`Aurelia Pro, phase ${ph.n}, details`}>
                <span className={EYEBROW}>{`Phase ${ph.n} · ${ph.name}`}</span>
                <span className="text-[16px] font-semibold leading-[1.35] text-adm-ink">{t.gate.name.replace(/^Pro gate \d · /, '')}</span>
                <span className={SMALL}>{t.headline}</span>
                <span className="mt-auto flex flex-wrap gap-6"><Chip>{moneyRange(t.budget)}</Chip><Chip tone="info">{`${t.gate.kpis.length} gate KPIs`}</Chip></span>
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <button type="button" onClick={onWireframe} className="inline-flex h-36 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-[14px] font-semibold text-adm-ink hover:bg-adm-hover" data-pro-wireframe-open="">
            <LayoutDashboard size={16} aria-hidden="true" /> HR dashboard mock plan
          </button>
          <span className="text-[13px] text-adm-muted">A wireframe of what an HR lead would see: aggregate only, groups under 10 hidden.</span>
        </div>
        <Disclosure label="What competitors sell to employers" hint={`${PRO_COMPETITORS.length} offers, public estimates`}>
          <div className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line" data-pro-competitors="">
            {PRO_COMPETITORS.map((c) => (
              <div key={c.name} className="grid min-w-0 grid-cols-1 gap-2 border-t border-adm-line px-12 py-10 first:border-t-0 lg:grid-cols-[0.8fr_1.4fr_1.4fr] lg:gap-12">
                <a href={c.url} target="_blank" rel="noreferrer" className="text-[15px] font-semibold text-adm-ink underline decoration-adm-line underline-offset-2">{c.name}</a>
                <span className="text-[14px] text-adm-ink-2">{c.offer}</span>
                <span className="text-[14px] text-adm-ink">{c.price}</span>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[13px] text-adm-muted">No vendor publishes a list price; figures are procurement-platform and review-site estimates, linked per row.</p>
        </Disclosure>
      </div>
    </Block>
  )
}

function ProBody({ t, onWireframe }: { t: ProPhase; onWireframe: () => void }) {
  const branches = PRO_BRANCHES.filter((b) => b.gate.includes(String(PHASES.find((x) => x.id === t.phase)!.n)))
  return (
    <div className="flex flex-col gap-16" data-pro-body={t.phase}>
      <p className={BODY}>{t.headline}</p>
      <Facts
        rows={[
          { label: 'Company size', value: t.icp.size },
          { label: 'Buyer', value: t.icp.buyer },
          { label: 'Industries', value: t.icp.industries },
          { label: 'Sales motion', value: t.motion },
          { label: 'Team', value: t.team },
          { label: 'Pro budget', value: `${moneyRange(t.budget)}, inside the phase budget` },
        ]}
      />
      <div className="flex flex-col gap-6"><Label>What Pro offers</Label><ul className={LIST}>{t.offer.map((o) => <li key={o}>{o}</li>)}</ul></div>
      <div className="flex flex-col gap-6"><Label>Pricing hypotheses</Label><ul className={LIST}>{t.pricing.map((o) => <li key={o}>{o}</li>)}</ul></div>
      <div className="flex flex-col gap-8"><Label>{t.gate.name}</Label><KpiRows rows={t.gate.kpis} /></div>
      <div className="flex flex-col gap-6"><Label>Depends on</Label><ul className={LIST}>{t.dependencies.map((o) => <li key={o}>{o}</li>)}</ul></div>
      {branches.length > 0 && (
        <div className="flex flex-col gap-6">
          <Label>Worst cases at this gate</Label>
          <ul className={LIST}>{branches.map((b) => <li key={b.id}><strong className="text-adm-ink">{b.risk}:</strong> if {lower(b.trigger)} → {lower(b.contingency)}</li>)}</ul>
        </div>
      )}
      <button type="button" onClick={onWireframe} className="inline-flex h-36 w-fit items-center gap-6 rounded-8 border border-adm-line px-12 text-[14px] font-semibold text-adm-ink hover:bg-adm-hover">
        <LayoutDashboard size={16} aria-hidden="true" /> See the HR dashboard mock plan
      </button>
    </div>
  )
}

function ProGtmBlock() {
  return (
    <Block id="gtm-b2b" eyebrow="Aurelia Pro go-to-market" title="B2B: HR leads, design partners, LinkedIn" summary="Founder-led sales to HR and People leads first, through warm introductions, HR communities and LinkedIn; the design partners become the case study; brokers and benefit platforms come once contracts renew. Spend sits inside the phase budget.">
      <div className="flex min-w-0 flex-col gap-8" data-gtm-b2b="">
        {PRO_GTM.map((g) => {
          const ph = PHASES.find((x) => x.id === g.phase)!
          const t = proOf(g.phase)
          return (
            <Disclosure key={g.phase} label={`Phase ${ph.n} · ${ph.name}`} hint={`${moneyRange(g.budget)} B2B marketing`} defaultOpen={g.phase === 'p0'}>
              <div className="flex min-w-0 flex-col gap-16" data-gtm-b2b-phase={g.phase}>
                <Facts rows={[{ label: 'Ideal customer', value: `${t.icp.size}; ${lower(t.icp.industries)}` }, { label: 'Buyer', value: t.icp.buyer }, { label: 'Design partners', value: g.partners }, { label: 'Sales motion', value: t.motion }]} />
                <div className="flex min-w-0 flex-col gap-8">
                  <Label>{`Channels · ${moneyRange(g.budget)}`}</Label>
                  <div className="flex min-w-0 flex-col overflow-hidden rounded-12 border border-adm-line">
                    {g.channels.map((c) => (
                      <div key={c.channel} className="grid min-w-0 grid-cols-1 gap-2 border-t border-adm-line px-12 py-10 first:border-t-0 lg:grid-cols-[1.4fr_0.6fr_1.4fr] lg:gap-12">
                        <span className="text-[15px] font-semibold text-adm-ink">{c.channel}</span>
                        <span className="text-[14px] tabular-nums text-adm-ink">{c.budget}</span>
                        <span className="text-[14px] text-adm-ink-2">{c.goal}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid min-w-0 grid-cols-1 gap-16 lg:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-6"><Label>Content</Label><ul className={LIST}>{g.content.map((c) => <li key={c}>{c}</li>)}</ul></div>
                  <div className="flex min-w-0 flex-col gap-6"><Label>Pricing</Label><ul className={LIST}>{t.pricing.map((c) => <li key={c}>{c}</li>)}</ul></div>
                </div>
              </div>
            </Disclosure>
          )
        })}
      </div>
    </Block>
  )
}

function ProRisksBlock() {
  return (
    <Block id="pro-risks" eyebrow="Aurelia Pro worst cases" title="Where the corporate track can fail" summary="Three worst cases for Pro, each with the number that triggers it, the signal before it and the contingency. None of them stops the consumer plan.">
      <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-3" data-pro-risks="">
        {PRO_BRANCHES.map((b) => (
          <div key={b.id} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-12 lg:p-16" data-pro-risk={b.id}>
            <span className="inline-flex items-center gap-6 text-[16px] font-semibold text-adm-ink"><GitFork size={15} aria-hidden="true" className="shrink-0 text-adm-serious-ink" />{b.risk}</span>
            <span className="text-[13px] text-adm-muted">{b.gate}</span>
            <dl className="flex min-w-0 flex-col gap-8">
              {([['Trigger', b.trigger], ['Early warning', b.earlyWarning], ['Contingency', b.contingency], ['Owner', b.owner], ['Impact', b.impact]] as const).map(([k, v]) => (
                <div key={k} className="flex min-w-0 flex-col gap-2"><dt className={EYEBROW}>{k}</dt><dd className="text-[14px] leading-[1.5] text-adm-ink">{v}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Block>
  )
}

function ProMetrics() {
  return (
    <div className="flex min-w-0 flex-col gap-8" data-pro-metrics="">
      <h3 className={H3}>Aurelia Pro (B2B)</h3>
      <p className={SMALL}>Seat and buying targets per phase, from the product goals. Counted per seat and per company; HR never sees a person.</p>
      <div className="hidden min-w-0 overflow-hidden rounded-16 border border-adm-line bg-adm-surface lg:block">
        <table className="w-full text-left">
          <thead className="bg-adm-hover">
            <tr>
              <th scope="col" className={`${EYEBROW} px-16 py-10`}>Metric</th>
              {PHASES.map((p) => <th key={p.id} scope="col" className={`${EYEBROW} px-16 py-10`}>{`Phase ${p.n}`}</th>)}
            </tr>
          </thead>
          <tbody>
            {PRO_METRICS.map((m) => (
              <tr key={m.id} className="border-t border-adm-line">
                <th scope="row" className="px-16 py-10 text-[15px] font-semibold text-adm-ink">{m.label}</th>
                {PHASES.map((p) => <td key={p.id} className="px-16 py-10 text-[14px] tabular-nums text-adm-ink">{m.values[p.id]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex min-w-0 flex-col gap-8 lg:hidden">
        {PHASES.map((p) => (
          <div key={p.id} className={`${CARD} flex flex-col gap-10`}>
            <h4 className="text-[15px] font-semibold text-adm-ink">{`Pro · Phase ${p.n} · ${p.name}`}</h4>
            <Facts rows={PRO_METRICS.map((m) => ({ label: m.label, value: m.values[p.id] }))} />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ Page */

const isView = (v: string | null): v is ViewId => VIEWS.some((x) => x.id === v)

export function RoadmapPage() {
  const now = useMemo(() => whereWeAre(), [])
  const [params, setParams] = useSearchParams()
  const raw = params.get('view')
  const view: ViewId = isView(raw) ? raw : 'timeline'
  const setView = (v: ViewId) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('view', v)
        return next
      },
      { replace: true },
    )
  const [phase, setPhase] = useState<string | null>(null)
  const [branch, setBranch] = useState<string | null>(null)
  const [pro, setPro] = useState<string | null>(null)
  const [wire, setWire] = useState(false)
  const pp = PRO_TRACK.find((x) => x.phase === pro)
  const p = PHASES.find((x) => x.id === phase)
  const b = BRANCHES.find((x) => x.id === branch)

  return (
    <ReadPage>
      <ReadHeader
        title="Roadmap"
        purpose="From a designed prototype to a product real people use and pay for: four phases, each ending in a go / no-go gate, with a worst-case branch at every gate, and Aurelia Pro, the corporate wellness track, planned beside them. Every duration, budget and target is a range with its assumption stated."
        meta={<><Chip tone="info">Proposal</Chip><RouteVersionTag /></>}
      />

      <div className="flex min-w-0 flex-col gap-12" data-roadmap-today="">
        <div className="flex min-w-0 flex-col gap-4">
          <span className={EYEBROW}>Where we are today</span>
          <p className={`${BODY} max-w-[72ch]`}>{`Real-market readiness is ${now.real} of 100 against ${now.built} for the design. Aurelia is a ${now.stage.toLowerCase()}: no backend, no connected supplier, no real user and no safety floor yet.${now.next ? ` ${now.next} needs a real score of ${now.pilotRealAt}.` : ''}`}</p>
        </div>
        <KeyFacts>
          <KeyFact value={`${now.real} / 100`} label="Real-market readiness" note={`Design ${now.built} / 100`} />
          <KeyFact value={now.world.realUsers} label="Real users" note={`${now.world.interviews} interviews held`} />
          <KeyFact value={now.world.suppliersConnected} label="Suppliers connected" note={`${now.world.sessionsGenerated} sessions generated`} />
          <KeyFact value={`${now.world.safetyPiecesLive} of ${now.world.safetyPiecesNeeded}`} label="Safety pieces live" note={`Backend ${now.world.backendHoursBuilt} of ~${now.world.backendHoursPlanned} hours`} />
        </KeyFacts>
        <p className="rounded-12 border border-adm-s4/50 bg-adm-s4/10 px-12 py-10 text-[14px] leading-[1.5] text-adm-ink" data-backend-note="">
          <strong>Not yet read:</strong> the business owner’s Backend API Plan v2 (Pilot). Only its 200-hour figure has reached us, so every backend date here is a range around that figure and moves once the plan is read.
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-24">
        <ViewSwitcher view={view} onChange={setView} />
        <div id="roadmap-view" role="tabpanel" aria-label={VIEWS.find((v) => v.id === view)!.label} className="flex min-w-0 flex-col gap-32 lg:gap-40" data-view={view}>
          {view === 'timeline' && <TimelineView onBranch={setBranch} onPhase={setPhase} onPro={setPro} />}
          {view === 'phases' && <PhasesView onPro={setPro} onWireframe={() => setWire(true)} />}
          {view === 'marketing' && <MarketingView />}
          {view === 'risks' && <RisksView onBranch={setBranch} />}
          {view === 'milestones' && <MilestonesView />}
          {view === 'metrics' && <MetricsView />}
        </div>
      </div>

      <DetailDrawer open={!!p} title={p ? `Phase ${p.n} · ${p.name}` : ''} kicker="Phase" icon={<MapIcon size={18} />} onClose={() => setPhase(null)}>
        {p && <PhaseBody p={p} />}
      </DetailDrawer>
      <DetailDrawer open={!!b} title={b?.risk ?? ''} kicker="Worst-case branch" icon={<GitFork size={18} />} onClose={() => setBranch(null)}>
        {b && <BranchBody b={b} />}
      </DetailDrawer>
      <DetailDrawer open={!!pp} title={pp ? `Aurelia Pro · Phase ${PHASES.find((x) => x.id === pp.phase)!.n}` : ''} kicker="Corporate wellness track" icon={<Briefcase size={18} />} onClose={() => setPro(null)}>
        {pp && <ProBody t={pp} onWireframe={() => { setPro(null); setWire(true) }} />}
      </DetailDrawer>
      <DetailDrawer open={wire} title="HR admin dashboard" kicker="Aurelia Pro · mock plan" icon={<LayoutDashboard size={18} />} onClose={() => setWire(false)}>
        {wire && <ProDashboardWireframe />}
      </DetailDrawer>
    </ReadPage>
  )
}
