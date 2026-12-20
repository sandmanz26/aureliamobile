import { Check, Play, Plus, RotateCcw } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { MAX_PLANS, addPlan, readPlanner, writePlanner } from '../../lib/coachPlanner'
import type { Recommendation } from '../../lib/journeyStory'
import { COVER_PHOTOS, unsplash } from '../../lib/photos'
import { CollectibleCardV8 } from './CollectibleCardV8'

/**
 * For you, design v8 (U222; collectible flip cards in U228, J317; redrawn in
 * Aurelia's own story language in U229, J318). An espresso-night panel with a
 * soft gold light leak and the constellation motif, a "No. 1" in the brand
 * gradient, and a stack of collectible cards with gold-foil edges. Tap flips the top card; swipe right plays it (chapter, technique) or
 * adds it to the Coach Planner (StateFlip), left skips. The same two actions
 * are buttons below: the brand-gradient "Play"/"Add" pill and a quiet Skip.
 */

const THRESHOLD = 90

/**
 * U230 (J319): the stack behind the top card. Up to three real cards, each
 * 13px further down and right, alternately tilted 3-4deg, scaled 0.96 / 0.92
 * / 0.88 and dimmer, so their gold ribbons show at the top edge. Keyed by
 * item, so when the top card leaves the next one transitions forward.
 */
const TILT = [0, 3.5, -3, 4]
function stackTransform(depth: number): string {
  if (depth === 0) return 'none'
  return `translate(${depth * 13}px, ${depth * 13}px) rotate(${TILT[depth]}deg) scale(${1 - depth * 0.04})`
}

