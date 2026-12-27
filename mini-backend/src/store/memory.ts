// In-memory store: tests and ROLLOUT.md phase 0. Loses everything on restart,
// by design. Never used with real people.

import type { ConsentRecord } from '../contracts/account.js'
import type { ChatTurnResponse } from '../contracts/coach.js'
import { freshState, type CoachState } from '../brain/tools.js'
import type { AiCallRow, AppStore, MessageRow, SafetyEventRow } from './types.js'

export class MemoryStore implements AppStore {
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

  async addConsent(userId: string, record: ConsentRecord) {
    this.consentRows.set(userId, [...(this.consentRows.get(userId) ?? []), record])
  }
  async safetyEventsList(filter: { status?: string; level?: string } = {}) {
    return this.safetyEvents.filter((e) => (!filter.status || e.reviewStatus === filter.status) && (!filter.level || e.level === filter.level))
  }
  async setSafetyReview(id: string, status: SafetyEventRow['reviewStatus']) {
    const e = this.safetyEvents.find((x) => x.id === id)
    if (e) e.reviewStatus = status
  }
  async aiCallsBetween(fromMs: number, toMs: number) {
    return this.aiCalls.filter((c) => { const t = Date.parse(c.createdAt); return t >= fromMs && t <= toMs })
  }
  async eraseUser(userId: string, anonymous: string) {
    this.states.delete(userId)
    this.consentRows.delete(userId)
    this.messages = this.messages.filter((m) => m.userId !== userId)
    for (const x of this.aiCalls) if (x.userId === userId) x.userId = anonymous
    for (const x of this.safetyEvents) if (x.userId === userId) { x.userId = anonymous; x.text = null }
    for (const k of [...this.turns.keys()]) if (k.startsWith(`${userId}:`)) this.turns.delete(k)
    for (const k of [...this.hitRows.keys()]) if (k.endsWith(`:${userId}`)) this.hitRows.delete(k)
    for (const k of [...this.spend.keys()]) if (k.includes(`user:${userId}:`)) this.spend.delete(k)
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
