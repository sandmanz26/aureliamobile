import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v23 is on (J522): design 8 again, plus what was asked for by screenshot. Standing rule (the product owner,
 * 29 Dec 2026): the UI style and the design system of v23 and v24 stay with design 8. It is built on 8, not on 9 to 22:
 * every `useV9()` to `useV22()` is false here, and every `useUiVersion() >= N` up to 8 is true.
 */
export const useV23 = (): boolean => lineOn(useUiVersion(), 23)
