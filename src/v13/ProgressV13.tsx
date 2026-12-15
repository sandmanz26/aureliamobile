import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Feather,
  Moon,
  Play,
  Sparkles,
  Sun,
  TrendingDown,
  Wind,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import calmImg from '../assets/v12/calm.webp'
import morningImg from '../assets/v12/morning.webp'
import sleepImg from '../assets/v12/sleep.webp'
import { FeelingProgress } from '../components/wellness/FeelingProgress'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { onboardingAnswers } from '../lib/onboarding'
import { progressModel } from '../lib/progressModel'
import { readSources } from '../lib/sourceSync'
import { buildChatStateUrl } from './chatParams'
import { DataSourcesV13 } from './DataSourcesV13'
import { PlanV13 } from './PlanV13'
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
import { buildCalmOverview, sourceNoteText } from './calmOverview'
import { CalmOverviewV13 } from './CalmOverviewV13'
import { StoryV13 } from './StoryV13'
import { WellnessGraphV13 } from './WellnessGraphV13'

const ProgressAnalyticsV6 = lazy(() => import('../components/wellness/ProgressAnalyticsV6'))

export type ProgressTabV13 = 'Overview' | 'Analytics' | 'Plan' | 'Connect'

const TABS: readonly { id: ProgressTabV13; label: string }[] = [
  { id: 'Overview', label: 'Overview' },
  { id: 'Analytics', label: 'Journey' },
  { id: 'Plan', label: 'Plan' },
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

/** Domain visual identity (sanctuary photo, icon, and cohesive warm Sanctuary tint). */
function domainVisualOf(id: string) {
  if (id.includes('sleep')) {
    return {
      photo: sleepImg,
      Icon: Moon,
      badgeBg: 'bg-[#F3ECE4]',
      badgeFg: 'text-[#6A4F37]',
      barFrom: '#C7A27C',
      barTo: '#7A593B',
    }
  }
  if (id.includes('unwind') || id.includes('calm') || id.includes('stress')) {
    return {
      photo: calmImg,
      Icon: Wind,
      badgeBg: 'bg-[#EBF4EC]',
      badgeFg: 'text-[#2E6F3E]',
      barFrom: '#74B882',
      barTo: '#3D824E',
    }
  }
  return {
    photo: morningImg,
    Icon: Sun,
    badgeBg: 'bg-[#FFF2D6]',
    badgeFg: 'text-[#A86209]',
    barFrom: '#F5B73B',
    barTo: '#D48A14',
  }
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

/** Organic photographic multi-chapter Journey card with expressive interactive spline & timeline. */
function SanctuaryJourneyCard({
  session,
  expanded,
  onToggle,
  onContinue,
  onWatchStory,
}: {
  session: JourneyChatSession
  expanded: boolean
  onToggle: () => void
  onContinue: () => void
  onWatchStory?: () => void
}) {
  const delta = session.nowScore - session.startScore
  const dip = session.mood === 'dip'
  const visual = domainVisualOf(session.id)
  const DomainIcon = visual.Icon
  const pct = Math.min(100, Math.max(8, Math.round((session.chaptersDone / Math.max(session.totalChapters, 1)) * 100)))

  return (
    <article
      data-journey-session={session.id}
      data-journey-mood={session.mood}
      className={`scroll-mt-[112px] overflow-hidden rounded-[24px] border transition-all ${
        expanded
          ? dip
            ? 'border-[#E7C6B3] bg-[#FFFDFB] shadow-[0_18px_40px_-28px_rgba(110,48,20,0.28)]'
            : 'border-[#E6D7C2] bg-[#FFFDF9] shadow-[0_18px_40px_-28px_rgba(44,27,10,0.3)]'
          : 'border-[#EDE5D9] bg-surface-default shadow-[0_8px_24px_-20px_rgba(44,27,10,0.2)]'
      }`}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={(e) => {
          const card = e.currentTarget.closest('article')
          onToggle()
          if (!expanded && card && typeof card.scrollIntoView === 'function') {
            window.requestAnimationFrame(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
          }
        }}
        className="flex w-full items-center gap-14 p-16 text-left"
      >
        <div className="relative size-54 shrink-0 overflow-hidden rounded-[16px] bg-[#241503] shadow-sm">
          <img src={visual.photo} alt="" className="size-full object-cover" />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-5 right-5 flex size-20 items-center justify-center rounded-full bg-white/92 text-[#331B04] shadow-sm"
          >
            <DomainIcon size={11} strokeWidth={2.2} />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-6">
            <span className={`text-[11px] font-semibold ${dip ? 'text-[#B4532A]' : 'text-[#9A5B0C]'}`}>
              {session.phase}
            </span>
            <span aria-hidden="true" className="text-[11px] text-[#C8BAA6]">·</span>
            <span className="truncate text-[12px] tabular-nums text-text-secondary">
              {session.chaptersDone} of {session.totalChapters} chapters
            </span>
          </div>
          <h3 className="mt-2 truncate text-[17px] font-medium leading-[22px] tracking-[-0.015em] text-[#231910]">
            {session.title}
          </h3>
          <p className="mt-2 truncate text-[12px] text-[#7A6B5C]">{session.flipLabel}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-6">
          {!expanded && (
            <span
              className={`inline-flex items-center gap-4 rounded-full px-9 py-3 text-[11px] font-semibold ${
                dip ? 'bg-[#FBEAE2] text-[#A84820]' : 'bg-[#EAF5EC] text-[#2E6F3E]'
              }`}
            >
              {dip && <TrendingDown size={11} strokeWidth={2.3} aria-hidden="true" />}
              {dip ? 'Dipping' : delta >= 10 ? 'Improving' : 'Steadier'}
              <span className="font-medium tabular-nums opacity-75">{session.nowScore}/100</span>
            </span>
          )}
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={`text-[#8A7C6D] transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {!expanded && (
        <div className="px-16 pb-14">
          <div className="h-5 w-full overflow-hidden rounded-full bg-[#F2EAE0]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                background: dip
                  ? 'linear-gradient(90deg, #E07A4B, #C55628)'
                  : `linear-gradient(90deg, ${visual.barFrom}, ${visual.barTo})`,
              }}
            />
          </div>
        </div>
      )}

      <div className="u-collapse" data-open={expanded ? 'true' : 'false'}>
        <div>
          {expanded && (
            <div className="flex flex-col gap-16 px-16 pb-18">
              {/* Expressive interactive spline graph inside warm sanctuary well */}
              <div className={`rounded-[18px] px-14 py-12 ${dip ? 'bg-[#FCF3ED]' : 'bg-[#FAF5EC]'}`}>
                <WellnessGraphV13 points={session.points} tone="light" mood={session.mood} compact />
              </div>

              {/* Compassionate recovery note whenever a journey dips */}
              {dip && session.recoveryNote && (
                <div
                  data-journey-dip-note=""
                  className="flex items-start gap-10 rounded-[16px] border border-[#EBC9B5] bg-[#FDF4EE] px-13 py-11"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 flex size-26 shrink-0 items-center justify-center rounded-full bg-[#F7DEC9] text-[#A84820]"
                  >
                    <Feather size={13} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-[#7A3214]">Gentle adjustment active</p>
                    <p className="mt-2 text-[12px] leading-[17px] text-[#7D5642]">{session.recoveryNote}</p>
                  </div>
                </div>
              )}

              {/* Connected vertical chapter timeline */}
              <div className="flex flex-col gap-10">
                <p className="text-[12px] font-medium text-[#7A6B5C]">Chapter journey</p>
                <ol className="relative flex flex-col gap-12 pl-26">
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-10 left-[8px] top-10 w-[1.5px] ${
                      dip
                        ? 'bg-gradient-to-b from-[#E5B35C] via-[#DF8D66] to-[#E5DDD0]'
                        : 'bg-gradient-to-b from-[#E5B35C] via-[#E5B35C]/70 to-[#E5DDD0]'
                    }`}
                  />
                  {session.chapterLog.map((ch) => (
                    <li key={ch.number} className="relative flex items-start justify-between gap-10">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-26 top-1 flex size-18 items-center justify-center rounded-full ring-2 ring-[#FFFDF9] ${
                          ch.dipped
                            ? 'bg-[#FBE4D8] text-[#B4532A]'
                            : 'bg-[#FFF2D8] text-[#9A5B0C]'
                        }`}
                      >
                        {ch.dipped ? <TrendingDown size={10} strokeWidth={2.5} /> : <Check size={10} strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium leading-[18px] text-[#231910]">
                          <span
                            className={`mr-5 font-semibold tabular-nums ${
                              ch.dipped ? 'text-[#B4532A]' : 'text-[#9A5B0C]'
                            }`}
                          >
                            Ch {ch.number}
                          </span>
                          {ch.title}
                        </p>
                        <p className={`mt-1 text-[11px] ${ch.dipped ? 'text-[#A85A3A]' : 'text-[#8A7C6D]'}`}>
                          {ch.shift}
                        </p>
                      </div>
                      <span className="mt-1 inline-flex shrink-0 items-center gap-3 rounded-full bg-[#F6EFE4] px-8 py-2 text-[11px] tabular-nums text-[#6B5A49]">
                        <Clock size={10} aria-hidden="true" />
                        {ch.minutes}m
                      </span>
                    </li>
                  ))}
                  <li className="relative flex items-center justify-between gap-10">
                    <span
                      aria-hidden="true"
                      className="absolute -left-26 flex size-18 items-center justify-center rounded-full border border-dashed border-[#C79A52] bg-[#FFFDF9]"
                    >
                      <span className="size-5 rounded-full bg-[#D69E02]" />
                    </span>
                    <p className="truncate text-[13px] font-medium text-[#7A4A0B]">
                      Up next · Ch {session.nextChapter.number}: {session.nextChapter.title}
                    </p>
                    <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#9A5B0C]">
                      {session.nextChapter.minutes}m
                    </span>
                  </li>
                </ol>
              </div>

              <div className="flex items-center gap-10 rounded-[14px] bg-[#FAF5EC] px-12 py-10 text-[12px]">
                <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-[#FFF1D4] text-[#A86209]">
                  <Sparkles size={12} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[#6B5A49]">
                  Helping most: <strong className="font-semibold text-[#231910]">{session.topDriver}</strong>
                </span>
              </div>

              <div className="flex items-center gap-8">
                <button
                  type="button"
                  onClick={onContinue}
                  className="u-press inline-flex h-44 flex-1 items-center justify-center gap-7 rounded-full bg-[#331B04] px-16 text-[13px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(51,27,4,0.55)]"
                >
                  <Play size={12} fill="currentColor" aria-hidden="true" />
                  {dip
                    ? `Gentle Ch. ${session.nextChapter.number} · ${session.nextChapter.minutes}m`
                    : `Continue Ch. ${session.nextChapter.number} · ${session.nextChapter.minutes}m`}
                </button>
                {onWatchStory && (
                  <button
                    type="button"
                    onClick={onWatchStory}
                    className="u-press inline-flex h-44 items-center gap-5 rounded-full border border-[#E2D8C8] bg-[#FAF6EF] px-14 text-[12px] font-medium text-[#331B04]"
                  >
                    Story
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

/**
 * Design Version 13 Progress — Locked to `v2` Sanctuary with 3 Demo/Lifecycle States
 * (`First time` | `Active` | `Rough`), Aurelia brand gradient accents, expressive
 * interactive spline charts, and cinematic full-bleed `StoryV13`.
 */
export default function ProgressV13({
  demoState = 'active',
  tab,
  onTabChange,
  onRequestSource,
}: {
  demoState?: ProgressDemoState
  tab: ProgressTabV13
  onTabChange: (next: ProgressTabV13) => void
  onRequestSource: () => void
}) {
  const navigate = useNavigate()
  const [storyOpen, setStoryOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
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
  const calm = useMemo(() => buildCalmOverview(overview), [overview])


  const [expandedJourneyId, setExpandedJourneyId] = useState<string>('night-rain-sleep')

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
  const isRough = demoState === 'rough'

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
      <TabsBarSanctuary tab={tab} onChange={onTabChange} />

      {/* TAB 1 — OVERVIEW */}
      {tab === 'Overview' && (
        <div key={`overview-${demoState}`} data-v13-overview={demoState} className="u-stagger mt-20 flex flex-col gap-18">
          <CalmOverviewV13
            calm={calm}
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
                <h2 className="mt-14 text-[20px] font-medium leading-[26px] text-[#231910]">
                  No multi-chapter journeys yet
                </h2>
                <p className="mt-6 text-[13px] leading-[19px] text-[#7A6B5C]">
                  Once a chat reaches 2+ chapters, it unlocks its own trajectory and chapter timeline here. Pick a starting point below or chat freely.
                </p>
              </section>

              <div className="flex flex-col gap-10">
                <p className="text-[12px] font-medium text-[#7A6B5C]">Popular places to start</p>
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
              {adaptationStrip}

              <div className="flex items-baseline justify-between gap-10">
                <p className="text-[13px] text-text-secondary">
                  <strong className="font-medium text-text-primary">
                    {overview.journeys.length} multi-chapter chat sessions
                  </strong>{' '}
                  {isRough ? 'in gentle recovery' : 'in progress'}
                </p>
                <button
                  type="button"
                  onClick={() => onTabChange('Overview')}
                  className="u-press shrink-0 text-[12px] font-medium text-[#8A5A1E]"
                >
                  All chats →
                </button>
              </div>

              <div className="flex flex-col gap-12">
                {overview.journeys.map((session) => (
                  <SanctuaryJourneyCard
                    key={session.id}
                    session={session}
                    expanded={expandedJourneyId === session.id}
                    onToggle={() =>
                      setExpandedJourneyId((current) => (current === session.id ? '' : session.id))
                    }
                    onContinue={() => navigate(`/chat/${session.slug}`)}
                    onWatchStory={session.isPrimary ? () => setStoryOpen(true) : undefined}
                  />
                ))}
              </div>

              <p className="text-[12px] leading-[17px] text-text-secondary">
                Only chat sessions with 2+ completed chapters appear here. Quick or exploratory chats are accumulated in Overview.
              </p>

              {/* Patterns & Emotional Word Shift */}
              <section
                aria-label="Your rhythm and word shift"
                data-v13-patterns=""
                className="overflow-hidden rounded-[24px] border border-[#EDE5D9] bg-surface-default shadow-[0_12px_32px_-24px_rgba(44,27,10,0.2)]"
              >
                <div className="flex items-start gap-12 p-16">
                  <span
                    aria-hidden="true"
                    className={`flex size-38 shrink-0 items-center justify-center rounded-[13px] ${
                      isRough ? 'bg-[#FBEAE2] text-[#A84820]' : 'bg-[#FFF2D6] text-[#9A5B0C]'
                    }`}
                  >
                    <Clock size={17} strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[11px] font-semibold ${isRough ? 'text-[#B4532A]' : 'text-[#9A5B0C]'}`}>
                      When you tend to dip
                    </p>
                    <p className="mt-2 text-[15px] font-medium leading-[20px] text-[#231910]">
                      {overview.triggerPattern.window}
                    </p>
                    <p className="mt-3 text-[12px] leading-[17px] text-[#7A6B5C]">
                      {overview.triggerPattern.detail}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#F1E9DD] bg-[#FCF9F3] px-16 py-13">
                  <p className="text-[11px] font-medium text-[#8A7C6D]">In your words</p>
                  <div className="mt-8 flex flex-wrap items-center gap-6">
                    {overview.wordShift.earlier.map((word) => (
                      <span
                        key={word}
                        className="rounded-full bg-[#EFE7DB] px-10 py-4 text-[12px] font-medium text-[#6B5A49]"
                      >
                        {word}
                      </span>
                    ))}
                    <ArrowRight size={13} className="mx-2 text-[#B09B82]" aria-hidden="true" />
                    {overview.wordShift.now.map((word) => (
                      <span
                        key={word}
                        className={`rounded-full px-10 py-4 text-[12px] font-semibold ${
                          isRough ? 'bg-[#FBEAE2] text-[#A84820]' : 'bg-[#E8F4EA] text-[#2E6F3E]'
                        }`}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              </section>

              {/* Quiet enclosed deep dive */}
              <div className="rounded-[22px] border border-[#EDE5D9] bg-surface-default px-16 py-14">
                <button
                  type="button"
                  onClick={() => setDetailsOpen((o) => !o)}
                  aria-expanded={detailsOpen}
                  className="u-press flex w-full items-center justify-between text-[13px] font-medium text-[#5C4D3D]"
                >
                  <span>Full trajectory &amp; check-ins</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform ${detailsOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div className="u-collapse" data-open={detailsOpen ? 'true' : 'false'}>
                  <div>
                    {detailsOpen && (
                      <div className="mt-16 rounded-20 bg-background-default p-12 text-text-primary">
                        <Suspense fallback={<div className="h-[320px] rounded-16 bg-surface-default" />}>
                          <ProgressAnalyticsV6 />
                        </Suspense>
                        <h3 className="mt-20 text-[16px] font-medium text-text-primary">In your words</h3>
                        <FeelingProgress />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3 — PLAN (v2 Sanctuary) */}
      {tab === 'Plan' && <PlanV13 variant={2} demoState={demoState} />}

      {/* TAB 4 — DATA SOURCES (v2 Sanctuary with universal toggles) */}
      {tab === 'Connect' && <DataSourcesV13 variant={2} onRequest={onRequestSource} />}

      {storyOpen && <StoryV13 overview={overview} onClose={() => setStoryOpen(false)} />}
    </div>
  )
}
