import type { ReactNode } from 'react'
import type { CardStat } from '../../lib/journeyStory'

/**
 * The collectible flip card, design v8 (U228, J317): the business owner's
 * Wrapped reference ("5th top artist" card) in Aurelia's colours. A near-black
 * card with a sparkle grain, a vertical iridescent band reading
 * "AURELIA · <band>", a circular cover with a soft rim, a big heavy condensed
 * title and two small-caps stats. The back mirrors the band to the left and
 * carries why, three facts, a power out of 100 and the top track/technique.
 * Shared by the "For you" deck and the story's "What helped most" card.
 * The flip itself is CSS (.v8-flip in versions.css); reduced motion swaps
 * faces without turning.
 */

export interface CollectibleBack {
  why: string
  facts: CardStat[]
  power: number
  top: CardStat
}

export function CollectibleCardV8({
  band,
  bandNumber,
  title,
  stats,
  back,
  cover,
  art,
  flipped,
}: {
  /** After "AURELIA ·", e.g. "FOR YOU · #1". */
  band: string
  /** The small number at the foot of the band (the power). */
  bandNumber: number
  title: string
  stats: CardStat[]
  back: CollectibleBack
  cover?: string
  /** Drawn art in place of a photo. */
  art?: ReactNode
  flipped: boolean
}) {
  return (
    <span className="v8-flip block size-full" data-flipped={flipped}>
      <span className="v8-flip-inner relative block size-full">
        {/* Front: band on the right */}
        <span className="v8-face v8-face-front absolute inset-0 flex">
          <span className="v8-card-body v8-sparkle relative flex min-w-0 flex-1 flex-col rounded-l-[32px] rounded-tr-[48px] rounded-br-8 px-20 pb-20 pt-24">
            <span className="relative mx-auto block size-[148px] shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_30%_30%,#6B3A10,#1E0F02)] shadow-[0_0_0_3px_rgba(255,255,255,0.55),0_0_0_6px_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.6)]">
              {cover ? <img src={cover} alt="" draggable={false} className="pointer-events-none size-full object-cover" /> : art}
            </span>
            <span className="v8-iri-text v8-cond mt-auto block pt-16 text-[40px] leading-[40px]">{title}</span>
            <span className="mt-12 block h-px w-full bg-white/40" aria-hidden="true" />
            <span className="mt-10 grid grid-cols-2 gap-12">
              {stats.map((s) => (
                <Stat key={s.label} s={s} />
              ))}
            </span>
          </span>
          <Band text={band} n={bandNumber} side="right" />
        </span>

        {/* Back: band on the left */}
        <span className="v8-face v8-face-back absolute inset-0 flex">
          <Band text={band} n={bandNumber} side="left" />
          <span className="v8-card-body v8-sparkle relative flex min-w-0 flex-1 flex-col rounded-r-[32px] rounded-tl-8 rounded-bl-8 rounded-tr-[48px] px-20 pb-20 pt-24">
            <span className="v8-iri-text v8-cond block text-[32px] leading-[34px]">{title}</span>
            <span className="mt-8 block text-[13px] leading-[18px] text-white/75">{back.why}</span>
            <span className="mt-12 block h-px w-full bg-white/40" aria-hidden="true" />
            <span className="mt-12 grid grid-cols-2 gap-x-12 gap-y-14">
              {back.facts.map((s) => (
                <Stat key={s.label} s={s} />
              ))}
              <span className="flex min-w-0 flex-col">
                <span className="v8-caps">Power</span>
                <span className="v8-cond text-[26px] leading-[30px] text-[#E9F6EE]">
                  {back.power}
                  <span className="text-[14px] text-white/70">/100</span>
                </span>
              </span>
            </span>
            <span className="mt-auto flex items-center gap-12 pt-12">
              {cover ? (
                <img src={cover} alt="" draggable={false} className="pointer-events-none size-48 shrink-0 rounded-4 object-cover grayscale-[40%]" />
              ) : (
                <span className="v8-iri size-48 shrink-0 rounded-4" aria-hidden="true" />
              )}
              <span className="flex min-w-0 flex-col">
                <span className="v8-caps">{back.top.label}</span>
                <span className="v8-cond truncate text-[18px] leading-[22px] text-[#E9F6EE]">{back.top.value}</span>
              </span>
            </span>
          </span>
        </span>
      </span>
    </span>
  )
}

function Stat({ s }: { s: CardStat }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="v8-caps">{s.label}</span>
      <span className="v8-cond truncate text-[26px] leading-[30px] text-[#E9F6EE]">{s.value}</span>
    </span>
  )
}

function Band({ text, n, side }: { text: string; n: number; side: 'left' | 'right' }) {
  return (
    <span
      className={`v8-iri relative flex w-[44px] shrink-0 flex-col items-center justify-between py-16 text-[#1E0F02] ${side === 'right' ? 'rounded-r-[32px] rounded-l-8' : 'rounded-l-[32px] rounded-r-8'}`}
      aria-hidden="true"
    >
      <span className="v8-vertical text-[17px] font-bold v8-heavy leading-none tracking-[-0.02em]">AURELIA</span>
      <span className="v8-vertical text-[10px] font-bold uppercase leading-none tracking-[0.12em]">{text}</span>
      <span className="v8-vertical text-[11px] font-bold tabular-nums leading-none">{n}</span>
    </span>
  )
}

/** The ghost cards fanned behind the top one: iridescent edges, offset and turned. */
export function CardStackBack({ count = 2, from = 1 }: { count?: number; from?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, k) => from + count - 1 - k).map((depth) => (
        <span
          key={depth}
          className="absolute inset-0 rounded-[32px] bg-[linear-gradient(100deg,#7E6AE8_0%,#9FC7F2_45%,#BFE6D8_75%,#FFC24D_100%)] shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          style={{ transform: `translate(${depth * 7}px, ${depth * 13}px) rotate(${depth * 1.2}deg)`, filter: `brightness(${1 - depth * 0.18})` }}
          aria-hidden="true"
        >
          <span className="absolute inset-y-0 left-0 right-[44px] rounded-l-[32px] rounded-tr-[48px] bg-[#0F0904]" />
        </span>
      ))}
    </>
  )
}
