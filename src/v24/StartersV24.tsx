import { ChevronRight, X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { FEELINGS, UNSURE_ASK, feelingSentence } from '../lib/feelings'
import { HelpRowV24 } from './CareV24'

/**
 * Design v24 (J528): ready-made first messages. The chat answers from fixed rules, so a first message it does not
 * recognise ("help me") was met with a whole first session. When the person goes to type their first message, this
 * sheet offers the same feelings Create offers, each one a sentence the rules do answer; typing their own is one tap
 * away, and so is a person to talk to. Through a portal: the page animates with a transform (CLAUDE.md).
 */
export function StartersV24({ onPick, onClose }: { onPick: (text: string) => void; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  return createPortal(
    <div data-v24-starters="" className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/30" />
      <div role="dialog" aria-modal="true" aria-labelledby="v24-starters-title" className="relative flex max-h-[88dvh] w-full max-w-[520px] flex-col rounded-t-24 bg-surface-default px-20 pb-24 pt-16 text-text-primary lg:rounded-24">
        <div className="flex items-start justify-between gap-12">
          <h2 id="v24-starters-title" className="text-style-title font-semibold text-text-primary">Start from how you feel</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary"><X size={18} aria-hidden="true" /></button>
        </div>
        <p className="text-style-body-small mt-4 text-text-secondary">Tap one, or type your own.</p>
        <ul className="mt-16 flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto">
          {FEELINGS.map((f) => (
            <li key={f.id}>
              <button type="button" data-v24-starter={f.id} onClick={() => onPick(f.id === 'unsure' ? UNSURE_ASK : feelingSentence([f.id]))} className="text-style-body u-press flex min-h-[52px] w-full items-center gap-12 rounded-16 border border-border-subtle bg-surface-default px-16 text-left text-text-primary">
                <f.icon size={18} aria-hidden="true" className="shrink-0 text-gold-600" />
                <span className="min-w-0 flex-1">{f.label}</span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-text-secondary" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-col gap-8">
          <HelpRowV24 at="chat" />
          <button type="button" data-v24-starters-own="" onClick={onClose} className="text-style-body u-press flex min-h-[52px] w-full items-center justify-center rounded-full border border-border-subtle text-text-primary">Type my own</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
