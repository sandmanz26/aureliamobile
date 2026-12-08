import { Play, RotateCcw, Share2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { faceFor, shareText, storyCards, type StoryCardId, type StoryData } from '../../lib/journeyStory'
import { MOOD_FACES } from '../daily/moods'

/**
 * "Your journey", design v8 (U222, J311): the business owner's Spotify Wrapped
 * reference, in Aurelia's palette. Full-screen cards, one idea each: one big
 * number, one short line. Tap the right side (or swipe left) for the next
 * card, the left side for the one before; the bar at the top shows where you
 * are. Cards move on by themselves after a few seconds, unless the person
 * prefers reduced motion (then only a tap moves them) or holds a finger down.
 * Every figure comes from lib/journeyStory.ts (the AI brain's model).
 */

const BG: Record<StoryCardId, { bg: string; ink: 'light' | 'dark' }> = {
  chapters: { bg: 'radial-gradient(120% 80% at 80% 110%, #FF881B 0%, rgba(255,136,27,0) 60%), linear-gradient(165deg, #1E0F02 0%, #331B04 45%, #6B3A10 100%)', ink: 'light' },
  score: { bg: 'radial-gradient(90% 60% at 20% 0%, #FFF1DB 0%, rgba(255,241,219,0) 70%), linear-gradient(170deg, #FFC24D 0%, #FF9A3A 55%, #C25E12 100%)', ink: 'dark' },
  way: { bg: 'radial-gradient(100% 70% at 100% 0%, #A7C4B5 0%, rgba(167,196,181,0) 60%), linear-gradient(165deg, #16302F 0%, #2C5552 60%, #3E6B68 100%)', ink: 'light' },
  driver: { bg: 'radial-gradient(110% 70% at 50% 100%, #FFC24D 0%, rgba(255,194,77,0) 60%), linear-gradient(180deg, #FFF8EE 0%, #FFF1DB 100%)', ink: 'dark' },
  next: { bg: 'radial-gradient(110% 70% at 50% 110%, #E9A86A 0%, rgba(233,168,106,0) 65%), linear-gradient(165deg, #1D1730 0%, #3B3058 55%, #5B4B7A 100%)', ink: 'light' },
  share: { bg: 'radial-gradient(80% 50% at 50% 45%, rgba(255,194,77,0.55) 0%, rgba(255,194,77,0) 70%), linear-gradient(180deg, #1E0F02 0%, #331B04 100%)', ink: 'light' },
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

  const light = BG[card].ink === 'light'
  const ink = light ? 'text-[#FFF8EE]' : 'text-[#331B04]'
  // The share card waits for the person; a flipped card waits until it is turned back.
  const auto = card !== 'share' && !flipped

  return createPortal(
    <div className="fixed inset-x-0 bottom-0 top-[var(--staging-bar,0px)] z-[1000] flex items-center justify-center bg-[#0D0701] lg:bg-[#0D0701]/90" role="dialog" aria-modal="true" aria-label="Your journey">
      <div
        className={`v8-grain relative flex h-full w-full flex-col overflow-hidden lg:h-[min(874px,94%)] lg:w-[402px] lg:rounded-32 ${paused ? 'v8-paused' : ''}`}
        style={{ background: BG[card].bg, transition: 'background 400ms ease' }}
      >
        {/* Progress bar and exit */}
        <div className="relative z-10 flex flex-col gap-12 px-12 pt-[max(12px,env(safe-area-inset-top))]">
          <div className="flex gap-4" aria-hidden="true">
            {cards.map((c, k) => (
              <span key={c} className={`h-3 flex-1 overflow-hidden rounded-full ${light ? 'bg-white/30' : 'bg-[#331B04]/20'}`}>
                {k < i && <span className={`block h-full w-full ${light ? 'bg-white' : 'bg-[#331B04]'}`} />}
                {k === i && (
                  <span
                    key={`${c}-${auto}`}
                    className={`block h-full w-full ${auto ? 'v8-bar-fill' : ''} ${light ? 'bg-white' : 'bg-[#331B04]'}`}
                    style={{ '--v8-dwell': `${DWELL_MS}ms` } as CSSProperties}
                    onAnimationEnd={() => go(1)}
                  />
                )}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between gap-8">
            <span className={`flex items-center gap-8 text-[14px] font-medium leading-[20px] ${ink}`}>
              Your journey
              {d.example && (
                <span className={`rounded-full px-8 py-2 text-[11px] font-semibold leading-[14px] ${light ? 'bg-white/20' : 'bg-[#331B04]/10'}`}>Example</span>
              )}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close your journey"
              className={`u-press flex size-40 items-center justify-center rounded-full ${light ? 'bg-white/15 text-white' : 'bg-[#331B04]/10 text-[#331B04]'}`}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* The card; taps and swipes on it move the story */}
        <div
          className="relative z-10 flex min-h-0 flex-1 touch-pan-y select-none flex-col px-28 pb-[max(32px,env(safe-area-inset-bottom))]"
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => {
            start.current = null
            setPaused(false)
          }}
        >
          <div key={card} className={`v8-card-in flex min-h-0 flex-1 flex-col ${ink}`} aria-live="polite">
            <p className="sr-only">
              {LABEL[card]}, card {i + 1} of {cards.length}
            </p>
            <Card
              id={card}
              d={d}
              light={light}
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
          {card !== 'share' && (
            <p className={`mt-16 text-center text-[12px] leading-[16px] ${light ? 'text-white/60' : 'text-[#331B04]/55'}`}>
              {card === 'driver' ? 'Swipe for next' : 'Tap to continue'}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

function Big({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`v8-big font-semibold tabular-nums tracking-[-0.04em] ${className}`}>{children}</p>
}

function Card({
  id,
  d,
  light,
  flipped,
  onFlip,
  onPlay,
  onReplay,
}: {
  id: StoryCardId
  d: StoryData
  light: boolean
  flipped: boolean
  onFlip: () => void
  onPlay: () => void
  onReplay: () => void
}) {
  const soft = light ? 'text-white/75' : 'text-[#331B04]/70'
  if (id === 'chapters')
    return (
      <div className="flex flex-1 flex-col justify-center gap-16">
        <Big className="text-[168px] leading-[150px]">{d.chaptersDone}</Big>
        <p className="text-[34px] font-semibold leading-[40px]">chapters in.</p>
        <p className={`text-[18px] leading-[26px] ${soft}`}>Your sleep is already moving.</p>
      </div>
    )
  if (id === 'score')
    return (
      <div className="flex flex-1 flex-col justify-center gap-24">
        <p className="text-[20px] font-medium leading-[26px]">Your sleep score</p>
        <Big className="flex items-baseline gap-12 text-[96px] leading-[96px]">
          <span className="opacity-50">{d.start}</span>
          <span className="text-[48px]" aria-label="to">→</span>
          <span>{d.now}</span>
        </Big>
        <FaceLine d={d} />
      </div>
    )
  if (id === 'way')
    return (
      <div className="flex flex-1 flex-col justify-center gap-20">
        <Big className="text-[144px] leading-[136px]">
          {d.percent}
          <span className="text-[72px]">%</span>
        </Big>
        <p className="text-[30px] font-semibold leading-[36px]">of the way to sleeping well.</p>
        <span className="mt-8 block h-8 w-full overflow-hidden rounded-full bg-white/20" aria-hidden="true">
          <span className="block h-full rounded-full bg-[#A7C4B5]" style={{ width: `${Math.max(4, d.percent)}%` }} />
        </span>
        <p className={`text-[16px] leading-[22px] ${soft}`}>Good sleep is {d.target}. Small steps add up.</p>
      </div>
    )
  if (id === 'driver' && d.driver) {
    const x = d.driver
    return (
      <div className="flex flex-1 flex-col justify-center gap-20">
        <p className="text-[20px] font-medium leading-[26px]">What helped most</p>
        <button
          type="button"
          onClick={onFlip}
          aria-pressed={flipped}
          aria-label={flipped ? `${x.name}: ${x.minutes} minutes, ${x.chapters} chapters, ${x.days} days, about ${x.share}% of your gain. Tap to flip back` : `${x.name}. Tap to flip`}
          data-flipped={flipped}
          className="v8-flip relative block h-[380px] w-full text-left"
        >
          <span className="v8-flip-inner relative block h-full w-full">
            <span className="v8-face v8-face-front absolute inset-0 flex flex-col overflow-hidden rounded-32 bg-[#331B04] p-24 text-[#FFF8EE] shadow-[0_24px_60px_rgba(51,27,4,0.35)]">
              <span className="text-[13px] font-semibold uppercase leading-[16px] tracking-[0.12em] text-[#FFC24D]">#1 technique</span>
              <BreathArt />
              <span className="mt-auto text-[32px] font-semibold leading-[36px]">{x.name}</span>
              <span className="mt-8 text-[14px] leading-[18px] text-white/60">Tap to flip</span>
            </span>
            <span className="v8-face v8-face-back absolute inset-0 flex flex-col gap-16 rounded-32 bg-[#FFF8EE] p-24 text-[#331B04] shadow-[0_24px_60px_rgba(51,27,4,0.25)]">
              <span className="text-[13px] font-semibold uppercase leading-[16px] tracking-[0.12em] text-[#C25E12]">{x.name}</span>
              <span className="grid flex-1 grid-cols-2 content-center gap-x-16 gap-y-20">
                <Stat n={x.minutes} unit="minutes" />
                <Stat n={x.chapters} unit="chapters" />
                <Stat n={x.days} unit="days" />
                <Stat n={`~${x.share}%`} unit="of your gain" />
              </span>
              <span className="text-[12px] leading-[16px] text-[#331B04]/60">Estimated by Aurelia’s model.</span>
            </span>
          </span>
        </button>
      </div>
    )
  }
  if (id === 'next' && d.next)
    return (
      <div className="flex flex-1 flex-col justify-center gap-20">
        <p className="text-[20px] font-medium leading-[26px]">Next up</p>
        <Big className="text-[64px] leading-[66px]">Chapter {d.next.chapter}</Big>
        <p className={`text-[22px] leading-[28px] ${soft}`}>{d.next.minutes} minutes. Tonight, before bed.</p>
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Play Chapter ${d.next.chapter}`}
          className="u-press mt-24 flex size-96 items-center justify-center self-start rounded-full bg-[#FFF8EE] text-[#331B04] shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
        >
          <Play size={40} fill="currentColor" className="ml-6" aria-hidden="true" />
        </button>
      </div>
    )
  return <ShareCard d={d} onReplay={onReplay} />
}

function Stat({ n, unit }: { n: number | string; unit: string }) {
  return (
    <span className="flex flex-col">
      <span className="text-[48px] font-semibold leading-[52px] tabular-nums tracking-[-0.03em]">{n}</span>
      <span className="text-[14px] leading-[18px] text-[#331B04]/70">{unit}</span>
    </span>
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
    <div className="relative mt-16 h-[92px]" role="img" aria-label={`On a line of five faces from 0 to 100: started at ${d.start}, now ${d.now}, good sleep at ${d.target}`}>
      <span className="absolute inset-x-0 top-[19px] h-2 rounded-full bg-[#331B04]/15" aria-hidden="true" />
      <span className="absolute left-0 top-[19px] h-2 rounded-full bg-[#331B04]" style={{ width: `${d.now}%` }} aria-hidden="true" />
      {MOOD_FACES.map((src, k) => (
        <img key={src} src={src} alt="" className={`absolute top-0 size-40 -translate-x-1/2 ${k === faceFor(d.now) ? '' : 'opacity-45 grayscale-[30%]'}`} style={{ left: `${10 + k * 20}%` }} />
      ))}
      {pins.map((p) => (
        <span key={p.label} className="absolute top-[52px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${p.s}%` }}>
          <span className={`h-8 w-2 rounded-full ${p.strong ? 'bg-[#331B04]' : 'bg-[#331B04]/40'}`} aria-hidden="true" />
          <span className={`mt-4 text-[12px] leading-[16px] ${p.strong ? 'font-semibold' : 'opacity-70'}`}>{p.label}</span>
        </span>
      ))}
    </div>
  )
}

/** A calm, abstract breath: three rings, drawn rather than photographed. */
function BreathArt() {
  return (
    <svg viewBox="0 0 200 160" className="mx-auto mt-16 h-[160px] w-full" aria-hidden="true">
      <defs>
        <radialGradient id="v8-breath" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFC24D" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FF881B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="80" r="76" fill="url(#v8-breath)" opacity="0.5" />
      <circle cx="100" cy="80" r="58" fill="none" stroke="#FFC24D" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="100" cy="80" r="40" fill="none" stroke="#FFC24D" strokeOpacity="0.6" strokeWidth="1.5" />
      <circle cx="100" cy="80" r="22" fill="#FFF1DB" />
    </svg>
  )
}

function ShareCard({ d, onReplay }: { d: StoryData; onReplay: () => void }) {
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
    <div className="flex flex-1 flex-col justify-center gap-24">
      <p className="text-[20px] font-medium leading-[26px]">Share this story</p>
      <div className="flex flex-col gap-8 rounded-32 border border-white/15 bg-white/10 p-24 backdrop-blur">
        <span className="text-[13px] font-semibold uppercase leading-[16px] tracking-[0.12em] text-[#FFC24D]">My sleep journey</span>
        <span className="text-[72px] font-semibold leading-[76px] tabular-nums tracking-[-0.04em]">
          {d.start} → {d.now}
        </span>
        <span className="text-[16px] leading-[22px] text-white/75">{d.chaptersDone} chapters in · Aurelia</span>
      </div>
      <div className="flex flex-col gap-12">
        <button
          type="button"
          onClick={share}
          className="u-press flex h-56 items-center justify-center gap-8 rounded-full bg-[#FFF8EE] text-[17px] font-semibold text-[#331B04]"
        >
          <Share2 size={20} aria-hidden="true" /> {copied ? 'Copied' : 'Share'}
        </button>
        <button type="button" onClick={onReplay} className="u-press flex h-48 items-center justify-center gap-8 rounded-full text-[15px] text-white/80">
          <RotateCcw size={16} aria-hidden="true" /> Watch again
        </button>
      </div>
    </div>
  )
}
