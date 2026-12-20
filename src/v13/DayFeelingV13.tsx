import { Check, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { dayKey, entryFor, readDaily, saveEntry } from '../lib/dailyCheckIn'
import { V13Dialog } from './V13Dialog'

const FEELING_WORDS = ['Heavy', 'Low', 'Okay', 'Good', 'Light'] as const

/**
 * "How did today feel?" on Journey. It saves to the app's one daily check-in
 * (U283; the old Plan kept its own), so what Aurelia notices learns from it.
 */
export function DayFeelingV13() {
  const [today] = useState(() => dayKey(new Date()))
  const [entry, setEntry] = useState(() => entryFor(readDaily(), today))
  const [open, setOpen] = useState(false)
  const done = Boolean(entry?.mood)
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="u-press flex min-h-[52px] w-full items-center gap-8 text-left text-[14px] text-[#231910]">
        {done && <Check size={15} strokeWidth={2.5} aria-hidden="true" className="shrink-0 text-[#2E6F3E]" />}
        <span className="min-w-0 flex-1">{done ? `Today felt ${FEELING_WORDS[entry!.mood! - 1].toLowerCase()}` : 'How did today feel?'}</span>
        <ChevronRight size={15} aria-hidden="true" className="text-[#B09B82]" />
      </button>
      {open && (
        <FeelingDialog
          mood={entry?.mood ?? null}
          note={entry?.note ?? ''}
          onClose={() => setOpen(false)}
          onSave={(mood, note) => {
            setEntry(entryFor(saveEntry({ date: today, mood, helped: entry?.helped ?? null, note }), today))
            setOpen(false)
          }}
        />
      )}
    </>
  )
}

function FeelingDialog({ mood: initialMood, note: initialNote, onSave, onClose }: { mood: number | null; note: string; onSave: (mood: number, note: string) => void; onClose: () => void }) {
  const [mood, setMood] = useState(initialMood)
  const [note, setNote] = useState(initialNote)
  return (
    <V13Dialog
      name="day-feeling"
      title="How did today feel?"
      onClose={onClose}
      footer={
        <button
          type="button"
          disabled={mood === null}
          onClick={() => mood !== null && onSave(mood, note.trim())}
          className="u-press text-style-body-small h-48 w-full rounded-full bg-[#331B04] text-white disabled:opacity-40"
        >
          Save
        </button>
      }
    >
      <div className="grid grid-cols-5 gap-6">
        {FEELING_WORDS.map((word, i) => (
          <button
            key={word}
            type="button"
            aria-pressed={mood === i + 1}
            onClick={() => setMood(i + 1)}
            className={`u-press h-44 rounded-12 text-[13px] font-medium ${mood === i + 1 ? 'bg-[#331B04] text-white' : 'border border-[#E4DACB] bg-white text-[#231910]'}`}
          >
            {word}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={note}
        maxLength={1000}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Anything to add? (optional)"
        aria-label="Optional note"
        className="mt-14 h-48 w-full rounded-12 border border-[#E4DACB] bg-white px-14 text-[16px] text-[#231910]"
      />
    </V13Dialog>
  )
}
