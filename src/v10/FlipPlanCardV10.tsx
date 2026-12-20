import { LifeBuoy, Play } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { matchBrief, planOutline, screenBrief, screenBriefV11, type FlipOption } from '../brain'
import { useV11 } from '../v11/useV11'
import { plainFlip, writeFlip } from './store'

/**
 * Every brief gets a StateFlip (design v10, U261): what the person wrote,
 * matched by meaning to a StateFlip, and that StateFlip's chapter plan in
 * plain words. Shown under Create's field and in the chat. A brief that
 * screens as a crisis shows the way to help instead; an unclear one asks
 * "Which one is closer?"; one that matches nothing shows nothing.
 * No jargon on screen: never "StateFlip", "AKP" or "lead".
 */
export default function FlipPlanCardV10({ brief, onStart }: { brief: string; onStart?: () => void }) {
  // v11: indirect phrases ("better off without me") route to care too.
  const v11 = useV11()
  const screen = useMemo(() => (v11 ? screenBriefV11(brief) : screenBrief(brief)), [brief, v11])
  const match = useMemo(() => (screen.allowSession ? matchBrief(brief) : null), [brief, screen.allowSession])
  const [chosen, setChosen] = useState<FlipOption | null>(null)
  const flip = chosen ?? (match?.how === 'meaning' ? match.flip : null)

  if (!screen.allowSession) {
    return (
      <Link to="/help-now" className="u-press mt-12 flex items-center gap-12 rounded-[20px] border border-border-subtle bg-surface-default p-14 text-left">
        <LifeBuoy size={20} className="shrink-0 text-[#8A5A1E]" aria-hidden="true" />
        <span className="text-[15px] leading-[21px] text-text-primary">That sounds heavy. Talk to someone now →</span>
      </Link>
    )
  }

  if (!flip && match?.how === 'clarify') {
    return (
      <section aria-label="Which one is closer?" className="mt-12 flex flex-col gap-8 rounded-[20px] border border-border-subtle bg-surface-default p-14 text-left">
        <p className="text-[15px] leading-[21px] text-text-primary">Which one is closer?</p>
        <div className="flex flex-wrap gap-8">
          {match.options.map((o) => (
            <button key={o.id} type="button" onClick={() => setChosen(o)} className="u-press flex h-40 items-center rounded-full border border-border-subtle px-14 text-[14px] text-text-primary">
              {o.bad}
            </button>
          ))}
        </div>
      </section>
    )
  }

  if (!flip) return null
  const outline = planOutline(flip.id)

  return (
    <section aria-label="Your plan" className="mt-12 flex flex-col gap-10 rounded-[20px] border border-[#EFA63C]/50 bg-[#FFF8EC] p-14 text-left">
      <p className="text-[12px] font-medium uppercase leading-[16px] tracking-[0.08em] text-[#8A5A1E]">Your plan</p>
      <p className="text-[17px] leading-[23px] text-text-primary">{plainFlip(flip)}</p>
      {outline ? (
        <>
          <p className="text-[14px] leading-[20px] text-text-secondary">{outline.chapters} short chapters, one a day. First:</p>
          <ol className="flex flex-col gap-4">
            {outline.first.map((c) => (
              <li key={c.from} className="flex gap-8 text-[14px] leading-[20px] text-text-primary">
                <span className="w-64 shrink-0 tabular-nums text-text-secondary">Ch. {c.from === c.to ? c.from : `${c.from}–${c.to}`}</span>
                <span className="min-w-0 truncate">{c.lead}</span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="text-[14px] leading-[20px] text-text-secondary">A first chapter made for this. A full plan comes later.</p>
      )}
      {onStart && (
        <button
          type="button"
          onClick={() => {
            writeFlip({ id: flip.id, title: flip.title, bad: flip.bad, good: flip.good })
            onStart()
          }}
          className="u-press mt-4 flex h-44 items-center justify-center gap-6 self-start rounded-full bg-[#331B04] px-18 text-[15px] text-white"
        >
          <Play size={14} fill="currentColor" aria-hidden="true" /> Start chapter 1
        </button>
      )}
    </section>
  )
}
