import { Check, Play, Plus, RotateCcw, X } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { MAX_PLANS, addPlan, readPlanner, writePlanner } from '../../lib/coachPlanner'
import type { Recommendation } from '../../lib/journeyStory'
import { COVER_PHOTOS, unsplash } from '../../lib/photos'

/**
 * Recommended for you, design v8 (U222, J311): what Aurelia suggests next as
 * a deck of cards. Swipe right (or tap the round button) to play or add it,
 * left to skip. A chapter or a technique opens the chat to play it; a
 * StateFlip is added to the Coach Planner (Progress → Plan), up to three.
 * Covers are the existing Unsplash photos over a token gradient.
 */

const THRESHOLD = 90

export function RecommendDeckV8({ items }: { items: Recommendation[] }) {
  const [index, setIndex] = useState(0)
  const [dx, setDx] = useState(0)
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0)
  const [toast, setToast] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const from = useRef<number | null>(null)
  const navigate = useNavigate()
  const top = items[index]
  const after = items[index + 1]

  function accept(r: Recommendation) {
    if (r.kind === 'stateflip' && r.flipId) {
      const state = readPlanner()
      if (state.plans.some((p) => p.flipId === r.flipId)) return setToast('Already in your plan')
      if (state.plans.length >= MAX_PLANS) return setToast(`Your plan is full (${MAX_PLANS})`)
      writePlanner(addPlan(state, r.flipId))
      return setToast('Added to your plan')
    }
    navigate('/chat', r.kind === 'technique' ? { state: { ask: `Teach me ${r.title}, short, for tonight.` } } : undefined)
  }

  function decide(dir: 1 | -1) {
    if (!top || leaving) return
    setLeaving(dir)
    const r = top
    window.setTimeout(
      () => {
        setLeaving(0)
        setDx(0)
        setIndex((n) => n + 1)
        if (dir === 1) accept(r)
      },
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 240,
    )
  }

  function onDown(e: PointerEvent<HTMLDivElement>) {
    from.current = e.clientX
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  function onMove(e: PointerEvent) {
    if (from.current != null) setDx(e.clientX - from.current)
  }
  function onUp() {
    if (from.current == null) return
    from.current = null
    setDragging(false)
    if (Math.abs(dx) > THRESHOLD) decide(dx > 0 ? 1 : -1)
    else setDx(0)
  }

  const verb = (r: Recommendation) => (r.kind === 'stateflip' ? 'Add' : 'Play')

  return (
    <section aria-label="Recommended for you" className="flex flex-col gap-16" data-recommend-deck>
      <div className="flex items-baseline justify-between gap-12">
        <h2 className="text-[22px] font-semibold leading-[28px] text-text-primary">For you</h2>
        {top && (
          <span className="text-[13px] tabular-nums text-text-secondary">
            {index + 1} of {items.length}
          </span>
        )}
      </div>

      <div className="relative mx-auto h-[400px] w-full max-w-[362px] lg:max-w-[400px]">
        {!top && (
          <div className="flex h-full flex-col items-center justify-center gap-12 rounded-32 border border-dashed border-[#CBC4B8] text-center">
            <p className="text-[18px] font-medium text-text-primary">You’re all caught up</p>
            <button type="button" onClick={() => setIndex(0)} className="u-press flex h-40 items-center gap-6 rounded-full border border-border-subtle bg-surface-default px-16 text-[14px] text-text-primary">
              <RotateCcw size={16} aria-hidden="true" /> See them again
            </button>
          </div>
        )}
        {after && <Cover r={after} className="absolute inset-0 scale-[0.95] opacity-60" />}
        {top && (
          <div
            key={top.id}
            role="group"
            aria-roledescription="card"
            aria-label={`${top.title}. ${top.line} ${top.minutes} minutes`}
            data-dragging={dragging}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="v8-swipe-card absolute inset-0 touch-pan-y select-none"
            style={{
              transform: leaving ? `translateX(${leaving * 140}%) rotate(${leaving * 18}deg)` : `translateX(${dx}px) rotate(${dx / 18}deg)`,
              opacity: leaving ? 0 : 1,
            }}
          >
            <Cover r={top} className="h-full">
              <span
                className="absolute left-20 top-20 rounded-full bg-[#E6F4E7] px-12 py-6 text-[13px] font-semibold text-[#2F7A33] transition-opacity"
                style={{ opacity: Math.max(0, Math.min(1, dx / THRESHOLD)) }}
                aria-hidden="true"
              >
                {verb(top)}
              </span>
              <span
                className="absolute right-20 top-20 rounded-full bg-white/90 px-12 py-6 text-[13px] font-semibold text-text-primary transition-opacity"
                style={{ opacity: Math.max(0, Math.min(1, -dx / THRESHOLD)) }}
                aria-hidden="true"
              >
                Skip
              </span>
            </Cover>
          </div>
        )}
      </div>

      {top && (
        <div className="flex items-center justify-center gap-24">
          <button type="button" onClick={() => decide(-1)} aria-label={`Skip ${top.title}`} className="u-press flex size-56 items-center justify-center rounded-full border border-border-subtle bg-surface-default text-icon-default shadow-sm">
            <X size={24} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => decide(1)} aria-label={`${verb(top)} ${top.title}`} className="u-press flex size-64 items-center justify-center rounded-full bg-[#331B04] text-text-inverse shadow-md">
            {top.kind === 'stateflip' ? <Plus size={28} aria-hidden="true" /> : <Play size={26} fill="currentColor" className="ml-3" aria-hidden="true" />}
          </button>
        </div>
      )}
      <p className="text-center text-[12px] leading-[16px] text-text-secondary" aria-live="polite">
        {toast ? (
          <span className="inline-flex items-center gap-6 text-text-primary">
            <Check size={14} aria-hidden="true" /> {toast}
          </span>
        ) : (
          'Swipe right to play or add, left to skip'
        )}
      </p>
    </section>
  )
}

function Cover({ r, className = '', children }: { r: Recommendation; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`relative overflow-hidden rounded-32 bg-[linear-gradient(160deg,#6B3A10,#331B04)] shadow-[0_20px_50px_rgba(51,27,4,0.22)] ${className}`}>
      <img src={unsplash(COVER_PHOTOS[r.cover], 720, 800)} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full object-cover" />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(20,10,2,0.85)_100%)]" aria-hidden="true" />
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-6 p-24 text-white">
        <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.12em] text-[#FFC24D]">{r.eyebrow}</span>
        <span className="text-[30px] font-semibold leading-[34px]">{r.title}</span>
        <span className="text-[16px] leading-[22px] text-white/80">{r.line}</span>
        <span className="mt-6 self-start rounded-full bg-white/20 px-10 py-4 text-[13px] font-medium tabular-nums backdrop-blur">{r.minutes} min</span>
      </span>
      {children}
    </div>
  )
}
