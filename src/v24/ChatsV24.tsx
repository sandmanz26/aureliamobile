import { Plus, X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { ChatKept } from '../chat/ChatSessionContext'

const when = (at: number, now = Date.now()) => {
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`
}

/**
 * Design 24 (J535): the person's conversations. The open one first, then the ones kept, newest first; a tap goes to
 * one, with its thread and its session as they were left. New chat starts another and keeps this one. Design 8's
 * sheet and rows; through a portal, as every sheet (CLAUDE.md).
 */
export function ChatsV24({ open, chats, onOpen, onNew, onClose }: { open: { title: string | null }; chats: ChatKept[]; onOpen: (id: number) => void; onNew: () => void; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  return createPortal(
    <div data-v24-chats="" className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/30" />
      <div role="dialog" aria-modal="true" aria-labelledby="v24-chats-title" className="relative flex max-h-[88dvh] w-full max-w-[520px] flex-col rounded-t-24 bg-surface-default px-20 pb-24 pt-16 text-text-primary lg:rounded-24">
        <div className="flex items-start justify-between gap-12">
          <h2 id="v24-chats-title" className="text-style-title font-semibold text-text-primary">Your chats</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-border-subtle text-text-primary"><X size={18} aria-hidden="true" /></button>
        </div>
        <ul className="mt-16 flex min-h-0 flex-1 flex-col overflow-y-auto">
          <li>
            <div data-v24-chat="open" aria-current="true" className="flex min-h-[56px] items-center gap-12">
              <span className="text-style-body min-w-0 flex-1 truncate text-text-primary">{open.title ?? 'New chat'}</span>
              <span className="text-style-body-small shrink-0 text-text-secondary">Open now</span>
            </div>
          </li>
          {chats.map((c) => (
            <li key={c.id} className="border-t border-border-subtle">
              <button type="button" data-v24-chat="kept" onClick={() => onOpen(c.id)} className="u-press flex min-h-[56px] w-full items-center gap-12 text-left">
                <span className="text-style-body min-w-0 flex-1 truncate text-text-primary">{c.title}</span>
                <span className="text-style-body-small shrink-0 text-text-secondary">{when(c.at)}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" data-v24-chat-new="" onClick={onNew} className="v8-cta text-style-body u-press mt-16 flex min-h-[52px] w-full items-center justify-center gap-8 rounded-full font-medium">
          <Plus size={18} aria-hidden="true" />
          New chat
        </button>
      </div>
    </div>,
    document.body,
  )
}
