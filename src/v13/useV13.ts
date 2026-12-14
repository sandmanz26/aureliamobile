import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v13 is on: staging, and the picker set to 13 (branched directly off v8). */
export const useV13 = (): boolean => useUiVersion() === 13 && RELEASES.uiV13
