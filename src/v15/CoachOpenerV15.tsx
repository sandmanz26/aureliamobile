import { Play } from 'lucide-react'
import { useEffect } from 'react'
import { CoachOrb } from './CoachCardV15'
import type { CoachKind } from './coach'
import { logEvent } from './store'
import { useCoachAction } from './useCoachAction'
import { useJourneyV15 } from './useJourneyV15'
import { NextV22 } from '../v22/NextV22'
import { nextWords } from '../v22/next'
import { useV22 } from '../v22/useV22'

/** Two things a person might say back, per moment. */
const REPLIES: Record<CoachKind, string[]> = {
  kickstart: ['Help me choose', 'How does a plan work?'],
  missed: ['I had a rough few days', 'Make tonight shorter'],
  stall: ['Yes, let’s try that', 'Keep it as it is'],
  streak: ['What has changed so far?', 'Keep tonight short'],
  tonight: ['What will tonight do?', 'I only have 5 minutes'],
  done: ['How am I doing?', 'Plan tomorrow'],
}

/**
 * Design v15: Aurelia speaks first in the chat, with the same moment the coach
 * card shows on Create and Progress (coach.ts): the words, its one action, and
 * two quick replies that are sent as the person's own message.
 */
export default function CoachOpenerV15({ onReply }: { onReply: (text: string) => void }) {
  const j = useJourneyV15()
  const act = useCoachAction(j)
  const c = j.coach
  const v22 = useV22()
  useEffect(() => {
    logEvent('coach.shown', { c: c.kind, at: 'chat' })
  }, [c.kind])
  // In the chat a stall is already a conversation: its action is the replies.
  // v22: the path is one tap away from the chat too, as the one filled button among the replies.
  const action = c.action.to === 'chat' || (c.action.to === 'path' && !v22) ? null : c.action
  return (
    <div data-v15-chat-opener={c.kind} className="u-message mt-16 flex flex-col gap-10">
      <div className="flex items-start gap-10">
        <CoachOrb size={24} />
        <div className="min-w-0 flex-1 rounded-[20px] rounded-tl-4 bg-white px-16 py-12 shadow-[0_1px_2px_rgba(51,27,4,0.06)]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#A0611A]">{c.eyebrow}</p>
          <p className="mt-4 text-[16px] font-medium leading-[22px] text-text-primary">{c.title}</p>
          <p className="mt-4 text-[15px] leading-[22px] text-[#6B5A49]">{c.line}</p>
          {action && v22 && (
            <div className="mt-12">
              <NextV22 at="chat" kind={action.to === 'play' ? 'play' : action.to === 'help' ? 'help' : 'go'} onPress={() => { logEvent('coach.tap', { c: c.kind, at: 'chat' }); act(c) }}>
                {nextWords({ risk: false, half: false, play: action.to === 'play', n: j.flip ? Math.min((j.progress?.done ?? 0) + 1, j.flip.shape.chapters) : 1, label: action.label })}
              </NextV22>
            </div>
          )}
          {action && !v22 && (
            <button
              type="button"
              onClick={() => {
                logEvent('coach.tap', { c: c.kind, at: 'chat' })
                act(c)
              }}
              className="u-press mt-12 inline-flex h-40 items-center gap-8 rounded-full bg-[#331B04] px-16 text-[14px] font-semibold text-white"
            >
              {action.to === 'play' && <Play size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />}
              {action.label}
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-8 pl-34">
        {REPLIES[c.kind].map((r) => (
          <button key={r} type="button" onClick={() => onReply(r)} className="u-press h-36 rounded-full border border-[#EAD9BC] bg-white px-14 text-[14px] text-text-primary">
            {r}
          </button>
        ))}
      </div>
    </div>
  )
}
