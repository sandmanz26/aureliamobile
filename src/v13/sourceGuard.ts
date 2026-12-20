import { z } from 'zod'
import { V6_SOURCES, joinNames, readSources, syncStatus, writeSources, type SourceState } from '../lib/sourceSync'
import { readJson, writeJson } from '../lib/storage'

/**
 * Design Version 13 Data Sources protection & full lifecycle state matrix.
 *
 * Keeps `aurelia.sources.v6` (`SourceState`) completely compatible with v1–v12.4
 * while handling every real-world device connection state cleanly:
 *   - `active`             : Connected & receiving fresh readings (< 36h)
 *   - `stale`              : Connected, sync gap (>= 36h without new readings; e.g. battery off / away)
 *   - `permission_needed`  : OS / OAuth permission revoked outside Aurelia (baseline preserved, 1-tap reconnect)
 *   - `paused`             : Intentionally paused by user (stops new reads, baseline saved, 1-tap resume)
 *   - `disconnected_kept`  : Permanently disconnected with past insights retained
 *   - `off`                : Never connected, or disconnected with synced readings removed
 *
 * (Transient `connecting` state is held locally in component state during handshake.)
 */

export type DataRetention = 'kept' | 'removed'

export interface SourceGuardEntry {
  paused?: boolean
  pausedAt?: number
  lastSyncedAt?: number
  retention?: DataRetention
  permissionRevoked?: boolean
}

export type SourceGuardMap = Record<string, SourceGuardEntry>

export type SourceHealthKind =
  | 'active'
  | 'stale'
  | 'permission_needed'
  | 'paused'
  | 'disconnected_kept'
  | 'off'

export interface ResolvedSourceHealth {
  kind: SourceHealthKind
  /** Whether the source currently appears switched ON (active, stale, or permission_needed). */
  toggleOn: boolean
  lastSyncedAt: number | null
  pausedAt: number | null
  retention: DataRetention | null
  statusLine: string
}

export interface AdaptationNotice {
  tone: 'paused' | 'stale' | 'permission_needed' | 'checkin-only'
  headline: string
  detail: string
  pausedIds: string[]
  staleIds: string[]
  permissionIds: string[]
}

/** Threshold after which a connected device with no fresh readings enters soft sync-gap state. */
export const SYNC_GAP_MS = 36 * 60 * 60 * 1000

const GUARD_KEY = 'aurelia.v13.sources.guard'
export const SOURCES_CHANGED_EVENT = 'aurelia:v13-sources-changed'

const entrySchema = z.object({
  paused: z.boolean().optional(),
  pausedAt: z.number().optional(),
  lastSyncedAt: z.number().optional(),
  retention: z.enum(['kept', 'removed']).optional(),
  permissionRevoked: z.boolean().optional(),
})

const guardSchema = z.record(z.string(), entrySchema)

export function readSourceGuard(): SourceGuardMap {
  return readJson<SourceGuardMap>(GUARD_KEY, guardSchema, {})
}

export function writeSourceGuard(map: SourceGuardMap) {
  writeJson(GUARD_KEY, map)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SOURCES_CHANGED_EVENT))
  }
}

export function notifySourcesChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SOURCES_CHANGED_EVENT))
  }
}

/** Human-readable impact preview copy tailored to each data source. */
export function impactPreviewFor(sourceId: string, sourceName: string): { baseline: string; adaptation: string } {
  if (sourceId === 'apple-watch' || sourceId === 'oura-ring' || sourceId === 'whoop') {
    return {
      baseline: 'Your past 14-day sleep & recovery baseline stays saved.',
      adaptation: `Tonight’s sessions will adapt from your quick check-ins instead of ${sourceName}.`,
    }
  }
  if (sourceId === 'google-calendar') {
    return {
      baseline: 'Your past busy-day patterns and pacing insights stay saved.',
      adaptation: `Session timing will adapt from your check-ins instead of ${sourceName}.`,
    }
  }
  if (sourceId === 'weather-data' || sourceId === 'location-data') {
    return {
      baseline: 'Your saved daylight and seasonal preferences stay intact.',
      adaptation: `Soundscapes will use your check-in mood instead of ${sourceName}.`,
    }
  }
  return {
    baseline: 'Your past wellness insights and created sessions stay saved.',
    adaptation: `Aurelia will adapt from your daily check-ins while ${sourceName} is off.`,
  }
}

/** Resolve a source's complete live health state across all 6 persisted states. */
export function resolveSourceHealth(
  syncedAt: number | null,
  entry: SourceGuardEntry | undefined,
  now = Date.now(),
): ResolvedSourceHealth {
  if (syncedAt != null) {
    if (entry?.permissionRevoked) {
      return {
        kind: 'permission_needed',
        toggleOn: true,
        lastSyncedAt: syncedAt,
        pausedAt: null,
        retention: null,
        statusLine: 'Permission needed · tap to reconnect',
      }
    }
    const age = now - syncedAt
    if (age >= SYNC_GAP_MS) {
      const days = Math.max(2, Math.floor(age / (24 * 60 * 60 * 1000)))
      return {
        kind: 'stale',
        toggleOn: true,
        lastSyncedAt: syncedAt,
        pausedAt: null,
        retention: null,
        statusLine: `No new readings · Last synced ${days}d ago`,
      }
    }
    return {
      kind: 'active',
      toggleOn: true,
      lastSyncedAt: syncedAt,
      pausedAt: null,
      retention: null,
      statusLine: syncStatus(syncedAt, now),
    }
  }

  if (entry?.paused) {
    return {
      kind: 'paused',
      toggleOn: false,
      lastSyncedAt: entry.lastSyncedAt ?? null,
      pausedAt: entry.pausedAt ?? null,
      retention: 'kept',
      statusLine: 'Paused · baseline saved',
    }
  }

  if (entry?.retention === 'kept') {
    return {
      kind: 'disconnected_kept',
      toggleOn: false,
      lastSyncedAt: entry.lastSyncedAt ?? null,
      pausedAt: null,
      retention: 'kept',
      statusLine: 'Off · past insights kept',
    }
  }

  return {
    kind: 'off',
    toggleOn: false,
    lastSyncedAt: null,
    pausedAt: null,
    retention: entry?.retention ?? null,
    statusLine: 'Off',
  }
}

