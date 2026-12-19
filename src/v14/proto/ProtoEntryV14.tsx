import { ChevronRight, Sparkles } from 'lucide-react'
import { useV14 } from '../useV14'
import { useV15 } from '../../v15/useV15'
import { protoRequest, useProtoSnapshot } from './protoStore'

const GOLD = 'linear-gradient(135deg, #FFB25E 0%, #FFE682 100%)'

/**
 * Where the journey prototype (U290) meets the real v14 screens: a small gold
 * "Try the journey" chip before it starts, and while it runs, Aurelia's
 * message for this moment as a coach card (Create, Progress) or one quiet
 * line (Me). v14 only.
 */
export function ProtoEntryV14({ where, className = '' }: { where: 'create' | 'progress' | 'me'; className?: string }) {
  const v14 = useV14()
  const v15 = useV15()
  const snap = useProtoSnapshot()
  // v15 starts journeys at /start; Create and Progress already left this out, Me now does too.
  if (!v14 || v15) return null

  if (!snap?.active) {
    return (
      <div className={`flex justify-center ${className}`}>
        <button
          type="button"
          data-proto-try={where}
          onClick={() => protoRequest({ type: 'start' })}
          className="u-press flex h-36 items-center gap-8 rounded-full pl-12 pr-14 text-[14px] font-medium leading-[18px] text-[#331B04] shadow-sm"
          style={{ background: GOLD }}
        >
          <Sparkles size={15} aria-hidden="true" />
          Try the journey
          <span className="rounded-full bg-white/70 px-6 py-2 text-[10px] font-semibold uppercase leading-[12px] tracking-[0.06em]">Prototype</span>
        </button>
      </div>
    )
  }

  const here = (snap.node.screen === 'create' && where === 'create') || (snap.node.screen === 'progress' && where === 'progress')
  const stamp = `Day ${snap.day} · ${snap.time}${snap.chapter ? ` · ${snap.chapter} of ${snap.flipChapter} chapters` : ''}`

  if (!here) {
    return (
      <button
        type="button"
        data-proto-continue={where}
        onClick={() => protoRequest({ type: 'respond' })}
        className={`u-press flex min-h-[48px] w-full items-center gap-10 rounded-16 bg-[#FFF6E6] px-14 text-left ${className}`}
      >
        <span aria-hidden="true" className="size-8 shrink-0 rounded-full" style={{ background: GOLD }} />
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] leading-[16px] text-[#8A6A3B]">Prototype · {stamp}</span>
          <span className="block truncate text-[14px] font-medium leading-[20px] text-text-primary">{snap.node.title}</span>
        </span>
        <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
      </button>
    )
  }

  return (
    <section
      data-proto-coach={where}
      aria-label="A message from Aurelia"
      className={`relative overflow-hidden rounded-24 bg-white p-16 text-left shadow-[0_12px_32px_-12px_rgba(51,27,4,0.22)] ${where === 'create' ? 'mt-24' : ''} ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 -top-48 size-144 rounded-full opacity-60" style={{ background: '#FFE682', filter: 'blur(48px)' }} />
      <p className="relative flex items-center gap-8 text-[12px] leading-[16px] text-[#8A6A3B]">
        <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full" style={{ background: GOLD }}>
          <Sparkles size={11} className="text-[#331B04]" />
        </span>
        <span className="font-medium text-text-primary">Aurelia</span>
        <span className="truncate">{stamp}</span>
      </p>
      <p data-proto-coach-copy="" className="relative mt-10 text-[17px] leading-[24px] text-text-primary">{snap.node.copy}</p>
      <div className="relative mt-14 flex items-center gap-12">
        <button
          type="button"
          data-proto-reply=""
          onClick={() => protoRequest({ type: 'respond' })}
          className="u-press flex h-40 items-center rounded-full bg-[#331B04] px-18 text-[14px] font-medium text-white"
        >
          Reply
        </button>
        <button type="button" onClick={() => protoRequest({ type: 'controls' })} className="u-press text-[14px] text-text-secondary underline decoration-[#E9C98E] underline-offset-4">
          Skip time
        </button>
      </div>
    </section>
  )
}
