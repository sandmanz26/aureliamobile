import { ArrowRight, Check, MessageCircle, Play, TrendingDown } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { isoDay, readPlanner, saveCheckIn, writePlanner } from '../lib/coachPlanner'
import { buildChatStateUrl } from './chatParams'
import { journeyChatUrl, journeyDates } from './journeyDetail'
import { journeyCards, planAhead, readRemovedJourneys, writeRemovedJourneys, type JourneyCard } from './journeys'
import type { JourneyChatSession, ProgressDemoState } from './progressSessions'
import { V13Dialog } from './V13Dialog'

/**
 * v13 Progress → Journeys (U274, J370): Journey and Plan merged. One card per
 * journey (plain name, where you are, one soft bar, a status word, Continue),
 * the plan and the details in its pop-up, and the daily check-in as one
 * quiet row at the top: the only place it appears on Progress.
 *
 * One card system across v13 Progress: white, `rounded-[20px]`, 16px padding,
 * a hairline border.
 */
const CARD = 'rounded-[20px] border border-[#EDE5D9] bg-white'

const STARTERS = [
  { id: 'start-sleep', name: 'Sleeping more deeply', line: 'Five short chapters for calmer nights', feeling: 'sleep', ask: 'Start a multi-chapter sleep journey for calmer nights.' },
  { id: 'start-unwind', name: 'Unwinding after work', line: 'Leave the day at the door', feeling: 'stressed', ask: 'Help me build an after-work unwind journey.' },
  { id: 'start-morning', name: 'Clearer, steadier mornings', line: 'A gentle start, a steadier focus', feeling: 'focus', ask: 'Start a short morning focus journey.' },
] as const

const FEELINGS = ['Heavy', 'Low', 'Okay', 'Good', 'Light'] as const

