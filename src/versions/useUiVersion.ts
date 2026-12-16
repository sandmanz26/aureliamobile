import { useEffect, useState } from 'react'
import { RELEASES } from './releases'
import { readVersion } from './versions'

/** The design version in effect, for behaviour CSS alone cannot gate. */
export function useUiVersion() {
  const [v, setV] = useState(readVersion)
  useEffect(() => {
    const sync = () => setV(readVersion())
    window.addEventListener('aurelia:ui-version', sync)
    return () => window.removeEventListener('aurelia:ui-version', sync)
  }, [])
  return v
}

/**
 * True for the v9→v12 simplification branch (9, 10, 11, 12.1–12.4).
 * Excludes v13, v14 (v13 + a new Progress) and v15 (v14 + guided journeys), which branch from v8 so v9–v12 overrides never leak into them.
 */
export const isV9Branch = (ui: number) => ui >= 9 && ui !== 13 && ui !== 14 && ui !== 15

/** Design v9 (and its descendants v10–v12) is on; false for v1–v8 and v13. */
export const useV9 = () => isV9Branch(useUiVersion()) && RELEASES.uiV9
