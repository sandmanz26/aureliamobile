import { useState } from 'react'
import { CHART_PALETTE, CHART_TONES } from './reportColors'

/**
 * Editorial SVG chart primitives shared across all Admin → Reports pages:
 * - DonutChart (interactive Pie / Donut ring with live center readout & structured legend)
 * - HorizontalBarChart (ranked horizontal bars with optional target line & accent highlights)
 * - GroupedColumnChart (vertical column / paired bar chart with gridlines & value labels)
 *
 * Built with pure crisp SVG + tabular numerals so charts adapt cleanly to both
 * light and dark Admin themes with zero extra bundle bloat.
 */

export interface DonutSlice {
  id: string
  label: string
  value: number
  color?: string
  /** Optional formatted value override (e.g. "$0.14" or "31%"). */
  displayValue?: string
}

export function DonutChart({
  title,
  subtitle,
  slices,
  centerValue,
  centerLabel,
  formatValue = (v) => String(v),
}: {
  title: string
  subtitle?: string
  slices: DonutSlice[]
  centerValue?: string
  centerLabel?: string
  formatValue?: (v: number) => string
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const nonZero = slices.filter((s) => s.value > 0)
  const total = nonZero.reduce((sum, s) => sum + s.value, 0)
  const radius = 56
  const strokeWidth = 20
  const circumference = 2 * Math.PI * radius
  const gap = nonZero.length > 1 ? 2.5 : 0

  const arcs = nonZero.map((s, idx) => {
    const share = total > 0 ? s.value / total : 0
    const prevSum = nonZero.slice(0, idx).reduce((acc, item) => acc + item.value, 0)
    const cumulative = total > 0 ? prevSum / total : 0
    const rawLen = share * circumference
    const dashLen = Math.max(0, rawLen - gap)
    const offset = -cumulative * circumference
    return {
      ...s,
      color: s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length],
      share,
      dashLen,
      offset,
    }
  })

  const active = arcs.find((a) => a.id === hoveredId) ?? null
  const shownValue = active ? (active.displayValue ?? formatValue(active.value)) : (centerValue ?? formatValue(total))
  const shownLabel = active ? `${Math.round(active.share * 100)}% · ${active.label}` : (centerLabel ?? 'Total')

  return (
    <div
      data-report-chart="donut"
      className="flex min-w-0 flex-col gap-12 rounded-14 border border-adm-line bg-adm-surface p-16 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:p-18"
    >
      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-8 text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] text-adm-ink">
          <span className="h-[13px] w-[3px] shrink-0 rounded-full bg-adm-gold" aria-hidden="true" />
          {title}
        </h3>
        {subtitle && <p className="text-12 leading-[1.45] text-adm-muted">{subtitle}</p>}
      </div>

      <div className="flex flex-col items-center gap-16 sm:flex-row sm:items-center">
        <div className="relative flex shrink-0 items-center justify-center">
          <svg
            width={148}
            height={148}
            viewBox="0 0 148 148"
            role="img"
            aria-label={`${title}: ${arcs.map((a) => `${a.label} ${Math.round(a.share * 100)}%`).join(', ')}`}
            className="block -rotate-90"
          >
            <circle
              cx={74}
              cy={74}
              r={radius}
              fill="none"
              stroke="var(--color-adm-line)"
              strokeOpacity={0.45}
              strokeWidth={strokeWidth}
            />
            {arcs.map((arc) => {
              const isDim = hoveredId !== null && hoveredId !== arc.id
              return (
                <circle
                  key={arc.id}
                  cx={74}
                  cy={74}
                  r={radius}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth={hoveredId === arc.id ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={`${arc.dashLen} ${circumference}`}
                  strokeDashoffset={arc.offset}
                  strokeOpacity={isDim ? 0.35 : 1}
                  className="cursor-pointer transition-all duration-150"
                  onMouseEnter={() => setHoveredId(arc.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              )
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-16 text-center">
            <span className="text-[20px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-adm-ink">
              {shownValue}
            </span>
            <span className="mt-4 max-w-[92px] truncate text-[10.5px] font-medium text-adm-muted">
              {shownLabel}
            </span>
          </div>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-7 w-full">
          {slices.map((s, idx) => {
            const share = total > 0 ? Math.round((s.value / total) * 100) : 0
            const color = s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length]
            const isHovered = hoveredId === s.id
            return (
              <li
                key={s.id}
                onMouseEnter={() => setHoveredId(s.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`flex items-center justify-between gap-10 rounded-6 px-6 py-3 text-12 transition-colors ${
                  isHovered ? 'bg-adm-hover' : ''
                }`}
              >
                <span className="flex min-w-0 items-center gap-8">
                  <span
                    className="size-9 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-adm-ink">{s.label}</span>
                </span>
                <span className="flex shrink-0 items-baseline gap-6 tabular-nums">
                  <span className="font-semibold text-adm-ink">{s.displayValue ?? formatValue(s.value)}</span>
                  <span className="w-[32px] text-right text-[11px] text-adm-muted">{share}%</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export interface HorizontalBarItem {
  id: string
  label: string
  value: number
  displayValue?: string
  note?: string
  color?: string
  highlight?: boolean
}

export function HorizontalBarChart({
  title,
  subtitle,
  items,
  maxValue,
  targetValue,
  targetLabel,
  formatValue = (v) => String(v),
}: {
  title: string
  subtitle?: string
  items: HorizontalBarItem[]
  maxValue?: number
  targetValue?: number
  targetLabel?: string
  formatValue?: (v: number) => string
}) {
  const computedMax = Math.max(
    1,
    maxValue ?? Math.max(...items.map((i) => i.value), targetValue ?? 0),
  )

  return (
    <div
      data-report-chart="horizontal-bar"
      className="flex min-w-0 flex-col gap-12 rounded-14 border border-adm-line bg-adm-surface p-16 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:p-18"
    >
      <div className="flex flex-wrap items-start justify-between gap-8">
        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-8 text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] text-adm-ink">
            <span className="h-[13px] w-[3px] shrink-0 rounded-full bg-adm-gold" aria-hidden="true" />
            {title}
          </h3>
          {subtitle && <p className="text-12 leading-[1.45] text-adm-muted">{subtitle}</p>}
        </div>
        {targetValue !== undefined && targetLabel && (
          <span className="inline-flex items-center gap-5 rounded-full bg-adm-brand-soft px-8 py-2 text-[11px] font-semibold text-adm-brand-ink">
            <span className="h-[2px] w-10 bg-adm-gold" aria-hidden="true" />
            {targetLabel}
          </span>
        )}
      </div>

      <ul className="flex flex-col gap-9" role="list" aria-label={title}>
        {items.map((item, idx) => {
          const pct = Math.min(100, Math.max(0, (item.value / computedMax) * 100))
          const barColor =
            item.color ?? (item.highlight ? CHART_TONES.gold : CHART_PALETTE[idx % CHART_PALETTE.length])
          const targetPct =
            targetValue !== undefined ? Math.min(100, Math.max(0, (targetValue / computedMax) * 100)) : null
          return (
            <li key={item.id} className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between gap-10 text-12">
                <span className={`truncate ${item.highlight ? 'font-semibold text-adm-brand-ink' : 'font-medium text-adm-ink'}`}>
                  {item.label}
                </span>
                <span className="flex shrink-0 items-baseline gap-6 tabular-nums">
                  {item.note && <span className="text-[11px] text-adm-muted">{item.note}</span>}
                  <span className={`font-semibold ${item.highlight ? 'text-adm-brand-ink' : 'text-adm-ink'}`}>
                    {item.displayValue ?? formatValue(item.value)}
                  </span>
                </span>
              </div>
              <div className="relative h-10 w-full overflow-hidden rounded-full bg-adm-bg">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(pct, item.value > 0 ? 2 : 0)}%`, backgroundColor: barColor }}
                />
                {targetPct !== null && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 w-[2px] bg-adm-ink/70"
                    style={{ left: `${targetPct}%` }}
                  />
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export interface ColumnSeries {
  id: string
  label: string
  color: string
  values: number[]
}

export function GroupedColumnChart({
  title,
  subtitle,
  categories,
  series,
  maxValue,
  formatValue = (v) => String(v),
}: {
  title: string
  subtitle?: string
  categories: string[]
  series: ColumnSeries[]
  maxValue?: number
  formatValue?: (v: number) => string
}) {
  const allVals = series.flatMap((s) => s.values)
  const rawMax = Math.max(1, maxValue ?? Math.max(...allVals, 1))
  // Round ceiling up nicely for clean gridlines
  const ceilMax = rawMax <= 10 ? Math.ceil(rawMax) : Math.ceil(rawMax / 10) * 10
  const W = 560
  const H = 205
  const padL = 42
  const padR = 14
  const padT = 22
  const padB = 34
  const plotW = W - padL - padR
  const plotH = H - padT - padB
  const groupW = plotW / Math.max(1, categories.length)
  const barGap = 4
  const barW = Math.min(28, Math.max(10, (groupW - 18 - barGap * (series.length - 1)) / Math.max(1, series.length)))
  const gridSteps = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div
      data-report-chart="grouped-column"
      className="flex min-w-0 flex-col gap-12 rounded-14 border border-adm-line bg-adm-surface p-16 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:p-18"
    >
      <div className="flex flex-wrap items-start justify-between gap-8">
        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-8 text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] text-adm-ink">
            <span className="h-[13px] w-[3px] shrink-0 rounded-full bg-adm-gold" aria-hidden="true" />
            {title}
          </h3>
          {subtitle && <p className="text-12 leading-[1.45] text-adm-muted">{subtitle}</p>}
        </div>
        {series.length > 1 && (
          <div className="flex flex-wrap items-center gap-12 text-[11.5px] font-medium text-adm-ink-2">
            {series.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-5">
                <span className="size-8 rounded-2" style={{ backgroundColor: s.color }} aria-hidden="true" />
                {s.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full min-w-[360px]"
          role="img"
          aria-label={`${title}: ${categories.map((c, i) => `${c} (${series.map((s) => `${s.label} ${formatValue(s.values[i] ?? 0)}`).join(', ')})`).join('; ')}`}
        >
          {/* Horizontal gridlines + Y ticks */}
          {gridSteps.map((step) => {
            const val = ceilMax * step
            const y = padT + plotH - step * plotH
            return (
              <g key={step}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="var(--color-adm-line)"
                  strokeDasharray={step === 0 ? undefined : '3 3'}
                  strokeOpacity={step === 0 ? 0.9 : 0.6}
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-adm-muted text-[10px] tabular-nums"
                >
                  {formatValue(Math.round(val))}
                </text>
              </g>
            )
          })}

          {/* Grouped bars */}
          {categories.map((cat, cIdx) => {
            const groupCenter = padL + cIdx * groupW + groupW / 2
            const totalBarsW = series.length * barW + (series.length - 1) * barGap
            const startX = groupCenter - totalBarsW / 2
            return (
              <g key={cat}>
                {series.map((s, sIdx) => {
                  const val = Math.max(0, s.values[cIdx] ?? 0)
                  const barH = Math.max(val > 0 ? 3 : 0, (val / ceilMax) * plotH)
                  const x = startX + sIdx * (barW + barGap)
                  const y = padT + plotH - barH
                  return (
                    <g key={s.id}>
                      <rect x={x} y={y} width={barW} height={barH} rx={4} fill={s.color} />
                      <text
                        x={x + barW / 2}
                        y={y - 5}
                        textAnchor="middle"
                        className="fill-adm-ink text-[9.5px] font-semibold tabular-nums"
                      >
                        {formatValue(val)}
                      </text>
                    </g>
                  )
                })}
                <text
                  x={groupCenter}
                  y={H - 10}
                  textAnchor="middle"
                  className="fill-adm-ink-2 text-[10.5px] font-medium"
                >
                  {cat}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
