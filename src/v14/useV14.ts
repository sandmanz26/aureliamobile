import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v14 is on: v13 with a new Progress (U284). `useV13()` is true here too. */
export const useV14 = (): boolean => useUiVersion() === 14 && RELEASES.uiV14
