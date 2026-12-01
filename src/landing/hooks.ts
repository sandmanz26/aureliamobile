import { useEffect, useRef, useState, type RefObject } from 'react'

const REDUCE = '(prefers-reduced-motion: reduce)'

/** True when the visitor asked for less motion; the pages then show their resting state. */
export function useReducedMotion(): boolean {
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(REDUCE).matches)
  useEffect(() => {
    const mq = window.matchMedia?.(REDUCE)
    if (!mq) return
    const on = () => setReduce(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return reduce
}

/**
 * Adds `is-in` to every `[data-reveal]` under `root` the first time it enters
 * the viewport. Without IntersectionObserver (or with reduced motion) every
 * element is shown at once.
 */
export function useReveal(root: RefObject<HTMLElement | null>, reduce: boolean): void {
  useEffect(() => {
    const el = root.current
    if (!el) return
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (reduce || typeof IntersectionObserver === 'undefined') {
      items.forEach((i) => i.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.05 },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [root, reduce])
}

/**
 * Calls `onFrame` at most once per animation frame while the page scrolls or
 * resizes (passive listeners + requestAnimationFrame). The callback writes to
 * the DOM directly so scrolling never re-renders React. Skipped entirely when
 * `reduce` is true.
 */
export function useScrollFrame(onFrame: () => void, reduce: boolean): void {
  const cb = useRef(onFrame)
  useEffect(() => {
    cb.current = onFrame
  })
  useEffect(() => {
    if (reduce) return
    let raf = 0
    const tick = () => {
      raf = 0
      cb.current()
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reduce])
}

/** The current time, refreshed every 20 seconds. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

/** Sets the document title while a landing page is open. */
export function useTitle(title: string): void {
  useEffect(() => {
    const prev = document.title
    document.title = title
    return () => {
      document.title = prev
    }
  }, [title])
}
