import breatheImg from '../assets/v12/breathe.webp'
import calmImg from '../assets/v12/calm.webp'
import morningImg from '../assets/v12/morning.webp'
import progressImg from '../assets/v12/progress.webp'
import sanctuaryImg from '../assets/v12/sanctuary.webp'
import sleepImg from '../assets/v12/sleep.webp'

interface FeelingCardV13 {
  id: string
  label: string
  line: string
  src: string
  ask: string
}

/**
 * Six "Start from a feeling" photo cards for Design Version 13 Homepage,
 * reusing the clean people-free sanctuary photographs (Sleep, Breathe, Calm,
 * Focus, Reset, Unwind) styled natively for Version 8's warm light surface.
 */
const FEELING_CARDS_V13: readonly FeelingCardV13[] = [
  { id: 'sleep_card', label: 'Sleep', line: 'Let the day go', src: sleepImg, ask: 'Help me sleep better tonight' },
  { id: 'breathe', label: 'Breathe', line: 'Three slow minutes', src: breatheImg, ask: 'Three minutes to breathe' },
  { id: 'calm', label: 'Calm', line: 'Let your shoulders drop', src: calmImg, ask: 'Something to calm me down' },
  { id: 'focus_card', label: 'Focus', line: 'Stay with one thing', src: progressImg, ask: 'Help me stay focused without tension' },
  { id: 'reset', label: 'Reset', line: 'Clear the static', src: morningImg, ask: 'Help me reset and start fresh' },
  { id: 'unwind', label: 'Unwind', line: 'Step out of the noise', src: sanctuaryImg, ask: 'Help me unwind and quiet my mind' },
]

export function StartFromFeelingV13({ onPick }: { onPick: (ask: string, feelingId: string) => void }) {
  return (
    <section className="mt-32" aria-labelledby="v13-start-feeling">
      <h2 id="v13-start-feeling" className="text-[20px] font-medium leading-[26px] tracking-[-0.018em] text-text-primary">
        Start from a feeling
      </h2>
      <div className="-mx-20 mt-14 flex snap-x scroll-px-20 gap-12 overflow-x-auto px-20 pb-4 [scrollbar-width:none] lg:-mx-24 lg:scroll-px-24 lg:px-24">
        {FEELING_CARDS_V13.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onPick(card.ask, card.id)}
            className="u-press u-lift group relative h-[196px] w-[168px] shrink-0 snap-start overflow-hidden rounded-[22px] bg-[#1E1712] text-left shadow-[0_8px_24px_-12px_rgba(27,16,6,0.22)] lg:h-[220px] lg:w-[196px]"
          >
            <img
              src={card.src}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, rgba(12,9,6,0) 38%, rgba(12,9,6,0.42) 68%, rgba(12,9,6,0.84) 100%)',
              }}
            />
            <span className="absolute inset-x-0 bottom-0 z-10 block p-16 text-white">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 -top-20 -z-10 bg-gradient-to-t from-black/65 via-black/35 to-transparent backdrop-blur-sm"
                style={{
                  maskImage: 'linear-gradient(to top, black 62%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to top, black 62%, transparent 100%)',
                }}
              />
              <span className="block text-[18px] font-medium leading-[22px] tracking-[-0.018em]">{card.label}</span>
              <span className="mt-2 block text-[13px] font-normal leading-[17px] text-white/82">{card.line}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
