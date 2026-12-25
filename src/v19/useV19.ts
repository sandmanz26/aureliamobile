import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v19 is on (J504): v18 plus the brain's own plan for each night (brain v6), health notes that can be changed,
 * and a StateFlip that is read from the person's own check-ins (docs/design/v19-ux-audit.md). `useV18()` is true here too.
 */
export const useV19 = (): boolean => lineOn(useUiVersion(), 19)
