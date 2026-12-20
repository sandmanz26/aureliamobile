import { Check, Minus } from 'lucide-react'
import { useState } from 'react'
import { planOutline } from '../brain'
import { DEFAULT_FLIP, plainFlip, readCheckIns, readFlip } from '../v10/store'
import { FREE_CHAPTERS, PLUS_PRICES, TRIAL_DAYS, annualSaving } from './store'
import TrialTimelineV11 from './TrialTimelineV11'

/**
 * Design v11: the Upgrade page as the person's own plan, not a feature list.
 * Their figures first (inside the trial card), then Free and Plus compared by
 * what each gets them through the plan, annual chosen by default with its
 * saving, and the 7-day timeline with the reminder before any charge.
 * The Free limit is an assumption for the preview (FREE_CHAPTERS).
 */
export default function UpgradeV11() {
  const flip = readFlip() ?? DEFAULT_FLIP
  const total = planOutline(flip.id)?.chapters ?? null
  const played = readCheckIns().length
  const [cycle, setCycle] = useState<'annual' | 'monthly'>('annual')
  const rows: { label: string; free: string | boolean; plus: string | boolean }[] = [
    { label: total ? `Your plan, ${total} chapters` : 'Your whole plan', free: `First ${FREE_CHAPTERS}`, plus: 'All of it' },
    { label: 'A chapter every day', free: 'One a week', plus: true },
    { label: 'Steers after every check-in', free: true, plus: true },
    { label: 'Your monthly recap', free: false, plus: true },
    { label: 'Get help now', free: true, plus: true },
  ]
  const cell = (v: string | boolean) =>
    typeof v === 'string' ? <span>{v}</span> : v ? <Check size={18} strokeWidth={2.5} aria-label="Included" /> : <Minus size={18} className="text-text-secondary" aria-label="Not included" />

  return (
    <div className="flex flex-col">
      <h1 className="mt-16 text-center text-[28px] leading-[36px] text-text-primary">Keep your whole plan open</h1>
      <p className="mt-12 text-center text-[15px] leading-[22px] text-[#525252]">
        {plainFlip(flip)}
        {played > 0 && total ? ` · you are on chapter ${played + 1} of ${total}` : ''}
      </p>

      <section aria-label="Free and Plus" className="mt-24 overflow-hidden rounded-24 bg-surface-default shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-[1fr_88px_88px] items-center gap-x-8 border-b border-border-subtle px-20 py-12 text-[13px] leading-[18px] text-text-secondary">
          <span />
          <span className="text-center">Free</span>
          <span className="text-center font-medium text-[#8A5A1E]">Plus</span>
        </div>
        <ul>
          {rows.map((r) => (
            <li key={r.label} className="grid grid-cols-[1fr_88px_88px] items-center gap-x-8 border-b border-border-subtle px-20 py-12 text-[14px] leading-[20px] text-text-primary last:border-b-0">
              <span className="min-w-0">{r.label}</span>
              <span className="flex justify-center text-center text-text-secondary">{cell(r.free)}</span>
              <span className="flex justify-center text-center font-medium">{cell(r.plus)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div role="radiogroup" aria-label="Billing period" className="mt-24 grid grid-cols-2 gap-8">
        {(['annual', 'monthly'] as const).map((c) => {
          const on = cycle === c
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setCycle(c)}
              className={`u-press relative flex flex-col items-start gap-2 rounded-16 border-2 px-14 py-12 text-left ${on ? 'border-[#331B04] bg-surface-default' : 'border-border-subtle bg-surface-default/70'}`}
            >
              {c === 'annual' && <span className="absolute -top-10 right-10 rounded-full bg-[#EFA63C] px-8 py-2 text-[11px] font-medium leading-[14px] text-[#331B04]">Save ${annualSaving()}</span>}
              <span className="text-[14px] capitalize leading-[20px] text-text-secondary">{c}</span>
              <span className="text-[20px] leading-[26px] text-text-primary">
                ${PLUS_PRICES[c]}
                <span className="text-[13px] text-text-secondary"> / {c === 'annual' ? 'year' : 'month'}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-12 text-center text-[13px] leading-[18px] text-text-secondary">
        {TRIAL_DAYS} days free first. {cycle === 'annual' ? `About $${(PLUS_PRICES.annual / 12).toFixed(2)} a month after that.` : 'Then monthly, cancel any time.'}
      </p>

      <TrialTimelineV11 />
    </div>
  )
}
