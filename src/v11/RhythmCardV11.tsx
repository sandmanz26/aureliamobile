import { planOutline } from '../brain'
import { DEFAULT_FLIP, readCheckIns, readFlip } from '../v10/store'
import { chapterOf, daysThisWeek, rhythmLine, weekDots } from './store'

/**
 * Design v11: your rhythm, without guilt. The last seven days as dots, the
 * chapter you are on in your plan, and one kind line. No streak to lose, no
 * red for a missed day: a week that starts empty starts fresh.
 */
export default function RhythmCardV11({ className = '' }: { className?: string }) {
  const list = readCheckIns()
  const flip = readFlip() ?? DEFAULT_FLIP
  const total = planOutline(flip.id)?.chapters ?? null
  const dots = weekDots(list)
  const days = daysThisWeek(list)
  const chapter = list.length + 1

  return (
    <section aria-label="Your week" className={`flex flex-col gap-12 rounded-24 border border-border-subtle bg-surface-default p-20 ${className}`}>
      <div className="flex items-baseline justify-between gap-12">
        <h2 className="text-[17px] leading-[23px] text-text-primary">Your week</h2>
        <p className="text-[13px] tabular-nums leading-[18px] text-text-secondary">{chapterOf(chapter, total)}</p>
      </div>
      <ol className="grid grid-cols-7 gap-6" aria-label={`${days} of the last 7 days with a chapter`}>
        {dots.map((d) => (
          <li key={d.day} className="flex flex-col items-center gap-6">
            <span
              aria-hidden="true"
              className={`flex size-32 items-center justify-center rounded-full text-[12px] ${d.played ? 'bg-[#EFA63C] text-[#331B04]' : 'bg-background-elevated text-text-secondary'} ${d.today ? 'ring-2 ring-[#331B04]/30' : ''}`}
            >
              {d.played ? '●' : ''}
            </span>
            <span className={`text-[12px] leading-[16px] ${d.today ? 'font-medium text-text-primary' : 'text-text-secondary'}`}>{d.label}</span>
          </li>
        ))}
      </ol>
      <p className="text-[14px] leading-[20px] text-text-secondary">{rhythmLine(days)}</p>
    </section>
  )
}
