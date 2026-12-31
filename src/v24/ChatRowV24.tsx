/**
 * Design 24: one chat, wherever chats are listed (Progress and the Chats page, J547). Its first words and when, then
 * one line the caller gives: its plan and where the plan stands, and its session if one was built. One tap opens it.
 */
export function ChatRowV24({ id, title, when, line, onOpen }: { id: number; title: string; when: string; line: string; onOpen: () => void }) {
  return (
    <button type="button" data-v24-chat-card={id} data-v24-chat-row="" data-v24-clear="" onClick={onOpen} className="u-press flex min-h-[64px] w-full min-w-0 flex-col justify-center gap-2 rounded-16 border border-border-subtle bg-surface-default px-16 py-10 text-left">
      <span className="flex w-full items-baseline gap-12">
        <span data-v24-chat-title="" className="text-style-body min-w-0 flex-1 truncate text-text-primary">{title}</span>
        <span className="text-style-body-small shrink-0 text-text-secondary">{when}</span>
      </span>
      {line && <span data-v24-chat-line="" className="text-style-body-small block w-full truncate text-text-secondary">{line}</span>}
    </button>
  )
}
