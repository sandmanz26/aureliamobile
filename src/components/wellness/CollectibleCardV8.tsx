import type { ReactNode } from 'react'
import type { CardStat } from '../../lib/journeyStory'
import { AureliaLogo } from '../ui/AureliaLogo'

/**
 * The collectible flip card, design v8. U228 (J317) drew it after the
 * business owner's Wrapped reference; U229 (J318) keeps the interaction and
 * redraws it in Aurelia's own language ("replicates Spotify too much"): one
 * rounded espresso card with a fine gold hairline, a gold-foil top ribbon
 * with the Aurelia mark and the StateFlip phase (Mood / Habit / Skill), a
 * cover in a gold ring with a soft glow, the title in cream at 850 with
 * comfortable tracking, and gold small-caps labels. The back carries why,
 * three facts, a power out of 100 on a thin gold meter and the top
 * track/technique. Shared by the "For you" deck and the story's "What helped
 * most" card. The flip is CSS (.v8-flip in versions.css); reduced motion
 * swaps faces without turning.
 */

export interface CollectibleBack {
  why: string
  facts: CardStat[]
  power: number
  top: CardStat
}

/** Phase accents from the tokens: rose (red-300), amber-400, green-300. */
const PHASE_DOT: Record<string, string> = {
  Mood: 'bg-red-300',
  Habit: 'bg-amber-400',
  Skill: 'bg-green-300',
}

function phaseOf(stats: CardStat[], facts: CardStat[] = []): string | undefined {
  return [...stats, ...facts].find((s) => s.label === 'Phase' || s.label === 'Starts')?.value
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
  /** The ribbon's label, e.g. "For you · No. 1". */
  band: string
  /** The power, shown at the ribbon's end. */
  bandNumber: number
  title: string
  stats: CardStat[]
  back: CollectibleBack
  cover?: string
  /** Drawn art in place of a photo. */
  art?: ReactNode
  flipped: boolean
}) {
  const phase = phaseOf(stats, back.facts)
  return (
    <span className="v8-flip block size-full" data-flipped={flipped}>
      <span className="v8-flip-inner relative block size-full">
        {/* Front */}
        <span className="v8-face v8-face-front v8-card-body absolute inset-0 flex flex-col overflow-hidden rounded-[32px]">
          <Ribbon text={band} n={bandNumber} phase={phase} />
          <span className="relative flex min-h-0 flex-1 flex-col px-20 pb-20 pt-20">
            <span className="relative mx-auto block size-[140px] shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_30%_30%,#7D4E09,#241503)] shadow-[0_0_0_1px_rgba(255,210,66,0.85),0_0_0_7px_rgba(242,183,5,0.12),0_0_48px_rgba(242,183,5,0.35)]">
              {cover ? <img src={cover} alt="" draggable={false} className="pointer-events-none size-full object-cover" /> : art}
              {cover && <span className="absolute inset-0 bg-[linear-gradient(160deg,rgba(255,210,66,0.35),rgba(255,136,27,0.15)_50%,rgba(36,21,3,0.45))] mix-blend-soft-light" aria-hidden="true" />}
            </span>
            <span className="v8-num mt-auto block pt-12 text-[34px] leading-[38px] text-gold-100">{title}</span>
            <span className="mt-12 block h-px w-full bg-[linear-gradient(90deg,rgba(255,210,66,0.7),rgba(255,210,66,0))]" aria-hidden="true" />
            <span className="mt-10 grid grid-cols-2 gap-12">
              {stats.map((s) => (
                <Stat key={s.label} s={s} />
              ))}
            </span>
          </span>
        </span>

        {/* Back */}
        <span className="v8-face v8-face-back v8-card-body absolute inset-0 flex flex-col overflow-hidden rounded-[32px]">
          <Ribbon text={band} n={bandNumber} phase={phase} />
          <span className="relative flex min-h-0 flex-1 flex-col px-20 pb-20 pt-18">
            <span className="v8-num block text-[28px] leading-[32px] text-gold-100">{title}</span>
            <span className="mt-6 block text-[13px] leading-[18px] text-gold-50/75">{back.why}</span>
            <span className="mt-12 block h-px w-full bg-[linear-gradient(90deg,rgba(255,210,66,0.7),rgba(255,210,66,0))]" aria-hidden="true" />
            <span className="mt-12 grid grid-cols-2 gap-x-12 gap-y-14">
              {back.facts.map((s) => (
                <Stat key={s.label} s={s} />
              ))}
              <span className="flex min-w-0 flex-col">
                <span className="v8-caps">Power</span>
                <span className="v8-num text-[24px] leading-[30px] text-gold-50">
                  {back.power}
                  <span className="v8-soft text-[14px] text-gold-50/60">/100</span>
                </span>
                <span className="mt-4 block h-2 w-full overflow-hidden rounded-full bg-gold-50/15" aria-hidden="true">
                  <span className="block h-full rounded-full bg-[linear-gradient(90deg,#FFE682,#FF881B)]" style={{ width: `${back.power}%` }} />
                </span>
              </span>
            </span>
            <span className="mt-auto flex items-center gap-12 rounded-16 bg-gold-50/5 p-8 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.2)]">
              {cover ? (
                <img src={cover} alt="" draggable={false} className="pointer-events-none size-44 shrink-0 rounded-12 object-cover" />
              ) : (
                <span className="v8-foil size-44 shrink-0 rounded-12" aria-hidden="true" />
              )}
              <span className="flex min-w-0 flex-col">
                <span className="v8-caps">{back.top.label}</span>
                <span className="v8-num truncate text-[16px] leading-[22px] text-gold-50">{back.top.value}</span>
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
      <span className="v8-num truncate text-[24px] leading-[30px] text-gold-50">{s.value}</span>
    </span>
  )
}

/** The gold-foil ribbon: Aurelia mark, label, phase colour, power. */
function Ribbon({ text, n, phase }: { text: string; n: number; phase?: string }) {
  return (
    <span className="v8-foil relative flex h-40 shrink-0 items-center gap-8 px-16 text-espresso-950" aria-hidden="true">
      <AureliaLogo iconSize={18} markOnly className="rounded-4 shadow-[0_0_0_1px_rgba(36,21,3,0.25)]" />
      <span className="min-w-0 flex-1 truncate text-[10px] font-bold uppercase leading-[14px] tracking-[0.16em]">{text}</span>
      {phase && (
        <span className="flex shrink-0 items-center gap-4 rounded-full bg-espresso-950/85 px-8 py-2 text-[10px] font-bold uppercase leading-[14px] tracking-[0.12em] text-gold-100">
          <span className={`size-6 rounded-full ${PHASE_DOT[phase] ?? 'bg-gold-300'}`} />
          {phase}
        </span>
      )}
      <span className="v8-num shrink-0 text-[13px] leading-[16px]">{n}</span>
    </span>
  )
}

/** The cards stacked behind the top one: espresso with a gold hairline and a foil edge. */
export function CardStackBack({ count = 2, from = 1 }: { count?: number; from?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, k) => from + count - 1 - k).map((depth) => (
        <span
          key={depth}
          className="v8-card-body absolute inset-0 overflow-hidden rounded-[32px]"
          style={{ transform: `translateY(${depth * 16}px) scale(${1 - depth * 0.05})`, opacity: 1 - depth * 0.25 }}
          aria-hidden="true"
        >
          <span className="v8-foil absolute inset-x-0 bottom-0 h-6 opacity-80" />
        </span>
      ))}
    </>
  )
}
