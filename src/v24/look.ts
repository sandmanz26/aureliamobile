import { useEffect, useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'
import { DISCOVER_LAYOUTS } from './discoverLab'

/**
 * The review panel of design 24 (J539, reworked in J546): a spacing system and a type system to compare, each as a
 * few presets with a stated rule, plus the depth of cards and the Discover designs. Switchable from any page, with a
 * text of the choices to copy and send. `now` is always the app as it is, so with every control on `now` nothing
 * changes. The numbers each preset stands for are CSS variables at the end of `src/styles/motion.css`; the scan that
 * led to them is in the request's file. A tool for choosing on staging; a control goes away when its choice is made.
 */
export const LOOK_CONTROLS = [
  {
    key: 'space',
    label: 'Spacing',
    options: [
      { id: 'now', label: 'Now', about: 'As built: 30 over the title, gaps of 8 to 57 that differ from screen to screen.' },
      { id: 'compact', label: 'Compact', about: 'Most on a screen. 4 over the title, 24 above a section, 8 under its heading, 12 between blocks.' },
      { id: 'balanced', label: 'Balanced', about: 'Recommended. One gap for each job on a 4px grid: 12 over the title, 32 above a section, 12 under its heading, 16 between blocks.' },
      { id: 'airy', label: 'Airy', about: 'Fewer things, more room, still one rule: 24 over the title, 48 above a section, 16 under its heading, 24 between blocks.' },
    ],
  },
  {
    key: 'type',
    label: 'Typography',
    options: [
      { id: 'now', label: 'Now', about: 'Title 24, heading 18, card title 16, text 16, secondary 14, caption 12.' },
      { id: 'compact', label: 'Compact', about: 'One step down for titles and headings (20, 16, 14); text 14, never under 12. For dense screens.' },
      { id: 'clear', label: 'Clear', about: 'Recommended. Bigger jumps between roles so the order reads at a glance: title 28, heading 20, card title 16, text 16, secondary 14.' },
      { id: 'editorial', label: 'Editorial', about: 'A large title (32) and small capital labels; headings 20. Contrast by size, not by weight.' },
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

export const LOOK_NOW: Look = { space: 'now', type: 'now', depth: 'now', discover: 'now' }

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
const ON_ROOT = ['space', 'type', 'depth'] as const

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
