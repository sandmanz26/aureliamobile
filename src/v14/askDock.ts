import { buildChatStateUrl } from '../v13/chatParams'

/**
 * Design v14 (and v15): one ask bar on every menu (the business owner: "Keep
 * the ask for progress chat at the bottom as I asked you for it on create when
 * user scrolls down. So we keep same concept across menus.").
 *
 * The bar is the same everywhere; only the words change with the menu, so the
 * person is asked about what they are looking at. Tapping it opens the chat
 * with `from=<menu>`, and the chat's field carries the same words, so the
 * question continues where it was asked. Pure: no React, no storage.
 */
export type AskDockFrom = 'home' | 'discover' | 'progress' | 'me'

export interface AskDockContext {
  /** The menu it sits on, as the tab bar names it. */
  menu: 'Create' | 'Discover' | 'Progress' | 'Me'
  /** Carried to the chat as `?from=` (Create keeps `home`, as its hero does). */
  from: AskDockFrom
  /** The words in the bar, and in the chat's field when it opens. */
  placeholder: string
  /** Create shows the bar only once its own composer has scrolled away. */
  afterHero: boolean
}

export const ASK_DOCK: Record<AskDockFrom, AskDockContext> = {
  home: { menu: 'Create', from: 'home', placeholder: 'Tell Aurelia what you need', afterHero: true },
  discover: { menu: 'Discover', from: 'discover', placeholder: 'Find something for tonight', afterHero: false },
  progress: { menu: 'Progress', from: 'progress', placeholder: 'Ask about your progress', afterHero: false },
  me: { menu: 'Me', from: 'me', placeholder: 'Ask Aurelia anything', afterHero: false },
}

const PATHS: Record<string, AskDockFrom> = { '/home': 'home', '/explore': 'discover', '/wellness': 'progress', '/profile': 'me' }

/** The bar for a screen: only the four menus themselves, never a screen inside one (a session, Settings, the chat). */
export function askDockFor(pathname: string): AskDockContext | null {
  const key = PATHS[pathname.replace(/\/+$/, '') || '/']
  return key ? ASK_DOCK[key] : null
}

/** Where a tap goes: a clean chat that knows which menu it was asked from. */
export const askDockUrl = (ctx: AskDockContext): string => buildChatStateUrl({ state: 'empty', from: ctx.from })

/** The chat field's words when it was opened from the bar (`?from=`), so the question reads as continued. */
export function askPlaceholderFor(from: string | null | undefined): string | null {
  if (!from) return null
  return (ASK_DOCK as Record<string, AskDockContext | undefined>)[from]?.placeholder ?? null
}

/**
 * Whether the bar shows, from what is on screen. Pure so the rules can be read
 * and tested in one place:
 * - not while typing (a field has focus, or the keyboard took the screen),
 * - not while a sheet, a dialog or another bottom bar is open,
 * - on Create only once the hero composer has scrolled above the screen.
 */
export function askDockVisible(s: { typing: boolean; keyboard: boolean; overlay: boolean; afterHero: boolean; heroGone: boolean }): boolean {
  if (s.typing || s.keyboard || s.overlay) return false
  return s.afterHero ? s.heroGone : true
}

/** The selectors that mean "something else owns the bottom of the screen". */
export const ASK_DOCK_OVERLAYS = '[role="dialog"], [aria-modal="true"], [data-v13-feeling-cta], [data-ask-dock-hide]'
