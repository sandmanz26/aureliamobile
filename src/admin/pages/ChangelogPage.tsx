import { FileDown, GitCompareArrows, Swords } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageSkeleton } from '../../components/ui/PageSkeleton'
import { RELEASES } from '../../versions/releases'
import { Badge, PageHeader } from '../components/ui'
import { V13_BRIEF_DATE } from '../data/v13Brief'
import { V13BeforeAfterPage } from './V13BeforeAfterPage'

const V15BeforeAfterPage = lazy(() => import('./V15BeforeAfterPage').then((m) => ({ default: m.V15BeforeAfterPage })))
const V14BeforeAfterPage = lazy(() => import('./V14BeforeAfterPage').then((m) => ({ default: m.V14BeforeAfterPage })))
const V10BeforeAfterPage = lazy(() => import('./V10BeforeAfterPage').then((m) => ({ default: m.V10BeforeAfterPage })))
const V9BeforeAfterPage = lazy(() => import('./V9BeforeAfterPage').then((m) => ({ default: m.V9BeforeAfterPage })))
const V8BeforeAfterPage = lazy(() => import('./V8BeforeAfterPage').then((m) => ({ default: m.V8BeforeAfterPage })))
const V7BeforeAfterPage = lazy(() => import('./V7BeforeAfterPage').then((m) => ({ default: m.V7BeforeAfterPage })))
const V6BeforeAfterPage = lazy(() => import('./V6BeforeAfterPage').then((m) => ({ default: m.V6BeforeAfterPage })))

type ReleaseId = 'v15' | 'v14' | 'v13' | 'v10' | 'v9' | 'v8' | 'v7' | 'v6'

interface ReleaseTab {
  id: ReleaseId
  label: string
  tag: string
  summary: string
  latest?: boolean
  enabled: boolean
}

const RELEASE_TABS: readonly ReleaseTab[] = [
  {
    id: 'v15',
    label: 'v15',
    tag: 'Latest',
    summary: 'Guided journeys: a two-question start to the first StateFlip, five milestones with insights from the check-ins, coaching at the right moments, and a player in the cover’s own colour with an ask sparkle.',
    latest: true,
    enabled: RELEASES.uiV15,
  },
  {
    id: 'v14',
    label: 'v14',
    tag: 'Progress',
    summary: 'A new Progress: one answer, one thing to do and three quiet rows, chosen from five concepts read by the personas; one ask bar docked above the tabs on every menu.',
    enabled: RELEASES.uiV14,
  },
  {
    id: 'v13',
    label: 'v13',
    tag: 'Full app',
    summary: `11 visual workstreams (${V13_BRIEF_DATE}) · Home audio, Discover preview, Chat states, Progress Sanctuary & Admin intelligence.`,
    enabled: RELEASES.uiV13,
  },
  {
    id: 'v10',
    label: 'v10',
    tag: '7 features',
    summary: 'Seven approved product features on screen: first chapter, safety, brief plan, check-in, pace, proactive chat & monthly recap.',
    enabled: RELEASES.uiV10,
  },
  {
    id: 'v9',
    label: 'v9',
    tag: 'Calm',
    summary: 'Design v9 simplification: three onboarding questions, no coins, single Progress view & half the words.',
    enabled: RELEASES.uiV9,
  },
  {
    id: 'v8',
    label: 'v8',
    tag: 'Simple',
    summary: 'Design v8 simplicity baseline wired to MVP metric targets.',
    enabled: RELEASES.uiV8,
  },
  {
    id: 'v7',
    label: 'v7',
    tag: 'Coach Planner',
    summary: 'Three parallel game plans re-planned after check-ins.',
    enabled: RELEASES.uiV7,
  },
  {
    id: 'v6',
    label: 'v6',
    tag: 'Data & Progress',
    summary: 'Unified Data sources list and Progress analytics baseline.',
    enabled: RELEASES.uiV6,
  },
]

function resolveVersion(raw: string | null, available: readonly ReleaseTab[]): ReleaseId {
  if (!raw) return available[0]?.id ?? 'v13'
  const normalized = raw.startsWith('v') ? raw : `v${raw}`
  const hit = available.find((t) => t.id === normalized)
  return hit ? hit.id : (available[0]?.id ?? 'v13')
}

/**
 * Admin → Changelog (`/admin/changelog`).
 *
 * Single home for every design release before / after review (`v14`, `v13`, `v10`,
 * `v9`, `v8`, `v7`, `v6`), controlled via `?v=...` so Reports stays focused on
 * analytical reports.
 */
