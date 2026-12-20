import { ArrowUp, Mic, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { createPortal } from 'react-dom'

/**
 * Design v15 player: the chat flipped up from below by the sparkle — a peek
 * sheet about a fifth of the screen with the context it was asked from as a
 * chip, and text or voice. Portalled (a transformed page would pin a fixed
 * overlay to the page box). Send hands the words and the context to the
 * session's chat; the player does not answer itself.
 */
export function PlayerAskSheetV15({
  chip,
  onSend,
  onVoice,
  onClose,
}: {
  chip: string
  onSend: (message: string) => void
  onVoice: () => void
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    field.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function submit(e: FormEvent) {
    e.preventDefault()
    if (text.trim()) onSend(text)
  }

  return createPortal(
    <div className="fixed inset-0 z-50" data-v15-player-ask="">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/30" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Ask Aurelia"
        className="v15-player-ask absolute inset-x-0 bottom-0 mx-auto flex min-h-[20dvh] w-full max-w-[402px] flex-col gap-12 rounded-t-[24px] bg-surface-default px-20 pt-10 text-text-primary shadow-lg lg:max-w-[560px]"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
      >
        <span aria-hidden="true" className="mx-auto h-4 w-36 rounded-full bg-espresso-200" />
        <div className="flex items-center gap-8">
          <span data-v15-context-chip="" className="inline-flex min-w-0 items-center gap-6 rounded-full bg-espresso-100 px-12 py-6 text-[13px] font-semibold leading-[18px]">
            <Sparkles size={14} aria-hidden="true" className="shrink-0 text-[#F2B705]" />
            <span className="truncate">{chip}</span>
          </span>
          <span className="flex-1" />
          <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-32 items-center justify-center rounded-full text-icon-strong">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} className="flex items-center gap-8 rounded-full border border-espresso-200 py-4 pr-4 pl-16">
          <input
            ref={field}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask about this chapter"
            aria-label="Ask about this chapter"
            className="min-w-0 flex-1 bg-transparent text-[15px] leading-[22px] outline-none"
          />
          {text.trim() ? (
            <button type="submit" aria-label="Send" className="u-press flex size-36 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FFE682_0%,#F2B705_50%,#FF881B_100%)] text-espresso-950">
              <ArrowUp size={18} />
            </button>
          ) : (
            <button type="button" aria-label="Speak instead" onClick={onVoice} className="u-press flex size-36 items-center justify-center rounded-full bg-espresso-100 text-icon-strong">
              <Mic size={18} />
            </button>
          )}
        </form>
      </section>
    </div>,
    document.body,
  )
}
