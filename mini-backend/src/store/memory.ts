// In-memory store: tests and ROLLOUT.md phase 0. Loses everything on restart,
// by design. Never used with real people.

import type { ConsentRecord } from '../contracts/account.js'
import type { ChatTurnResponse } from '../contracts/coach.js'
import { freshState, type CoachState } from '../brain/tools.js'
import type { AiCallRow, CoachStore, MessageRow, SafetyEventRow } from './types.js'

export class MemoryStore implements CoachStore {
  states = new Map<string, CoachState>()
  consentRows = new Map<string, ConsentRecord[]>()
  turns = new Map<string, ChatTurnResponse>()
  messages: MessageRow[] = []
  aiCalls: AiCallRow[] = []
  safetyEvents: SafetyEventRow[] = []
  hitRows = new Map<string, number[]>()
  spend = new Map<string, number>()
  alerts: { kind: string; detail: string }[] = []

  async getState(userId: string) {
    return structuredClone(this.states.get(userId) ?? freshState())
  }
  async saveState(userId: string, state: CoachState) {
    this.states.set(userId, structuredClone(state))
  }
  async consents(userId: string) {
    return this.consentRows.get(userId) ?? []
  }
  async findTurn(userId: string, clientTurnId: string) {
    return this.turns.get(`${userId}:${clientTurnId}`) ?? null
  }
  async saveTurn(userId: string, clientTurnId: string, response: ChatTurnResponse) {
    this.turns.set(`${userId}:${clientTurnId}`, response)
  }
  async appendMessages(rows: MessageRow[]) {
    this.messages.push(...rows)
  }
  async recentMessages(userId: string, conversationId: string, limit: number) {
    return this.messages.filter((m) => m.userId === userId && m.conversationId === conversationId).slice(-limit)
  }
  async logAiCall(row: AiCallRow) {
    this.aiCalls.push(row)
  }
  async logSafetyEvent(row: SafetyEventRow) {
    this.safetyEvents.push(row)
  }
  async hits(key: string) {
    return this.hitRows.get(key) ?? []
  }
  async addHit(key: string, at: number) {
    this.hitRows.set(key, [...(this.hitRows.get(key) ?? []), at])
  }
  async spent(key: string) {
    return this.spend.get(key) ?? 0
  }
  async addSpend(key: string, usd: number) {
    this.spend.set(key, (this.spend.get(key) ?? 0) + usd)
  }
  async alert(kind: string, detail: string) {
    this.alerts.push({ kind, detail })
  }

  /** Test helper: grant every consent a chat turn needs. */
  grantRequired(userId: string, at = '2026-12-23T08:00:00Z', research = false) {
    const kinds: ConsentRecord['kind'][] = ['terms', 'health_data', 'ai_processing', ...(research ? (['research'] as const) : [])]
    this.consentRows.set(
      userId,
      kinds.map((kind) => ({ kind, textVersion: `${kind}@2026-12-23`, granted: true, at })),
    )
  }
}
