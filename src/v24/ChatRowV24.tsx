import { AudioLines } from 'lucide-react'
import { NeedMarkV24 } from './NeedMarkV24'

/**
 * Design 24: one chat, wherever chats are listed (Progress and the Chats page, J547; drawn again in J549). The mark
 * of its need first, then its first words and when, then one line the caller gives (its plan and where the plan
 * stands), and its session as a small chip when one was built in it. One tap opens it.
 */
const SESSION = 'Session: '

export function ChatRowV24({ id, title, when, line, goal = null, yours = false, onOpen }: { id: number; title: string; when: string; line: string; goal?: string | null; yours?: boolean; onOpen: () => void }) {
  const parts = line ? line.split(' · ') : []
  const words = parts.filter((p) => !p.startsWith(SESSION))
  const session = parts.find((p) => p.startsWith(SESSION))?.slice(SESSION.length)
  return (
    <button type="button" data-v24-chat-card={id} data-v24-chat-row="" data-v24-clear="" onClick={onOpen} className="u-press flex min-h-[68px] w-full min-w-0 items-center gap-12 rounded-16 border border-border-subtle bg-surface-default p-12 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interactive-primary">
      <NeedMarkV24 goal={goal} yours={yours} />
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="flex w-full items-baseline gap-12">
          <span data-v24-chat-title="" className="text-style-body min-w-0 flex-1 truncate font-semibold text-text-primary">{title}</span>
          <span className="text-style-caption shrink-0 text-text-secondary">{when}</span>
        </span>
        {line && (
          <span data-v24-chat-line="" className="text-style-body-small w-full text-text-secondary">
            {/* A second line breaks between the parts, never inside "chapter 2 next". */}
            <span className="line-clamp-2">
              {words.map((part, i) => (
                <span key={i} className="inline-block max-w-full overflow-hidden text-ellipsis whitespace-pre align-bottom">
                  {part}
                  {i < words.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </span>
            {session && (
              <span data-v24-chat-session="" className="text-style-caption mt-6 inline-flex h-24 max-w-full items-center gap-6 rounded-full bg-background-elevated px-8 text-text-primary">
                <AudioLines size={12} aria-hidden="true" className="shrink-0" />
                <span className="sr-only">{words.length ? ' · ' : ''}{SESSION}</span>
                <span className="truncate">{session}</span>
              </span>
            )}
          </span>
        )}
      </span>
    </button>
  )
}