/** Connect, resume, refresh, or restore OS permissions in 1 tap. */
export function connectOrResumeSource(
  state: SourceState,
  guard: SourceGuardMap,
  id: string,
  now = Date.now(),
): { state: SourceState; guard: SourceGuardMap; now: number } {
  const nextState: SourceState = { ...state, [id]: now }
  const nextGuard: SourceGuardMap = {
    ...guard,
    [id]: { paused: false, permissionRevoked: false, lastSyncedAt: now, retention: undefined },
  }
  writeSources(nextState)
  writeSourceGuard(nextGuard)
  return { state: nextState, guard: nextGuard, now }
}

/** Pause syncing without losing baseline history — reversible in 1 tap. */
export function pauseSource(
  state: SourceState,
  guard: SourceGuardMap,
  id: string,
  now = Date.now(),
): { state: SourceState; guard: SourceGuardMap; now: number } {
  const lastSyncedAt = state[id] ?? guard[id]?.lastSyncedAt ?? now
  const nextState: SourceState = { ...state, [id]: null }
  const nextGuard: SourceGuardMap = {
    ...guard,
    [id]: { paused: true, permissionRevoked: false, pausedAt: now, lastSyncedAt, retention: 'kept' },
  }
  writeSources(nextState)
  writeSourceGuard(nextGuard)
  return { state: nextState, guard: nextGuard, now }
}

/** Permanently disconnect a source with explicit data retention (`kept` or `removed`). */
export function disconnectSource(
  state: SourceState,
  guard: SourceGuardMap,
  id: string,
  retention: DataRetention,
  now = Date.now(),
): { state: SourceState; guard: SourceGuardMap; now: number } {
  const lastSyncedAt = state[id] ?? guard[id]?.lastSyncedAt ?? now
  const nextState: SourceState = { ...state, [id]: null }
  const nextGuard: SourceGuardMap = {
    ...guard,
    [id]:
      retention === 'kept'
        ? { paused: false, permissionRevoked: false, lastSyncedAt, retention: 'kept' }
        : { paused: false, permissionRevoked: false, retention: 'removed' },
  }
  writeSources(nextState)
  writeSourceGuard(nextGuard)
  return { state: nextState, guard: nextGuard, now }
}

/** Compute the serene fallback notice shown in Progress -> Overview / Journey when devices need attention. */
export function summarizeAdaptationNotice(
  wearable: string | undefined,
  now = Date.now(),
): AdaptationNotice | null {
  const state = readSources(wearable, now)
  const guard = readSourceGuard()

  const activeIds: string[] = []
  const staleIds: string[] = []
  const permissionIds: string[] = []
  const pausedIds: string[] = []
  let keptDisconnectedCount = 0

  for (const s of V6_SOURCES) {
    const health = resolveSourceHealth(state[s.id], guard[s.id], now)
    if (health.kind === 'active') activeIds.push(s.id)
    else if (health.kind === 'permission_needed') permissionIds.push(s.id)
    else if (health.kind === 'stale') staleIds.push(s.id)
    else if (health.kind === 'paused') pausedIds.push(s.id)
    else if (health.kind === 'disconnected_kept') keptDisconnectedCount += 1
  }

  const nameOf = (id: string) => V6_SOURCES.find((s) => s.id === id)?.name ?? id

  if (permissionIds.length > 0) {
    const names = joinNames(permissionIds.map(nameOf))
    return {
      tone: 'permission_needed',
      headline: 'Reconnect device permission',
      detail: `${names} access paused in settings · baseline saved`,
      pausedIds,
      staleIds,
      permissionIds,
    }
  }

  if (pausedIds.length > 0) {
    const names = joinNames(pausedIds.map(nameOf))
    return {
      tone: 'paused',
      headline: 'Adapting from your check-ins',
      detail: `${names} paused · baseline saved`,
      pausedIds,
      staleIds,
      permissionIds,
    }
  }

  if (staleIds.length > 0) {
    const names = joinNames(staleIds.map(nameOf))
    return {
      tone: 'stale',
      headline: 'Waiting for fresh readings',
      detail: `${names} quiet recently · using check-ins meanwhile`,
      pausedIds,
      staleIds,
      permissionIds,
    }
  }

  if (activeIds.length === 0) {
    return {
      tone: 'checkin-only',
      headline: 'Using your daily check-ins',
      detail:
        keptDisconnectedCount > 0
          ? 'Past insights stay saved · toggle a source anytime'
          : 'No device active · progress tracks your check-ins',
      pausedIds,
      staleIds,
      permissionIds,
    }
  }

  return null
}
