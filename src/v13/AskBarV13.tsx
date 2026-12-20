import { ArrowUp } from 'lucide-react'
import { useState, type FormEvent } from 'react'

/** The end of the Overview: once you have seen it, ask about it. Sends to a chat; in the page, never floating (U281). */
/** `pgSection`: the playground's section key (U288); inert elsewhere. */
export function AskBarV13({ onAsk, pgSection }: { onAsk: (text: string) => void; pgSection?: string }) {
  const [text, setText] = useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (text.trim()) onAsk(text.trim())
  }
  return (
    <form
      data-v13-ask-bar=""
      data-pg-section={pgSection}
      onSubmit={submit}
      className="flex h-56 items-center gap-8 rounded-full border border-[#EAD9BC] bg-white pl-20 pr-6 focus-within:border-[#E9A23B]"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ask about your progress"
        aria-label="Ask Aurelia about your progress"
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-text-primary outline-none placeholder:text-text-secondary"
      />
      <button
        type="submit"
        aria-label="Ask"
        disabled={!text.trim()}
        className="u-press flex size-44 shrink-0 items-center justify-center rounded-full bg-[#331B04] text-white disabled:bg-[#EFE7DB] disabled:text-[#8A7C6D]"
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
    </form>
  )
}
