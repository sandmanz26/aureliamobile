import {
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  Feather,
  MessageCircle,
  Moon,
  Play,
  Sparkles,
  Sun,
  TrendingDown,
  Wind,
} from 'lucide-react'
import { useV17 } from '../v17/useV17'
import { useV18 } from '../v18/useV18'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import calmImg from '../assets/v12/calm.webp'
import morningImg from '../assets/v12/morning.webp'
import sleepImg from '../assets/v12/sleep.webp'
import { FeelingProgress } from '../components/wellness/FeelingProgress'
import { readDaily } from '../lib/dailyCheckIn'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { onboardingAnswers } from '../lib/onboarding'
import { progressModel } from '../lib/progressModel'
import { readSources } from '../lib/sourceSync'
import { buildChatStateUrl } from './chatParams'
import { DataSourcesV13 } from './DataSourcesV13'
import { DataSourcesV15 } from '../v15/DataSourcesV15'
import { NoticedV13 } from './NoticedV13'
import { NumbersV13 } from './NumbersV13'
import { ProgressHomeV14 } from '../v14/ProgressHomeV14'
import { progressHome } from '../v14/progressHome'
import { useV14 } from '../v14/useV14'
import { useV15 } from '../v15/useV15'
import { impactFor } from '../v15/impact'
import { CURRENT_USER } from '../lib/people'
import { SESSIONS, findSession, isPublished } from '../lib/sessions'
import { applySampleFromSearch } from '../v15/store'
import { connectedSourcesV15 } from '../v15/sources'
import { ProtoEntryV14 } from '../v14/proto/ProtoEntryV14'
import { protoHome } from '../v14/proto/protoHome'
import { useProtoSnapshot } from '../v14/proto/protoStore'
import { RhythmV13 } from './RhythmV13'
import { DayFeelingV13 } from './DayFeelingV13'
import { NEW_JOURNEY_URL } from './weekPlan'
import {
  buildProgressV13Model,
  type JourneyChatSession,
  type ProgressDemoState,
} from './progressSessions'
import {
  SOURCES_CHANGED_EVENT,
  connectOrResumeSource,
  readSourceGuard,
  summarizeAdaptationNotice,
  type AdaptationNotice,
} from './sourceGuard'
import { whatWasNoticed } from './noticed'
import { readRecentChats } from './recentChats'
import { buildCalmOverview, sourceNoteText } from './calmOverview'
import { CalmOverviewV13 } from './CalmOverviewV13'
import { StoryV13 } from './StoryV13'
import { WellnessGraphV13 } from './WellnessGraphV13'
import { V13Dialog } from './V13Dialog'
import { TRAJECTORY_CHAT_URL, journeyChatUrl, journeyDates, moodInWords, moodShort } from './journeyDetail'

// v15 (U336): Progress in v14's look, filled from the plan, and the plan's path behind it (lazy: only v15 loads them).
// v17 (J486): Journey in Tonight's calm room.
// v18 (J489): Journey as a trail of five lights.
const JourneyHomeV18 = lazy(() => import('../v18/JourneyV18').then((m) => ({ default: m.JourneyHomeV18 })))
const JourneyHomeV17 = lazy(() => import('../v17/JourneyV17').then((m) => ({ default: m.JourneyHomeV17 })))
const ProgressHomeV15 = lazy(() => import('../v15/ProgressHomeV15').then((m) => ({ default: m.ProgressHomeV15 })))
const JourneyPathDetailV15 = lazy(() => import('../v15/JourneyV15').then((m) => ({ default: m.JourneyPathDetailV15 })))
// v15: Others, how your sessions helped other people (the second half of Progress).
const ImpactCardV15 = lazy(() => import('../v15/ImpactV15').then((m) => ({ default: m.ImpactCardV15 })))
const ImpactDetailV15 = lazy(() => import('../v15/ImpactV15').then((m) => ({ default: m.ImpactDetailV15 })))

