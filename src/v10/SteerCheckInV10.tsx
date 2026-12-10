import { LifeBuoy, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHECK_IN_ITEM, chapterLength, planLead, steer, type Steer } from '../brain'
import { DEFAULT_FLIP, PLANNED_MINUTES, fillDailyFrom, readCheckIns, readFlip, readPacing, recordCheckIn } from './store'

/**
 * The check-in that steers (design v10, U261), in a sheet over the player
 * of your own chapter (portalled: the simplified player has no sheet): the single 0–10 question (CHECK_IN_ITEM) before and after,
 * then `steer()`'s one sentence about the next chapter. The answer also
 * fills today's daily check-in, so the daily sheet does not ask again today
 * (the once-a-day rule holds).
 */
type Phase = 'before' | 'listen' | 'after' | 'done'

export default function SteerCheckInV10() {
  const [history] = useState(readCheckIns)
  const chapter = history.length + 1
  const flip = readFlip() ?? DEFAULT_FLIP
  const [phase, setPhase] = useState<Phase>('before')
  const [before, setBefore] = useState<number | null>(null)
  const [result, setResult] = useState<Steer | null>(null)
  const [hidden, setHidden] = useState(false)

  function answer(n: number) {
    if (phase === 'before') {
      setBefore(n)
      setPhase('listen')
      return
    }
    const now = planLead(flip.id, chapter)
    const next = planLead(flip.id, chapter + 1)
    const pacing = readPacing()
    const all = recordCheckIn({ chapter, before: before ?? n, after: n, lead: now?.lead ?? 'unknown' })
    const s = steer(all, {
      next: { chapter: chapter + 1, minutes: chapterLength(PLANNED_MINUTES, pacing.mode, pacing.minutes), lead: next?.lead ?? now?.lead ?? 'unknown', skipRepeat: false },
      alternates: now?.alternates ?? [],
      leadName: (id) => now?.names[id] ?? next?.names[id] ?? id,
    })
    setResult(s)
    setPhase('done')
    // One answer serves the daily check-in too.
    fillDailyFrom(n, before)
  }

  const names = result?.next ? (planLead(flip.id, result.next.chapter)?.names ?? {}) : {}

  // While the chapter plays, the sheet steps aside: one pill brings it back.
  if (phase === 'listen' || hidden) {
    return createPortal(
      <button
        type="button"
        onClick={() => (phase === 'listen' ? setPhase('after') : setHidden(false))}
        className="u-press fixed bottom-[calc(96px+env(safe-area-inset-bottom))] left-1/2 z-30 flex h-48 -translate-x-1/2 items-center whitespace-nowrap rounded-full bg-surface-default px-20 text-[15px] text-text-primary shadow-lg"
      >
        {phase === 'listen' ? 'I’ve finished · check in' : 'Check in'}
      </button>,
      document.body,
    )
  }

  return createPortal(
    <section
      className="u-fade fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full flex-col gap-16 rounded-t-24 bg-surface-default px-20 pb-[max(24px,env(safe-area-inset-bottom))] pt-20 shadow-[0_-8px_30px_rgba(0,0,0,0.15)] lg:max-w-[640px]"
      aria-label="Check-in"
    >
      <button type="button" aria-label="Close check-in" onClick={() => setHidden(true)} className="u-tap absolute right-16 top-16 text-text-secondary">
        <X size={20} />
      </button>
      <p className="text-[12px] font-medium uppercase leading-[16px] tracking-[0.06em] text-[#8A5A1E]">Chapter {chapter}</p>
      {(phase === 'before' || phase === 'after') && (
        <div className="flex flex-col gap-12">
          <p className="text-[14px] leading-[20px] text-text-secondary">{phase === 'before' ? 'Before you start' : 'After the chapter'}</p>
          <h2 className="text-[20px] font-normal leading-[28px] text-text-primary">{CHECK_IN_ITEM.question}</h2>
          <div className="grid grid-cols-11 gap-4" role="radiogroup" aria-label={CHECK_IN_ITEM.question}>
            {Array.from({ length: 11 }, (_, n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={false}
                onClick={() => answer(n)}
                className="u-press flex h-44 min-w-0 items-center justify-center rounded-8 border border-border-subtle bg-surface-default text-[15px] tabular-nums text-text-primary"
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-[12px] leading-[16px] text-text-secondary">
            <span>{CHECK_IN_ITEM.scale.low}</span>
            <span>{CHECK_IN_ITEM.scale.high}</span>
          </div>
        </div>
      )}
      {phase === 'done' && result && (
        <div className="flex flex-col gap-12">
          <h2 className="text-[20px] font-normal leading-[28px] text-text-primary">{result.sentence}</h2>
          {result.next && (
            <p className="text-[14px] leading-[20px] text-text-secondary">
              Next: chapter {result.next.chapter} · {result.next.minutes} min · {(names[result.next.lead] ?? 'same practice').toLowerCase()}
            </p>
          )}
          {result.change === 'referral' && (
            <Link to="/help-now" className="u-press flex items-center gap-10 self-start rounded-full border border-border-subtle bg-surface-default px-16 py-10 text-[15px] text-text-primary">
              <LifeBuoy size={18} aria-hidden="true" /> Get help now
            </Link>
          )}
        </div>
      )}
    </section>,
    document.body,
  )
}
