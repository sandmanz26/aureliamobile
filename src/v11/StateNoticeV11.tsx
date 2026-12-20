import { CloudOff, Hourglass, MicOff, RotateCw } from 'lucide-react'

/**
 * Design v11: the states nobody had designed (PRD: generation failed,
 * offline, mic denied), said honestly and with one way forward. Small and
 * in place, never a full-screen error: the person keeps what they were doing.
 */
export type StateKind = 'offline' | 'slow' | 'failed' | 'mic'

const COPY: Record<StateKind, { icon: typeof CloudOff; title: string; line: string; action?: string }> = {
  offline: { icon: CloudOff, title: 'You’re offline', line: 'A ready-made chapter saved on this device plays instead. Your check-in is kept and sent when you’re back.' },
  slow: { icon: Hourglass, title: 'This one is ready-made', line: 'Making yours took longer than 40 seconds, so a chapter written for the same goal plays now. Tomorrow’s is made for you.' },
  failed: { icon: RotateCw, title: 'We couldn’t make this chapter', line: 'Nothing is lost. Try again, or play a ready-made chapter for the same goal.', action: 'Try again' },
  mic: { icon: MicOff, title: 'The microphone is off', line: 'Type instead, or allow the microphone for Aurelia in your browser settings.' },
}

export default function StateNoticeV11({ kind, className = '', onAction }: { kind: StateKind; className?: string; onAction?: () => void }) {
  const c = COPY[kind]
  const Icon = c.icon
  return (
    <div role="status" className={`flex gap-12 rounded-16 border border-border-subtle bg-surface-default px-14 py-12 ${className}`}>
      <Icon size={20} className="mt-2 shrink-0 text-[#8A5A1E]" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-4">
        <p className="text-[15px] font-medium leading-[21px] text-text-primary">{c.title}</p>
        <p className="text-[14px] leading-[20px] text-text-secondary">{c.line}</p>
        {c.action && onAction && (
          <button type="button" onClick={onAction} className="u-press mt-4 flex h-40 items-center self-start rounded-full bg-[#331B04] px-16 text-[14px] text-white">
            {c.action}
          </button>
        )}
      </div>
    </div>
  )
}
