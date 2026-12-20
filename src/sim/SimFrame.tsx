import { useEffect, useState } from 'react'
import type { SimScreen } from '../admin/data/simulation/toThread'
import { SimChatScreen } from './SimChatScreen'
import { SIM_OPEN, SIM_READY, isToFrame } from './protocol'

const CSS = `@keyframes sim-drop{from{transform:translateY(-120%);opacity:0}}.sim-drop{animation:sim-drop 380ms cubic-bezier(.22,1,.36,1)}
@media (prefers-reduced-motion: reduce){.sim-drop{animation:none}}html,body{background:var(--color-background-default);color-scheme:light}`

const EMPTY: SimScreen = { title: '', items: [], typing: false, typedLive: null, banner: null, follow: false, focus: null, sheet: null }

/** The frame page's root: takes screens from the board, renders the real chat, blocks taps. */
export function SimFrame() {
  const [screen, setScreen] = useState<SimScreen>(EMPTY)
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !isToFrame(e.data)) return
      setScreen(e.data.screen)
    }
    window.addEventListener('message', onMessage)
    // Read-only: a tap does nothing, except a chapter marker, which the board handles.
    const block = (e: Event) => {
      const open = (e.target as Element | null)?.closest?.('[data-sim-open]')
      if (open) {
        window.parent.postMessage({ type: SIM_OPEN, ch: Number(open.getAttribute('data-sim-open')) }, window.location.origin)
      }
      e.preventDefault()
      e.stopPropagation()
    }
    document.addEventListener('click', block, true)
    document.addEventListener('submit', block, true)
    window.parent.postMessage({ type: SIM_READY }, window.location.origin)
    return () => {
      window.removeEventListener('message', onMessage)
      document.removeEventListener('click', block, true)
      document.removeEventListener('submit', block, true)
    }
  }, [])
  return (
    <>
      <style>{CSS}</style>
      <SimChatScreen screen={screen} />
    </>
  )
}

