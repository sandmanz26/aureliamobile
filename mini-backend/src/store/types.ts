// The storage seam. The coach handler and the jobs talk only to these
// interfaces; `memory.ts` implements them for tests and phase 0, and a Postgres
// adapter over `db/schema.sql` implements them later (KV for rate counters).
// Row shapes mirror the tables, camelCase here, snake_case in SQL.

import type { ConsentRecord } from '../contracts/account.js'
import type { ChatTurnResponse } from '../contracts/coach.js'
import type { ModelTier, ReplySource, ScreenLevel } from '../contracts/common.js'
import type { CoachState } from '../brain/tools.js'

export interface MessageRow {
  id: string
  userId: string
  conversationId: string
  role: 'user' | 'assistant'
  /** Null when withheld (a crisis message without the research consent). */
  text: string | null
  redaction: 'none' | 'withheld_safety' | 'redacted_retention'
  safetyLevel: ScreenLevel
  source: ReplySource | null
  createdAt: string
  /** When the retention job removes the text (messages.delete_after). */
  deleteAfter: string
}

export interface AiCallRow {
  id: string
  userId: string
  conversationId: string
  route: 'coach.turn'
  provider: string
  tier: ModelTier
  promptVersion: string
  brainVersion: string
  steps: number
  inputTokens: number
  outputTokens: number
  costUsd: number
  latencyMs: number
  toolCalls: string[]
  outcome: 'ok' | 'fallback_error' | 'fallback_timeout' | 'fallback_refusal' | 'fallback_validation' | 'safety_escalation' | 'skipped_budget' | 'skipped_disabled' | 'skipped_breaker' | 'skipped_consent'
  validationIssues: string[]
  safetyFlags: string[]
  createdAt: string
}

export interface SafetyEventRow {
  id: string
  userId: string
  level: Exclude<ScreenLevel, 'ok'>
  source: 'chat' | 'checkin_note' | 'ai_output' | 'media_prompt'
  matched: string[]
  /** Only with the research consent; otherwise null. */
  text: string | null
  reviewStatus: 'open' | 'in_review' | 'resolved' | 'escalated'
  createdAt: string
}

export interface CoachStore {
  getState(userId: string): Promise<CoachState>
  saveState(userId: string, state: CoachState): Promise<void>
  consents(userId: string): Promise<ConsentRecord[]>
  findTurn(userId: string, clientTurnId: string): Promise<ChatTurnResponse | null>
  saveTurn(userId: string, clientTurnId: string, response: ChatTurnResponse): Promise<void>
  appendMessages(rows: MessageRow[]): Promise<void>
  /** The latest messages of one conversation, oldest first (the AI sees at most this many). */
  recentMessages(userId: string, conversationId: string, limit: number): Promise<MessageRow[]>
  logAiCall(row: AiCallRow): Promise<void>
  logSafetyEvent(row: SafetyEventRow): Promise<void>
  /** Rate-limit counters: earlier hit times (ms) for a key, then record one. */
  hits(key: string): Promise<number[]>
  addHit(key: string, at: number): Promise<void>
  /** Spend counters in USD: `user:<id>:<yyyy-mm-dd>` and `global`. */
  spent(key: string): Promise<number>
  addSpend(key: string, usd: number): Promise<void>
  /** Budget alerts that fired, for the admin and the alert sender. */
  alert(kind: string, detail: string): Promise<void>
}

/**
 * What the HTTP app needs on top of the coach's store: the consent a person gives, the staff's read of
 * safety events and AI calls, and the removal of one person. `memory.ts` and `postgres.ts` both implement it,
 * and `contract.ts` holds the checks both must pass.
 */
export interface AppStore extends CoachStore {
  addConsent(userId: string, record: ConsentRecord): Promise<void>
  /** For the clinician reviewer. Oldest first. */
  safetyEventsList(filter?: { status?: string; level?: string }): Promise<SafetyEventRow[]>
  setSafetyReview(id: string, status: SafetyEventRow['reviewStatus']): Promise<void>
  /** For the admin's cost page: calls made between two times (ms), oldest first. */
  aiCallsBetween(fromMs: number, toMs: number): Promise<AiCallRow[]>
  /** Removes the person's state, messages, consents and replays; cost and safety rows stay without the person (`anonymous`). */
  eraseUser(userId: string, anonymous: string): Promise<void>
}
