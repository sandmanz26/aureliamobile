import { Check, Minus, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { planOutline } from '../brain'
import { DEFAULT_FLIP, plainFlip, readCheckIns, readFlip } from '../v10/store'
import { FREE_CHAPTERS, PLUS_PRICES, TRIAL_DAYS, annualSaving } from '../v11/store'
import { Photo } from './parts'
import { useScrollTop } from './useScrollTop'
import { SANCTUARY_PHOTO } from './photos'
import './v12.css'

/**
 * Upgrade / Plus, design v12 round seven: serene, high-trust luxury membership
 * screen. Replaces the loud orange gradient wash with bespoke architectural
 * photography, hairline comparisons, transparent 7-day trial timeline, and
 * calm pricing — zero dark patterns, full light & obsidian dark support.
 */
export default function UpgradeV12() {
  useScrollTop()
  const navigate = useNavigate()
  const flip = readFlip() ?? DEFAULT_FLIP
  const total = planOutline(flip.id)?.chapters ?? null
  const played = readCheckIns().length
  const [cycle, setCycle] = useState<'annual' | 'monthly'>('annual')
  const [started, setStarted] = useState(false)

  const rows: { label: string; free: string | boolean; plus: string | boolean }[] = [
    { label: total ? `Your plan, ${total} chapters` : 'Your whole plan', free: `First ${FREE_CHAPTERS}`, plus: 'All of it' },
    { label: 'A chapter every day', free: 'One a week', plus: true },
    { label: 'Steers after every check-in', free: true, plus: true },
    { label: 'Your monthly recap', free: false, plus: true },
    { label: 'Get help now', free: true, plus: true },
  ]

  const cell = (v: string | boolean) =>
    typeof v === 'string' ? (
      <span className="t-foot">{v}</span>
    ) : v ? (
      <Check size={16} strokeWidth={2.2} aria-label="Included" />
    ) : (
      <Minus size={16} className="ink3" aria-label="Not included" />
    )

  return (
    <div className="v12x relative min-h-dvh pb-48">
      <div className="mx-auto max-w-[440px] px-20 pt-16 lg:max-w-[580px] lg:px-24 lg:pt-24">
        <div className="photo rise relative h-[270px]">
          <Photo src={SANCTUARY_PHOTO} eager />
          <button
            type="button"
            aria-label="Close"
            onClick={() => navigate(-1)}
            className="glass-btn press absolute right-14 top-14 z-20 size-38"
          >
            <X size={18} />
          </button>
          <div className="absolute inset-x-0 bottom-0 z-10 p-22 text-white">
            <p className="t-foot text-white/78">Aurelia Plus</p>
            <h1 className="mt-4 text-[28px] font-medium leading-[32px] tracking-[-0.026em]">Keep your whole plan open</h1>
            <p className="t-foot mt-6 text-white/80">
              {plainFlip(flip)}
              {played > 0 && total ? ` · chapter ${played + 1} of ${total}` : ''}
            </p>
          </div>
        </div>

        {/* Hairline Free vs Plus comparison */}
        <section aria-label="Free and Plus" className="card rise rise-2 mt-20 overflow-hidden px-18">
          <div className="grid grid-cols-[1fr_76px_76px] items-center gap-x-8 py-14 text-[13px]">
            <span className="ink2">Included</span>
            <span className="ink2 text-center">Free</span>
            <span className="gold text-center font-medium">Plus</span>
          </div>
          {rows.map((r) => (
            <div key={r.label} className="hair grid grid-cols-[1fr_76px_76px] items-center gap-x-8 py-14">
              <span className="t-foot min-w-0">{r.label}</span>
              <span className="ink2 flex justify-center text-center">{cell(r.free)}</span>
              <span className="flex justify-center text-center font-medium">{cell(r.plus)}</span>
            </div>
          ))}
        </section>

        {/* Sculptural billing selector */}
        <div role="radiogroup" aria-label="Billing period" className="rise rise-3 mt-20 grid grid-cols-2 gap-12">
          {(['annual', 'monthly'] as const).map((c) => {
            const on = cycle === c
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setCycle(c)}
                className="card press relative flex flex-col items-start p-16 text-left"
                style={on ? { boxShadow: '0 0 0 1.5px var(--gold), var(--spec)' } : undefined}
              >
                <div className="flex w-full items-center justify-between gap-6">
                  <span className="t-foot ink2 capitalize">{c}</span>
                  {c === 'annual' && (
                    <span className="t-micro gold font-medium">Save ${annualSaving()}</span>
                  )}
                </div>
                <p className="mt-6">
                  <span className="t-num">${PLUS_PRICES[c]}</span>
                  <span className="t-foot ink2"> / {c === 'annual' ? 'year' : 'month'}</span>
                </p>
              </button>
            )
          })}
        </div>

        <p className="t-foot ink2 mt-12 text-center">
          {TRIAL_DAYS} days free first.{' '}
          {cycle === 'annual' ? `About $${(PLUS_PRICES.annual / 12).toFixed(2)} a month after that.` : 'Cancel any time.'}
        </p>

        {/* Calm 7-day timeline */}
        <section aria-label="How the trial works" className="card mt-20 px-18 py-16">
          <ol className="flex flex-col gap-12">
            {[
              { when: 'Today', what: 'Every chapter in your plan opens. Nothing is charged.' },
              { when: 'Day 5', what: 'A quiet reminder before the trial ends.' },
              { when: 'Day 7', what: `Membership renews at $${PLUS_PRICES[cycle]} unless you cancel in one tap.` },
            ].map((step, i) => (
              <li key={step.when} className="flex items-start gap-12">
                <span
                  aria-hidden="true"
                  className="mt-6 size-8 shrink-0 rounded-full"
                  style={{ background: i === 0 ? 'var(--gold)' : 'var(--hair-strong)' }}
                />
                <div className="min-w-0">
                  <p className="t-foot font-medium">{step.when}</p>
                  <p className="t-foot ink2 mt-2">{step.what}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <button
          type="button"
          onClick={() => setStarted(true)}
          className="begin begin-gold press mt-22 h-52! w-full justify-center"
        >
          {started ? 'Trial preview noted' : `Start ${TRIAL_DAYS} free days`}
        </button>
        <p className="t-micro ink3 mt-10 text-center">Preview only. Nothing is billed in this build.</p>
      </div>
    </div>
  )
}
