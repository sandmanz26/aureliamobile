import { Sparkles } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useV14 } from '../useV14'
import { protoRequest, useProtoSnapshot } from './protoStore'

/**
 * The journey prototype's chat opener (U290): when the moment is a chat,
 * Aurelia speaks first, and the choices are quick replies under her message.
 */
export function ProtoChatOpenerV14() {
  const v14 = useV14()
  const snap = useProtoSnapshot()
  const ref = useRef<HTMLDivElement>(null)
  const id = snap?.active ? snap.node.id : null
  useEffect(() => {
    if (id) ref.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [id])
  if (!v14 || !snap?.active || snap.node.screen !== 'chat') return null
  return (
    <div ref={ref} data-proto-chat={snap.node.id} className="mt-12 flex flex-col gap-10">
      <p className="flex items-center gap-8 text-[12px] leading-[16px] text-text-secondary">
        <span aria-hidden="true" className="flex size-24 items-center justify-center rounded-full" style={{ background: 'linear-gradient(135deg, #FFB25E 0%, #FFE682 100%)' }}>
          <Sparkles size={12} className="text-[#331B04]" />
        </span>
        <span className="font-medium text-text-primary">Aurelia</span>
        <span>Day {snap.day} · {snap.time}</span>
      </p>
      <p className="ml-32 w-fit max-w-[320px] rounded-[20px] rounded-tl-4 bg-[#FFF6E6] px-16 py-12 text-[16px] leading-[24px] text-text-primary">{snap.node.copy}</p>
      <div role="group" aria-label="Quick replies" className="ml-32 flex flex-wrap gap-8">
        {snap.node.choices.map((c) => (
          <button
            key={c.id}
            type="button"
            data-proto-reply={c.id}
            onClick={() => protoRequest({ type: 'choose', id: c.id })}
            className="u-press min-h-[40px] rounded-full border border-[#E9C98E] bg-white px-14 py-8 text-left text-[14px] leading-[20px] text-text-primary"
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  )
}
