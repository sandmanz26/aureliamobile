import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v16 is on: v15 plus what the simulations found. `useV13()`, `useV14()` and `useV15()` are true here too. */
export const useV16 = (): boolean => lineOn(useUiVersion(), 16)
