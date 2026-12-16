import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'

/** Design v13 is on: staging, and the picker set to 13, or to 14, which is v13 with a new Progress (U285). */
export const useV13 = (): boolean => {
  const ui = useUiVersion()
  return (ui === 13 && RELEASES.uiV13) || (ui === 14 && RELEASES.uiV14)
}
