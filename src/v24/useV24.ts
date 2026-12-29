import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v24 is on (J523): v23 plus what the simulations and evaluations found. Standing rule (the product owner,
 * 29 Dec 2026): the UI style and the design system of v23 and v24 stay with design 8. `useV23()` is true here too;
 * `useV9()` to `useV22()` are false. Logic comes from designs 16 to 20 (stores, rules, the brain pack, the chapter
 * clock); every visible part is drawn in `src/v24/` with design 8's tokens, text styles and parts.
 */
export const useV24 = (): boolean => lineOn(useUiVersion(), 24)
