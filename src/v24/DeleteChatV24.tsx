import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/**
 * Design 24 (J548): deleting a chat removes something, so it is asked first, never done on one tap (the rule of
 * `DisconnectV24`). The safe answer has the focus and is the main button; Escape and a tap outside keep the chat.
 * The words say only what the code does: the chat, with what was built in it, leaves this device; the plan and its
 * check-ins are kept on the plan and are not touched.
 */
export function DeleteChatV24({ title, onKeep, onDelete }: { title: string; onKeep: () => void; onDelete: () => void }) {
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
  const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive-primary'
  return createPortal(
    <div data-v24-delete-chat="" className="u-fade fixed inset-0 z-[60] flex items-end justify-center bg-icon-strong/40 p-16 lg:items-center" onClick={onKeep}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="v24-delete-chat-title"
        aria-describedby="v24-delete-chat-text"
        className="w-full rounded-24 bg-surface-default p-20 sm:max-w-[420px]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="v24-delete-chat-title" className="text-style-title font-semibold text-text-primary">Delete this chat?</h2>
        <p id="v24-delete-chat-text" className="text-style-body-small mt-8 text-text-secondary">
          <span className="line-clamp-2 text-text-primary">“{title}”</span>
          The chat and anything built in it will be removed from this phone, and cannot be brought back. Your plan and your check-ins stay as they are.
        </p>
        <div className="mt-20 flex flex-col gap-8">
          <button ref={keep} type="button" data-v24-keep-chat="" onClick={onKeep} className={`text-style-body flex min-h-[48px] w-full items-center justify-center rounded-16 bg-interactive-primary font-semibold text-text-inverse ${focus}`}>
            Keep
          </button>
          <button type="button" data-v24-delete-chat-yes="" onClick={onDelete} className={`text-style-body flex min-h-[48px] w-full items-center justify-center rounded-16 border border-border-default text-text-primary ${focus}`}>
            Delete
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
