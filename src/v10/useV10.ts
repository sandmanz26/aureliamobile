import { RELEASES } from '../versions/releases'
import { isV9Branch, useUiVersion } from '../versions/useUiVersion'

/** Design v10 (U261) is on: staging, and the picker at 10–12 (excludes v13, which branches off v8). */
export const useV10 = () => {
  const ui = useUiVersion()
  return ui >= 10 && isV9Branch(ui) && RELEASES.uiV10
}
