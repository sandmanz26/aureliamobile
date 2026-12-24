import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v18 is on: built on v15 after an audit of v15 alone (docs/design/v18-ux-audit.md). `useV13()` to `useV15()`
 * are true here too; `useV16()` and `useV17()` are not.
 */
export const useV18 = (): boolean => lineOn(useUiVersion(), 18)
