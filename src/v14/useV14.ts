import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v14 is on: v13 with a new Progress (U285) and the ask bar; also on v15, which inherits it. `useV13()` is true here too. */
export const useV14 = (): boolean => lineOn(useUiVersion(), 14)
