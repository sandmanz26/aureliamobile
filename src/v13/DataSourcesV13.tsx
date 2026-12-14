import { ChevronRight, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SourceTile } from '../components/wellness/SourceTile'
import type { SignalSource } from '../lib/signals'
import { V6_SOURCES, readSources, type SourceState } from '../lib/sourceSync'
import { onboardingAnswers } from '../lib/onboarding'
import type { V13Variant } from '../versions/v13Variants'
import { ManageConnectionSheet } from './ManageConnectionSheet'
import {
  SOURCES_CHANGED_EVENT,
  connectOrResumeSource,
  disconnectSource,
  pauseSource,
  readSourceGuard,
  resolveSourceHealth,
  type DataRetention,
  type ResolvedSourceHealth,
  type SourceGuardMap,
} from './sourceGuard'

/**
 * Shared accessible toggle switch across all 4 v13 Data sources styles.
 *
 * State-aware visual semantics:
 *   - `active`            : ON — espresso (light) / luminous emerald (Nocturne)
 *   - `stale`             : ON — warm amber (connected, awaiting fresh readings)
 *   - `permission_needed` : ON — deep amber (device permission needs reconnect)
 *   - `paused`            : OFF — soft amber-tinted track (baseline saved; 1-tap resume)
 *   - `disconnected_kept` / `off` : OFF — neutral warm track
 */
function SourceToggle({
  source,
  health,
  dark,
  onToggle,
}: {
  source: SignalSource
  health: ResolvedSourceHealth
  dark: boolean
  onToggle: () => void
}) {
  const on = health.toggleOn
  const label = on
    ? `Manage ${source.name}`
    : health.kind === 'paused'
      ? `Resume ${source.name}`
      : `Enable ${source.name}`

  const trackClass = (() => {
    if (health.kind === 'active') return dark ? 'bg-[#10B981]' : 'bg-[#331B04]'
    if (health.kind === 'stale') return dark ? 'bg-[#F5B73B]' : 'bg-[#C77712]'
    if (health.kind === 'permission_needed') return dark ? 'bg-[#F59E0B]' : 'bg-[#B45309]'
    if (health.kind === 'paused') return dark ? 'bg-[#F5B73B]/28' : 'bg-[#EED7B4]'
    return dark ? 'bg-white/16' : 'bg-[#E4DDD2]'
  })()

  const thumbClass = (() => {
    if (health.kind === 'paused') return dark ? 'bg-[#F5B73B]' : 'bg-[#FFFDF9]'
    return 'bg-white'
  })()

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-toggle-state={health.kind}
      onClick={onToggle}
      className={`u-press relative h-26 w-46 shrink-0 rounded-full transition-colors ${trackClass}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-3 size-20 rounded-full shadow-sm transition-all ${thumbClass} ${
          on ? 'left-23' : 'left-3'
        }`}
      />
    </button>
  )
}

function statusLineFor(source: SignalSource, health: ResolvedSourceHealth): string {
  if (health.kind === 'off') return source.reads
  return health.statusLine
}

function statusColorClass(health: ResolvedSourceHealth, dark: boolean): string {
  if (health.kind === 'active') return dark ? 'text-[#6EE7B7]' : 'text-[#2F7A33]'
  if (health.kind === 'stale' || health.kind === 'permission_needed' || health.kind === 'paused') {
    return dark ? 'text-[#F5B73B]' : 'text-[#A85F08]'
  }
  return dark ? 'text-white/45' : 'text-text-secondary'
}

/**
 * Progress → Data sources tab across the 4 v13 design directions.
 *
 * Uses a universal toggle switch on every source (no "Connect" buttons, no
 * "1 of 7 connected" counter). Turning ON is instant (1 tap); turning OFF or
 * tapping an active/paused/stale/permission-needed row opens the calm
 * ManageConnectionSheet so wellness baselines are never accidentally wiped.
 */