export function JourneysV13({ sessions, demoState }: { sessions: readonly JourneyChatSession[]; demoState: ProgressDemoState }) {
  const navigate = useNavigate()
  const [removed, setRemoved] = useState<string[]>(() => readRemovedJourneys())
  const [openId, setOpenId] = useState<string | null>(null)
  const first = demoState === 'first_time'
  const cards = first ? [] : journeyCards(sessions, removed)
  const open = sessions.find((s) => s.id === openId) ?? null
  const openCard = cards.find((c) => c.id === openId) ?? null

  function remove(id: string) {
    const next = [...removed, id]
    setRemoved(next)
    writeRemovedJourneys(next)
    setOpenId(null)
  }
  function restore() {
    setRemoved([])
    writeRemovedJourneys([])
  }

  return (
    <div data-v13-journeys={demoState} className="u-stagger mt-20 flex flex-col gap-12">
      <DailyCheckIn />

      {first ? (
        <>
          <p className="mt-8 px-4 text-[14px] leading-[20px] text-[#6B5A49]">
            A journey is a few short chapters toward one change. Pick one to begin, or just start a chat.
          </p>
          <ul className="flex flex-col gap-12">
            {STARTERS.map((s) => (
              <li key={s.id} className={`${CARD} flex items-center gap-12 p-16`} data-v13-journey-card={s.id}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium leading-[22px] text-[#231910]">{s.name}</span>
                  <span className="mt-2 block text-[13px] leading-[18px] text-[#7A6B5C]">{s.line}</span>
                </span>
                <button
                  type="button"
                  onClick={() => navigate(buildChatStateUrl({ state: 'empty', from: 'feeling', feelings: [s.feeling], ask: s.ask }))}
                  className="u-press inline-flex h-44 shrink-0 items-center gap-6 rounded-full bg-[#FAF1DF] px-16 text-[14px] font-semibold text-[#331B04]"
                >
                  Start <ArrowRight size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <ul className="flex flex-col gap-12" aria-label="Your journeys">
            {cards.map((card) => (
              <li key={card.id}>
                <JourneyCardView card={card} onOpen={() => setOpenId(card.id)} onContinue={() => navigate(card.continueHref)} />
              </li>
            ))}
          </ul>
          {cards.length === 0 && (
            <p className="px-4 text-[14px] leading-[20px] text-[#6B5A49]">No journeys right now. Start one from a chat whenever you like.</p>
          )}
          {removed.length > 0 && (
            <p className="px-4 text-[13px] text-[#8A7C6D]">
              {removed.length === 1 ? '1 journey hidden.' : `${removed.length} journeys hidden.`}{' '}
              <button type="button" onClick={restore} className="u-press inline-flex min-h-[44px] items-center font-medium text-[#8A4B08] underline decoration-[#E9C98E] underline-offset-4">
                Show again
              </button>
            </p>
          )}
        </>
      )}

      {open && openCard && (
        <JourneyDialog
          session={open}
          card={openCard}
          onClose={() => setOpenId(null)}
          onContinue={() => navigate(openCard.continueHref)}
          onChat={() => navigate(journeyChatUrl(open))}
          onRemove={() => remove(open.id)}
        />
      )}
    </div>
  )
}

function JourneyCardView({ card, onOpen, onContinue }: { card: JourneyCard; onOpen: () => void; onContinue: () => void }) {
  const soft = card.status === 'A softer week'
  return (
    <article data-v13-journey-card={card.id} data-v13-journey-status={card.status} className={`${CARD} relative`}>
      {/* The whole card opens the details; Continue sits above it as its own control. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${card.name}, ${card.where}, ${card.status}. Details`}
        onClick={onOpen}
        className="u-press absolute inset-0 rounded-[20px]"
      />
      <div className="pointer-events-none relative p-16">
        <div className="flex items-center gap-8 text-[12px] font-medium">
          <span className={soft ? 'text-[#A84820]' : 'text-[#9A5B0C]'}>{card.status}</span>
          <span aria-hidden="true" className="text-[#C8BAA6]">·</span>
          <span className="text-[#7A6B5C]">{card.where}</span>
        </div>
        <h3 className="mt-4 text-[17px] font-medium leading-[23px] tracking-[-0.01em] text-[#231910]">{card.name}</h3>
        <span aria-hidden="true" className="mt-12 block h-4 w-full overflow-hidden rounded-full bg-[#F2EAE0]">
          <span
            className="block h-full rounded-full"
            style={{
              width: `${Math.round(card.progress * 100)}%`,
              background: soft ? 'linear-gradient(90deg, #EBA57F, #D9774B)' : 'linear-gradient(90deg, #FFE682, #FF9E2C)',
            }}
          />
        </span>
        <div className="mt-12 flex items-center justify-between gap-12">
          <p className="min-w-0 text-[13px] leading-[18px] text-[#7A6B5C]">{card.nextLine}</p>
          <button
            type="button"
            onClick={onContinue}
            aria-label={`Continue ${card.name}`}
            data-v13-journey-continue=""
            className="u-press pointer-events-auto inline-flex h-44 shrink-0 items-center gap-6 rounded-full px-18 text-[14px] font-semibold text-[#1A1105]"
            style={{ background: 'linear-gradient(135deg, #FF9E2C 0%, #FFE682 100%)' }}
          >
            <Play size={12} fill="currentColor" aria-hidden="true" />
            Continue
          </button>
        </div>
      </div>
    </article>
  )
}

function JourneyDialog({
  session,
  card,
  onClose,
  onContinue,
  onChat,
  onRemove,
}: {
  session: JourneyChatSession
  card: JourneyCard
  onClose: () => void
  onContinue: () => void
  onChat: () => void
  onRemove: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <V13Dialog
      name={`journey-${session.id}`}
      eyebrow={`${card.status} · ${journeyDates(session)}`}
      title={card.name}
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-8">
          <button
            type="button"
            data-autofocus=""
            onClick={onContinue}
            className="u-press inline-flex h-48 w-full items-center justify-center gap-8 rounded-full text-[15px] font-semibold text-[#1A1105]"
            style={{ background: 'linear-gradient(135deg, #FF9E2C 0%, #FFE682 100%)' }}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Continue · Chapter {session.nextChapter.number}
          </button>
          <button
            type="button"
            onClick={onChat}
            className="u-press inline-flex h-44 w-full items-center justify-center gap-8 rounded-full text-[14px] font-medium text-[#5C4D3D]"
          >
            <MessageCircle size={15} aria-hidden="true" />
            Talk about this in chat
          </button>
        </div>
      }
    >
      <p className="text-[14px] leading-[20px] text-[#5C4D3D]">{session.flipLabel}</p>

      <h3 className="mt-18 text-[12px] font-medium text-[#7A6B5C]">The plan ahead</h3>
      <ul data-v13-journey-plan="" className="mt-6 flex flex-col gap-6">
        {planAhead(session).map((line) => (
          <li key={line} className="flex items-start gap-10 text-[14px] leading-[20px] text-[#231910]">
            <span aria-hidden="true" className="mt-7 size-6 shrink-0 rounded-full bg-[#E9A23B]" />
            {line}
          </li>
        ))}
      </ul>

      {session.recoveryNote && (
        <p className="mt-12 rounded-[14px] bg-[#FDF4EE] px-12 py-10 text-[13px] leading-[18px] text-[#7D5642]">{session.recoveryNote}</p>
      )}

      <h3 className="mt-18 text-[12px] font-medium text-[#7A6B5C]">Chapters done</h3>
      <ol className="mt-4">
        {session.chapterLog.map((ch, i) => (
          <li key={ch.number} className={`flex min-h-[48px] items-center gap-12 py-8 ${i ? 'border-t border-[#EFE8DD]' : ''}`}>
            <span
              aria-hidden="true"
              className={`flex size-24 shrink-0 items-center justify-center rounded-full ${ch.dipped ? 'bg-[#FBE4D8] text-[#B4532A]' : 'bg-[#FFF2D8] text-[#9A5B0C]'}`}
            >
              {ch.dipped ? <TrendingDown size={12} strokeWidth={2.4} /> : <Check size={12} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] leading-[19px] text-[#231910]">
                Chapter {ch.number} · {ch.title}
              </span>
              <span className="block text-[12px] text-[#8A7C6D]">
                {ch.shift} · {ch.minutes} min
              </span>
            </span>
          </li>
        ))}
        {session.chaptersDone > session.chapterLog.length && (
          <li className="border-t border-[#EFE8DD] py-10 text-[13px] text-[#8A7C6D]">
            and {session.chaptersDone - session.chapterLog.length} earlier chapters
          </li>
        )}
      </ol>

      <h3 className="mt-18 text-[12px] font-medium text-[#7A6B5C]">What helped</h3>
      <p className="mt-4 text-[14px] leading-[20px] text-[#231910]">{session.topDriver}</p>

      <div className="mt-20 border-t border-[#EFE8DD] pt-8">
        {confirming ? (
          <div data-v13-journey-remove-confirm="" className="flex flex-wrap items-center gap-x-12 py-4 text-[13px] text-[#5C4D3D]">
            <span>Remove this journey? Your chats stay.</span>
            <button type="button" onClick={onRemove} className="u-press inline-flex min-h-[44px] items-center font-semibold text-[#A84820]">
              Remove
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="u-press inline-flex min-h-[44px] items-center font-medium text-[#5C4D3D]">
              Keep it
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            data-v13-journey-remove=""
            className="u-press inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#8A7C6D]"
          >
            Remove this journey
          </button>
        )}
      </div>
    </V13Dialog>
  )
}

/** The daily check-in, once on Progress: five words, one tap, saved on this device. */
function DailyCheckIn() {
  const today = isoDay()
  const [saved, setSaved] = useState<number | null>(() => readPlanner().checkIns.find((c) => c.date === today)?.feeling ?? null)
  function pick(feeling: number) {
    writePlanner(saveCheckIn(readPlanner(), { date: today, feeling, helped: {}, note: '' }))
    setSaved(feeling)
  }
  return (
    <section aria-labelledby="v13-checkin" data-v13-daily-checkin={saved ? 'done' : 'open'} className={`${CARD} p-16`}>
      <h2 id="v13-checkin" className="text-[14px] font-medium text-[#231910]">
        {saved ? `Today: ${FEELINGS[saved - 1].toLowerCase()}. Thank you.` : 'How are you today?'}
      </h2>
      <div role="group" aria-label="Today’s feeling" className="mt-10 grid grid-cols-5 gap-6">
        {FEELINGS.map((word, i) => {
          const value = i + 1
          const on = saved === value
          return (
            <button
              key={word}
              type="button"
              aria-pressed={on}
              onClick={() => pick(value)}
              className={`u-press h-44 rounded-full text-[13px] font-medium ${on ? 'bg-[#331B04] text-white' : 'bg-[#FAF5EC] text-[#5C4D3D]'}`}
            >
              {word}
            </button>
          )
        })}
      </div>
    </section>
  )
}
