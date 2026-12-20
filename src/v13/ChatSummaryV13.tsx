import { MessageCircle, Play } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { progressModel } from '../lib/progressModel'
import { buildChatSummary, checkInFromJourney } from './chatSummary'
import { buildProgressV13Model } from './progressSessions'
import type { RecentChat } from './recentChats'
import { V13Dialog } from './V13Dialog'

/**
 * v13 per-chat Summary (U274, J370): one pop-up (a sheet below `lg`) that says
 * what a conversation amounted to: what you asked, what Aurelia made, how you
 * felt before and after, what helped, which journey it belongs to and the next
 * step, then Continue this chat and Play. Opened from the chat header and from
 * each conversation on /recent.
 */
export function ChatSummaryV13({ chat, onClose, onContinue }: { chat: RecentChat; onClose: () => void; onContinue?: () => void }) {
  const navigate = useNavigate()
  const summary = useMemo(() => {
    const checkIns = readJourney()?.checkIns ?? []
    const model = progressModel(checkIns)
    const journeys = buildProgressV13Model(model, storyData(checkIns, model), checkIns, 'active').journeys
    const own = chat.slug ? journeys.find((j) => j.slug === chat.slug) : undefined
    return buildChatSummary(chat, {
      checkIn: own ? checkInFromJourney(own) : null,
      // Named as Your journeys names them, so the two never disagree.
      journeys: journeys.map((j) => ({ slug: j.slug, name: j.title, where: `Chapter ${j.nextChapter.number} of ${j.totalChapters}` })),
    })
  }, [chat])

  const rows: { label: string; value: string; key: string }[] = [
    { key: 'asked', label: 'What you asked for', value: summary.asked },
    { key: 'made', label: 'What Aurelia made', value: summary.made },
    { key: 'feeling', label: 'How you felt', value: summary.feeling },
    { key: 'helped', label: 'What helped', value: summary.helped },
    { key: 'journey', label: 'Journey', value: summary.journey },
    { key: 'next', label: 'Next step', value: summary.next },
  ]

  return (
    <V13Dialog
      name="chat-summary"
      eyebrow="Summary of this chat"
      title={summary.hasOutcome ? 'Here’s where this chat got to' : 'This chat so far'}
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-8">
          <button
            type="button"
            data-autofocus=""
            onClick={() => (onContinue ? onContinue() : navigate(summary.continueHref))}
            className="u-press inline-flex h-48 w-full items-center justify-center gap-8 rounded-full bg-[#331B04] text-[15px] font-semibold text-white"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Continue this chat
          </button>
          {summary.playHref && (
            <button
              type="button"
              onClick={() => navigate(summary.playHref!, { state: { origin: 'own' } })}
              className="u-press inline-flex h-48 w-full items-center justify-center gap-8 rounded-full text-[15px] font-semibold text-[#1A1105]"
              style={{ background: 'linear-gradient(135deg, #FF9E2C 0%, #FFE682 100%)' }}
            >
              <Play size={13} fill="currentColor" aria-hidden="true" />
              Play{summary.madeMinutes ? ` · ${summary.madeMinutes} min` : ''}
            </button>
          )}
        </div>
      }
    >
      <dl data-v13-chat-summary={summary.id} data-insights-label="Chat summary">
        {rows.map((r, i) => (
          <div key={r.key} data-v13-summary-row={r.key} className={`py-12 ${i ? 'border-t border-[#EFE8DD]' : 'pt-0'}`}>
            <dt className="text-[12px] font-medium text-[#8A7560]">{r.label}</dt>
            <dd className="mt-2 text-[15px] leading-[22px] text-[#231910]">{r.value}</dd>
          </div>
        ))}
      </dl>
    </V13Dialog>
  )
}
