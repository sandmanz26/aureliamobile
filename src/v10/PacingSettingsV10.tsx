import { BellRing, Check } from 'lucide-react'
import { useState } from 'react'
import { reminderIcs } from '../lib/journey'
import { CONDITIONS, PACING_MODES, chapterLength, planLead, reminderFor } from '../brain'
import { useV11 } from '../v11/useV11'
import { WELCOME_BACK_MINUTES, reminderSuggestion } from '../v11/store'
import { DEFAULT_FLIP, PLANNED_MINUTES, readConditions, readFlip, readPacing, writeConditions, writePacing, type ConditionId, type PacingChoice } from './store'

/**
 * Settings, design v10 (U261): how often (PACING_MODES), one daily reminder
 * time (`reminderFor` words it, quiet hours and the shift offset included),
 * added to the person's calendar with the existing .ics mechanism, and the
 * optional health notes the safety rules read.
 */
export default function PacingSettingsV10() {
  const [p, setP] = useState<PacingChoice>(readPacing)
  const [conditions, setConditions] = useState<ConditionId[]>(readConditions)
  const [added, setAdded] = useState(false)
  // v11: the reminder learns the hour you actually play.
  const v11 = useV11()
  const suggested = v11 && p.mode !== 'shift' ? reminderSuggestion(p.time) : null
  const flip = readFlip() ?? DEFAULT_FLIP
  const lead = planLead(flip.id, 2)
  const minutes = chapterLength(PLANNED_MINUTES, p.mode, p.minutes)
  const r = reminderFor({ mode: p.mode, preferred: p.time, shiftEnd: p.shiftEnd, practiceDay: true, sentToday: false, dismissedInRow: 0, daysSinceDismiss: 99, playedYesterday: true, chapter: { minutes, practice: lead?.name ?? 'your practice' } })

  function set(next: PacingChoice) {
    setP(next)
    writePacing(next)
    setAdded(false)
  }

  function addToCalendar(at: string | null = r.at) {
    if (!at) return
    const ics = reminderIcs({ name: 'Your chapter', time: at, remaining: 30, url: `${window.location.origin}/home` })
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'aurelia-reminder.ics'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setAdded(true)
  }

  return (
    <div className="flex flex-col gap-32">
      <section aria-label="Pace" className="flex flex-col gap-12">
        <h2 className="text-style-body text-text-primary">Pace</h2>
        <div className="flex flex-col gap-8" role="radiogroup" aria-label="Pace">
          {PACING_MODES.map((m) => {
            const on = p.mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set({ ...p, mode: m.id })}
                className={`u-press flex items-center gap-12 rounded-16 border p-14 text-left ${on ? 'border-[#331B04] bg-[#FFF8EC]' : 'border-border-subtle bg-surface-default'}`}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[16px] leading-[22px] text-text-primary">{m.label}</span>
                  <span className="text-[13px] leading-[18px] text-text-secondary">{m.line}</span>
                </span>
                {on && <Check size={18} className="shrink-0 text-[#331B04]" aria-hidden="true" />}
              </button>
            )
          })}
        </div>
        {p.mode === 'short-track' && (
          <label className="flex items-center justify-between gap-12 text-[15px] text-text-primary">
            Minutes a day
            <select value={p.minutes} onChange={(e) => set({ ...p, minutes: Number(e.target.value) })} className="h-40 rounded-12 border border-border-subtle bg-surface-default px-10">
              {[3, 5, 10, 15].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      <section aria-label="Reminder" className="flex flex-col gap-12">
        <h2 className="text-style-body text-text-primary">One reminder a day</h2>
        <label className="flex items-center justify-between gap-12 text-[15px] text-text-primary">
          {p.mode === 'shift' ? 'Shift ends' : 'Time'}
          <input
            type="time"
            value={p.mode === 'shift' ? (p.shiftEnd ?? '19:00') : p.time}
            onChange={(e) => set(p.mode === 'shift' ? { ...p, shiftEnd: e.target.value } : { ...p, time: e.target.value })}
            className="h-40 rounded-12 border border-border-subtle bg-surface-default px-10 tabular-nums"
          />
        </label>
        {r.send && (
          <p className="rounded-16 bg-background-elevated px-14 py-10 text-[14px] leading-[20px] text-text-primary">
            <span className="tabular-nums text-text-secondary">{r.at} · </span>
            {r.text}
          </p>
        )}
        {suggested && (
          <div className="flex flex-col gap-10 rounded-16 border border-[#EFA63C]/50 bg-[#FFF8EC] px-14 py-12">
            <p className="text-[14px] leading-[20px] text-text-primary">You usually play around <span className="tabular-nums">{suggested}</span>. Move your reminder there?</p>
            <button
              type="button"
              onClick={() => {
                // v11: a real move. The reminder is rewritten for the new hour and goes to the calendar again (.ics).
                const next = { ...p, time: suggested }
                set(next)
                const moved = reminderFor({ mode: next.mode, preferred: next.time, shiftEnd: next.shiftEnd, practiceDay: true, sentToday: false, dismissedInRow: 0, daysSinceDismiss: 99, playedYesterday: true, chapter: { minutes, practice: lead?.name ?? 'your practice' } })
                addToCalendar(moved.at)
              }}
              className="u-press flex h-40 items-center self-start rounded-full bg-[#331B04] px-16 text-[14px] text-white"
            >
              Move to <span className="mx-4 tabular-nums">{suggested}</span> and update my calendar
            </button>
          </div>
        )}
        {v11 && <p className="text-[13px] leading-[18px] text-text-secondary">Skip two reminders and the next one offers a {WELCOME_BACK_MINUTES}-minute chapter instead.</p>}
        <button type="button" onClick={() => addToCalendar()} disabled={!r.send} className="u-press flex h-48 items-center justify-center gap-8 self-start rounded-full bg-[#331B04] px-20 text-[15px] text-white disabled:opacity-40">
          {added ? <Check size={16} aria-hidden="true" /> : <BellRing size={16} aria-hidden="true" />}
          {added ? 'Added to your calendar' : 'Add to my calendar'}
        </button>
      </section>

      <section aria-label="Health notes" className="flex flex-col gap-12">
        <h2 className="text-style-body text-text-primary">Health notes</h2>
        <p className="text-[13px] leading-[18px] text-text-secondary">Optional. Sessions leave out what doesn’t suit you.</p>
        <div className="flex flex-wrap gap-8">
          {CONDITIONS.map((c) => {
            const on = conditions.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = on ? conditions.filter((x) => x !== c.id) : [...conditions, c.id]
                  setConditions(next)
                  writeConditions(next)
                }}
                className={`u-press flex h-36 items-center rounded-full border px-12 text-[13px] ${on ? 'border-[#331B04] bg-[#331B04] text-white' : 'border-border-subtle bg-surface-default text-text-primary'}`}
              >
                {c.label}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
