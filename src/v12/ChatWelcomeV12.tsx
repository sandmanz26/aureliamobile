import { ChevronRight } from 'lucide-react'
import { CURRENT_USER } from '../lib/people'
import { Photo } from './parts'
import { HOUR_PHOTO, WAYS } from './photos'
import { dayPart, firstName } from './store'
import './v12.css'

/**
 * The chat's opening, design v12 round seven: opens on the hour's bespoke
 * sanctuary photograph with Aurelia's calm greeting, then three tactile ways in
 * paired with our bespoke Sleep, Breathe and Calm photographs. Adapts
 * seamlessly to light travertine and obsidian dark variants.
 */
export default function ChatWelcomeV12({ onPrompt }: { onPrompt: (text: string) => void }) {
  const part = dayPart()
  const name = firstName(CURRENT_USER)
  const line =
    part === 'morning'
      ? 'How did the night treat you?'
      : part === 'afternoon'
        ? 'How is the day sitting with you?'
        : part === 'evening'
          ? 'How was today, really?'
          : 'It’s late. What’s on your mind?'

  return (
    <div className="v12x v12-chat-welcome -mx-20 min-h-0! bg-transparent! px-20 pt-6" style={{ minHeight: 0 }}>
      <div className="photo rise relative h-[290px]">
        <Photo src={HOUR_PHOTO[part]} eager />
        <div className="absolute inset-x-0 bottom-0 z-10 p-22 text-white">
          <p className="t-foot text-white/76">Aurelia</p>
          <p className="mt-4 text-[26px] font-medium leading-[31px] tracking-[-0.024em]">
            {name ? `${name}, I’m here.` : 'I’m here.'} {line}
          </p>
        </div>
      </div>

      <p className="t-body ink2 rise rise-2 mt-18">
        Say it in your own words, or start from one of these. I’ll shape something for where you are.
      </p>

      <div className="card rise rise-3 mt-16 px-14">
        {WAYS.map((w) => (
          <button
            key={w.label}
            type="button"
            onClick={() => onPrompt(w.ask)}
            className="hair press flex w-full items-center gap-14 py-12 text-left"
          >
            <span className="relative size-[52px] shrink-0 overflow-hidden rounded-16">
              <Photo src={w.src} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="t-body block font-medium">{w.ask}</span>
              <span className="t-foot ink2 mt-2 block">
                {w.label} · {w.line.toLowerCase()}
              </span>
            </span>
            <ChevronRight size={17} className="ink3 shrink-0" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}
