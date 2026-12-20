import { useEffect } from 'react'

/** Reset window scroll when entering a new v12 screen via bottom tabs or links. */
export function useScrollTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])
}
