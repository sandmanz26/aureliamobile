import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v15 is on: v14 with guided journeys. `useV13()` and `useV14()` are true here too. */
export const useV15 = (): boolean => useUiVersion() === 15 && RELEASES.uiV15
