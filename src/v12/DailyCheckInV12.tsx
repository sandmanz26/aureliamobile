import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { dayKey, saveEntry, type DailyEntry } from '../lib/dailyCheckIn'
import { readCheckIns } from '../v10/store'
import { Photo } from './parts'
import { HOUR_PHOTO } from './photos'
import { dayPart, todayLabel } from './store'
import './v12.css'

/**
 * The daily check-in, design v12 round seven: asks like a calm person rather
 * than a form. Uses semantic .v12x tokens so it adapts automatically to light
 * travertine (12.1/12.3) and obsidian dark (12.2/12.4). Same 1–5 scale, same
 * storage contract.
 */
const WORDS = ['Heavy', 'Low', 'Okay', 'Good', 'Light'] as const
const REPLIES = [
  'Thank you for saying so. Today can be small.',
  'Noted, gently. We’ll keep things soft.',
  'Okay is a fine place to be.',
  'Good. Let’s keep a little of that.',
  'Lovely. Hold on to what made it so.',
]

interface Props {
  date: string
  initial?: DailyEntry
  onDone: (entry: DailyEntry) => void
  onClose: () => void
  onOpenJournal?: () => void
}

export default function DailyCheckInV12({ date, initial, onDone, onClose, onOpenJournal }: Props) {
  const [mood, setMood] = useState<number | null>(initial?.mood ?? null)
  const [helped, setHelped] = useState<boolean | null>(initial?.helped ?? null)
  const [note, setNote] = useState(initial?.note ?? '')
  const [saved, setSaved] = useState<DailyEntry | null>(null)

  const plays = readCheckIns()
  const yesterday = dayKey(new Date(new Date(`${date}T12:00:00`).getTime() - 86_400_000))
  const helpQuestion = plays.some((c) => dayKey(new Date(c.at)) === yesterday)
    ? 'Did yesterday’s chapter help?'
    : plays.length
      ? 'Did your last chapter help?'
      : null

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function submit() {
    const entry = { date, mood, helped, note: note.trim() }
    saveEntry(entry)
    if (onOpenJournal) setSaved(entry)
    else onDone(entry)
  }

  const pill = (on: boolean) =>
    `press h-40 rounded-full px-18 text-[15px] font-medium ${
      on ? 'bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--fill)] text-[var(--ink)]'
    }`

  return createPortal(
    <div className="u-fade fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[6px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Daily check-in"
        onClick={(e) => e.stopPropagation()}
        className="v12x u-sheet max-h-[92vh] w-full overflow-y-auto rounded-t-32 pb-[max(24px,env(safe-area-inset-bottom))] sm:max-w-[480px] lg:mb-auto lg:mt-auto lg:rounded-32"
        style={{ minHeight: 0, boxShadow: '0 0 0 0.5px var(--hair), var(--spec)' }}
      >
        <div className="relative h-[196px] overflow-hidden rounded-t-32">
          <Photo src={HOUR_PHOTO[dayPart()]} eager />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,8,6,0.14),rgba(10,8,6,0.68))]" />
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="glass-btn press absolute right-14 top-14 z-10 size-36"
          >
            <X size={17} />
          </button>
          <div className="absolute inset-x-0 bottom-0 z-10 px-22 pb-18 text-white">
            <p className="t-foot text-white/78">{todayLabel(new Date(`${date}T12:00:00`))}</p>
            <h2 className="mt-4 text-[26px] font-medium leading-[30px] tracking-[-0.024em]">
              {saved ? 'Kept for you.' : 'How are you, really?'}
            </h2>
          </div>
        </div>

        <div className="px-22 pt-22">
          {saved ? (
            <div className="flex flex-col gap-12" aria-live="polite">
              <p className="t-body">
                {saved.mood ? `${WORDS[saved.mood - 1]}, noted in your journal. ` : 'Noted in your journal. '}
                You can change it any time today, from your session’s About → Journal.
              </p>
              <button type="button" onClick={onOpenJournal} className="begin press mt-8 h-50! w-full justify-center">
                Open journal
              </button>
              <button type="button" onClick={() => onDone(saved)} className="press t-foot ink2 h-44 w-full rounded-full">
                Done
              </button>
            </div>
          ) : (
            <>
              <fieldset>
                <legend className="t-foot ink2">Pick the word that fits best</legend>
                <div role="radiogroup" aria-label="How are you, really?" className="words mt-6">
                  {WORDS.map((w, i) => (
                    <button key={w} type="button" role="radio" aria-checked={mood === i + 1} onClick={() => setMood(mood === i + 1 ? null : i + 1)}>
                      {w}
                    </button>
                  ))}
                </div>
                {mood && (
                  <p className="t-foot ink2 rise mt-8" aria-live="polite">
                    {REPLIES[mood - 1]}
                  </p>
                )}
              </fieldset>

              {helpQuestion && (
                <fieldset className="mt-28">
                  <legend className="t-foot ink2">{helpQuestion}</legend>
                  <div className="mt-12 flex gap-10">
                    <button type="button" aria-pressed={helped === true} onClick={() => setHelped(helped === true ? null : true)} className={pill(helped === true)}>
                      It helped
                    </button>
                    <button type="button" aria-pressed={helped === false} onClick={() => setHelped(helped === false ? null : false)} className={pill(helped === false)}>
                      Not really
                    </button>
                  </div>
                </fieldset>
              )}

              <label className="mt-28 block">
                <span className="t-foot ink2">Anything you want to remember about today?</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={1000}
                  rows={2}
                  placeholder="A sentence is plenty"
                  className="t-body mt-8 block w-full resize-none border-0 border-b border-[var(--hair-strong)] bg-transparent pb-8 text-[var(--ink)] outline-none placeholder:text-[var(--ink3)] focus:border-[var(--gold)]"
                />
              </label>

              <button
                type="button"
                onClick={submit}
                disabled={mood === null && helped === null && !note.trim()}
                className="begin press mt-28 h-52! w-full justify-center disabled:opacity-35"
              >
                Keep today
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
