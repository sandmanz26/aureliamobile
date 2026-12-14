import { readString, writeString } from '../lib/storage'

/**
 * Four simplified Progress page design styles (v1–v4) selectable via the
 * dedicated in-page Progress switcher inside Design Version 13 (`id: 13`).
 *
 * Switching styles updates Progress and all three tabs inside it (Journey,
 * Plan, Data sources) instantly without changing the app-wide Design version.
 */
export type V13Variant = 1 | 2 | 3 | 4

export interface V13ProgressStyleDef {
  variant: V13Variant
  code: 'v1' | 'v2' | 'v3' | 'v4'
  name: string
  tagline: string
}

export const V13_PROGRESS_STYLES: readonly V13ProgressStyleDef[] = [
  {
    variant: 1,
    code: 'v1',
    name: 'Clarity',
    tagline: 'Quiet editorial paper, underline tabs, 7-day plan rhythm.',
  },
  {
    variant: 2,
    code: 'v2',
    name: 'Sanctuary',
    tagline: 'Two-card sanctuary hero, segmented capsule, grouped sources.',
  },
  {
    variant: 3,
    code: 'v3',
    name: 'Focus',
    tagline: 'Centered progress halo, today-first plan, single-tap switches.',
  },
  {
    variant: 4,
    code: 'v4',
    name: 'Nocturne',
    tagline: 'Warm twilight obsidian canvas across all three tabs.',
  },
]

const STYLE_KEY = 'aurelia.v13.progress.style'

export function readV13ProgressStyle(): V13Variant {
  const n = Number(readString(STYLE_KEY))
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : 1
}

export function writeV13ProgressStyle(variant: V13Variant) {
  writeString(STYLE_KEY, String(variant))
}

export const v13ProgressStyleOf = (variant: V13Variant): V13ProgressStyleDef =>
  V13_PROGRESS_STYLES.find((s) => s.variant === variant) ?? V13_PROGRESS_STYLES[0]
