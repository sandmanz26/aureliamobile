import { ArrowUp, Mic, Sparkles, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { useHelpFirst } from '../v18/useHelpFirst'
import { StartersV24 } from '../v24/StartersV24'
import { useV24 } from '../v24/useV24'
import { recordEvent } from '../demo/insights/tracker'
import { ASK_DOCK_OVERLAYS, askDockFor, askDockUrl } from '../v14/askDock'
import { askFabUrl, askFabVisible, keyboardInset, liftClear } from './askFab'
import { fmtEvent } from './events'

const FIELDS = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]), textarea, select, [contenteditable="true"]'
/** The review-annotations pen (`/__demo` → Review annotations), when that flag is on. */
const ANNOTATION_PEN = '[aria-label="Review annotations"], [aria-label="Cancel adding a note"]'

/**
 * Design v15: the ask on every menu as a floating button (Create once its hero
 * composer has scrolled away, Discover, Progress, Me). A tap opens it into the
 * v14 bar's field, with that menu's words, focused, with the mic; Send or
 * Enter opens the chat with what was typed; the X, a tap outside or Escape
 * closes it and focus returns to the button. It keeps every rule the v14 bar
 * had: it steps aside for the keyboard of another field, any sheet or dialog,
 * the feeling bar, and Data sources opened from the chat; it rises above the
 * floating player, and above the review-annotations pen when that flag is on.
 *
 * Rendered through a portal: the routed page animates with a transform, which
 * would pin a `fixed` element to the page box instead of the screen.
 */
