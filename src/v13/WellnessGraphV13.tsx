import { useId, useState } from 'react'

export interface GraphPoint {
  label: string
  value: number
  note: string
  future?: boolean
}

/** Smooth Catmull-Rom → cubic-Bezier SVG path builder with subtle tension so curves never overshoot. */
function organicSpline(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]
    const cp1x = p1.x + (p2.x - p0.x) / 6.5
    const cp1y = p1.y + (p2.y - p0.y) / 6.5
    const cp2x = p2.x - (p3.x - p1.x) / 6.5
    const cp2y = p2.y - (p3.y - p1.y) / 6.5
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  return d
}

/**
 * Expressive, interactive spline chart for Design v13 Overview & Journey.
 *
 * Features:
 * - Realistic undulating human trajectory with horizontal reference guide lines
 * - Feathered vertical + horizontal alpha fade under the active curve (zero harsh cutoff)
 * - Brand gradient stroke (`#FF9426 -> #FFE682` for upward/steady, warm terracotta `#E06B38 -> #F4B07A` for dips)
 * - Tappable nodes revealing per-day / per-chapter notes and deltas
 */
export function WellnessGraphV13({
  points,
  tone,
  mood = 'up',
  compact = false,
  scaleNote = '0–100 comfort scale · tap any point to inspect',
}: {
  points: readonly GraphPoint[]
  tone: 'dark' | 'light'
  mood?: 'up' | 'dip'
  compact?: boolean
  scaleNote?: string
}) {
  const uid = useId().replace(/:/g, '')
  const activePoints = points.filter((p) => !p.future)
  const latestIdx = Math.max(activePoints.length - 1, 0)
  const [selectedIdx, setSelectedIdx] = useState<number>(latestIdx)
  const safeSelected = Math.min(selectedIdx, latestIdx)

  const W = 320
  const H = compact ? 96 : 114
  const padL = 10
  const padR = 26
  const padT = 14
  const padB = 22

  const values = points.map((p) => p.value)
  const rawMin = Math.min(...values)
  const rawMax = Math.max(...values)
  const minVal = Math.max(0, Math.floor((rawMin - 8) / 5) * 5)
  const maxVal = Math.min(100, Math.ceil((rawMax + 8) / 5) * 5)
  const span = Math.max(maxVal - minVal, 15)
  const midVal = Math.round((minVal + maxVal) / 2)

  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const lastIdx = Math.max(points.length - 1, 1)

  const coords = points.map((p, idx) => ({
    ...p,
    idx,
    x: padL + (idx / lastIdx) * plotW,
    y: padT + plotH - ((p.value - minVal) / span) * plotH,
  }))

  const activeCoords = coords.filter((c) => !c.future)
  const futureCoords = coords.slice(Math.max(activeCoords.length - 1, 0))
  const activeCurve = organicSpline(activeCoords)
  const futureCurve = futureCoords.length > 1 ? organicSpline(futureCoords) : ''
  const lastActive = activeCoords[activeCoords.length - 1] ?? coords[0]
  const firstActive = activeCoords[0] ?? coords[0]
  const baselineY = padT + plotH

  const areaPath =
    activeCoords.length > 1
      ? `${activeCurve} L${lastActive.x.toFixed(1)},${baselineY.toFixed(1)} L${firstActive.x.toFixed(1)},${baselineY.toFixed(1)} Z`
      : ''

  const selected = activeCoords[safeSelected] ?? lastActive
  const deltaFromStart = selected ? Math.round(selected.value - firstActive.value) : 0
  const dark = tone === 'dark'
  const dip = mood === 'dip'

  const strokeStart = dip ? '#D96432' : '#FF881B'
  const strokeEnd = dip ? '#F5B582' : '#FFE07A'
  const dotFill = dip ? (dark ? '#F7B787' : '#C95A2B') : dark ? '#FFE58A' : '#D68908'
  const haloFill = dip ? 'rgba(232,122,69,0.28)' : dark ? 'rgba(255,190,78,0.28)' : 'rgba(232,155,34,0.22)'

  const guides = [maxVal, midVal, minVal].map((val) => ({
    val,
    y: padT + plotH - ((val - minVal) / span) * plotH,
  }))

  return (
    <div data-v13-graph="" data-graph-mood={mood} className="flex flex-col gap-10">
      {/* Contextual interactive point readout — 2-tier layout so large deltas (+10,000 pts) never collide with notes */}
      <div className="flex flex-col gap-5 text-[12px]">
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
          <div className="flex items-center gap-7">
            <span
              aria-hidden="true"
              className="size-7 shrink-0 rounded-full"
              style={{ background: `linear-gradient(135deg, ${strokeStart}, ${strokeEnd})` }}
            />
            <span className={`font-medium ${dark ? 'text-[#FFFDF8]' : 'text-[#231910]'}`}>
              {selected.label}
            </span>
            <span className={`font-semibold tabular-nums ${dark ? 'text-[#FFFDF8]' : 'text-[#231910]'}`}>
              {Math.round(selected.value)}
              <span className={`font-normal ${dark ? 'text-white/50' : 'text-[#8A7C6D]'}`}>/100</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span
              data-v13-graph-delta=""
              className={`inline-flex items-center rounded-full px-10 py-3 text-[11px] font-semibold tabular-nums leading-[14px] ${
                deltaFromStart < 0
                  ? dark
                    ? 'bg-[#E06B38]/24 text-[#F9C095]'
                    : 'bg-[#FBEAE2] text-[#A84820]'
                  : dark
                    ? 'bg-[#F5B73B]/20 text-[#FFE58A]'
                    : 'bg-[#FFF2D6] text-[#8A5A1E]'
              }`}
            >
              {deltaFromStart > 0
                ? `+${deltaFromStart.toLocaleString()} pts`
                : deltaFromStart === 0
                  ? 'Starting baseline'
                  : `${deltaFromStart.toLocaleString()} pts`}
            </span>
            {deltaFromStart !== 0 && (
              <span className={`text-[11px] font-medium ${dark ? 'text-white/55' : 'text-[#7A6B5C]'}`}>
                vs {firstActive.label}
              </span>
            )}
          </div>
        </div>

        <p className={`pl-14 text-[12px] leading-[17px] ${dark ? 'text-white/68' : 'text-[#6B5A49]'}`}>
          {selected.note}
        </p>
      </div>

      {/* Expressive interactive SVG spline */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`w-full overflow-visible ${compact ? 'h-[98px]' : 'h-[116px]'}`}
        role="img"
        aria-label={`Wellness curve from ${firstActive.label} (${Math.round(firstActive.value)}) to ${lastActive.label} (${Math.round(lastActive.value)})`}
      >
        <defs>
          <linearGradient id={`stroke-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={strokeStart} />
            <stop offset="100%" stopColor={strokeEnd} />
          </linearGradient>
          <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeStart} stopOpacity={dark ? '0.32' : '0.22'} />
            <stop offset="68%" stopColor={strokeEnd} stopOpacity={dark ? '0.07' : '0.05'} />
            <stop offset="100%" stopColor={strokeEnd} stopOpacity="0" />
          </linearGradient>
          {/* Soft horizontal feather mask so the area never drops off with a hard vertical cliff */}
          <linearGradient id={`fade-x-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="white" stopOpacity="0.65" />
            <stop offset="86%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0.18" />
          </linearGradient>
          <mask id={`mask-${uid}`}>
            <rect x={firstActive.x} y={0} width={Math.max(lastActive.x - firstActive.x + 2, 1)} height={H} fill={`url(#fade-x-${uid})`} />
          </mask>
        </defs>

        {/* Subtle horizontal reference hairlines & scale markers */}
        {guides.map((g) => (
          <g key={g.val}>
            <line
              x1={padL}
              y1={g.y}
              x2={W - padR}
              y2={g.y}
              stroke={dark ? 'rgba(255,248,235,0.1)' : 'rgba(60,36,5,0.08)'}
              strokeWidth="1"
              strokeDasharray="2 4"
            />
            <text
              x={W - padR + 6}
              y={g.y + 3}
              fontSize="9"
              fill={dark ? 'rgba(255,248,235,0.42)' : 'rgba(110,92,74,0.58)'}
              className="tabular-nums"
            >
              {g.val}
            </text>
          </g>
        ))}

        {/* Feathered area fill under completed spline */}
        {areaPath && <path d={areaPath} fill={`url(#area-${uid})`} mask={`url(#mask-${uid})`} />}

        {/* Dashed future trajectory toward goal */}
        {futureCurve && (
          <path
            d={futureCurve}
            fill="none"
            stroke={dark ? 'rgba(255,248,235,0.26)' : 'rgba(60,36,5,0.2)'}
            strokeWidth="1.8"
            strokeDasharray="4 5"
            strokeLinecap="round"
          />
        )}

        {/* Active smooth brand-gradient spline */}
        <path
          d={activeCurve}
          pathLength={1}
          fill="none"
          stroke={`url(#stroke-${uid})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="u-draw-curve"
        />

        {/* Selected vertical guide drop line */}
        <line
          x1={selected.x}
          y1={selected.y + 6}
          x2={selected.x}
          y2={baselineY}
          stroke={dark ? 'rgba(255,229,138,0.28)' : 'rgba(154,91,12,0.22)'}
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        {/* Interactive nodes & X-axis labels */}
        {coords.map((pt) => {
          const isSelected = !pt.future && pt.idx === safeSelected
          const isFuture = Boolean(pt.future)
          return (
            <g key={`${pt.label}-${pt.idx}`}>
              {isSelected && <circle cx={pt.x} cy={pt.y} r="10" fill={haloFill} className="u-beacon" />}
              {!isFuture ? (
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${pt.label}: ${Math.round(pt.value)}, ${pt.note}`}
                  onClick={() => setSelectedIdx(pt.idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedIdx(pt.idx)
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 4.8 : 2.8}
                    fill={isSelected ? dotFill : dark ? '#2A1A09' : '#FFFDF9'}
                    stroke={dotFill}
                    strokeWidth={isSelected ? 2 : 1.75}
                  />
                </g>
              ) : (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="3.2"
                  fill={dark ? '#241503' : '#FAF5EC'}
                  stroke={dark ? 'rgba(255,248,235,0.45)' : 'rgba(110,92,74,0.45)'}
                  strokeWidth="1.5"
                />
              )}

              <text
                x={pt.x}
                y={H - 3}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight={isSelected ? '600' : '400'}
                fill={
                  isSelected
                    ? dark
                      ? '#FFE58A'
                      : '#331B04'
                    : dark
                      ? 'rgba(255,248,235,0.48)'
                      : 'rgba(110,92,74,0.72)'
                }
              >
                {pt.label}
              </text>
            </g>
          )
        })}
      </svg>

      {scaleNote && (
        <p className={`-mt-4 text-[10.5px] leading-[14px] ${dark ? 'text-white/46' : 'text-[#8A7C6D]'}`}>
          {scaleNote}
        </p>
      )}
    </div>
  )
}
