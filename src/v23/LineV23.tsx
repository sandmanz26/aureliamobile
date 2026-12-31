import type { ProgressV23 } from './progress'

/** The person's own check-ins as one line that draws itself and ends in a glowing dot. Colours are design-system tokens. */
export function LineV23({ p, height = 120, caption = 'text-style-label-regular', ink = false }: { p: ProgressV23; height?: number; caption?: string; ink?: boolean }) {
  const W = 362
  const H = height
  const empty = p.curve.length < 2
  const values = empty ? [50, 50.5, 50, 50.5, 50] : p.curve
  const lo = Math.min(...values)
  const span = Math.max(...values) - lo || 1
  const pts = values.map((v, i) => [4 + (i * (W - 20)) / (values.length - 1), empty ? H / 2 : H - 18 - ((v - lo) / span) * (H - 36)] as const)
  const d = pts.slice(1).reduce((acc, [x, y], i) => {
    const [px, py] = pts[i]
    const mx = (px + x) / 2
    return `${acc} C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`
  }, `M ${pts[0][0]} ${pts[0][1]}`)
  const [ex, ey] = empty && p.start ? [pts[0][0] + 8, pts[0][1]] : pts[pts.length - 1]
  // `ink` (design 24): the line is the person's data, drawn in the text colour, so gold stays on the one action.
  const end = ink ? 'var(--color-espresso-900)' : p.dip ? 'var(--color-amber-700)' : 'var(--color-amber-500)'
  const from = ink ? 'var(--color-espresso-200)' : 'var(--color-gold-100)'
  const id = ink ? 'v23-line-ink' : 'v23-line'
  const glow = !empty || p.start
  return (
    <figure data-v23-line={empty ? (p.start ? 'start' : 'empty') : p.dip ? 'dip' : 'up'} className="mt-12">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={p.label} className="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2={W} y1="0" y2="0">
            <stop offset="0%" style={{ stopColor: from }} />
            <stop offset="100%" style={{ stopColor: end }} />
          </linearGradient>
        </defs>
        <path d={d} pathLength={empty ? undefined : 1} className={empty ? undefined : 'u-v14-draw'} fill="none" stroke={`url(#${id})`} strokeWidth="5" strokeLinecap="round" strokeDasharray={empty ? '1 12' : undefined} />
        {glow && (
          <g className="u-v14-now">
            <circle className="u-v14-glow" cx={ex} cy={ey} r="16" opacity="0.2" style={{ fill: end }} />
            <circle cx={ex} cy={ey} r="7" strokeWidth="3" style={{ fill: end, stroke: 'var(--color-white)' }} />
          </g>
        )}
      </svg>
      <figcaption className={`${caption} mt-4 flex items-center justify-between text-text-secondary`}>
        {p.caption ? (
          <>
            <span>{p.caption.from}</span>
            <span>{p.caption.to}</span>
          </>
        ) : (
          <span>Your line begins here</span>
        )}
      </figcaption>
    </figure>
  )
}