export function AskFabV15() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const helpFirst = useHelpFirst()
  // v24 (J534): the first time the field is gone to, the ready-made first messages are offered.
  const v24 = useV24()
  const [starters, setStarters] = useState<'ready' | 'open' | 'done'>('ready')
  const ctx = askDockFor(pathname)
  const fromChat = !!(state as { returnToChat?: string } | null)?.returnToChat
  const [open, setOpen] = useState(false)
  const [on, setOn] = useState(false)
  const [text, setText] = useState('')
  const [lift, setLift] = useState(0)
  const [kb, setKb] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const fabRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const openRef = useRef(open)
  useEffect(() => {
    openRef.current = open
  }, [open])
  const panelId = useId()

  // A new menu starts closed and empty.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
    setText('')
  }

  useEffect(() => {
    if (!ctx || fromChat) return
    let frame = 0
    const baseH = window.innerHeight
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const root = rootRef.current
        const active = document.activeElement
        const ours = !!root && !!active && root.contains(active)
        const typing = !ours && !!active && active !== document.body && active.matches(FIELDS)
        const vv = window.visualViewport
        const keyboard = !!vv && vv.height < Math.min(baseH, window.innerHeight) * 0.75
        const overlay = !!document.querySelector(ASK_DOCK_OVERLAYS)
        const hero = document.querySelector('[data-ask-dock-anchor]')
        const heroGone = !hero || hero.getBoundingClientRect().bottom < 0
        const visible = askFabVisible({ open: openRef.current, typing, keyboard, overlay, afterHero: ctx.afterHero, heroGone })
        // v24 (J524): never over a thing to tap that asks to be kept clear (the next chapter's Play: it sat under the button at 375 × 667).
        const spot = fabRef.current?.getBoundingClientRect()
        const covers = !openRef.current && !!spot && [...document.querySelectorAll('[data-v24-clear]')].some((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.left < spot.right && r.right > spot.left && r.top < spot.bottom && r.bottom > spot.top })
        setOn(visible && !covers)
        if (!visible && openRef.current) setOpen(false)
        setKb(openRef.current ? keyboardInset(window.innerHeight, vv ?? null) : 0)
        // Measured where the button sits without any lift, so the lift does not chase itself.
        const fab = fabRef.current
        const pen = document.querySelector(ANNOTATION_PEN)
        if (fab && pen) {
          const r = fab.getBoundingClientRect()
          const current = Number(fab.dataset.lift || 0)
          const base = { left: r.left, right: r.right, top: r.top + current, bottom: r.bottom + current }
          setLift(liftClear(base, pen.getBoundingClientRect()))
        } else setLift(0)
      })
    }
    update()
    const mo = new MutationObserver(update)
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'aria-label', 'data-floating-player'] })
    const moRoot = new MutationObserver(update)
    moRoot.observe(document.documentElement, { attributes: true, attributeFilter: ['data-floating-player'] })
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)
    window.visualViewport?.addEventListener('scroll', update)
    document.addEventListener('focusin', update)
    document.addEventListener('focusout', update)
    return () => {
      cancelAnimationFrame(frame)
      mo.disconnect()
      moRoot.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('scroll', update)
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', update)
    }
  }, [ctx, fromChat, open])

  // Open: focus the field. Closed by a tap anywhere outside, or Escape (focus back on the button).
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus({ preventScroll: true })
    const outside = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        requestAnimationFrame(() => fabRef.current?.focus({ preventScroll: true }))
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  if (!ctx || fromChat) return null

  function close() {
    setOpen(false)
    requestAnimationFrame(() => fabRef.current?.focus({ preventScroll: true }))
  }

  function toggle() {
    if (open) return close()
    recordEvent(fmtEvent('feat.use', { f: 'ask.fab', m: ctx!.from }))
    setOpen(true)
  }

  function send(e?: React.FormEvent) {
    e?.preventDefault()
    if (helpFirst(text)) return
    recordEvent(fmtEvent('feat.use', { f: 'ask.fab.send', m: ctx!.from }))
    navigate(askFabUrl(ctx!, text))
  }

  // A small focus loop while open: Tab from the last control returns to the field, Shift+Tab from the field to the X.
  function trap(e: React.KeyboardEvent) {
    if (e.key !== 'Tab' || !rootRef.current) return
    const items = [...rootRef.current.querySelectorAll<HTMLElement>('input, button:not([tabindex="-1"])')]
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const typed = text.trim().length > 0
  return (
    <>
      {/* The room it needs at the end of the page, so the last row is never under it. */}
      <div aria-hidden="true" data-ask-fab-space="" className="h-72 lg:h-88" />
      {createPortal(
        <div
          ref={rootRef}
          data-ask-fab={ctx.from}
          data-ask-dock={ctx.from}
          data-pg-section="shell.askfab"
          data-on={on ? '' : undefined}
          data-open={open ? '' : undefined}
          data-kb={kb ? '' : undefined}
          className="u-ask-fab"
          aria-hidden={!on}
          onKeyDown={open ? trap : undefined}
          style={{ '--ask-fab-lift': `${lift}px`, '--ask-fab-kb': `${kb}px` } as React.CSSProperties}
        >
          {starters === 'open' && (
            <StartersV24
              onPick={(picked) => {
                setStarters('done')
                recordEvent(fmtEvent('feat.use', { f: 'ask.fab.send', m: ctx.from }))
                navigate(askFabUrl(ctx, picked))
              }}
              onClose={() => {
                setStarters('done')
                window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0)
              }}
            />
          )}
          <form id={panelId} role="search" aria-label={`Ask Aurelia, from ${ctx.menu}`} onSubmit={send} className="u-ask-fab-pill" inert={!open}>
            <input
              ref={inputRef}
              onFocus={() => {
                if (!v24 || starters !== 'ready' || text) return
                inputRef.current?.blur()
                setStarters('open')
              }}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={ctx.placeholder}
              aria-label={ctx.placeholder}
              enterKeyHint="send"
              data-pg={`askfab.${ctx.from}.field`}
              className="u-ask-fab-input"
            />
            {typed ? (
              <button type="submit" aria-label="Send" data-pg={`askfab.${ctx.from}.send`} className="u-ask-fab-action u-press">
                <ArrowUp size={18} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                aria-label="Speak instead"
                data-pg={`askfab.${ctx.from}.mic`}
                onClick={() => (recordEvent(fmtEvent('feat.use', { f: 'ask.voice', m: ctx.from })), navigate(askDockUrl(ctx), { state: { startVoice: true } }))}
                className="u-ask-fab-action u-press"
              >
                <Mic size={17} aria-hidden="true" />
              </button>
            )}
          </form>
          <button
            ref={fabRef}
            type="button"
            data-lift={lift}
            data-pg={`askfab.${ctx.from}.button`}
            tabIndex={on ? 0 : -1}
            aria-label={open ? 'Close' : `Ask Aurelia: ${ctx.placeholder}`}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={toggle}
            className="u-ask-fab-button u-press"
          >
            <Sparkles size={22} strokeWidth={1.75} aria-hidden="true" className="u-ask-fab-icon u-ask-fab-spark" />
            <X size={22} strokeWidth={2} aria-hidden="true" className="u-ask-fab-icon u-ask-fab-x" />
          </button>
        </div>,
        document.body,
      )}
    </>
  )
}
