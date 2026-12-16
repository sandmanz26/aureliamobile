import { ArrowLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { onboardingAnswers } from '../lib/onboarding'
import { progressModel } from '../lib/progressModel'
import { readSources } from '../lib/sourceSync'
import { AiVoiceV13 } from './AiVoiceV13'
import { buildChatStateUrl } from './chatParams'
import { DataSourcesV13 } from './DataSourcesV13'
import { JourneysV13 } from './JourneysV13'
import { buildProgressV13Model, type ProgressDemoState } from './progressSessions'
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

/**
 * U274 (J370): two tabs, Overview and Journeys. Journey and Plan were the same
 * journeys twice, so they are one list now; Data sources is a quiet row at the
 * foot of Overview that opens its own view with a way back, not a tab.
 * `'Plan'` still arrives from older links and lands on Journeys.
 */
export type ProgressTabV13 = 'Overview' | 'Analytics' | 'Plan' | 'Connect'

const TABS: readonly { id: ProgressTabV13; label: string }[] = [
  { id: 'Overview', label: 'Overview' },
  { id: 'Analytics', label: 'Journeys' },
]

function TabsBar({ tab, onChange }: { tab: ProgressTabV13; onChange: (next: ProgressTabV13) => void }) {
  const current = tab === 'Plan' ? 'Analytics' : tab
  return (
    <div role="tablist" aria-label="Progress sections" className="flex items-center gap-4 rounded-full bg-[#F5EEE3] p-4">
      {TABS.map((t) => {
        const active = current === t.id
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`u-press h-40 flex-1 rounded-full text-[14px] font-medium transition-all ${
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
 * Design v13 Progress (U274, J370): Overview, a calm story in Aurelia's own
 * voice, and Journeys, one card per journey with its plan inside it. The
 * First time / Active / Rough preview is a demo control and lives in the
 * page's quiet "Preview state" menu, not here.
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

  // One quiet row at the foot of Overview: where the readings come from, and the
  // way into Data sources. "Waiting for fresh readings" and the like fold into it.
  const note = isFirstTime
    ? 'Have a watch or ring? Aurelia can read your sleep from it.'
    : adaptation
      ? sourceNoteText(adaptation)
      : 'Based on your check-ins and chats.'
  const sourceRow = (
    <div data-v13-sources-row={adaptation?.tone ?? 'none'} className="flex flex-col gap-2 px-4">
      <p data-v13-adaptation-cue={adaptation?.tone} className="text-[12px] leading-[18px] text-[#8A7C6D]">
        {note}
      </p>
      <div className="flex flex-wrap gap-x-16">
        {!isFirstTime && adaptation?.tone === 'paused' && (
          <button type="button" onClick={resumePausedSources} className="u-press inline-flex min-h-[44px] items-center text-[13px] font-medium text-[#8A4B08]">
            Resume
          </button>
        )}
        <button
          type="button"
          data-v13-open-sources=""
          onClick={() => onTabChange('Connect')}
          className="u-press inline-flex min-h-[44px] items-center gap-4 text-[13px] font-medium text-[#8A4B08]"
        >
          Data sources
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  )

  if (tab === 'Connect') {
    return (
      <div data-v13-progress="v3" data-v13-demo-state={demoState}>
        <button
          type="button"
          onClick={() => onTabChange('Overview')}
          className="u-press -ml-4 inline-flex min-h-[44px] items-center gap-6 px-4 text-[14px] font-medium text-[#5C4D3D]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Progress
        </button>
        <DataSourcesV13 variant={2} onRequest={onRequestSource} />
      </div>
    )
  }

  return (
    <div data-v13-progress="v3" data-v13-demo-state={demoState}>
      <TabsBar tab={tab} onChange={onTabChange} />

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
            voice={<AiVoiceV13 key={demoState} model={overview} />}
            sourceNote={sourceRow}
          />
        </div>
      )}

      {(tab === 'Analytics' || tab === 'Plan') && (
        <JourneysV13 key={`journeys-${demoState}`} sessions={overview.journeys} demoState={demoState} />
      )}

      {storyOpen && <StoryV13 overview={overview} onClose={() => setStoryOpen(false)} />}
    </div>
  )
}
