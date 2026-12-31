import { useEffect, useState } from 'react'

/**
 * Whether the page is at its top (J550). Progress lets the light behind it show through its title until the page
 * is scrolled; from then on the title has a solid ground, so nothing reads through it. Listens in the capture phase
 * because the page may scroll in the window or in a container; a row that only scrolls sideways is ignored.
 */
export function useAtTop(): boolean {
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    const on = (e: Event) => {
      const t = e.target
      if (t instanceof Element) {
        if (t.scrollHeight <= t.clientHeight + 1) return
        setAtTop(t.scrollTop < 8)
      } else setAtTop(window.scrollY < 8)
    }
    window.addEventListener('scroll', on, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', on, { capture: true })
  }, [])
  return atTop
}
