import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v20 is on (J506): v19 plus what the evidence and other apps do well: a reminder in one tap, something for right
 * now, a word after the check-in, the night asked about in the morning, a week in view, and a second light that a
 * missed night cannot take back (docs/design/v20-research-and-roast.md). `useV19()` is true here too.
 */
export const useV20 = (): boolean => lineOn(useUiVersion(), 20)
