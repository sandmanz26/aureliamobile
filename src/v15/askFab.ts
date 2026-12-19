import { buildChatStateUrl } from '../v13/chatParams'
import { askDockUrl, type AskDockContext } from '../v14/askDock'

/**
 * Design v15: the ask bar becomes a floating button that opens into the same
 * field (the product owner: "a floating button; when clicked, then the text
 * input box appears"; the business owner's A120, one sparkle trigger for the
 * chat). The menus, their words and `from=` are v14's (askDock.ts); this file
 * holds only what the button adds. Pure: no React, no storage.
 */

/**
 * Where Send goes. Something typed is sent as the person's first message
 * (`state=sent`), because they already pressed Send once: landing on the chat
 * with the words still waiting in the field would ask them to press it twice.
 * Nothing typed opens the clean chat that knows the menu, as the v14 bar did.
 */
export function askFabUrl(ctx: AskDockContext, text: string): string {
  const ask = text.trim()
  return ask ? buildChatStateUrl({ state: 'sent', from: ctx.from, ask }) : askDockUrl(ctx)
}

/**
 * Whether the closed button shows. The v14 bar's rules (askDockVisible), with
 * one difference: once open, the field is the button's own, so typing in it
 * and the keyboard it raises do not hide it. Anything else that takes the
 * bottom of the screen (a sheet, a dialog, the feeling bar) closes it.
 */
export function askFabVisible(s: { open: boolean; typing: boolean; keyboard: boolean; overlay: boolean; afterHero: boolean; heroGone: boolean }): boolean {
  if (s.overlay) return false
  if (s.open) return true
  if (s.typing || s.keyboard) return false
  return s.afterHero ? s.heroGone : true
}

export interface Box { left: number; top: number; right: number; bottom: number }

/** Two screen boxes overlap (touching edges do not count). */
export const overlaps = (a: Box, b: Box): boolean => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

export const FAB_SIZE = 56
const GAP = 12

/**
 * How far above its usual place the button rises so it never sits on another
 * floating control: the review-annotations pen (`/__demo`'s annotations flag,
 * draggable, under the mobile-web breakpoint). Returns the extra lift in px,
 * 0 when they do not meet. `fab` is the button where it would sit.
 */
export function liftClear(fab: Box, other: Box | null): number {
  if (!other || !overlaps(fab, other)) return 0
  return Math.max(0, fab.bottom - other.top + GAP)
}

/**
 * The open field's distance from the bottom of the layout viewport while the
 * on-screen keyboard is up, from the visual viewport (0 when it is not).
 */
export function keyboardInset(innerHeight: number, vv: { height: number; offsetTop: number } | null): number {
  if (!vv) return 0
  const inset = innerHeight - vv.height - vv.offsetTop
  return inset > 80 ? Math.round(inset) : 0
}
