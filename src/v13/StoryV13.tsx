import { ArrowRight, Check, Play, RotateCcw, Share2, Sparkles, Wind, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import calmImg from '../assets/v12/calm.webp'
import morningImg from '../assets/v12/morning.webp'
import progressImg from '../assets/v12/progress.webp'
import sanctuaryImg from '../assets/v12/sanctuary.webp'
import sleepImg from '../assets/v12/sleep.webp'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import { buildChatStateUrl } from './chatParams'
import type { WellnessOverviewModel } from './progressSessions'

const DWELL_MS = 6500

interface StorySlideSpec {
  id: 'opening' | 'wave' | 'words' | 'driver' | 'next'
  label: string
  photo: string
}

const SLIDES: readonly StorySlideSpec[] = [
  { id: 'opening', label: 'Your rhythm', photo: sanctuaryImg },
  { id: 'wave', label: 'Your shift', photo: progressImg },
  { id: 'words', label: 'In your words', photo: calmImg },
  { id: 'driver', label: 'What helped most', photo: morningImg },
  { id: 'next', label: 'Tonight', photo: sleepImg },
]

/** Smooth mini spline wave rendered inside Slide 2 of StoryV13. */
function StoryWaveArc({ values, dip }: { values: number[]; dip: boolean }) {
  const W = 280
  const H = 84
  const min = Math.min(...values) - 6
  const max = Math.max(...values) + 6
  const span = Math.max(max - min, 10)
  const pts = values.map((v, i) => ({
    x: 10 + (i / Math.max(values.length - 1, 1)) * (W - 20),
    y: H - 14 - ((v - min) / span) * (H - 28),
  }))
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`
  }
  const last = pts[pts.length - 1]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[88px] w-full max-w-[290px] overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="story-wave-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={dip ? '#E06B38' : '#FF881B'} />
          <stop offset="100%" stopColor={dip ? '#F7C297' : '#FFE682'} />
        </linearGradient>
      </defs>
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke="url(#story-wave-grad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="u-draw-curve"
      />
      <circle cx={last.x} cy={last.y} r="11" fill={dip ? 'rgba(240,132,84,0.32)' : 'rgba(255,214,102,0.3)'} className="u-beacon" />
      <circle cx={last.x} cy={last.y} r="5" fill={dip ? '#F7C297' : '#FFE682'} />
    </svg>
  )
}

/**
 * Cinematic full-bleed photographic wellness Story for Design Version 13 (`v2` Sanctuary).
 *
 * Adapts honestly to both steady progress (`active`) and negative cases (`rough`),
 * featuring slow Ken Burns sanctuary photography, Aurelia's amber-gold brand wash,
 * animated progress segments, tap/swipe navigation, and 1-tap share & continue actions.
 */
export function StoryV13({
  overview,
  onClose,
}: {
  overview: WellnessOverviewModel
  onClose: () => void
}) {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [copied, setCopied] = useState(false)
  const navigate = useNavigate()
  const startRef = useRef<{ x: number; y: number; t: number } | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const slide = SLIDES[idx]
  const dip = overview.mood === 'dip'
  const horizonSlice = dip ? overview.horizons['7d'] : overview.horizons['30d']
  const activePts = horizonSlice.points.filter((p) => !p.future)
  const delta =
    activePts.length >= 2 ? Math.round(activePts[activePts.length - 1].value - activePts[0].value) : 0
  const topTool = overview.personalToolkit[0]
  const primaryJourney = overview.journeys[0]
  const isLast = idx >= SLIDES.length - 1

  const go = useCallback((step: number) => {
    setIdx((n) => Math.max(0, Math.min(SLIDES.length - 1, n + step)))
  }, [])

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

  function onPointerDown(e: PointerEvent) {
    if ((e.target as Element).closest?.('button')) return
    startRef.current = { x: e.clientX, y: e.clientY, t: Date.now() }
    setPaused(true)
  }

  function onPointerUp(e: PointerEvent) {
    const s = startRef.current
    startRef.current = null
    setPaused(false)
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return onClose()
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1)
    if (Date.now() - s.t > 320) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    go(e.clientX - rect.left < rect.width / 3 ? -1 : 1)
  }

  async function handleShare() {
    const summary = dip
      ? `Taking a gentler pace with Aurelia this week — ${overview.totalChaptersCompleted} chapters in, focusing on rest.`
      : `${overview.totalChaptersCompleted} chapters and ${overview.totalChats} chats with Aurelia — ${overview.headline}`
    try {
      await navigator.clipboard?.writeText(summary)
    } catch {
      // Clipboard may be unavailable in restricted sandboxes; show confirmation cleanly anyway.
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      data-v13-story=""
      role="dialog"
      aria-modal="true"
      aria-label="Your wellness story"
      className="fixed inset-x-0 bottom-0 top-[var(--staging-bar,0px)] z-[1000] flex items-center justify-center bg-[#0C0804]/95 backdrop-blur-md"
    >
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden bg-[#170F07] text-[#FFFDF9] lg:h-[min(852px,94%)] lg:w-[402px] lg:rounded-[32px] lg:border lg:border-white/12 lg:shadow-2xl ${
          paused ? 'u-story-paused' : ''
        }`}
      >
        {/* Full-bleed sanctuary photography with gentle Ken Burns drift */}
        <img
          key={`photo-${slide.id}`}
          src={slide.photo}
          alt=""
          className="u-ken-burns pointer-events-none absolute inset-0 size-full object-cover opacity-55"
        />

        {/* Deep atmospheric vignette + Aurelia signature golden glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: dip
              ? 'linear-gradient(180deg, rgba(20,12,7,0.72) 0%, rgba(28,15,9,0.58) 46%, rgba(16,9,5,0.94) 100%)'
              : 'linear-gradient(180deg, rgba(22,13,5,0.68) 0%, rgba(30,18,6,0.52) 45%, rgba(18,10,3,0.94) 100%)',
          }}
        />
        <span
          aria-hidden="true"
          className="u-glow-drift pointer-events-none absolute -right-28 top-1/4 size-[260px] rounded-full blur-3xl"
          style={
            {
              '--glow-opacity': '0.26',
              background: dip
                ? 'radial-gradient(circle, #E07845 0%, rgba(224,120,69,0) 70%)'
                : 'radial-gradient(circle, #FFB443 0%, rgba(255,180,67,0) 70%)',
            } as CSSProperties
          }
        />

        {/* Top segmented progress bar + clean header */}
        <div className="relative z-20 flex flex-col gap-12 px-16 pt-[max(14px,env(safe-area-inset-top))]">
          <div className="flex gap-5" aria-hidden="true">
            {SLIDES.map((s, k) => (
              <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/22">
                {k < idx && <span className="block h-full w-full bg-[#FFE682]" />}
                {k === idx && (
                  <span
                    key={`${s.id}-${idx}`}
                    className={`block h-full w-full bg-[#FFE682] ${isLast ? '' : 'u-story-fill'}`}
                    style={{ '--story-dwell': `${DWELL_MS}ms` } as CSSProperties}
                    onAnimationEnd={() => go(1)}
                  />
                )}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-10">
            <div className="inline-flex items-center gap-8 rounded-full border border-white/14 bg-black/28 px-12 py-6 backdrop-blur-md">
              <AureliaLogo iconSize={16} markOnly className="shrink-0 [&_img]:rounded-4" />
              <span className="text-[12px] font-medium tracking-[-0.01em] text-[#FFF4DC]">
                {slide.label} · {idx + 1}/{SLIDES.length}
              </span>
            </div>

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close your wellness story"
              className="u-press flex size-38 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white backdrop-blur-md"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Interactive slide canvas (tap left/right or swipe) */}
        <div
          className="relative z-10 flex min-h-0 flex-1 select-none flex-col justify-center px-24"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            startRef.current = null
            setPaused(false)
          }}
        >
          <div key={slide.id} className="u-page flex flex-col items-start gap-18 text-left" aria-live="polite">
            {slide.id === 'opening' && (
              <>
                <span className="inline-flex items-center gap-6 rounded-full border border-[#FFE682]/30 bg-[#FFE682]/12 px-12 py-5 text-[12px] font-medium text-[#FFE682] backdrop-blur-md">
                  <Sparkles size={12} aria-hidden="true" />
                  {dip ? 'Checking in gently' : 'Your last 30 days'}
                </span>
                <h2 className="text-[36px] font-medium leading-[42px] tracking-[-0.028em] text-white">
                  {dip ? 'A heavier week, met with care.' : '30 days of showing up for yourself.'}
                </h2>
                <p className="max-w-[310px] text-[15px] leading-[22px] text-white/78">
                  {dip
                    ? 'Rough weeks count just as much as easy ones. You kept reaching for calm instead of pushing through.'
                    : 'Across guided chapters and quiet quick resets, your nervous system is learning how to settle faster.'}
                </p>
                <div className="mt-4 flex flex-wrap gap-8">
                  <span className="rounded-full border border-white/15 bg-white/10 px-12 py-6 text-[12px] font-medium text-white backdrop-blur-md">
                    {overview.totalChats} chats
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-12 py-6 text-[12px] font-medium text-white backdrop-blur-md">
                    {overview.totalChaptersCompleted} chapters completed
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-12 py-6 text-[12px] font-medium text-white backdrop-blur-md">
                    {overview.guidedJourneyCount} journeys
                  </span>
                </div>
              </>
            )}

            {slide.id === 'wave' && (
              <>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#FFE682]/85">
                  {dip ? '7-day strain signal' : '30-day wellness arc'}
                </p>
                <div className="flex items-baseline gap-10">
                  <span
                    className="bg-clip-text text-[54px] font-medium leading-[56px] tracking-[-0.04em] tabular-nums text-transparent"
                    style={{
                      backgroundImage: dip
                        ? 'linear-gradient(135deg, #FF9E6D 0%, #FFD6B8 100%)'
                        : 'linear-gradient(135deg, #FF9E2C 0%, #FFF0A6 100%)',
                    }}
                  >
                    {delta > 0 ? `+${delta} pts` : `${delta} pts`}
                  </span>
                </div>
                <p className="-mt-10 text-[13px] font-medium text-white/75">
                  {activePts.length >= 2
                    ? `Wellness comfort index: ${Math.round(activePts[0].value)} → ${Math.round(activePts[activePts.length - 1].value)} out of 100`
                    : dip
                      ? 'On your 0–100 comfort index this week'
                      : 'On your 0–100 comfort index'}
                </p>

                <div className="w-full rounded-[22px] border border-white/12 bg-black/28 p-16 backdrop-blur-md">
                  <StoryWaveArc values={activePts.map((p) => p.value)} dip={dip} />
                </div>

                <p className="max-w-[310px] text-[15px] leading-[22px] text-white/80">
                  {horizonSlice.subline}
                </p>
              </>
            )}

            {slide.id === 'words' && (
              <>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#FFE682]/85">
                  In your own words
                </p>
                <h2 className="text-[30px] font-medium leading-[36px] tracking-[-0.025em] text-white">
                  {dip ? 'You named the weight early.' : 'How your feelings shifted.'}
                </h2>

                <div className="mt-4 flex w-full flex-col gap-12 rounded-[24px] border border-white/14 bg-black/28 p-18 backdrop-blur-md">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-white/50">Earlier</p>
                    <div className="mt-8 flex flex-wrap gap-8">
                      {overview.wordShift.earlier.map((w) => (
                        <span key={w} className="rounded-full bg-white/10 px-12 py-6 text-[14px] text-white/72">
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="h-px bg-white/12" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#FFE682]">Lately</p>
                    <div className="mt-8 flex flex-wrap gap-8">
                      {overview.wordShift.now.map((w) => (
                        <span
                          key={w}
                          className={`rounded-full px-14 py-6 text-[15px] font-semibold ${
                            dip ? 'bg-[#E06B38]/28 text-[#FFD2B3]' : 'bg-[#F5B73B]/25 text-[#FFF0B3]'
                          }`}
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-[14px] leading-[21px] text-white/75">
                  {overview.triggerPattern.window} · {overview.triggerPattern.detail}
                </p>
              </>
            )}

            {slide.id === 'driver' && (
              <>
                <span className="flex size-52 items-center justify-center rounded-[18px] border border-[#FFE682]/30 bg-[#FFE682]/14 text-[#FFE682] backdrop-blur-md">
                  <Wind size={24} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#FFE682]/85">
                  What settled you fastest
                </p>
                <h2 className="text-[32px] font-medium leading-[38px] tracking-[-0.025em] text-white">
                  {topTool?.title ?? 'Slow exhale breathwork'}
                </h2>
                <p className="text-[15px] leading-[22px] text-white/80">
                  {topTool?.proof ?? 'Helped settle your rhythm consistently across chats.'}
                </p>
                <p className="rounded-[18px] border border-white/12 bg-black/28 px-14 py-12 text-[13px] leading-[19px] text-white/75 backdrop-blur-md">
                  {overview.helpingMostLine}
                </p>
              </>
            )}

            {slide.id === 'next' && (
              <>
                <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#FFE682]/85">
                  {dip ? 'Gentle tonight' : 'Ready for tonight'}
                </p>
                <h2 className="text-[30px] font-medium leading-[36px] tracking-[-0.025em] text-white">
                  {primaryJourney
                    ? `Ch. ${primaryJourney.nextChapter.number} · ${primaryJourney.nextChapter.title}`
                    : 'Your next quiet session'}
                </h2>
                <p className="text-[14px] leading-[21px] text-white/78">
                  {dip
                    ? `Shortened to ${primaryJourney?.nextChapter.minutes ?? 8} minutes so tonight feels effortless.`
                    : `${primaryJourney?.nextChapter.minutes ?? 14} minutes · built around what helped you settle fastest.`}
                </p>

                <div className="mt-6 flex w-full flex-col gap-10">
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      navigate(
                        primaryJourney
                          ? `/chat/${primaryJourney.slug}`
                          : buildChatStateUrl({ state: 'empty', from: 'home' }),
                      )
                    }}
                    className="u-press flex h-50 w-full items-center justify-center gap-8 rounded-full text-[15px] font-semibold text-[#1A1105] shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #FF9E2C 0%, #FFE682 100%)' }}
                  >
                    <Play size={14} fill="currentColor" aria-hidden="true" />
                    Continue tonight’s chapter
                  </button>

                  <div className="flex items-center gap-8">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="u-press flex h-44 flex-1 items-center justify-center gap-7 rounded-full border border-white/18 bg-white/10 text-[13px] font-medium text-white backdrop-blur-md"
                    >
                      {copied ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
                      {copied ? 'Summary copied' : 'Share summary'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIdx(0)}
                      aria-label="Replay story"
                      className="u-press flex size-44 shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/10 text-white backdrop-blur-md"
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Quiet bottom navigation hint */}
        <div className="relative z-20 flex items-center justify-between px-24 pb-[max(22px,env(safe-area-inset-bottom))] pt-8 text-[12px] text-white/55">
          <span>{paused ? 'Paused' : 'Tap to continue'}</span>
          {!isLast && (
            <button
              type="button"
              onClick={() => go(1)}
              className="u-press inline-flex items-center gap-5 rounded-full border border-white/16 bg-white/10 px-12 py-6 text-[12px] font-medium text-white backdrop-blur-md"
            >
              Next <ArrowRight size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
