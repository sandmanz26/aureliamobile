import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v13 is on: staging, and the picker set to 13, or to 14 (v13 with a new Progress, U285) or 15 (v14 with guided journeys). */
export const useV13 = (): boolean => lineOn(useUiVersion(), 13)
