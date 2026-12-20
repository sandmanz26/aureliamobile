import { ArrowDown, ArrowLeft, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { faceFor, shareText, storyCards, type StoryCardId, type StoryData } from '../../lib/journeyStory'
import { MOOD_FACES } from '../daily/moods'
import { AureliaLogo } from '../ui/AureliaLogo'
import { CardStackBack, CollectibleCardV8 } from './CollectibleCardV8'

/**
 * "Your journey", design v8 (U222, J311): the business owner's Spotify Wrapped
 * reference for structure; since U229 (J318) drawn in Aurelia's own story
 * language (a time-of-day sky per card, the constellation motif, Mulish with
 * calm weight contrast), not Wrapped's. Full-screen cards, one idea each: one big
 * number, one short line. Tap the right side (or swipe left) for the next
 * card, the left side for the one before; the bar at the top shows where you
 * are. Cards move on by themselves after a few seconds, unless the person
 * prefers reduced motion (then only a tap moves them) or holds a finger down.
 * Every figure comes from lib/journeyStory.ts (the AI brain's model).
 */

// U229: each card a time of day, dawn to night (the sky classes live in
// versions.css), and one ink colour from the tokens for all its type.
const BG: Record<StoryCardId, { cls: string; ink: string }> = {
  chapters: { cls: 'v8-sky-dawn', ink: '#3C2405' },
  score: { cls: 'v8-sky-amber', ink: '#241503' },
  way: { cls: 'v8-sky-rose', ink: '#FFFBEB' },
  driver: { cls: 'v8-sky-dusk', ink: '#FFE58A' },
  next: { cls: 'v8-sky-night', ink: '#FFF3C4' },
  share: { cls: 'v8-sky-gold', ink: '#FFFBEB' },
}

const LABEL: Record<StoryCardId, string> = {
  chapters: 'Chapters',
  score: 'Sleep score',
  way: 'How far',
  driver: 'What helped most',
  next: 'Next up',
  share: 'Share',
}

const DWELL_MS = 6500

export function JourneyStoryV8({ d, onClose }: { d: StoryData; onClose: () => void }) {
  const cards = storyCards(d)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [flipped, setFlipped] = useState(false)
  // No story music exists yet; the toggle keeps the reference's top bar.
  const [muted, setMuted] = useState(true)
  const card = cards[i]
  const navigate = useNavigate()
  const start = useRef<{ x: number; y: number; t: number } | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const go = useCallback(
    (step: number) => {
      setFlipped(false)
      setI((n) => {
        const next = n + step
        if (next >= cards.length) return n
        return Math.max(0, next)
      })
    },
    [cards.length],
  )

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

  function onDown(e: PointerEvent) {
    start.current = { x: e.clientX, y: e.clientY, t: Date.now() }
    setPaused(true)
  }
  function onUp(e: PointerEvent) {
    const s = start.current
    start.current = null
    setPaused(false)
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return onClose()
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1)
    // A long press only pauses; a tap on a control (flip, Play, Share) is that control's.
    if (Date.now() - s.t > 350) return
    if ((e.target as Element).closest?.('button')) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    go(e.clientX - rect.left < rect.width / 3 ? -1 : 1)
  }

  const ink = BG[card].ink
  // The share card waits for the person; a flipped card waits until it is turned back.
  const auto = card !== 'share' && !flipped
  const last = i >= cards.length - 1

  return createPortal(
    <div className="fixed inset-x-0 bottom-0 top-[var(--staging-bar,0px)] z-[1000] flex items-center justify-center bg-[#0D0701] lg:bg-[#0D0701]/90" role="dialog" aria-modal="true" aria-label="Your journey">
      <div
        key={`bg-${card}`}
        style={{ color: ink }}
        className={`v8-aur ${BG[card].cls} v8-card-in relative flex h-full w-full flex-col overflow-hidden lg:h-[min(874px,94%)] lg:w-[402px] lg:rounded-32 ${paused ? 'v8-paused' : ''}`}
      >
        {/* Progress bar, back, title pill, sound */}
        <div className="relative z-10 flex flex-col gap-10 px-12 pt-[max(10px,env(safe-area-inset-top))]">
          <div className="flex gap-4" aria-hidden="true">
            {cards.map((c, k) => (
              <span key={c} className="h-3 flex-1 overflow-hidden rounded-full bg-current/25">
                {k < i && <span className="block h-full w-full bg-current" />}
                {k === i && (
                  <span
                    key={`${c}-${auto}`}
                    className={`block h-full w-full bg-current ${auto ? 'v8-bar-fill' : ''}`}
                    style={{ '--v8-dwell': `${DWELL_MS}ms` } as CSSProperties}
                    onAnimationEnd={() => go(1)}
                  />
                )}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-8">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close your journey"
              className="u-press flex size-48 shrink-0 items-center justify-center rounded-full bg-espresso-950/30 text-gold-50 backdrop-blur"
            >
              <ArrowLeft size={24} aria-hidden="true" />
            </button>
            <span className="flex h-40 min-w-0 flex-1 items-center gap-8 rounded-full bg-espresso-950/30 px-14 text-[14px] font-bold leading-[18px] text-gold-50 backdrop-blur">
              <AureliaLogo iconSize={18} markOnly className="shrink-0 [&_img]:rounded-4" />
              <span className="truncate">Your journey{d.example ? ' · Example' : ''}</span>
            </span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-pressed={!muted}
              aria-label={muted ? 'Sound off' : 'Sound on'}
              className="u-press flex size-48 shrink-0 items-center justify-center rounded-full"
            >
              {muted ? <VolumeX size={26} aria-hidden="true" /> : <Volume2 size={26} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* The card; taps and swipes on it move the story */}
        <div
          className="relative z-10 flex min-h-0 flex-1 touch-pan-y select-none flex-col px-24"
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => {
            start.current = null
            setPaused(false)
          }}
        >
          <div key={card} className="flex min-h-0 flex-1 flex-col items-center justify-center text-center" style={{ color: ink }} aria-live="polite">
            <p className="sr-only">
              {LABEL[card]}, card {i + 1} of {cards.length}
            </p>
            <Card
              id={card}
              d={d}
              flipped={flipped}
              onFlip={() => setFlipped((f) => !f)}
              onPlay={() => {
                onClose()
                navigate('/chat')
              }}
              onReplay={() => {
                setFlipped(false)
                setI(0)
              }}
            />
          </div>
        </div>

        {/* Next ↓ and Share this story, as in the reference */}
        <div className="relative z-10 flex items-end gap-12 px-20 pb-[max(24px,env(safe-area-inset-bottom))]">
          <div className="flex w-56 shrink-0 flex-col items-center gap-6">
            {!last && (
              <>
                <span className="rounded-4 bg-espresso-950/30 px-6 py-2 text-[12px] leading-[16px] text-gold-50" aria-hidden="true">
                  Next
                </span>
                <button type="button" onClick={() => go(1)} aria-label="Next card" className="u-press flex size-56 items-center justify-center rounded-full bg-espresso-950/30 text-gold-50 backdrop-blur">
                  <ArrowDown size={24} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          <div className="flex flex-1 justify-center">
            <SharePill d={d} />
          </div>
          <div className="w-56 shrink-0" aria-hidden="true" />
        </div>
      </div>
    </div>,
    document.body,
  )
}

function Big({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`v8-big v8-num ${className}`}>{children}</p>
}

function Card({
  id,
  d,
  flipped,
  onFlip,
  onPlay,
  onReplay,
}: {
  id: StoryCardId
  d: StoryData
  flipped: boolean
  onFlip: () => void
  onPlay: () => void
  onReplay: () => void
}) {
  if (id === 'chapters')
    return (
      <div className="flex flex-col items-center gap-12">
        <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80">Off to a start</p>
        <Big className="text-[180px] leading-[160px]">{d.chaptersDone}</Big>
        <p className="v8-soft text-[32px] leading-[38px]">chapters in</p>
        <p className="max-w-[300px] text-[17px] leading-[24px] opacity-85">Your sleep is already moving. Your pillow noticed.</p>
      </div>
    )
  if (id === 'score')
    return (
      <div className="flex w-full flex-col items-center gap-16">
        <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80">Sleep score</p>
        <Big className="flex items-baseline gap-10 text-[112px] leading-[104px]">
          <span className="opacity-45">{d.start}</span>
          <span className="text-[48px]" aria-label="to">→</span>
          <span>{d.now}</span>
        </Big>
        <p className="text-[17px] leading-[24px] opacity-85">Up {d.now - d.start} points. Quietly impressive.</p>
        <FaceLine d={d} />
      </div>
    )
  if (id === 'way')
    return (
      <div className="flex w-full flex-col items-center gap-12">
        <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80">You’re</p>
        <Big className="text-[168px] leading-[150px]">
          {d.percent}
          <span className="text-[80px]">%</span>
        </Big>
        <p className="v8-soft text-[28px] leading-[34px]">of the way to sleeping well</p>
        <span className="mt-8 block h-8 w-full max-w-[300px] overflow-hidden rounded-full bg-current/20" aria-hidden="true">
          <span className="block h-full rounded-full bg-current" style={{ width: `${Math.max(4, d.percent)}%` }} />
        </span>
        <p className="text-[16px] leading-[22px] opacity-85">Good sleep is {d.target}. Small steps add up.</p>
      </div>
    )
  if (id === 'driver' && d.driver) {
    const x = d.driver
    return (
      <div className="flex w-full flex-col items-center gap-16">
        <p className="flex items-baseline gap-6" aria-label="Number 1">
          <span className="v8-soft text-[16px] uppercase tracking-[0.2em] text-gold-200">No.</span>
          <span className="v8-num v8-gold-text text-[44px] leading-[48px]">1</span>
        </p>
        <button
          type="button"
          onClick={onFlip}
          aria-pressed={flipped}
          aria-label={flipped ? `${x.name}: ${x.minutes} minutes, ${x.chapters} chapters, ${x.days} days, about ${x.share}% of your gain. Tap to flip back` : `What helped most: ${x.name}. Tap to flip`}
          className="relative block h-[408px] w-[300px] max-w-full text-left text-white"
        >
          <CardStackBack count={2} />
          <span className="absolute inset-0">
            <CollectibleCardV8
              band="Your journey · Top"
              bandNumber={x.share}
              title={x.name}
              stats={[
                { label: 'Minutes', value: String(x.minutes) },
                { label: 'Of your gain', value: `~${x.share}%` },
              ]}
              back={{
                why: d.example ? 'Example: led the most of your first chapters.' : 'It led the most of your chapters so far.',
                facts: [
                  { label: 'First played', value: 'Ch. 1' },
                  { label: 'Chapters', value: String(x.chapters) },
                  { label: 'Days', value: String(x.days) },
                ],
                power: Math.min(100, Math.max(5, x.share)),
                top: { label: 'Of your gain', value: `~${x.share}% of +${d.now - d.start} points` },
              }}
              art={<BreathArt />}
              flipped={flipped}
            />
          </span>
        </button>
        <p className="mt-12 text-[14px] leading-[20px] opacity-80">
          Tap to flip
          <br />
          Swipe for next
        </p>
      </div>
    )
  }
  if (id === 'next' && d.next)
    return (
      <div className="flex flex-col items-center gap-12">
        <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80">Tonight</p>
        <Big className="text-[72px] leading-[76px]">Chapter {d.next.chapter}</Big>
        <p className="text-[17px] leading-[24px] opacity-85">{d.next.minutes} minutes. Before bed, phone face down.</p>
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Play Chapter ${d.next.chapter}`}
          className="v8-cta u-press mt-16 flex h-56 items-center gap-10 rounded-full px-32 text-[17px] font-bold"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" /> Play
        </button>
      </div>
    )
  return (
    <div className="flex flex-col items-center gap-12">
      <p className="text-[13px] font-bold uppercase leading-[18px] tracking-[0.2em] opacity-80">That’s your story</p>
      <Big className="text-[80px] leading-[84px]">
        {d.start} → {d.now}
      </Big>
      <p className="v8-soft text-[26px] leading-[32px]">sleep score, {d.chaptersDone} chapters in</p>
      <button type="button" onClick={onReplay} className="u-press mt-12 flex h-44 items-center justify-center gap-8 rounded-full px-16 text-[15px] font-semibold opacity-85">
        <RotateCcw size={16} aria-hidden="true" /> Watch again
      </button>
    </div>
  )
}

/**
 * Mood faces along a tiny line: the five faces spread over the 0–100 score,
 * with pins for where you are and good sleep (the start is the big number above).
 */
function FaceLine({ d }: { d: StoryData }) {
  const pins = [
    { s: d.now, label: 'Now', strong: true },
    { s: d.target, label: 'Goal', strong: false },
  ]
  return (
    <div className="relative mt-8 h-[92px] w-full max-w-[320px]" role="img" aria-label={`On a line of five faces from 0 to 100: started at ${d.start}, now ${d.now}, good sleep at ${d.target}`}>
      <span className="absolute inset-x-0 top-[19px] h-2 rounded-full bg-current/20" aria-hidden="true" />
      <span className="absolute left-0 top-[19px] h-2 rounded-full bg-current" style={{ width: `${d.now}%` }} aria-hidden="true" />
      {MOOD_FACES.map((src, k) => (
        <img key={src} src={src} alt="" className={`absolute top-0 size-40 -translate-x-1/2 ${k === faceFor(d.now) ? '' : 'opacity-40'}`} style={{ left: `${10 + k * 20}%` }} />
      ))}
      {pins.map((p) => (
        <span key={p.label} className="absolute top-[52px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${p.s}%` }}>
          <span className={`h-8 w-2 rounded-full bg-current ${p.strong ? '' : 'opacity-50'}`} aria-hidden="true" />
          <span className={`mt-4 text-[12px] leading-[16px] ${p.strong ? 'font-bold' : 'opacity-70'}`}>{p.label}</span>
        </span>
      ))}
    </div>
  )
}

