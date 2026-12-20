import { ArrowDown, ArrowLeft, Share2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { Recap } from '../brain'
import { AureliaLogo } from '../components/ui/AureliaLogo'

/**
 * The monthly recap (design v10, U261) in the v8 journey story's shell: the
 * same full-screen skies, bar and tap/swipe, driven by `monthlyRecap`. Five
 * cards (minutes, the shift, what helped, better after, next month); only the
 * last is shareable, and it names no condition.
 */
const SKY = ['v8-sky-dawn', 'v8-sky-amber', 'v8-sky-rose', 'v8-sky-dusk', 'v8-sky-gold'] as const
const INK = ['#3C2405', '#241503', '#FFFBEB', '#FFE58A', '#FFFBEB'] as const
const DWELL_MS = 6500

export default function RecapStoryV10({ recap, example, onClose }: { recap: Recap; example: boolean; onClose: () => void }) {
  const cards = recap.cards
  const [i, setI] = useState(0)
  const [shared, setShared] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const card = cards[i]
  const last = i >= cards.length - 1
  const go = useCallback((step: number) => setI((n) => Math.min(cards.length - 1, Math.max(0, n + step))), [cards.length])

  useEffect(() => {
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [go, onClose])

  function onUp(e: PointerEvent) {
    const s = start.current
    start.current = null
    if (!s || (e.target as Element).closest?.('button')) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 50) return go(dx < 0 ? 1 : -1)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    go(e.clientX - rect.left < rect.width / 3 ? -1 : 1)
  }

  async function share() {
    const text = `${card.title}: ${card.line}`
    try {
      if (navigator.share) await navigator.share({ title: 'My month with Aurelia', text })
      else await navigator.clipboard?.writeText(text)
      setShared(true)
    } catch {
      // Cancelled: nothing to do.
    }
  }

  const ink = INK[i]
  return createPortal(
    <div className="fixed inset-x-0 bottom-0 top-[var(--staging-bar,0px)] z-[1000] flex items-center justify-center bg-[#0D0701] lg:bg-[#0D0701]/90" role="dialog" aria-modal="true" aria-label="Your month">
      <div key={i} style={{ color: ink }} className={`v8-aur ${SKY[i]} v8-card-in relative flex h-full w-full flex-col overflow-hidden lg:h-[min(874px,94%)] lg:w-[402px] lg:rounded-32`}>
        <div className="relative z-10 flex flex-col gap-10 px-12 pt-[max(10px,env(safe-area-inset-top))]">
          <div className="flex gap-4" aria-hidden="true">
            {cards.map((c, k) => (
              <span key={c.n} className="h-3 flex-1 overflow-hidden rounded-full bg-current/25">
                {k < i && <span className="block h-full w-full bg-current" />}
                {k === i && <span className={`block h-full w-full bg-current ${last ? '' : 'v8-bar-fill'}`} style={{ '--v8-dwell': `${DWELL_MS}ms` } as CSSProperties} onAnimationEnd={() => go(1)} />}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-8">
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close your month" className="u-press flex size-48 shrink-0 items-center justify-center rounded-full bg-espresso-950/30 text-gold-50 backdrop-blur">
              <ArrowLeft size={24} aria-hidden="true" />
            </button>
            <span className="flex h-40 min-w-0 flex-1 items-center gap-8 rounded-full bg-espresso-950/30 px-14 text-[14px] font-bold leading-[18px] text-gold-50 backdrop-blur">
              <AureliaLogo iconSize={18} markOnly className="shrink-0 [&_img]:rounded-4" />
              <span className="truncate">Your month{example ? ' · Example' : ''}</span>
            </span>
          </div>
        </div>
        <div
          className="relative z-10 flex min-h-0 flex-1 touch-pan-y select-none flex-col items-center justify-center px-24 text-center"
          onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={onUp}
          aria-live="polite"
        >
          <p className="sr-only">
            Card {i + 1} of {cards.length}
          </p>
          <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80">{card.title}</p>
          <p className="v8-big v8-num mt-16 max-w-full break-words text-[72px] leading-[76px]">{card.value}</p>
          <p className="mt-16 max-w-[300px] text-[18px] leading-[26px] opacity-90">{card.line}</p>
          {card.shareable && (
            <button type="button" onClick={share} className="v8-cta u-press mt-32 flex h-52 items-center gap-8 rounded-full px-24 text-[16px]">
              <Share2 size={18} aria-hidden="true" /> {shared ? 'Shared' : 'Share'}
            </button>
          )}
        </div>
        <div className="relative z-10 flex justify-start px-20 pb-[max(24px,env(safe-area-inset-bottom))]">
          {!last && (
            <button type="button" onClick={() => go(1)} aria-label="Next card" className="u-press flex size-56 items-center justify-center rounded-full bg-espresso-950/30 text-gold-50 backdrop-blur">
              <ArrowDown size={24} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
