import { RELEASES } from '../versions/releases'
import { useUiVersion } from '../versions/useUiVersion'
import { v12VariantOf, type V12VariantDef } from '../versions/v12Variants'

/** The v12 exploration this browser is on (12.1–12.4), or null. Staging only. */
export const useV12 = (): V12VariantDef | null => {
  const ui = useUiVersion()
  return RELEASES.uiV12 ? v12VariantOf(ui) : null
}
