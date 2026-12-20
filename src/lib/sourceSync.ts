// Data sources, design v6 (U178): which sources are connected and when they
// last synced, kept on this device through lib/storage.ts, plus what a first
// sync "found" for each. There is no backend and no OAuth yet, so the found
// rows are example readings and every screen that shows them says so.
//
// Pure apart from storage; no React.

import { z } from 'zod'
import { SIGNAL_SOURCES, V5_SOURCES, connectionsForWearable, type SignalSource } from './signals'
import { readJson, writeJson } from './storage'

/** Every source v6 lists: the v1–v5 six plus Whoop (v5). */
export const V6_SOURCES: SignalSource[] = [...SIGNAL_SOURCES, ...V5_SOURCES]

/**
 * The tile each source wears: its own glyph on a colour of its own. Brands with
 * a Simple Icons logo take it from lib/brandLogos.ts instead (U209); Oura and
 * Whoop have none there and keep their glyph on black.
 */
export const SOURCE_TILE: Record<string, { bg: string; fg: string }> = {
  'apple-watch': { bg: '#2B2118', fg: '#FFFFFF' },
  'oura-ring': { bg: '#000000', fg: '#FFFFFF' },
  whoop: { bg: '#000000', fg: '#FFFFFF' },
  'google-calendar': { bg: '#E3EEFD', fg: '#2459B8' },
  'conversation-history': { bg: '#FFF1DB', fg: '#8A4B00' },
  'weather-data': { bg: '#E2F4F8', fg: '#1F6E80' },
  'location-data': { bg: '#E6F4E7', fg: '#2F6B33' },
}

/** What a first sync pulls in, per source. Example readings until a backend exists. */
export const FOUND: Record<string, { label: string; value: string }[]> = {
  'apple-watch': [
    { label: 'Sleep', value: '30 nights' },
    { label: 'Heart rate', value: '12,400 readings' },
    { label: 'Steps', value: '30 days' },
  ],
  'oura-ring': [
    { label: 'Sleep', value: '30 nights' },
    { label: 'Readiness', value: '30 days' },
    { label: 'Heart rate variability', value: '4,300 readings' },
  ],
  whoop: [
    { label: 'Sleep', value: '30 nights' },
    { label: 'Strain', value: '30 days' },
    { label: 'Heart rate variability', value: '5,100 readings' },
  ],
  'google-calendar': [
    { label: 'Busy blocks', value: '214 in 30 days' },
    { label: 'Titles and guests', value: 'never read' },
  ],
  'conversation-history': [{ label: 'Conversations', value: 'your chats with Aurelia' }],
  'weather-data': [
    { label: 'Daylight', value: '30 days' },
    { label: 'Pressure and temperature', value: '720 readings' },
  ],
  'location-data': [{ label: 'Area', value: 'coarse, for season and daylight' }],
}

/** What Aurelia asks permission to read in a chat, per source. */
export const ASKS_FOR: Record<string, string> = {
  'apple-watch': 'your sleep summary',
  'oura-ring': 'your sleep and readiness summary',
  whoop: 'your sleep and strain summary',
  'google-calendar': 'when you are busy (never titles or guests)',
  'conversation-history': 'what you asked for and what helped',
  'weather-data': 'daylight and weather where you are',
  'location-data': 'your rough area',
}

/** id → when it last synced (ms), or null when not connected. */
export type SourceState = Record<string, number | null>

const KEY = 'aurelia.sources.v6'
const schema = z.record(z.string(), z.number().nullable())

/** The stored state, or (first visit) only the wearable picked in onboarding, synced now. */
export function readSources(wearable: string | undefined, now = Date.now()): SourceState {
  const stored = readJson<SourceState | null>(KEY, schema.nullable(), null)
  const first = connectionsForWearable(wearable)
  return Object.fromEntries(V6_SOURCES.map((s) => [s.id, stored && s.id in stored ? stored[s.id] : first[s.id] ? now : null]))
}

export function writeSources(state: SourceState) {
  writeJson(KEY, state)
}

/** "Synced just now" / "Synced 5 min ago" / "Synced 2 h ago" / "Not connected". */
export function syncStatus(at: number | null, now = Date.now()): string {
  if (at == null) return 'Not connected'
  const min = Math.floor((now - at) / 60_000)
  if (min < 1) return 'Synced just now'
  if (min < 60) return `Synced ${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `Synced ${h} h ago`
  return `Synced ${Math.floor(h / 24)} d ago`
}

/** "Apple Watch", "Apple Watch and Oura Ring", "Apple Watch, Oura Ring and Whoop". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}
