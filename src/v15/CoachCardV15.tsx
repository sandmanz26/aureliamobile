import { ArrowRight, MessageCircle, Phone, Play } from 'lucide-react'
import { useEffect, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import type { CoachMoment } from './coach'
import { logEvent } from './store'

/** Aurelia's small mark: the same warm orb the chat speaks with. */
export function CoachOrb({ size = 28 }: { size?: number }) {
  return <span aria-hidden="true" className="shrink-0 rounded-full" style={{ width: size, height: size, background: 'radial-gradient(circle at 38% 36%, #FFE682 0%, #F2B705 48%, #FF881B 100%)', boxShadow: '0 0 0 4px rgba(255,230,130,0.35)' }} />
}

/**
 * The coach card's surface and eyebrow, shared so the Simulation Board's phone draws its data cards with the
 * app's own parts (J453 / U346). Pure extraction: CoachCardV15 renders exactly as before.
 */
export function CoachSurface({ className = '', children, ...rest }: ComponentPropsWithoutRef<'section'> & { [k: `data-${string}`]: string | undefined }) {
  return (
    <section {...rest} className={`relative overflow-hidden rounded-24 border border-[#F1DDB4] p-16 text-left ${className}`.trim()} style={{ background: 'linear-gradient(160deg, #FFFBF3 0%, #FFF3DC 100%)' }}>
      {children}
    </section>
  )
}

export function CoachEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.08em] text-[#A0611A]">{children}</p>
}

const ICON = { play: Play, chat: MessageCircle, start: ArrowRight, path: ArrowRight, help: Phone } as const

/**
 * Design v15: Aurelia reaching out, at the top of Create and Progress. One
 * moment, one line, one button (coach.ts picks which). Logged as
 * `coach.shown c=<moment>` once per screen, and `coach.tap` on the button.
 */
export function CoachCardV15({ coach, where, onAction }: { coach: CoachMoment; where: 'create' | 'progress'; onAction: (coach: CoachMoment) => void }) {
  useEffect(() => {
    logEvent('coach.shown', { c: coach.kind, at: where })
  }, [coach.kind, where])
  const Icon = ICON[coach.action.to]
  const quiet = coach.action.to === 'path'
  return (
    <CoachSurface data-v15-coach={coach.kind} aria-label={coach.title}>
      <div className="flex items-start gap-12">
        <CoachOrb />
        <div className="min-w-0 flex-1">
          <CoachEyebrow>{coach.eyebrow}</CoachEyebrow>
          <h2 className="mt-4 text-[20px] font-medium leading-[26px] tracking-[-0.01em] text-text-primary">{coach.title}</h2>
          <p className="mt-6 text-[15px] leading-[22px] text-[#6B5A49]">{coach.line}</p>
        </div>
      </div>
      {/* On Progress the path is right below: no button to it. */}
      {!(quiet && where === 'progress') && (
      <button
        type="button"
        data-v15-coach-action={coach.action.to}
        onClick={() => {
          logEvent('coach.tap', { c: coach.kind, at: where })
          onAction(coach)
        }}
        className={`u-press mt-14 inline-flex h-44 items-center gap-8 rounded-full px-18 text-[15px] font-semibold ${quiet ? 'border border-[#E8D3AE] bg-white text-text-primary' : 'bg-[#331B04] text-white'}`}
      >
        {coach.action.to === 'play' ? <Play size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" /> : null}
        {coach.action.label}
        {coach.action.to !== 'play' && <Icon size={16} aria-hidden="true" />}
      </button>
      )}
    </CoachSurface>
  )
}
