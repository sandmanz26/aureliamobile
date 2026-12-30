import { useEffect, useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'
import { DISCOVER_LAYOUTS } from './discoverLab'

/**
 * The review panel of design 24 (J539): a few looks to compare, switchable from any page, and a text of the
 * choices to copy and send. A tool for choosing on staging; each control goes away when its choice is made.
 * `now` is always the app as it is, so with every control on `now` nothing changes.
 */
export const LOOK_CONTROLS = [
  {
    key: 'progress',
    label: 'Progress page',
    options: [
      { id: 'now', label: 'Now', about: 'Text and a line on the page ground.' },
      { id: 'cards', label: 'A · Cards', about: 'Each part on its own white card with a soft shadow.' },
      { id: 'warm', label: 'B · Warm', about: 'Cards, and the line in a gold wash with a filled area.' },
      { id: 'dark', label: 'C · Dark top', about: 'The sentence and the line on espresso; the next chapter on a light card.' },
    ],
  },
  {
    key: 'space',
    label: 'Spacing',
    options: [
      { id: 'tight', label: 'Tight', about: 'Sections 24 apart, blocks 12.' },
      { id: 'now', label: 'Now', about: 'Sections 32 apart, blocks 16.' },
      { id: 'roomy', label: 'Roomy', about: 'Sections 44 apart, blocks 24.' },
    ],
  },
  {
    key: 'depth',
    label: 'Depth of cards',
    options: [
      { id: 'now', label: 'Flat (now)', about: 'No shadow.' },
      { id: 'soft', label: 'Soft', about: 'A light shadow under every card.' },
      { id: 'lifted', label: 'Lifted', about: 'A deeper shadow under every card.' },
    ],
  },
  { key: 'discover', label: 'Discover page', options: DISCOVER_LAYOUTS },
] as const

export type LookKey = (typeof LOOK_CONTROLS)[number]['key']
export type Look = Record<LookKey, string>

export const LOOK_NOW: Look = { progress: 'now', space: 'now', depth: 'now', discover: 'now' }

const KEY = 'aurelia.v24.look'
const schema = z.record(z.string(), z.string())

/** Only ids a control offers are kept; anything else is `now`. */
export function cleanLook(raw: Record<string, string>): Look {
  const out = { ...LOOK_NOW }
  for (const c of LOOK_CONTROLS) if (c.options.some((o) => o.id === raw[c.key])) out[c.key] = raw[c.key]
  return out
}

let look: Look = cleanLook(readJson(KEY, schema, {}))
const heard = new Set<() => void>()

export const readLook = (): Look => look

export function setLook(next: Partial<Look>) {
  look = cleanLook({ ...look, ...next })
  writeJson(KEY, look)
  heard.forEach((f) => f())
}

const listen = (f: () => void) => {
  heard.add(f)
  return () => void heard.delete(f)
}

export const useLook = (): Look => useSyncExternalStore(listen, readLook, readLook)

/** The three looks that are CSS only are put on the root, so one rule set serves every page. */
const ON_ROOT = ['progress', 'space', 'depth'] as const

export function useApplyLook(on: boolean) {
  const now = useLook()
  useEffect(() => {
    const root = document.documentElement
    for (const k of ON_ROOT) {
      if (on && now[k] !== 'now') root.setAttribute(`data-v24-${k}`, now[k])
      else root.removeAttribute(`data-v24-${k}`)
    }
    return () => ON_ROOT.forEach((k) => root.removeAttribute(`data-v24-${k}`))
  }, [on, now])
}

/** What Copy puts on the clipboard: the page, the screen and every choice, one a line, plain text. */
export function lookText(now: Look, page: string, width: number, height: number): string {
  return [
    'Aurelia look · design 24',
    `page: ${page}`,
    `screen: ${width} x ${height}`,
    ...LOOK_CONTROLS.map((c) => `${c.key}: ${now[c.key]}${now[c.key] === 'now' ? '' : ` (${c.options.find((o) => o.id === now[c.key])?.label})`}`),
  ].join('\n')
}
