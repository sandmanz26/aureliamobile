import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { readJourney } from '../lib/journey'
import { V13_GOLD_TEXT } from './meCover'
import { v13NumberRows, type V13NumberRow } from './homeNumbers'

const GOLD = '#F2B705'
const GOLD_SOFT = '#FBE3A1'
const HAIR = '#EFE8DD'

/** A tiny glyph in gold tints: dots, a soft line, or bars. Empty is one hairline. */
function Glyph({ row }: { row: V13NumberRow }) {
  const W = 88
  const H = 28
  const pts = row.points
  if (!pts.length) {
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="shrink-0">
        <line x1="2" x2={W - 2} y1={H / 2} y2={H / 2} stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  }
  const n = pts.length
  const step = W / Math.max(n, 7)
  const x = (i: number) => W - (n - i - 0.5) * step
  const y = (v: number) => H - 4 - v * (H - 8)
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="shrink-0">
      {row.chart === 'line' && n > 1 && (
        <polyline points={pts.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={GOLD_SOFT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {(row.chart === 'dots' || row.chart === 'line') &&
        pts.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={i === n - 1 ? GOLD : GOLD_SOFT} />)}
      {row.chart === 'bars' &&
        pts.map((v, i) => (
          <line key={i} x1={x(i)} x2={x(i)} y1={H - 3} y2={y(Math.max(v, 0.1))} stroke={i === n - 1 ? GOLD : GOLD_SOFT} strokeWidth="5" strokeLinecap="round" />
        ))}
    </svg>
  )
}

/**
 * "Your numbers" on v13 Home (U268): the v12.4 list in Aurelia's light tone.
 * One white card with hairline rows, espresso figures (the latest feeling
 * tinted by the gold gradient), gold glyphs, then help and Discover.
 */
export default function HomeNumbersV13() {
  const list = readJourney()?.checkIns ?? []
  const rows = v13NumberRows(list)
  const empty = list.length === 0

  return (
    <section data-v13-numbers="" aria-labelledby="v13-numbers" className="mt-32 text-left">
      <div className="flex items-baseline justify-between gap-12">
        <h2 id="v13-numbers" className="text-style-title-large text-text-primary">Your numbers</h2>
        <Link to="/wellness" className="u-tap text-style-label shrink-0 font-semibold text-[#C98A00]">
          See all
        </Link>
      </div>
      <p className="text-style-label-regular mt-4 text-text-secondary">
        {empty ? 'Your first check-in will show here, after your first chapter.' : 'From your own check-ins. Nothing here is a score to keep.'}
      </p>
      <div className="mt-14 rounded-[20px] border border-border-subtle bg-surface-default px-16 shadow-[0_8px_24px_-18px_rgba(51,27,4,0.25)]">
        {rows.map((r, i) => (
          <div
            key={r.id}
            data-v13-number={r.id}
            className={`flex min-h-[72px] items-center justify-between gap-12 py-12 ${i ? 'border-t border-[#EFE8DD]' : ''}`}
          >
            <div className="min-w-0">
              <p className="text-style-label-regular text-text-secondary">{r.label}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-6">
                <span
                  className={`text-style-headline tabular-nums ${r.id === 'left' && !empty ? 'bg-clip-text text-transparent' : 'text-text-primary'}`}
                  style={r.id === 'left' && !empty ? { backgroundImage: V13_GOLD_TEXT } : undefined}
                >
                  {r.value}
                </span>
                <span className="text-style-label-regular text-text-secondary">
                  {r.unit}
                  {r.word ? `, ${r.word.toLowerCase()}` : ''} · {r.when}
                </span>
              </p>
            </div>
            <Glyph row={r} />
          </div>
        ))}
      </div>

      <nav aria-label="More" className="mt-16 rounded-[20px] border border-border-subtle bg-surface-default px-16">
        <Link to="/help-now" className="flex min-h-[54px] items-center justify-between text-text-primary">
          <span className="text-style-body">Need someone now?</span>
          <ChevronRight size={17} className="text-[#C98A00]" aria-hidden="true" />
        </Link>
        <Link to="/explore" className="flex min-h-[54px] items-center justify-between border-t border-[#EFE8DD] text-text-primary">
          <span className="text-style-body">Explore other sessions</span>
          <ChevronRight size={17} className="text-[#C98A00]" aria-hidden="true" />
        </Link>
      </nav>
    </section>
  )
}