const ProgressAnalyticsV6 = lazy(() => import('../components/wellness/ProgressAnalyticsV6'))

export type ProgressTabV13 = 'Overview' | 'Analytics' | 'Plan' | 'Connect' | 'Noticed' | 'Others' | 'Path'

const TABS: readonly { id: ProgressTabV13; label: string }[] = [
  { id: 'Overview', label: 'Overview' },
  { id: 'Analytics', label: 'Journey' },
  { id: 'Connect', label: 'Data sources' },
]

const STARTER_JOURNEYS = [
  {
    id: 'sleep',
    title: 'Night Rain Sleep',
    line: 'Restless mind → Deep sleep',
    photo: sleepImg,
    Icon: Moon,
    ask: 'Start a multi-chapter sleep journey for calmer nights.',
    feelingId: 'sleep',
  },
  {
    id: 'unwind',
    title: 'Unwind After Work',
    line: 'Wired → Grounded evening',
    photo: calmImg,
    Icon: Wind,
    ask: 'Help me build an after-work unwind journey.',
    feelingId: 'stressed',
  },
  {
    id: 'morning',
    title: 'Morning Clarity',
    line: 'Scattered start → Steady focus',
    photo: morningImg,
    Icon: Sun,
    ask: 'Start a short morning focus journey.',
    feelingId: 'focus',
  },
] as const

function domainPhotoOf(id: string) {
  if (id.includes('sleep')) return sleepImg
  if (id.includes('unwind') || id.includes('calm') || id.includes('stress')) return calmImg
  return morningImg
}

