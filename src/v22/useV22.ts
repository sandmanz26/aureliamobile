import { lineOn } from '../versions/inherits'
import { useUiVersion } from '../versions/useUiVersion'

/**
 * Design v22 is on (J521): v21 plus what the blind comparison with design 8 showed (docs/reports/ui-battle/). The next
 * thing to do is a button that says what it does, on Today, on Journey and in the chat. `useV21()` is true here too.
 */
export const useV22 = (): boolean => lineOn(useUiVersion(), 22)
