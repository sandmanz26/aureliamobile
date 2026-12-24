import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v17 is on: a free redesign of the home and the navigation (docs/design/v17-ux-audit.md). `useV13()` to `useV16()` are true here too. */
export const useV17 = (): boolean => lineOn(useUiVersion(), 17)
