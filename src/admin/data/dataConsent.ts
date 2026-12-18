/**
 * Consent per data source: what the person has allowed, what Aurelia keeps,
 * and what pause and delete do (data-sources brief, 17 Dec 2026).
 *
 * The promise on screen is "Summaries only, never raw messages. Pause any
 * time." The brain reads only sources in `connected`; a paused source gives no
 * readings and no insight, though its saved summaries stay as a baseline.
 *
 * Retention periods are our assumption, flagged for review. The GDPR notes are
 * text for the legal review, not legal advice.
 */
import type { Reading } from './signals'

export const CONSENT_STATES = ['not-connected', 'connected', 'paused', 'disconnected', 'deleted'] as const
export type ConsentState = (typeof CONSENT_STATES)[number]
export type ConsentMap = Record<string, ConsentState>
export type ConsentAction = 'connect' | 'pause' | 'resume' | 'disconnect' | 'delete'

export const CONSENT_TEXT: Record<ConsentState, { label: string; brainUses: boolean; keeps: string }> = {
  'not-connected': { label: 'Not connected', brainUses: false, keeps: 'Nothing.' },
  connected: { label: 'Connected', brainUses: true, keeps: 'Daily summaries, read on the sync cadence.' },
  paused: { label: 'Paused', brainUses: false, keeps: 'Summaries already saved stay as your baseline; nothing new is read and nothing is used.' },
  disconnected: { label: 'Disconnected', brainUses: false, keeps: 'The connection token is revoked; saved summaries are kept until you delete them or retention ends.' },
  deleted: { label: 'Deleted', brainUses: false, keeps: 'Nothing: the connection and every summary from it are erased.' },
}

/** Allowed moves. Anything else keeps the state (a no-op, never an error on screen). */
const NEXT: Record<ConsentState, Partial<Record<ConsentAction, ConsentState>>> = {
  'not-connected': { connect: 'connected' },
  connected: { pause: 'paused', disconnect: 'disconnected', delete: 'deleted' },
  paused: { resume: 'connected', disconnect: 'disconnected', delete: 'deleted' },
  disconnected: { connect: 'connected', delete: 'deleted' },
  deleted: { connect: 'connected' },
}

export function transition(state: ConsentState, action: ConsentAction): ConsentState {
  return NEXT[state][action] ?? state
}

export const consentOf = (map: ConsentMap, source: string): ConsentState => map[source] ?? 'not-connected'
export const canUse = (map: ConsentMap, source: string) => CONSENT_TEXT[consentOf(map, source)].brainUses

/** The readings the brain may use: only from connected sources. Internal readings with no consent entry are refused too. */
export function usableReadings(readings: Reading[], map: ConsentMap): Reading[] {
  return readings.filter((r) => canUse(map, r.source))
}

export interface RetentionRule { what: string; keep: string; needsReview: boolean; source: string }

export const STORAGE_RULES: RetentionRule[] = [
  { what: 'Raw samples (heart beats, sleep epochs, GPS, task text, event titles, messages)', keep: 'Never stored. Read on the device or in the sync worker and turned into a daily summary.', needsReview: false, source: 'Brief: “Summaries only, never raw messages.”' },
  { what: 'Daily summaries (the signals in the unified model)', keep: '13 months, so a year-on-year season comparison is possible, then deleted', needsReview: true, source: 'Assumption' },
  { what: 'Summaries of a paused source', keep: 'Kept as the baseline; not used while paused', needsReview: true, source: 'Assumption (matches the existing “pause keeps your baseline” screen)' },
  { what: 'After “Delete my data” for a source', keep: 'Erased from live storage at once; from backups within 30 days', needsReview: true, source: 'Assumption' },
  { what: 'Connection tokens', keep: 'Until disconnect; revoked with the platform where it offers that', needsReview: false, source: 'Standard OAuth practice' },
]

export const GDPR_NOTES: { topic: string; note: string }[] = [
  { topic: 'Special category data', note: 'Sleep, heart rate and HRV are health data (GDPR art. 9). The likely basis is explicit consent, asked per source, separate from the terms.' },
  { topic: 'Purpose', note: 'Used only to shape the person’s own chapters, check-ins and reminders. Not for advertising, not sold, not used to diagnose.' },
  { topic: 'Minimisation', note: 'Only the signals in the unified model, as daily summaries. Titles, task names, routes and messages are never read.' },
  { topic: 'Withdrawal', note: 'Pause and disconnect stop use at once; delete erases. Withdrawing is as easy as giving consent (one tap).' },
  { topic: 'Access and portability', note: 'The person can export every summary held about them.' },
  { topic: 'Processors', note: 'Each platform’s own terms apply to the connection (e.g. Apple’s HealthKit rules forbid using health data for advertising).' },
]
export const GDPR_REVIEW = 'Needs legal review: these notes are a starting point, not legal advice.'