export function ChangelogPage() {
  const [params, setParams] = useSearchParams()
  const available = RELEASE_TABS.filter((t) => t.enabled)
  const activeId = resolveVersion(params.get('v'), available)
  const activeTab = available.find((t) => t.id === activeId) ?? available[0]

  function selectVersion(id: ReleaseId) {
    const next = new URLSearchParams(params)
    if (id === available[0]?.id) next.delete('v')
    else next.set('v', id)
    setParams(next, { replace: true })
  }

  return (
    <div data-admin-changelog="" className="flex flex-col gap-24">
      <PageHeader
        eyebrow="Product Releases"
        title="Changelog"
        description="Visual before / after releases and interactive UI states across every design version."
        actions={
          activeId === 'v13' ? (
            <div className="flex flex-wrap items-center gap-8">
              <Link
                to="/admin/reports/competitor-research"
                className="inline-flex h-36 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-12 text-12 font-medium text-adm-ink hover:bg-adm-hover"
              >
                <Swords size={14} aria-hidden="true" />
                Competitor research
              </Link>
              <Link
                to="/admin/versions/v13/print?print=1"
                data-v13-export-pdf=""
                className="inline-flex h-36 items-center gap-6 rounded-8 bg-adm-s1-solid px-14 text-13 font-semibold text-adm-on-solid shadow-xs hover:opacity-95"
              >
                <FileDown size={15} aria-hidden="true" />
                Export PDF
              </Link>
            </div>
          ) : (
            <Badge tone="neutral">{activeId === 'v15' || activeId === 'v14' ? 'Staging' : 'Archive'} · {activeId}</Badge>
          )
        }
      />

      {/* Unified Release Switcher */}
      <div className="flex flex-col gap-10 rounded-14 border border-adm-line bg-adm-surface p-14 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-10">
          <div role="tablist" aria-label="Design versions" className="flex flex-wrap items-center gap-6">
            {available.map((tab) => {
              const selected = tab.id === activeId
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-changelog-tab={tab.id}
                  onClick={() => selectVersion(tab.id)}
                  className={`inline-flex h-34 items-center gap-6 rounded-8 px-12 text-13 font-semibold transition-colors ${
                    selected
                      ? 'bg-adm-ink text-adm-bg shadow-xs'
                      : 'border border-adm-line bg-adm-bg text-adm-ink-2 hover:bg-adm-hover hover:text-adm-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-6 py-1 text-[10.5px] font-semibold leading-none ${
                      selected
                        ? tab.latest
                          ? 'bg-adm-gold text-[#1f1606]'
                          : 'bg-white/15 text-adm-bg'
                        : tab.latest
                          ? 'bg-adm-brand-soft text-adm-brand-ink'
                          : 'bg-adm-hover text-adm-muted'
                    }`}
                  >
                    {tab.tag}
                  </span>
                </button>
              )
            })}
          </div>
          <span className="inline-flex items-center gap-6 text-[11.5px] font-medium text-adm-muted">
            <GitCompareArrows size={13} aria-hidden="true" className="text-adm-brand-ink" />
            {available.length} releases archived
          </span>
        </div>
        {activeTab && (
          <p className="border-t border-adm-line/70 pt-10 text-13 leading-[1.5] text-adm-ink-2">
            <span className="mr-6 font-semibold text-adm-brand-ink uppercase tracking-[0.06em] text-[11.5px]">
              {activeTab.label} · {activeTab.tag}
            </span>
            {activeTab.summary}
          </p>
        )}
      </div>

      {/* Selected Version View */}
      <div data-changelog-panel={activeId}>
        {activeId === 'v13' ? (
          <V13BeforeAfterPage embedded />
        ) : (
          <Suspense fallback={<PageSkeleton />}>
            {activeId === 'v15' && <V15BeforeAfterPage />}
            {activeId === 'v14' && <V14BeforeAfterPage />}
            {activeId === 'v10' && <V10BeforeAfterPage />}
            {activeId === 'v9' && <V9BeforeAfterPage />}
            {activeId === 'v8' && <V8BeforeAfterPage />}
            {activeId === 'v7' && <V7BeforeAfterPage />}
            {activeId === 'v6' && <V6BeforeAfterPage />}
          </Suspense>
        )}
      </div>
    </div>
  )
}
