import { RELEASES } from '../versions/releases'
import { isV9Branch, useUiVersion } from '../versions/useUiVersion'

/** Design v11 is on: staging, and the picker at 11–12 (excludes v13, which branches off v8). */
export const useV11 = () => {
  const ui = useUiVersion()
  return ui >= 11 && isV9Branch(ui) && RELEASES.uiV11
}
