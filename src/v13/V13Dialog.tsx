import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * v13's detail pop-up (U272): a bottom sheet below `lg`, a centred dialog
 * from `lg` up. Rendered through a portal (a routed page is transformed, so
 * `fixed` inside it would pin to the page box). role="dialog" + aria-modal,
 * focus moves in and is trapped, Escape and the backdrop close it, and focus
 * goes back to whatever opened it.
 */
export function V13Dialog({
  title,
  eyebrow,
  onClose,
  children,
  footer,
  name,
}: {
  title: string
  eyebrow?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  /** data-v13-dialog value, for tests and probes. */
  name?: string
}) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const node = panel.current
    const start = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node
    start?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !node) return
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || active === node)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      if (opener && typeof opener.focus === 'function' && opener.isConnected) opener.focus()
    }
  }, [])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      data-v13-dialog-backdrop=""
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#1B1006]/40 backdrop-blur-[2px] lg:items-center lg:p-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-v13-dialog={name ?? ''}
        className="flex max-h-[88dvh] w-full max-w-[480px] flex-col rounded-t-[28px] bg-[#FCF9F4] text-[#231910] shadow-[0_-18px_48px_-24px_rgba(27,16,6,0.45)] outline-none lg:max-h-[80dvh] lg:rounded-[28px]"
      >
        <div aria-hidden="true" className="mx-auto mt-10 h-4 w-36 shrink-0 rounded-full bg-[#D9CEBE] lg:hidden" />
        <div className="flex shrink-0 items-start justify-between gap-12 px-20 pt-14 lg:pt-22">
          <div className="min-w-0">
            {eyebrow && <p className="text-[12px] font-medium text-[#9A5B0C]">{eyebrow}</p>}
            <h2 id={titleId} className="mt-2 text-[20px] font-medium leading-[26px] tracking-[-0.015em]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="u-press -mr-6 flex size-40 shrink-0 items-center justify-center rounded-full text-[#7A6B5C] hover:bg-[#EFE8DE]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-20 pb-16 pt-14">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-[#EFE8DD] px-20 pb-[max(16px,env(safe-area-inset-bottom))] pt-12 lg:pb-20">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
