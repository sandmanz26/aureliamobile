import { ChartColumn, Database, Play, Scale, Sigma, SkipForward, type LucideIcon } from 'lucide-react'
import type { SimTab } from '../data/simulation/simulation'
import type { Verdict } from '../data/simulation/verdict'

/**
 * Simulation Board (U317, J424): one type scale and one spacing rhythm for every tab. The product owner: "fix the
 * heading levels so it is easier to read", "Results is too cramped", "the interface is less than optimal".
 *
 * Headings (semantic level = visual level, never skipped):
 *   h1  the page title (PageHeader)
 *   h2  a section group on a tab (SIM_H2, through <SimSection>): icon + title + one muted line
 *   h3  a block or card inside a group (SIM_H3)
 *   h4  a card inside an h3 block (SIM_H4)
 *   small uppercase labels on a stat tile are not headings: <p className={SIM_LABEL}>
 *
 * Rhythm (px, `--spacing: 1px`): 48 between groups (SIM_TAB), 20 between the blocks of a group (SimSection),
 * 16 between cards (SIM_GRID), 12–16 inside a card (SIM_CARD / SIM_TILE). Gaps live on the parent's `gap`,
 * not on children's margins (CLAUDE.md: one rule per gap).
 */

/** h2: a section group. */
export const SIM_H2 = 'text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] text-adm-ink'
/** h3: a block or card title inside a group. */
export const SIM_H3 = 'flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-semibold leading-[1.35] text-adm-ink [&>svg]:shrink-0 [&>svg]:text-adm-muted'
/** h4: a card title inside an h3 block. */
export const SIM_H4 = 'flex flex-wrap items-center gap-x-6 gap-y-2 text-13 font-semibold leading-[1.4] text-adm-ink [&>svg]:shrink-0 [&>svg]:text-adm-muted'
/** A stat tile's label: not a heading. */
export const SIM_LABEL = 'flex flex-wrap items-center gap-x-6 gap-y-2 text-11 font-semibold uppercase leading-[1.4] tracking-[0.06em] text-adm-muted'
/** The muted line under a heading. */
export const SIM_SUB = 'text-13 leading-[1.5] text-adm-muted'
/** A card: 16px inside. */
export const SIM_CARD = 'rounded-12 border border-adm-line bg-adm-surface px-16 py-14'
/** A dense card or stat tile: 12–14px inside. */
export const SIM_TILE = 'rounded-8 border border-adm-line bg-adm-surface px-14 py-12'
/** A tab panel's stack of section groups. */
export const SIM_TAB = 'mt-24 flex min-w-0 flex-col gap-48'
/** Cards in a grid. */
export const SIM_GRID = 'grid min-w-0 gap-16'
/** A disclosure's summary row ("More detail", "See all", "Attempt 1 numbers"): the same look everywhere. */
export const SIM_SUMMARY = 'inline-flex min-h-32 cursor-pointer list-none items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 py-6 text-13 font-semibold text-adm-ink-2 hover:bg-adm-hover hover:text-adm-ink focus-visible:outline-2 focus-visible:outline-adm-s1 [&::-webkit-details-marker]:hidden'

/** U317: the verdict's status pill: one word, its own semantic colour (green, red, amber, grey), never the gold accent.
 *  Shared by the verdict and the header trend (J433). */
export const VERDICT_PILL: Record<Verdict, string> = {
  better: 'bg-adm-good-ink text-adm-surface',
  worse: 'bg-adm-critical-ink text-adm-surface',
  mixed: 'bg-adm-warning/25 text-adm-ink',
  same: 'bg-adm-hover text-adm-ink-2 ring-1 ring-inset ring-adm-line',
  'not-better': 'bg-adm-hover text-adm-ink-2 ring-1 ring-inset ring-adm-line',
}

export const SIM_CSS = `@keyframes sim-in{from{opacity:0;transform:translateY(6px)}}
.sim-in{animation:sim-in 260ms cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion: reduce){.sim-in{animation:none}}
.sim-tabs{scrollbar-width:thin}`

export const FRAME_W = 402
/** The phone is drawn at this share of its real size so the whole device fits a laptop screen (U301). */
export const PHONE_SCALE = 0.7
/** The column the scaled phone sits in: the scaled frame plus the 7px bezel on each side. */
export const PHONE_COL = Math.round(FRAME_W * PHONE_SCALE) + 14

export const TAB_META: Record<SimTab, { label: string; icon: LucideIcon }> = {
  results: { label: 'Results', icon: ChartColumn },
  simulation: { label: 'Simulation', icon: Play },
  learning: { label: 'Learning', icon: Scale },
  data: { label: 'Data used', icon: Database },
  next: { label: 'Next iteration', icon: SkipForward },
  math: { label: 'Loop & math', icon: Sigma },
}