/** A calm, abstract breath for the card's circle: rings, drawn rather than photographed. */
function BreathArt() {
  return (
    <svg viewBox="0 0 148 148" className="size-full" aria-hidden="true">
      <defs>
        <radialGradient id="v8-breath" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC24D" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FCA5A5" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="148" height="148" fill="#241503" />
      <circle cx="74" cy="74" r="70" fill="url(#v8-breath)" opacity="0.6" />
      <circle cx="74" cy="74" r="52" fill="none" stroke="#FFE58A" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="74" cy="74" r="36" fill="none" stroke="#FFC24D" strokeOpacity="0.7" strokeWidth="1.5" />
      <circle cx="74" cy="74" r="20" fill="#FFFBEB" />
    </svg>
  )
}

function SharePill({ d }: { d: StoryData }) {
  const [copied, setCopied] = useState(false)
  async function share() {
    const text = shareText(d)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My Aurelia journey', text })
        return
      }
      await navigator.clipboard?.writeText(text)
      setCopied(true)
    } catch {
      // Cancelled by the person, or no clipboard: nothing to report.
    }
  }
  return (
    <button type="button" onClick={share} className="v8-pill-quiet u-press flex h-56 items-center justify-center rounded-full px-28 text-[17px] font-bold">
      {copied ? 'Copied' : 'Share this story'}
    </button>
  )
}
