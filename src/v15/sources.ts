import { z } from 'zod'
import { CONSENT_STATES, type ConsentMap } from '../admin/data/dataConsent'
import { LEGACY_SOURCE, appSources, isNativeOnly } from '../admin/data/sourceRegistry'
import { onboardingAnswers } from '../lib/onboarding'
import { readSources } from '../lib/sourceSync'
import { readJson } from '../lib/storage'

/**
 * Design v15: which data sources a person has connected, kept in this browser
 * (U299). Read by the Data sources page and, since U336, by the row that opens
 * it from Me and from Progress, so all three say the same number.
 */
export const SOURCES_KEY = 'aurelia.sources.v15'
const schema = z.record(z.string(), z.enum(CONSENT_STATES))

/** First visit: what v6–v14 had connected on this device, mapped to the registry (Apple Watch → Apple Health). */
export function readConsentV15(): ConsentMap {
  const stored = readJson<ConsentMap | null>(SOURCES_KEY, schema.nullable(), null)
  if (stored) return stored
  const legacy = readSources(onboardingAnswers()?.wearable)
  const out: ConsentMap = {}
  for (const [id, synced] of Object.entries(legacy)) {
    const to = LEGACY_SOURCE[id]
    if (to && synced !== null && !isNativeOnly({ platform: appSources().find((s) => s.id === to)?.platform ?? 'internal' })) out[to] = 'connected'
  }
  return out
}

/** How many of the sources the page lists are connected (paused ones are not). */
export function connectedSourcesV15(consent: ConsentMap = readConsentV15()): number {
  return appSources().filter((s) => consent[s.id] === 'connected').length
}

/** The short line under "Data sources" on Me: how many are on, in words. */
export const sourcesHint = (n: number) => (n === 0 ? 'None connected yet' : `${n} connected`)
