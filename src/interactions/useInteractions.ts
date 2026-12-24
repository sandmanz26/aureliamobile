import { RELEASES } from '../versions/releases'
import { useV18 } from '../v18/useV18'

/** The chat's interactions (J502): the newest design version only, and only where they are released. */
export const useInteractions = (): boolean => useV18() && RELEASES.interactions
