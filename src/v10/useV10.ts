import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v10 (U261) is on: staging, and the picker at 10 or above. */
export const useV10 = () => useUiVersion() >= 10 && RELEASES.uiV10
