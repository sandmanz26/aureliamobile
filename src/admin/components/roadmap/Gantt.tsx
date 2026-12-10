import { BARS, BRANCHES, HORIZON_WEEKS, LANES, PHASES, PRO_TRACK, blockedBy, criticalPath, gateRanges, monthLabel, schedule, weekDate, type LaneId } from '../../data/roadmap'
import { LANE_COLOR, lower, moneyRange, planOf, weeksText } from './format'

/** The desktop Gantt of the Roadmap, also drawn in the printable report. Clicks are optional. */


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

export function Gantt({ onBranch, onPhase, onPro }: { onBranch?: (id: string) => void; onPhase?: (id: string) => void; onPro?: (id: string) => void }) {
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
            <g key={p.id} role="button" tabIndex={0} aria-label={`Phase ${p.n}, ${p.name}, details`} onClick={() => onPhase?.(p.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPhase?.(p.id)} className="cursor-pointer focus:outline-none" data-tl-phase={p.id}>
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
            <g key={t.phase} role="button" tabIndex={0} aria-label={`${t.gate.name}, details`} onClick={() => onPro?.(t.phase)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPro?.(t.phase)} className="cursor-pointer focus:outline-none" data-tl-pro-gate={t.phase}>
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
          const flip = beyond || gx + 190 > W
          return (
            <g key={g.phase.gate.id} data-tl-gate={g.phase.gate.id}>
              <line x1={x(g.range.lo)} x2={x(g.range.hi)} y1={lanesBottom + 14} y2={lanesBottom + 14} stroke="var(--color-adm-ink-2)" strokeWidth={2} />
              <line x1={x(g.range.lo)} x2={x(g.range.lo)} y1={lanesBottom + 9} y2={lanesBottom + 19} stroke="var(--color-adm-ink-2)" strokeWidth={2} />
              {!beyond && <line x1={x(g.range.hi)} x2={x(g.range.hi)} y1={lanesBottom + 9} y2={lanesBottom + 19} stroke="var(--color-adm-ink-2)" strokeWidth={2} />}
              <rect x={gx - 8} y={lanesBottom + 6} width={16} height={16} transform={`rotate(45 ${gx} ${lanesBottom + 14})`} fill="var(--color-adm-ink)" />
              <text x={flip ? gx - 14 : gx + 14} y={lanesBottom + 34} fontSize={13} fontWeight={600} textAnchor={flip ? 'end' : 'start'} fill="var(--color-adm-ink)">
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
                  <g key={b.id} role="button" tabIndex={0} aria-label={`${b.risk}: ${b.path}, details`} onClick={() => onBranch?.(b.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onBranch?.(b.id)} className="cursor-pointer focus:outline-none" data-tl-branch={b.id}>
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
