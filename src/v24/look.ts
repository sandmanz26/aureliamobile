import { useEffect, useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'
import { DISCOVER_LAYOUTS } from './discoverLab'

/**
 * The review panel of design 24 (J539, reworked in J546): a spacing system and a type system to compare. Each has the app as it
 * is, one tidied system (the recommended one) and one alternative that is plainly different, plus the depth of cards and the Discover designs. Switchable from any page, with a
 * text of the choices to copy and send. `now` is always the app as it is, so with every control on `now` nothing
 * changes. The numbers each preset stands for are CSS variables at the end of `src/styles/motion.css`; the scan that
 * led to them is in the request's file. A tool for choosing on staging; a control goes away when its choice is made.
 */
export const LOOK_CONTROLS = [
  {
    key: 'space',
    label: 'Spacing',
    options: [
      { id: 'now', label: 'Before', about: 'As built: 46 to 52 over a title, 14 to 57 under it, gaps that differ from screen to screen.' },
      { id: 'tidy', label: 'Tidy', about: 'One number for each job on every screen: 24 over a title, 16 under it, 32 above a section, 12 under its heading, 16 between blocks and inside cards.' },
      { id: 'dense', label: 'Dense', about: 'Chosen. Everything a step closer and rows lower, for more on a screen: 12 over and under a title, 24 above a section, 8 under its heading, 12 between blocks and inside cards.' },
    ],
  },
  {
    key: 'type',
    label: 'Typography',
    options: [
      { id: 'now', label: 'Before', about: 'Title 24, heading 18, card title 16, text 16, secondary 14, caption 12.' },
      { id: 'tidy', label: 'Tidy', about: 'Chosen. A step smaller and two weights only: title 20, heading 16, card title and text 14, secondary 12. Order comes from weight and space.' },
      { id: 'large', label: 'Large', about: 'For reading at arm’s length: title 28, heading 20, card title and text 16, secondary 14. The Create greeting keeps its size so it stays on one line.' },
    ],
  },
  {
    key: 'depth',
    label: 'Depth of cards',
    options: [
      { id: 'now', label: 'Flat (before)', about: 'No shadow.' },
      { id: 'soft', label: 'Soft', about: 'Chosen. A light shadow under every card.' },
      { id: 'lifted', label: 'Lifted', about: 'A deeper shadow under every card.' },
    ],
  },
  { key: 'discover', label: 'Discover page', options: DISCOVER_LAYOUTS },
] as const

export type LookKey = (typeof LOOK_CONTROLS)[number]['key']
export type Look = Record<LookKey, string>

export const LOOK_NOW: Look = { space: 'now', type: 'now', depth: 'now', discover: 'now' }
/**
 * What design 24 opens with since J551: the product owner's choice, sent with Copy on 31 Dec 2026 (Dense spacing,
 * Tidy type, Soft cards, Discover as One pick). The panel stays so the choice can still be compared with the app
 * as it was built ("Before"); Reset returns here.
 */
export const LOOK_CHOSEN: Look = { space: 'dense', type: 'tidy', depth: 'soft', discover: 'editor' }

// A new key with the choice (J551), so a browser that stored the old default opens on the chosen look too.
const KEY = 'aurelia.v24.look.2'
const schema = z.record(z.string(), z.string())

/** Only ids a control offers are kept; anything else is the chosen look. */
export function cleanLook(raw: Record<string, string>): Look {
  const out = { ...LOOK_CHOSEN }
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