export function RecommendDeckV8({ items, example = false }: { items: Recommendation[]; example?: boolean }) {
  const [index, setIndex] = useState(0)
  const [dx, setDx] = useState(0)
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0)
  const [toast, setToast] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const from = useRef<{ x: number; t: number } | null>(null)
  const moved = useRef(false)
  const navigate = useNavigate()
  const top = items[index]
  const behind = Math.min(3, items.length - index - 1)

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
        setFlipped(false)
        setIndex((n) => n + 1)
        if (dir === 1) accept(r)
      },
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 260,
    )
  }

  function onDown(e: PointerEvent<HTMLDivElement>) {
    from.current = { x: e.clientX, t: Date.now() }
    moved.current = false
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  function onMove(e: PointerEvent) {
    if (from.current == null) return
    const d = e.clientX - from.current.x
    if (Math.abs(d) > 6) moved.current = true
    setDx(d)
  }
  function onUp() {
    if (from.current == null) return
    const quick = Date.now() - from.current.t < 400
    from.current = null
    setDragging(false)
    if (Math.abs(dx) > THRESHOLD) return decide(dx > 0 ? 1 : -1)
    setDx(0)
    if (!moved.current && quick) setFlipped((f) => !f)
  }

  const verb = (r: Recommendation) => (r.kind === 'stateflip' ? 'Add' : 'Play')

  return (
    <section aria-label="Recommended for you" className="v8-aur v8-sky-night relative overflow-hidden rounded-[32px] px-20 pb-24 pt-20 text-gold-50 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.25)]" data-recommend-deck>
      <div className="relative z-10 flex items-center justify-between gap-12">
        <h2 className="v8-caps flex items-center gap-8 text-[12px]! leading-[16px]!">
          For you
          {example && <span className="rounded-full bg-gold-50/15 px-8 py-2 text-[11px] font-semibold normal-case leading-[14px] tracking-normal text-gold-50">Example</span>}
        </h2>
        {top && (
          <span className="text-[12px] font-semibold tabular-nums text-gold-50/60">
            {index + 1} / {items.length}
          </span>
        )}
      </div>

      {top && (
        <p key={top.id} className="v8-big relative z-10 mt-8 flex items-baseline justify-center gap-6" aria-hidden="true">
          <span className="v8-soft text-[16px] uppercase tracking-[0.2em] text-gold-200">No.</span>
          <span className="v8-num v8-gold-text text-[44px] leading-[48px]">{index + 1}</span>
        </p>
      )}

      <div className="v8-stack relative z-10 mx-auto mt-16 h-[408px] w-[300px] max-w-full -translate-x-[16px]">
        {!top && (
          <div className="flex h-full flex-col items-center justify-center gap-12 rounded-[32px] border border-dashed border-gold-300/40 text-center">
            <p className="v8-num text-[28px] leading-[32px] text-gold-100">All caught up</p>
            <button type="button" onClick={() => setIndex(0)} className="u-press flex h-40 items-center gap-6 rounded-full bg-gold-50/10 px-16 text-[14px] text-gold-50">
              <RotateCcw size={16} aria-hidden="true" /> See them again
            </button>
          </div>
        )}
        {Array.from({ length: top ? behind + 1 : 0 }, (_, i) => behind - i).map((depth) => {
          const r = items[index + depth]
          const isTop = depth === 0
          const card = (
            <CollectibleCardV8
              band={`For you · No. ${index + depth + 1}`}
              bandNumber={r.back.power}
              title={r.title}
              stats={r.stats}
              back={r.back}
              cover={unsplash(COVER_PHOTOS[r.cover], 320, 320)}
              flipped={isTop && flipped}
            />
          )
          return (
            <div
              key={r.id}
              className="v8-stack-layer absolute inset-0 rounded-[32px]"
              data-depth={depth}
              style={{ transform: stackTransform(depth), zIndex: 10 - depth, filter: depth ? `brightness(${1 - depth * 0.2})` : undefined }}
              aria-hidden={isTop ? undefined : true}
            >
              {isTop ? (
                <div
                  role="group"
                  aria-roledescription="card"
                  aria-label={`Number ${index + 1}. ${r.title}. ${r.line} ${r.minutes} minutes. Power ${r.back.power} of 100.`}
                  data-dragging={dragging}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  className="v8-swipe-card absolute inset-0 cursor-grab touch-pan-y select-none"
                  style={{
                    transform: leaving ? `translateX(${leaving * 140}%) rotate(${leaving * 16}deg)` : `translateX(${dx}px) rotate(${dx / 20}deg)`,
                    opacity: leaving ? 0 : 1,
                  }}
                >
                  {card}
                  <span
                    className="pointer-events-none v8-cta absolute left-16 top-52 rounded-full px-12 py-6 text-[12px] font-bold uppercase tracking-[0.14em]"
                    style={{ opacity: Math.max(0, Math.min(1, dx / THRESHOLD)) }}
                    aria-hidden="true"
                  >
                    {verb(r)}
                  </span>
                  <span
                    className="pointer-events-none absolute right-16 top-52 rounded-full bg-espresso-950/80 px-12 py-6 text-[12px] font-bold uppercase tracking-[0.14em] text-gold-100 shadow-[inset_0_0_0_1px_rgba(255,210,66,0.4)]"
                    style={{ opacity: Math.max(0, Math.min(1, -dx / THRESHOLD)) }}
                    aria-hidden="true"
                  >
                    Skip
                  </span>
                </div>
              ) : (
                <div className="pointer-events-none absolute inset-0">{card}</div>
              )}
            </div>
          )
        })}
      </div>

      <p className="relative z-10 mt-[48px] text-center text-[14px] leading-[20px] text-gold-50/80" aria-live="polite">
        {toast ? (
          <span className="inline-flex items-center gap-6">
            <Check size={14} aria-hidden="true" /> {toast}
          </span>
        ) : top ? (
          <>
            Tap to flip
            <br />
            Swipe right for next
          </>
        ) : null}
      </p>

      {top && (
        <div className="relative z-10 mt-16 flex items-center justify-center gap-12">
          <button type="button" onClick={() => setFlipped((f) => !f)} aria-pressed={flipped} className="u-press sr-only focus:not-sr-only focus:rounded-full focus:px-12 focus:text-[13px]">
            Flip {top.title}
          </button>
          <button type="button" onClick={() => decide(-1)} aria-label={`Skip ${top.title}`} className="u-press h-48 rounded-full px-20 text-[15px] font-semibold text-gold-50/70">
            Skip
          </button>
          <button
            type="button"
            onClick={() => decide(1)}
            aria-label={`${verb(top)} ${top.title}`}
            className="v8-cta u-press flex h-48 items-center gap-8 rounded-full px-28 text-[16px] font-bold"
          >
            {top.kind === 'stateflip' ? <Plus size={18} strokeWidth={3} aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
            {verb(top)}
          </button>
        </div>
      )}
    </section>
  )
}
