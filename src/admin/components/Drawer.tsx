import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * The one right-side drawer of Admin → Reports (U129, J182): a click shows
 * the detail beside the page instead of leaving it. Portaled (a transformed
 * page would pin a fixed box to itself), modal, with focus kept inside while
 * it is open and given back on close. Escape, the overlay and the close
 * button all close it. Below `lg` it is a full-width sheet.
 *
 * Header (U231, J320): an optional 40px leading `icon` (a task icon or an
 * initial in a coloured circle), then kicker, title and `meta` in one column,
 * then the close button, all on one grid line so every drawer aligns.
 */
export function Drawer({ open, title, kicker, icon, meta, onClose, footer, wide = false, children }: { open: boolean; title: string; kicker?: string; icon?: ReactNode; meta?: ReactNode; onClose: () => void; footer?: ReactNode; /** J437: a wider panel at lg (720px instead of 460px); below lg it is the same full-width sheet. */ wide?: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const titleId = useId()

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('[data-drawer-close]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !panel.current) return
      const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      } else if (!panel.current.contains(document.activeElement)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      before?.focus()
    }
  }, [open])

  if (!open) return null
  return createPortal(
    <div className="adm-root fixed inset-0 z-50 flex justify-end">
      <div aria-hidden="true" data-drawer-overlay className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex h-full w-full flex-col bg-adm-surface shadow-2xl ${wide ? 'lg:max-w-[720px]' : 'lg:max-w-[460px]'}`}
      >
        <div data-drawer-header="" className="flex items-center gap-12 border-b border-adm-line px-16 py-16 lg:px-20">
          {icon && <span className="flex size-40 shrink-0 items-center justify-center">{icon}</span>}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {kicker && <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-adm-muted">{kicker}</span>}
            <h2 id={titleId} className="text-[20px] font-semibold leading-[26px] tracking-[-0.01em] text-adm-ink">
              {title}
            </h2>
            {meta && <div className="mt-2 text-[14px] leading-[1.45] text-adm-ink-2">{meta}</div>}
          </div>
          <button
            type="button"
            aria-label="Close"
            data-drawer-close
            onClick={onClose}
            className="flex size-40 shrink-0 items-center justify-center self-start rounded-full text-adm-muted hover:bg-adm-hover hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-accent"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-16 overflow-y-auto px-16 py-16 text-[16px] leading-[1.6] lg:px-20">{children}</div>
        {footer && <div className="flex flex-wrap items-center gap-8 border-t border-adm-line px-16 py-12 lg:px-20">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
