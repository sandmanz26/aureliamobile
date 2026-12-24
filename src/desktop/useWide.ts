import { useSyncExternalStore } from 'react'

/** Desktop layouts (J503): true from this width up. False where the browser cannot say, so a phone never gets one. */
export function useWide(min: number): boolean {
  const query = `(min-width: ${min}px)`
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches
  return useSyncExternalStore(
    (on) => {
      const m = window.matchMedia?.(query)
      m?.addEventListener?.('change', on)
      return () => m?.removeEventListener?.('change', on)
    },
    get,
    () => false,
  )
}
