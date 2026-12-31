import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/**
 * Design v24 (J544): disconnecting an app changes what Aurelia can use, so it is asked first, never done on one
 * tap. The safe answer has the focus and is the main button; Escape and a tap outside keep the app connected.
 * The words say only what the code does: the connection is switched off on this device; the plan and the
 * check-ins are not touched, and nothing was read from a device (the readings are examples until a backend exists).
 */
export function DisconnectV24({ name, reads, onKeep, onDisconnect }: { name: string; reads: string; onKeep: () => void; onDisconnect: () => void }) {
  const keep = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null
    keep.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onKeep()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      before?.focus()
    }
  }, [onKeep])
  return createPortal(
    <div data-v24-disconnect="" className="u-fade fixed inset-0 z-[60] flex items-end justify-center bg-icon-strong/40 p-16 lg:items-center" onClick={onKeep}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="v24-disconnect-title"
        aria-describedby="v24-disconnect-text"
        className="w-full rounded-24 bg-surface-default p-20 sm:max-w-[420px]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="v24-disconnect-title" className="text-style-title font-semibold text-text-primary">Disconnect {name}?</h2>
        <p id="v24-disconnect-text" className="text-style-body-small mt-8 text-text-secondary">
          Aurelia will stop using {reads} when it talks with you. Your plan and your check-ins stay as they are. You can connect it again at any time.
        </p>
        <div className="mt-20 flex flex-col gap-8">
          <button ref={keep} type="button" data-v24-keep="" onClick={onKeep} className="text-style-body flex min-h-[48px] w-full items-center justify-center rounded-16 bg-interactive-primary font-semibold text-text-inverse">
            Keep connected
          </button>
          <button type="button" data-v24-disconnect-yes="" onClick={onDisconnect} className="text-style-body flex min-h-[48px] w-full items-center justify-center rounded-16 border border-border-default text-text-primary">
            Disconnect
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
