import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v11 is on: staging, and the picker at 11 or above. */
export const useV11 = () => useUiVersion() >= 11 && RELEASES.uiV11
