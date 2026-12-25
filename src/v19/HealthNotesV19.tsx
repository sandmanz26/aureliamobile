import { Check, ChevronRight, HeartPulse, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { HEALTH_CHOICES_19, healthHint, type Health19, type Note19 } from './brain'
import { readHealth19, writeHealth19 } from './store'

/**
 * Design v19 (J504): the health notes, in Me, where they can be changed. In v18 the question was asked once at Start
 * and the answer could never be changed; a pregnancy ends, a knee heals, somebody skipped the question in a hurry.
 * The row says what is kept; the sheet is the same question again. Rendered through a portal (CLAUDE.md).
 */
export function HealthNotesRowV19() {
  const [health, setHealth] = useState<Health19>(readHealth19)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" data-v19-health-row="" onClick={() => setOpen(true)} className="u-press flex w-full items-center gap-14 border-b border-border-subtle px-16 py-14 text-left last:border-b-0">
        <span className="flex size-24 shrink-0 items-center justify-center text-icon-default"><HeartPulse size={22} strokeWidth={1.5} /></span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="text-style-body text-text-primary">Health notes</span>
          <span className="text-style-caption text-text-secondary">{healthHint(health)}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-icon-default" />
      </button>
      {open && <HealthSheetV19 health={health} onClose={() => setOpen(false)} onSave={(h) => (writeHealth19(h), setHealth(h), setOpen(false))} />}
    </>
  )
}

function HealthSheetV19({ health, onClose, onSave }: { health: Health19; onClose: () => void; onSave: (h: Health19) => void }) {
  const [notes, setNotes] = useState<Note19[]>(health ?? [])
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  return createPortal(
    <div data-v19-health-sheet="" className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-[#331B04]/40" />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="v19-health-title" tabIndex={-1} className="relative w-full max-w-[520px] rounded-t-[28px] bg-[#FFFBF5] px-20 pb-24 pt-18 outline-none lg:rounded-[28px]">
        <div className="flex items-start justify-between gap-12">
          <h2 id="v19-health-title" className="text-[24px] font-light leading-[30px] tracking-[-0.01em] text-[#331B04]">Anything to work around?</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="u-press -mr-8 -mt-4 flex size-44 shrink-0 items-center justify-center rounded-full text-[#6B5A49]"><X size={20} /></button>
        </div>
        <p className="mt-6 text-[15px] leading-[22px] text-[#6B5A49]">It only changes which practices you are offered. It stays on this phone.</p>
        <ul className="mt-16 flex flex-wrap gap-8">
          {HEALTH_CHOICES_19.map((c) => {
            const on = notes.includes(c.id)
            return (
              <li key={c.id}>
                <button type="button" data-v19-note={c.id} aria-pressed={on} onClick={() => setNotes(on ? notes.filter((x) => x !== c.id) : [...notes, c.id])} className={`u-press inline-flex min-h-[48px] items-center gap-8 rounded-full border px-16 text-[16px] leading-[22px] text-[#331B04] ${on ? 'border-[#F2B705] bg-[#FFF3D1]' : 'border-[#EADFCF] bg-white'}`}>
                  {on && <Check size={15} strokeWidth={3} aria-hidden="true" className="text-[#A0611A]" />}
                  {c.label}
                </button>
              </li>
            )
          })}
        </ul>
        <button type="button" data-v19-health-save="" onClick={() => onSave(notes)} className="mt-20 flex h-56 w-full items-center justify-center rounded-full bg-[#331B04] text-[17px] font-semibold text-[#FFF6E6]">{notes.length ? 'Work around this' : 'None of these'}</button>
        <button type="button" data-v19-health-forget="" onClick={() => onSave(null)} className="u-press mx-auto mt-4 flex min-h-[44px] items-center px-16 text-[15px] text-[#6B5A49]">Rather not say</button>
      </div>
    </div>,
    document.body,
  )
}
