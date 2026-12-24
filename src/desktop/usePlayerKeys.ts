import { useEffect, useRef } from 'react'

/**
 * Desktop (J503): Space plays and pauses, Esc leaves, as every player on a computer does. Space is left alone while a
 * control has the focus (it presses that control) or something is being typed, and both rest while a dialog is open.
 */
export function usePlayerKeys({ onSpace, onEscape }: { onSpace?: () => void; onEscape?: () => void }) {
  const ref = useRef({ onSpace, onEscape })
  useEffect(() => {
    ref.current = { onSpace, onEscape }
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('[role="dialog"], [role="menu"]')) return
      const t = e.target as HTMLElement | null
      const control = !!t?.closest?.('button, a, input, textarea, select, [role="slider"], [contenteditable="true"]')
      if (e.key === ' ' && !control && ref.current.onSpace) {
        e.preventDefault()
        ref.current.onSpace()
      }
      if (e.key === 'Escape' && !t?.closest?.('input, textarea')) ref.current.onEscape?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

/** Said once, under the player, on a computer only (hidden by class below 1024px). */
export const PLAYER_KEYS_HINT = 'Space to play or pause · Esc to leave'
