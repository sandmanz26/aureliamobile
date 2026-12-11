import { Bell, Check, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { readCheckIns } from '../v10/store'
import { TRIAL_DAYS, averageLift, readTrial, startTrial, trialTimeline } from './store'

/**
 * Design v11: Plus as a 7-day trial with no surprises. What you get is the
 * outcome (the whole plan), the timeline says when anything happens, and the
 * reminder comes two days before the charge. Your own figures lead when you
 * have them. No payment is taken: there is no backend yet.
 */
export default function TrialTimelineV11() {
  const navigate = useNavigate()
  const [trial, setTrial] = useState(readTrial)
  const steps = trialTimeline(trial?.startedAt)
  const played = readCheckIns().length
  const lift = averageLift()
  const icons = [Sparkles, Bell, Check]

  return (
    <section aria-label="Your free week" className="mt-24 flex flex-col gap-16 rounded-24 bg-surface-default p-20 shadow-[0_5px_24px_4px_rgba(0,0,0,0.05)]">
      {played > 0 && (
        <p className="rounded-16 bg-[#FFF8EC] px-14 py-10 text-[14px] leading-[20px] text-text-primary">
          {played} {played === 1 ? 'chapter' : 'chapters'} so far{lift !== null && lift > 0 ? `, ${lift} points better on average after each` : ''}.
        </p>
      )}
      <h2 className="text-[20px] leading-[26px] text-text-primary">{trial ? 'Your free week has started' : `${TRIAL_DAYS} days free, then Plus`}</h2>
      <ol className="flex flex-col">
        {steps.map((s, i) => {
          const Icon = icons[i]
          return (
            <li key={s.day} className="relative flex gap-14 pb-16 last:pb-0">
              {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-[17px] top-36 h-[calc(100%-36px)] w-2 bg-[#EFA63C]/40" />}
              <span className="flex size-36 shrink-0 items-center justify-center rounded-full bg-[#FFF1DB] text-[#8A5A1E]">
                <Icon size={16} aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col gap-2 pt-6">
                <p className="text-[15px] font-medium leading-[21px] text-text-primary">
                  {s.title} <span className="font-normal tabular-nums text-text-secondary">· {s.date}</span>
                </p>
                <p className="text-[14px] leading-[20px] text-text-secondary">{s.line}</p>
              </div>
            </li>
          )
        })}
      </ol>
      {trial ? (
        <button type="button" onClick={() => navigate('/home')} className="u-press flex h-48 items-center justify-center rounded-full bg-[#331B04] text-[16px] text-white">
          Back to my plan
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            startTrial()
            setTrial(readTrial())
          }}
          className="u-press flex h-48 items-center justify-center rounded-full bg-[#331B04] text-[16px] text-white"
        >
          Start my free week
        </button>
      )}
      <p className="text-center text-[12px] leading-[16px] text-text-secondary">Preview only: nothing is charged in this version.</p>
    </section>
  )
}