/** v2 Sanctuary 4-tab floating capsule bar (Overview / Journey / Plan / Data sources). */
function TabsBarSanctuary({
  tab,
  onChange,
}: {
  tab: ProgressTabV13
  onChange: (next: ProgressTabV13) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Progress sections"
      className="flex items-center justify-between gap-2 rounded-full border border-[#EAE0D0]/80 bg-[#F3ECE2]/90 p-4 backdrop-blur-md"
    >
      {TABS.map((t) => {
        const active = tab === t.id
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`u-press h-34 flex-auto whitespace-nowrap rounded-full px-10 text-[12px] font-medium transition-all ${
              active ? 'bg-white text-[#241503] shadow-sm' : 'text-[#6B5A45] hover:text-[#241503]'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * A Journey row (U272, quieter in U275): how it has felt, in words, and how far
 * along. No score, bar or "next chapter" here; what comes next is the Plan tab.
 */
function SanctuaryJourneyCard({
  session,
  onOpen,
}: {
  session: JourneyChatSession
  onOpen: () => void
}) {
  return (
    <article data-journey-session={session.id} data-journey-mood={session.mood}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className="u-press flex w-full items-center gap-14 py-14 text-left"
      >
        <img src={domainPhotoOf(session.id)} alt="" className="size-56 shrink-0 rounded-16 object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-medium leading-[21px] tracking-[-0.01em] text-[#231910]">{session.title}</span>
          <span className="mt-2 block text-[13px] leading-[18px] text-[#6B5A49]">{moodShort(session)}</span>
          <span className="mt-2 block text-[12px] leading-[17px] tabular-nums text-[#8A7560]">
            {session.chaptersDone} of {session.totalChapters} chapters
          </span>
        </span>
        <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#B09B82]" />
      </button>
    </article>
  )
}

/** The Journey pop-up (U272): summary, mood in words, chapters, what helped, then chat. */
function JourneyDetailSheet({
  session,
  onClose,
  onChat,
  onContinue,
  onWatchStory,
}: {
  session: JourneyChatSession
  onClose: () => void
  onChat: () => void
  onContinue: () => void
  onWatchStory?: () => void
}) {
  const dip = session.mood === 'dip'
  return (
    <V13Dialog
      name={`journey-${session.id}`}
      eyebrow={journeyDates(session)}
      title={session.title}
      onClose={onClose}
      footer={<DialogActions label="Talk about this in chat" onChat={onChat} onClose={onClose} />}
    >
      <p className="text-[14px] leading-[20px] text-[#5C4D3D]">{session.flipLabel}</p>

      <div className={`mt-14 rounded-[18px] px-14 py-12 ${dip ? 'bg-[#FCF3ED]' : 'bg-[#FAF5EC]'}`}>
        <p className="text-[12px] font-medium text-[#7A6B5C]">How it has felt</p>
        <p data-journey-mood-words="" className="mt-2 text-[15px] leading-[21px] text-[#231910]">
          {moodInWords(session)}
        </p>
        <div className="mt-8">
          <WellnessGraphV13 points={session.points} tone="light" mood={session.mood} compact />
        </div>
      </div>

      {dip && session.recoveryNote && (
        <div data-journey-dip-note="" className="mt-12 flex items-start gap-10 rounded-[16px] bg-[#FDF4EE] px-13 py-11">
          <Feather size={14} strokeWidth={2} aria-hidden="true" className="mt-2 shrink-0 text-[#A84820]" />
          <p className="text-[13px] leading-[18px] text-[#7D5642]">{session.recoveryNote}</p>
        </div>
      )}

      <p className="mt-18 text-[12px] font-medium text-[#7A6B5C]">Chapters</p>
      <ol className="mt-6">
        {session.chapterLog.map((ch, i) => (
          <li
            key={ch.number}
            className={`flex min-h-[52px] items-center gap-12 py-8 ${i ? 'border-t border-[#EFE8DD]' : ''}`}
          >
            <span
              aria-hidden="true"
              className={`flex size-24 shrink-0 items-center justify-center rounded-full ${
                ch.dipped ? 'bg-[#FBE4D8] text-[#B4532A]' : 'bg-[#FFF2D8] text-[#9A5B0C]'
              }`}
            >
              {ch.dipped ? <TrendingDown size={12} strokeWidth={2.4} /> : <Check size={12} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] text-[#231910]">
                Ch {ch.number} · {ch.title}
              </span>
              <span className={`block text-[12px] ${ch.dipped ? 'text-[#A85A3A]' : 'text-[#8A7C6D]'}`}>{ch.shift}</span>
            </span>
            <span className="shrink-0 text-[12px] tabular-nums text-[#8A7C6D]">{ch.minutes} min</span>
          </li>
        ))}
        <li className="flex min-h-[52px] items-center gap-12 border-t border-[#EFE8DD] py-8">
          <span aria-hidden="true" className="flex size-24 shrink-0 items-center justify-center rounded-full border border-dashed border-[#C79A52]">
            <span className="size-6 rounded-full bg-[#D69E02]" />
          </span>
          <span className="min-w-0 flex-1 truncate text-[14px] text-[#7A4A0B]">
            Up next · Ch {session.nextChapter.number} · {session.nextChapter.title}
          </span>
          <span className="shrink-0 text-[12px] tabular-nums text-[#9A5B0C]">{session.nextChapter.minutes} min</span>
        </li>
      </ol>

      <div className="mt-16 flex items-center gap-10 rounded-[14px] bg-[#FAF5EC] px-12 py-10 text-[13px]">
        <Sparkles size={14} aria-hidden="true" className="shrink-0 text-[#A86209]" />
        <span className="min-w-0 flex-1 text-[#6B5A49]">
          What helped most: <strong className="font-semibold text-[#231910]">{session.topDriver}</strong>
        </span>
      </div>

      <div className="mt-14 flex flex-wrap gap-x-18 gap-y-4">
        <button type="button" onClick={onContinue} className="u-press inline-flex min-h-[44px] items-center gap-6 text-[13px] font-medium text-[#8A4B08]">
          <Play size={12} fill="currentColor" aria-hidden="true" />
          {dip ? 'Gentle' : 'Continue'} Ch {session.nextChapter.number} · {session.nextChapter.minutes} min
        </button>
        {onWatchStory && (
          <button type="button" onClick={onWatchStory} className="u-press inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#8A4B08]">
            Watch your story
          </button>
        )}
      </div>
    </V13Dialog>
  )
}

/**
 * Design Version 13 Progress — Locked to `v2` Sanctuary with 3 Demo/Lifecycle States
 * (`First time` | `Active` | `Rough`), Aurelia brand gradient accents, expressive
 * interactive spline charts, and cinematic full-bleed `StoryV13`.
 */
export default function ProgressV13({
  demoState: askedState = 'active',
  tab: asked,
  onTabChange,
  onRequestSource,
  fromChat = false,
}: {
  demoState?: ProgressDemoState
  tab: ProgressTabV13
  onTabChange: (next: ProgressTabV13) => void
  onRequestSource: () => void
  /** Arrived from a chat to connect a source: one task, so no tabs (U282). */
  fromChat?: boolean
}) {
  const navigate = useNavigate()
  const v14 = useV14()
  const v15 = useV15()
  const v17 = useV17()
  const v18 = useV18()
  // A review sample (`?journey=`) is loaded before anything reads the journey.
  useState(() => {
    if (v15) applySampleFromSearch(window.location.search)
  })
  // U290: while the v14 journey prototype runs, Progress tells its simulated journey.
  const proto = useProtoSnapshot()
  const demoState = v14 && proto?.active ? proto.demoState : askedState
  // U283: Plan became the calendar at the top of Journey; old links to it land there.
  const tab = asked === 'Plan' ? 'Analytics' : asked
  const [storyOpen, setStoryOpen] = useState(false)
  // U272: Journey details open as pop-ups, not accordions.
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [openJourneyId, setOpenJourneyId] = useState<string | null>(null)
  const [adaptation, setAdaptation] = useState<AdaptationNotice | null>(() =>
    summarizeAdaptationNotice(onboardingAnswers()?.wearable),
  )

  useEffect(() => {
    const refresh = () => setAdaptation(summarizeAdaptationNotice(onboardingAnswers()?.wearable))
    window.addEventListener(SOURCES_CHANGED_EVENT, refresh)
    return () => window.removeEventListener(SOURCES_CHANGED_EVENT, refresh)
  }, [])

  const journey = useMemo(() => readJourney(), [])
  const checkIns = useMemo(() => journey?.checkIns ?? [], [journey])
  const model = useMemo(() => progressModel(checkIns), [checkIns])
  const story = useMemo(() => storyData(checkIns, model), [checkIns, model])
  const overview = useMemo(
    () => buildProgressV13Model(model, story, checkIns, demoState),
    [model, story, checkIns, demoState],
  )
  const noticed = useMemo(() => whatWasNoticed(demoState, checkIns, readDaily(), readRecentChats()), [demoState, checkIns])
  const calm = useMemo(() => buildCalmOverview(overview), [overview])
  // v15: the sessions you made and shared, and what they did for other people (mock, labelled Example).
  const impact = useMemo(
    () => (v15 ? impactFor(SESSIONS, { author: CURRENT_USER, isPublished: (slug) => { const s = findSession(slug); return !!s && isPublished(s) }, firstTime: demoState === 'first_time' }) : null),
    [v15, demoState],
  )
  const shareASession = () => navigate('/sessions')


  const openJourney = overview.journeys.find((j) => j.id === openJourneyId) ?? null

  function resumePausedSources() {
    if (!adaptation?.pausedIds.length) return
    const wearable = onboardingAnswers()?.wearable
    let state = readSources(wearable)
    let guard = readSourceGuard()
    const now = Date.now()
    for (const id of adaptation.pausedIds) {
      const next = connectOrResumeSource(state, guard, id, now)
      state = next.state
      guard = next.guard
    }
    setAdaptation(summarizeAdaptationNotice(wearable, now))
  }

  const isFirstTime = demoState === 'first_time'

  // U269: a tiny, untruncated note under the Overview story, not a card at the top.
  const adaptationStrip = !isFirstTime && adaptation && (
    <p
      data-v13-adaptation-cue={adaptation.tone}
      className="px-4 text-[12px] leading-[18px] text-[#8A7C6D]"
    >
      {sourceNoteText(adaptation)}{' '}
      {adaptation.tone === 'paused' ? (
        <button
          type="button"
          onClick={resumePausedSources}
          className="u-press font-medium text-[#8A4B08] underline decoration-[#E9C98E] underline-offset-4"
        >
          Resume
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onTabChange('Connect')}
          className="u-press font-medium text-[#8A4B08] underline decoration-[#E9C98E] underline-offset-4"
        >
          {adaptation.tone === 'permission_needed' ? 'Fix' : adaptation.tone === 'stale' ? 'Check' : 'Data sources'}
        </button>
      )}
    </p>
  )

  return (
    <div data-v13-progress="v2" data-v13-variant="sanctuary" data-v13-demo-state={demoState}>
      {!fromChat && !v14 && <TabsBarSanctuary tab={tab} onChange={onTabChange} />}

      {/* v14 (U285): one answer, and the rest one tap behind it. */}
      {v14 && tab === 'Overview' && (
        <div className="mt-20">
          {!v15 && <ProtoEntryV14 where="progress" className="mb-20" />}
          {v18 ? (
            <Suspense fallback={null}>
              <JourneyHomeV18 works={progressHome(calm, noticed).works} first={demoState === 'first_time'} journeys={overview.journeys.length} sources={connectedSourcesV15()} onOpen={onTabChange} />
            </Suspense>
          ) : v17 ? (
            <Suspense fallback={null}>
              <JourneyHomeV17 works={progressHome(calm, noticed).works} first={demoState === 'first_time'} journeys={overview.journeys.length} sources={connectedSourcesV15()} onOpen={onTabChange} />
            </Suspense>
          ) : v15 ? (
            <Suspense fallback={null}>
              <ProgressHomeV15
                photoOf={(kick) => domainPhotoOf(kick === 'stress' || kick === 'worry' ? 'calm' : kick === 'sleep' ? 'sleep' : 'morning')}
                works={progressHome(calm, noticed).works}
                first={demoState === 'first_time'}
                journeys={overview.journeys.length}
                sources={connectedSourcesV15()}
                onOpen={onTabChange}
                others={impact ? <Suspense fallback={null}><ImpactCardV15 impact={impact} onOpen={() => onTabChange('Others')} onPublish={shareASession} /></Suspense> : undefined}
              />
            </Suspense>
          ) : (
          <ProgressHomeV14
            key={demoState}
            calm={calm}
            home={protoHome(progressHome(calm, noticed), v14 ? proto : null)}
            photo={domainPhotoOf(calm.next.slug ?? 'sleep')}
            journeys={overview.journeys.length}
            sources={Object.values(readSources(onboardingAnswers()?.wearable)).filter((at) => at !== null).length}
            onOpen={onTabChange}
            onNext={() => navigate(calm.next.slug ? `/chat/${calm.next.slug}` : buildChatStateUrl({ state: 'empty', from: 'home' }))}
          />
          )}
        </div>
      )}
      {/* v15 (U336): the plan's full path, one tap behind the line under the next-chapter card. */}
      {v15 && tab === 'Path' && (
        <Suspense fallback={null}>
          <JourneyPathDetailV15 />
        </Suspense>
      )}
      {impact && tab === 'Others' && (
        <Suspense fallback={null}>
          <ImpactDetailV15 impact={impact} onPublish={shareASession} />
        </Suspense>
      )}
      {v14 && tab === 'Noticed' && (
        <div data-v14-noticed="" className="mt-16 flex flex-col gap-32">
          {noticed && <NoticedV13 {...noticed} />}
          <NumbersV13 />
        </div>
      )}

      {/* TAB 1 — OVERVIEW */}
      {!v14 && tab === 'Overview' && (
        <div key={`overview-${demoState}`} data-v13-overview={demoState} className="u-stagger mt-20 flex flex-col gap-18">
          <CalmOverviewV13
            calm={calm}
            noticed={noticed}
            photo={domainPhotoOf(calm.next.slug ?? 'sleep')}
            onAsk={(ask) => navigate(buildChatStateUrl({ state: 'sent', from: 'progress', ask }))}
            onStory={isFirstTime ? undefined : () => setStoryOpen(true)}
            onNext={() =>
              calm.next.slug
                ? navigate(`/chat/${calm.next.slug}`)
                : navigate(buildChatStateUrl({ state: 'empty', from: 'home' }))
            }
            sourceNote={isFirstTime ? (
              <p className="px-4 text-[12px] leading-[18px] text-[#8A7C6D]">
                Have a watch or ring?{' '}
                <button
                  type="button"
                  onClick={() => onTabChange('Connect')}
                  className="u-press font-medium text-[#8A4B08] underline decoration-[#E9C98E] underline-offset-4"
                >
                  Connect it in Data sources
                </button>
              </p>
            ) : (
              adaptationStrip
            )}
          />
        </div>
      )}

      {/* TAB 2 — JOURNEY (multi-chapter chat sessions, or starter journeys on First time) */}
      {tab === 'Analytics' && (
        <div key={`journey-${demoState}`} data-v13-journey-list={demoState} className="u-stagger mt-20 flex flex-col gap-16">
          {isFirstTime ? (
            <>
              <section
                data-v13-journey-empty=""
                className="rounded-[24px] border border-[#EDE5D9] bg-surface-default p-20 shadow-[0_12px_32px_-24px_rgba(44,27,10,0.2)]"
              >
                <span
                  aria-hidden="true"
                  className="flex size-40 items-center justify-center rounded-[14px] text-[#331B04]"
                  style={{ background: 'linear-gradient(135deg, #FFE682 0%, #FFB25E 100%)' }}
                >
                  <Compass size={19} strokeWidth={1.85} />
                </span>
                <h2 className="mt-14 text-style-title text-text-primary">
                  Nothing here yet
                </h2>
                <p className="mt-6 text-[13px] leading-[19px] text-[#7A6B5C]">
                  Once you’ve had a couple of chapters, you’ll see how they’ve felt here. Start with one of these, or just chat.
                </p>
              </section>

              <div className="flex flex-col gap-10">
                <p className="text-[12px] font-medium text-[#7A6B5C]">Places to start</p>
                {STARTER_JOURNEYS.map((starter) => (
                  <button
                    key={starter.id}
                    type="button"
                    onClick={() =>
                      navigate(
                        buildChatStateUrl({
                          state: 'empty',
                          from: 'feeling',
                          feelings: [starter.feelingId],
                          ask: starter.ask,
                        }),
                      )
                    }
                    className="u-press flex items-center gap-14 rounded-[22px] border border-[#EDE5D9] bg-surface-default p-14 text-left shadow-[0_8px_24px_-20px_rgba(44,27,10,0.18)]"
                  >
                    <div className="relative size-48 shrink-0 overflow-hidden rounded-[14px] bg-[#241503]">
                      <img src={starter.photo} alt="" className="size-full object-cover" />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-4 right-4 flex size-18 items-center justify-center rounded-full bg-white/92 text-[#331B04]"
                      >
                        <starter.Icon size={10} strokeWidth={2.2} />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-medium text-[#231910]">{starter.title}</p>
                      <p className="mt-2 truncate text-[12px] text-[#7A6B5C]">{starter.line}</p>
                    </div>
                    <span className="inline-flex h-32 shrink-0 items-center gap-4 rounded-full bg-[#FAF4E8] px-12 text-[12px] font-semibold text-[#331B04]">
                      Start <ArrowRight size={11} aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <RhythmV13 journeys={overview.journeys} demoState={demoState} />

              <section
                aria-label="How each journey has felt"
                className="rounded-[28px] bg-white px-20 pb-6 pt-20 shadow-[0_18px_40px_-28px_rgba(44,27,10,0.35)]"
              >
                <div className="flex items-center justify-between gap-8">
                  <h2 className="text-style-title text-text-primary">How each one has felt</h2>
                  <span className="shrink-0 rounded-full bg-[#F6EFE4] px-8 py-2 text-[11px] font-medium text-[#7A6B5C]">Example</span>
                </div>
                <div className="mt-6 divide-y divide-[#F1E9DD]">
                  {overview.journeys.map((session) => (
                    <SanctuaryJourneyCard key={session.id} session={session} onOpen={() => setOpenJourneyId(session.id)} />
                  ))}
                </div>
              </section>

              {/* The full history and a new start: quiet rows. The dip pattern moved to the Overview (U282). */}
              <div className="px-4">
                <DayFeelingV13 />
                <button
                  type="button"
                  aria-haspopup="dialog"
                  data-v13-trajectory-open=""
                  onClick={() => setDetailsOpen(true)}
                  className="u-press flex min-h-[52px] w-full items-center justify-between border-t border-[#EFE6D8] text-left text-[14px] text-[#231910]"
                >
                  <span>All your check-ins</span>
                  <ChevronRight size={15} aria-hidden="true" className="text-[#B09B82]" />
                </button>
                <button
                  type="button"
                  data-v13-new-journey=""
                  onClick={() => navigate(NEW_JOURNEY_URL)}
                  className="u-press flex min-h-[52px] w-full items-center justify-between border-t border-[#EFE6D8] text-left text-[14px] text-[#231910]"
                >
                  <span>Start something new</span>
                  <ChevronRight size={15} aria-hidden="true" className="text-[#B09B82]" />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3 — DATA SOURCES (v2 Sanctuary with universal toggles) */}
      {/* v15 (U299): the list reads the AI brain's source registry; v13–v14 unchanged. */}
      {tab === 'Connect' && (v15 ? <DataSourcesV15 onRequest={onRequestSource} fromChat={fromChat} /> : <DataSourcesV13 variant={2} onRequest={onRequestSource} fromChat={fromChat} />)}

      {openJourney && (
        <JourneyDetailSheet
          session={openJourney}
          onClose={() => setOpenJourneyId(null)}
          onChat={() => navigate(journeyChatUrl(openJourney))}
          onContinue={() => navigate(`/chat/${openJourney.slug}`)}
          onWatchStory={
            openJourney.isPrimary
              ? () => {
                  setOpenJourneyId(null)
                  setStoryOpen(true)
                }
              : undefined
          }
        />
      )}

      {detailsOpen && (
        <V13Dialog
          name="trajectory"
          eyebrow="From your own check-ins"
          title="All your check-ins"
          onClose={() => setDetailsOpen(false)}
          footer={<DialogActions label="Talk about this in chat" onChat={() => navigate(TRAJECTORY_CHAT_URL)} onClose={() => setDetailsOpen(false)} />}
        >
          <Suspense fallback={<div className="h-[320px] rounded-16 bg-surface-default" />}>
            <ProgressAnalyticsV6 />
          </Suspense>
          <h3 className="mt-20 text-[16px] font-medium text-text-primary">In your words</h3>
          <FeelingProgress />
        </V13Dialog>
      )}

      {storyOpen && <StoryV13 overview={overview} onClose={() => setStoryOpen(false)} />}
    </div>
  )
}

function DialogActions({ label, onChat, onClose }: { label: string; onChat: () => void; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-8">
      <button
        type="button"
        data-autofocus=""
        onClick={onChat}
        className="u-press inline-flex h-48 w-full items-center justify-center gap-8 rounded-full bg-[#331B04] text-[14px] font-semibold text-white"
      >
        <MessageCircle size={16} aria-hidden="true" />
        {label}
      </button>
      <button
        type="button"
        onClick={onClose}
        className="u-press inline-flex h-44 w-full items-center justify-center rounded-full text-[14px] font-medium text-[#5C4D3D]"
      >
        Close
      </button>
    </div>
  )
}
