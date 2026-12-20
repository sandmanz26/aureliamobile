import { readJourney } from '../lib/journey'
import { V13_GOLD_TEXT } from './meCover'
import { SectionHeaderV13 } from './SectionHeaderV13'
import { v13HomeNumbers, type V13NumberRow } from './homeNumbers'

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
 * "Your numbers" (U268), at the end of Progress → Overview since U281: the v12.4 list in Aurelia's light tone.
 * One white card with hairline rows, espresso figures (the latest feeling
 * tinted by the gold gradient) and gold glyphs.
 */
export function NumbersV13() {
  // U273: no check-ins yet → a fixed, labelled example (never dashes); the
  // person's own figures replace it from the first check-in.
  const { rows, example } = v13HomeNumbers(readJourney()?.checkIns ?? [])

  return (
    <section data-pg-section="progress.numbers" data-v13-numbers="" aria-labelledby="v13-numbers" className="text-left">
      <div data-v13-numbers-example={example ? '' : undefined}>
        <SectionHeaderV13
          id="v13-numbers"
          title="Your numbers"
          pg="progress.numbers"
          example={example}
          caption={
            example
              ? 'What this looks like after a few chapters. Yours replaces it after your first check-in.'
              : 'From your own check-ins. Nothing here is a score to keep.'
          }
        />
      </div>
      <div className="mt-16 rounded-[20px] border border-border-subtle bg-surface-default px-16 shadow-[0_8px_24px_-18px_rgba(51,27,4,0.25)]">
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
                  className={`text-style-headline tabular-nums ${r.id === 'left' ? 'bg-clip-text text-transparent' : 'text-text-primary'}`}
                  style={r.id === 'left' ? { backgroundImage: V13_GOLD_TEXT } : undefined}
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
    </section>
  )
}
