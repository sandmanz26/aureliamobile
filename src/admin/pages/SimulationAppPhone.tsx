import { useEffect, useRef, useState } from 'react'
import { APP_DONE, APP_FRAME_URL, APP_GO, APP_LOAD, APP_READY, isFromAppFrame } from '../../sim/app/protocol'
import type { ReplayStep } from '../../sim/app/replay'
import { FRAME_W, PHONE_COL, PHONE_SCALE } from './simulationUi'

/**
 * J492 / U378: the real app (design v15, in its sandbox, /__sim/app.html) on the board's phone, walked to step `to`.
 * Going back reloads the frame and walks fast to the step, so a step looks the same however you got there. Give it a
 * `key` per person and day.
 */
export function AppPhone({ steps, to, height, label }: { steps: ReplayStep[]; to: number; height: number; label: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(PHONE_SCALE)
  const sent = useRef(-1)
  const ready = useRef(false)
  const want = useRef({ steps, to })

  useEffect(() => {
    const post = (m: unknown) => frame.current?.contentWindow?.postMessage(m, window.location.origin)
    const go = (fast: boolean) => { const { to: t } = want.current; if (t > sent.current) { post({ type: APP_GO, to: t, fast }); sent.current = t } }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || !isFromAppFrame(e.data) || e.data.type === APP_DONE) return
      if (e.data.type === APP_READY) { ready.current = true; sent.current = -1; post({ type: APP_LOAD, steps: want.current.steps }); go(true) }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])
  useEffect(() => {
    want.current = { steps, to }
    if (!ready.current || to === sent.current) return
    const w = frame.current?.contentWindow
    if (to < sent.current) { ready.current = false; if (frame.current) frame.current.src = APP_FRAME_URL; return }
    w?.postMessage({ type: APP_GO, to, fast: to - sent.current > 1 }, window.location.origin)
    sent.current = to
  }, [steps, to])
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { if (el.clientWidth) setScale(Math.min(PHONE_SCALE, el.clientWidth / FRAME_W)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="mx-auto w-full rounded-[30px] border-[7px] border-[#1B1611] bg-[#1B1611] shadow-xl" style={{ colorScheme: 'light', maxWidth: PHONE_COL }}>
      <div ref={box} className="relative overflow-hidden rounded-[23px] bg-[#FFFDF8]" style={{ height: height * scale }}>
        <iframe ref={frame} title={label} src={APP_FRAME_URL} data-sim-app-frame="" tabIndex={-1} className="pointer-events-none block origin-top-left border-0" style={{ width: FRAME_W, height, transform: `scale(${scale})` }} />
      </div>
    </div>
  )
}
