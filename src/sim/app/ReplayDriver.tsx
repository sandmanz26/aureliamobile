import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { APP_DONE, APP_GO, APP_LOAD, APP_READY, isToAppFrame } from './protocol'
import { accessibleName, type ReplayStep } from './replay'

const TAPPABLE = 'a[href], button, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="slider"], input, textarea, select, summary'
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** The element the persona tapped: the visible one with the same accessible name, nearest the recorded point. */
function findTarget(label: string, x?: number, y?: number): HTMLElement | null {
  let best: HTMLElement | null = null
  let bestD = Infinity
  for (const el of document.querySelectorAll<HTMLElement>(TAPPABLE)) {
    if (el.closest('.fixed.inset-x-0.top-0.h-28, [aria-hidden="true"], [inert], [data-sim-replay-ui]')) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue
    // J458: the app map stores names with digits as # ("# min", "#h ago"), so a label with # matches its live name with the digits in.
    const name = accessibleName(el)
    if (name !== label && !(label.includes('#') && name.replace(/\d+/g, '#') === label)) continue
    const d = x == null || y == null ? 0 : Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 + window.scrollY - y)
    if (d < bestD) { bestD = d; best = el }
  }
  return best
}

type Dot = { x: number; y: number; n: number }

/**
 * Drives the real app through the board's steps (U343). Rendered beside <App /> inside the frame's
 * router; draws nothing but the tap dot. Steps run one after another from a queue, so a burst of
 * `go` messages (a fast replay after a reload) lands in order.
 */
export function ReplayDriver({ sandboxed }: { sandboxed: boolean }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const route = useRef(pathname)
  useEffect(() => { route.current = pathname }, [pathname])
  const nav = useRef(navigate)
  useEffect(() => { nav.current = navigate }, [navigate])
  const [dot, setDot] = useState<Dot | null>(null)

  useEffect(() => {
    if (!sandboxed) return
    let steps: ReplayStep[] = []
    let at = -1
    let chain = Promise.resolve()
    const waitRoute = async (page: string, ms: number) => {
      for (let t = 0; t < ms && route.current !== page; t += 50) await sleep(50)
    }
    const run = async (s: ReplayStep, fast: boolean): Promise<'name' | 'point' | 'missed' | null> => {
      if (s.kind === 'open' || s.kind === 'screen') {
        await waitRoute(s.page, 1500)
        if (route.current !== s.page) nav.current(s.page)
        await sleep(fast ? 120 : 250)
        return null
      }
      if (s.kind !== 'tap' || !s.label) return null
      let el: HTMLElement | null = null
      for (let t = 0; t < 3000 && !el; t += 100) { el = findTarget(s.label, s.x, s.y); if (!el) await sleep(100) }
      let found: 'name' | 'point' | 'missed' = 'name'
      if (!el && s.x != null && s.y != null) {
        window.scrollTo(0, Math.max(0, s.y - window.innerHeight / 2))
        el = document.elementFromPoint(s.x, s.y - window.scrollY) as HTMLElement | null
        found = el ? 'point' : 'missed'
      }
      if (!el) return 'missed'
      const r0 = el.getBoundingClientRect()
      if (r0.top < 0 || r0.bottom > window.innerHeight) el.scrollIntoView({ block: 'center' })
      const r = el.getBoundingClientRect()
      setDot((d) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, n: (d?.n ?? 0) + 1 }))
      if (!fast) await sleep(450)
      el.click()
      await sleep(fast ? 150 : 200)
      return found
    }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !isToAppFrame(e.data)) return
      const msg = e.data
      if (msg.type === APP_LOAD) { steps = msg.steps; at = -1; return }
      if (msg.type !== APP_GO) return
      chain = chain.then(async () => {
        let found: 'name' | 'point' | 'missed' | null = null
        while (at < msg.to && at < steps.length - 1) {
          at++
          found = await run(steps[at], msg.fast || at < msg.to)
        }
        window.parent.postMessage({ type: APP_DONE, at, route: route.current, found }, window.location.origin)
      })
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage({ type: APP_READY, sandboxed }, window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [sandboxed])

  if (!dot) return null
  return createPortal(
    <span
      key={dot.n}
      data-sim-replay-ui=""
      data-sim-tap=""
      aria-hidden="true"
      className="sim-tap"
      style={{ left: dot.x, top: dot.y }}
    />,
    document.body,
  )
}
