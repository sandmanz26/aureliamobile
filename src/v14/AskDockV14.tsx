import { Mic } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { recordEvent } from '../demo/insights/tracker'
import { fmtEvent } from '../v15/events'
import { ASK_DOCK_OVERLAYS, askDockFor, askDockUrl, askDockVisible } from './askDock'

const FIELDS = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]), textarea, select, [contenteditable="true"]'

/**
 * Design v14 (and v15): the ask bar docked above the tab bar on every menu,
 * the v12.4 composer's dock in Aurelia's light tone. One component, one look;
 * the words follow the menu (askDock.ts). It is in the page's flow and sticks
 * to the bottom of the screen, so the space it needs is always at the end of
 * the page and the last row of content can never sit under it. Hidden while a
 * field has focus (the keyboard), while a sheet or another bottom bar is open,
 * and on Create until the hero composer has scrolled away.
 */
export function AskDockV14() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const ctx = askDockFor(pathname)
  // Connecting a source from a chat is one task with its own Back and Done (U282).
  const fromChat = !!(state as { returnToChat?: string } | null)?.returnToChat
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (!ctx || fromChat) return
    let frame = 0
    const baseH = window.innerHeight
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const active = document.activeElement
        const typing = !!active && active !== document.body && active.matches(FIELDS)
        const vv = window.visualViewport
        const keyboard = !!vv && vv.height < Math.min(baseH, window.innerHeight) * 0.75
        const overlay = !!document.querySelector(ASK_DOCK_OVERLAYS)
        const hero = document.querySelector('[data-ask-dock-anchor]')
        const heroGone = !hero || hero.getBoundingClientRect().bottom < 0
        setOn(askDockVisible({ typing, keyboard, overlay, afterHero: ctx.afterHero, heroGone }))
      })
    }
    update()
    const mo = new MutationObserver(update)
    mo.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)
    document.addEventListener('focusin', update)
    document.addEventListener('focusout', update)
    return () => {
      cancelAnimationFrame(frame)
      mo.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', update)
    }
  }, [ctx, fromChat])

  if (!ctx || fromChat) return null
  const url = askDockUrl(ctx)
  return (
    <div data-ask-dock={ctx.from} data-pg-section="shell.askdock" data-on={on ? '' : undefined} className="u-ask-dock" aria-hidden={!on}>
      <div className="u-ask-dock-pill">
        <button type="button" tabIndex={on ? 0 : -1} data-pg={`askdock.${ctx.from}.placeholder`} onClick={() => (recordEvent(fmtEvent('feat.use', { f: 'ask.dock', m: ctx.from })), navigate(url))} className="u-ask-dock-text u-press">
          {ctx.placeholder}
        </button>
        <button type="button" tabIndex={on ? 0 : -1} aria-label="Speak instead" onClick={() => (recordEvent(fmtEvent('feat.use', { f: 'ask.voice', m: ctx.from })), navigate(url, { state: { startVoice: true } }))} className="u-ask-dock-mic u-press">
          <Mic size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
