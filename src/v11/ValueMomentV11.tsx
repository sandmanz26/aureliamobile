import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TRIAL_DAYS, averageLift, writeOffer } from './store'

/**
 * Design v11: Plus offered at the value moment (after the third chapter that
 * helped), not when a limit runs out. Asked once; "Not now" is kept, so it
 * never comes back to nag. The figures are the person's own check-ins.
 */
export default function ValueMomentV11({ chapter }: { chapter: number }) {
  const navigate = useNavigate()
  const [gone, setGone] = useState(false)
  const lift = averageLift()
  if (gone) return null

  function answer(a: 'trial' | 'later') {
    writeOffer({ shown: true, answer: a })
    if (a === 'trial') navigate('/upgrade', { state: { from: 'value-moment' } })
    else setGone(true)
  }

  return (
    <section aria-label="Keep going with Plus" className="v8-aur v8-sky-dusk relative flex flex-col gap-8 overflow-hidden rounded-24 p-20 text-gold-50">
      <p className="relative z-10 flex items-center gap-6 text-[13px] font-medium leading-[18px]">
        <Sparkles size={14} aria-hidden="true" /> {chapter} chapters in
      </p>
      <p className="relative z-10 text-[20px] leading-[26px]">
        {lift !== null && lift > 0 ? `You feel ${lift} points better after a chapter, on average.` : 'It’s starting to work for you.'}
      </p>
      <p className="relative z-10 text-[14px] leading-[20px] text-white/80">Keep the whole plan open with Plus. Free for {TRIAL_DAYS} days, cancel any time.</p>
      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-12">
        <button type="button" onClick={() => answer('trial')} className="v8-cta flex h-44 items-center rounded-full px-18 text-[15px]">
          Try Plus free
        </button>
        <button type="button" onClick={() => answer('later')} className="u-tap text-[14px] text-white/80">
          Not now
        </button>
      </div>
    </section>
  )
}
