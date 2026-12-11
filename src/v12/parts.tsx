import { Link } from 'react-router-dom'
import type { NumberRow } from './store'
import './v12.css'

/**
 * Parts every v12 screen shares (round six): a plain photograph, a small
 * honest chart, and the "Your numbers" list. Imported only by lazy v12 screens.
 */

/** A plain photograph filling its parent, over a warm floor colour while it loads. */
export function Photo({ src, eager = false }: { src: string; eager?: boolean }) {
  return <img src={src} alt="" className="absolute inset-0 size-full bg-[#3b2a1c] object-cover" loading={eager ? 'eager' : 'lazy'} decoding="async" />
}

/** A small, honest chart: dots, before→after ranges, or bars, in the one gold. */
function Spark({ row }: { row: NumberRow }) {
  const W = 124
  const H = 44
  const n = Math.max(row.points.length, 1)
  const step = W / Math.max(n, 7)
  if (!row.points.length) {
    return (
      <svg className="spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="var(--hair)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    )
  }
  const x = (i: number) => W - (n - i - 0.5) * step
  const y = (v: number) => H - 3 - v * (H - 6)
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {row.chart === 'dots' && (row.points as number[]).map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="4" fill={i === n - 1 ? 'var(--gold)' : 'var(--gold-soft)'} />
      ))}
      {row.chart === 'ranges' && (row.points as [number, number][]).map(([a, b], i) => (
        <line key={i} x1={x(i)} x2={x(i)} y1={y(a)} y2={y(b) + (a === b ? 0.01 : 0)} stroke={b >= a ? 'var(--gold)' : 'var(--ink3)'} strokeWidth="6" strokeLinecap="round" />
      ))}
      {row.chart === 'bars' && (row.points as number[]).map((v, i) => (
        <line key={i} x1={x(i)} x2={x(i)} y1={H - 3} y2={y(Math.max(v, 0.08))} stroke={i === n - 1 ? 'var(--gold)' : 'var(--gold-soft)'} strokeWidth="6" strokeLinecap="round" />
      ))}
    </svg>
  )
}

/** Their own numbers, in Apple Health's list form, from their check-ins only. */
export function NumbersList({ rows, empty, title = 'Your numbers', more = true }: { rows: NumberRow[]; empty: boolean; title?: string; more?: boolean }) {
  return (
    <section className="mt-36" aria-labelledby="v12-numbers">
      <div className="flex items-baseline justify-between">
        <h2 id="v12-numbers" className="t-title">{title}</h2>
        {more && <Link to="/wellness" className="t-foot gold press">See all</Link>}
      </div>
      <p className="t-foot ink2 mt-2">{empty ? 'They fill in after your first chapter, from your own check-ins.' : 'From your own check-ins. Nothing here is a score to keep.'}</p>
      <div className="card mt-14 px-18">
        {rows.map((r) => (
          <div key={r.id} className="num-row">
            <div className="min-w-0">
              <p className="t-foot ink2">{r.label}</p>
              <p className="mt-2"><span className="t-num">{r.value}</span> <span className="t-foot ink2">{r.unit} · {r.when}</span></p>
            </div>
            <Spark row={r} />
          </div>
        ))}
      </div>
    </section>
  )
}
