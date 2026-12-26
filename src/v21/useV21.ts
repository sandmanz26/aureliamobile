import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v21 is on (J510): v20 plus micro-interactions. Nothing new is asked of the person; what is already there
 * answers a tap, moves for a reason and is easier to read. `useV20()` is true here too.
 */
export const useV21 = (): boolean => lineOn(useUiVersion(), 21)