export function DataSourcesV13({
  variant,
  onRequest,
}: {
  variant: V13Variant
  onRequest: () => void
}) {
  const [state, setState] = useState<SourceState>(() => readSources(onboardingAnswers()?.wearable))
  const [guard, setGuard] = useState<SourceGuardMap>(() => readSourceGuard())
  const [now, setNow] = useState(() => Date.now())
  const [managingId, setManagingId] = useState<string | null>(null)

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60_000)
    const syncExternal = () => {
      setState(readSources(onboardingAnswers()?.wearable))
      setGuard(readSourceGuard())
      setNow(Date.now())
    }
    window.addEventListener(SOURCES_CHANGED_EVENT, syncExternal)
    return () => {
      window.clearInterval(t)
      window.removeEventListener(SOURCES_CHANGED_EVENT, syncExternal)
    }
  }, [])

  function handleConnectOrResume(id: string) {
    const next = connectOrResumeSource(state, guard, id)
    setState(next.state)
    setGuard(next.guard)
    setNow(next.now)
  }

  function handlePause(id: string) {
    const next = pauseSource(state, guard, id)
    setState(next.state)
    setGuard(next.guard)
    setNow(next.now)
    setManagingId(null)
  }

  function handleDisconnect(id: string, retention: DataRetention) {
    const next = disconnectSource(state, guard, id, retention)
    setState(next.state)
    setGuard(next.guard)
    setNow(next.now)
    setManagingId(null)
  }

  function handleRefresh(id: string) {
    handleConnectOrResume(id)
    setManagingId(null)
  }

  function handleToggle(id: string, health: ResolvedSourceHealth) {
    if (health.toggleOn) {
      setManagingId(id)
      return
    }
    handleConnectOrResume(id)
  }

  const enriched = V6_SOURCES.map((source) => ({
    source,
    health: resolveSourceHealth(state[source.id], guard[source.id], now),
  }))

  const activeGroup = enriched.filter((e) => e.health.toggleOn)
  const pausedGroup = enriched.filter((e) => e.health.kind === 'paused')
  const offGroup = enriched.filter((e) => e.health.kind === 'off' || e.health.kind === 'disconnected_kept')
  const ordered = [...activeGroup, ...pausedGroup, ...offGroup]

  const managingItem = managingId ? enriched.find((e) => e.source.id === managingId) ?? null : null
  const dark = variant === 4

  const manageSheet = managingItem && (
    <ManageConnectionSheet
      source={managingItem.source}
      health={managingItem.health}
      dark={dark}
      onPause={() => handlePause(managingItem.source.id)}
      onResume={() => {
        handleConnectOrResume(managingItem.source.id)
        setManagingId(null)
      }}
      onRefresh={() => handleRefresh(managingItem.source.id)}
      onDisconnect={(retention) => handleDisconnect(managingItem.source.id, retention)}
      onClose={() => setManagingId(null)}
    />
  )

  /** Shared row content: clicking row body opens Manage sheet when active/stale/permission_needed/paused. */
  function renderRowInfo(source: SignalSource, health: ResolvedSourceHealth, tileSize: number) {
    const canInspect = health.toggleOn || health.kind === 'paused'
    const inner = (
      <>
        <SourceTile source={source} size={tileSize} />
        <div className="min-w-0 flex-1 text-left">
          <p className={`truncate text-[15px] font-medium ${dark ? 'text-[#F7F2EA]' : 'text-text-primary'}`}>
            {source.name}
          </p>
          <p className={`truncate text-[12px] ${statusColorClass(health, dark)}`}>{statusLineFor(source, health)}</p>
        </div>
      </>
    )

    if (canInspect) {
      return (
        <button
          type="button"
          onClick={() => setManagingId(source.id)}
          aria-label={`Details for ${source.name}`}
          className="flex min-w-0 flex-1 items-center gap-12 text-left"
        >
          {inner}
        </button>
      )
    }
    return <div className="flex min-w-0 flex-1 items-center gap-12">{inner}</div>
  }

  // 13.1 CLARITY — Minimal hairline list with universal toggles
  if (variant === 1) {
    return (
      <div data-v13-sources={variant} className="mt-20 flex flex-col gap-16">
        <p className="text-[13px] leading-[19px] text-text-secondary">
          Summaries only · never raw messages. Pause anytime without losing your baseline.
        </p>

        <ul className="divide-y divide-[#ECE4D8] border-y border-[#ECE4D8]">
          {ordered.map(({ source: s, health }) => (
            <li key={s.id} data-source-state={health.kind} className="flex items-center gap-12 py-12">
              {renderRowInfo(s, health, 32)}
              <SourceToggle source={s} health={health} dark={false} onToggle={() => handleToggle(s.id, health)} />
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onRequest}
          className="u-press inline-flex items-center gap-4 self-start text-[13px] font-medium text-[#B8680B]"
        >
          Request another app <ChevronRight size={14} aria-hidden="true" />
        </button>

        {manageSheet}
      </div>
    )
  }

  // 13.2 SANCTUARY — Grouped Active, Paused, and Available cards with universal toggles
  if (variant === 2) {
    return (
      <div data-v13-sources={variant} className="mt-20 flex flex-col gap-18">
        <p className="inline-flex items-center gap-6 text-[13px] text-text-secondary">
          <Lock size={13} className="shrink-0 text-[#B8680B]" aria-hidden="true" />
          Summaries only · pause anytime without losing your baseline.
        </p>

        {activeGroup.length > 0 && (
          <section aria-label="Active sources" className="flex flex-col gap-8">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-[#8A5A1E]">Active</h2>
            <ul className="flex flex-col gap-8">
              {activeGroup.map(({ source: s, health }) => {
                const attention = health.kind === 'stale' || health.kind === 'permission_needed'
                return (
                  <li
                    key={s.id}
                    data-source-state={health.kind}
                    className={`flex items-center gap-12 rounded-[18px] border px-14 py-12 ${
                      attention ? 'border-[#EBC98E] bg-[#FFF8EB]' : 'border-[#EBC98E]/70 bg-[#FFFDF8]'
                    }`}
                  >
                    {renderRowInfo(s, health, 34)}
                    <SourceToggle source={s} health={health} dark={false} onToggle={() => handleToggle(s.id, health)} />
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {pausedGroup.length > 0 && (
          <section aria-label="Paused sources" className="flex flex-col gap-8">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-[#A85F08]">Paused</h2>
            <ul className="flex flex-col gap-8">
              {pausedGroup.map(({ source: s, health }) => (
                <li
                  key={s.id}
                  data-source-state={health.kind}
                  className="flex items-center gap-12 rounded-[18px] border border-[#EBC98E]/80 bg-[#FDF7EC] px-14 py-12"
                >
                  {renderRowInfo(s, health, 34)}
                  <SourceToggle source={s} health={health} dark={false} onToggle={() => handleToggle(s.id, health)} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {offGroup.length > 0 && (
          <section aria-label="Available sources" className="flex flex-col gap-8">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-text-secondary">Available</h2>
            <ul className="divide-y divide-[#EFE8DE] overflow-hidden rounded-[20px] border border-[#EAE2D6] bg-surface-default">
              {offGroup.map(({ source: s, health }) => (
                <li key={s.id} data-source-state={health.kind} className="flex items-center gap-12 px-14 py-12">
                  {renderRowInfo(s, health, 34)}
                  <SourceToggle source={s} health={health} dark={false} onToggle={() => handleToggle(s.id, health)} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <button
          type="button"
          onClick={onRequest}
          className="u-press flex items-center justify-between rounded-[18px] border border-[#EAE2D6] bg-surface-default px-16 py-12 text-[14px] font-medium text-text-primary"
        >
          Missing an app?
          <ChevronRight size={16} className="text-text-secondary" aria-hidden="true" />
        </button>

        {manageSheet}
      </div>
    )
  }

  // 13.3 FOCUS — Ultra-clean toggle rows
  if (variant === 3) {
    return (
      <div data-v13-sources={variant} className="mt-20 flex flex-col gap-16">
        <ul className="divide-y divide-[#EFE8DE]">
          {ordered.map(({ source: s, health }) => (
            <li key={s.id} data-source-state={health.kind} className="flex items-center gap-12 py-14">
              {renderRowInfo(s, health, 32)}
              <SourceToggle source={s} health={health} dark={false} onToggle={() => handleToggle(s.id, health)} />
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-[#EFE8DE] pt-14 text-[12px] text-text-secondary">
          <span>Summaries only · pause preserves baseline</span>
          <button type="button" onClick={onRequest} className="u-press font-medium text-[#B8680B]">
            Request app
          </button>
        </div>

        {manageSheet}
      </div>
    )
  }

  // 13.4 NOCTURNE — Warm twilight obsidian privacy vault with universal toggles
  return (
    <div data-v13-sources={variant} className="mt-20 flex flex-col gap-16">
      <div className="flex items-center text-[12px] text-white/55">
        <span className="inline-flex items-center gap-6">
          <Lock size={13} className="text-[#F5B73B]" aria-hidden="true" />
          Private summaries · pause preserves your baseline
        </span>
      </div>

      <ul className="divide-y divide-white/8 overflow-hidden rounded-[22px] border border-white/10 bg-[#1B1611]">
        {ordered.map(({ source: s, health }) => (
          <li key={s.id} data-source-state={health.kind} className="flex items-center gap-12 px-16 py-12">
            {renderRowInfo(s, health, 34)}
            <SourceToggle source={s} health={health} dark onToggle={() => handleToggle(s.id, health)} />
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onRequest}
        className="u-press inline-flex items-center gap-4 self-start text-[13px] font-medium text-[#FFE58A]"
      >
        Request another app <ChevronRight size={14} aria-hidden="true" />
      </button>

      {manageSheet}
    </div>
  )
}
