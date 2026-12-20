import { FEELINGS } from '../lib/feelings'

/**
 * Shareable `/chat` URL states for Design Version 13 and stakeholder demos.
 *
 * - `empty`     : Clean empty thread (no demo opening messages, no proactive card).
 *                 If `ask` is passed, pre-fills the composer without auto-sending.
 * - `sent`      : Starts a fresh thread and sends `ask` (or a default sleep+stress prompt).
 * - `session`   : Opens the active populated session thread (`OPENING_MESSAGES`) with cards & chips.
 * - `proactive` : Opens an empty thread with Aurelia's wearable/data-source proactive opener visible.
 */
export type ChatUrlState = 'empty' | 'sent' | 'session' | 'proactive'

export interface ChatUrlParams {
  state?: ChatUrlState | null
  ask?: string | null
  feelings?: readonly string[]
  from?: 'home' | 'feeling' | string | null
}

export interface ParsedChatSearch {
  state: ChatUrlState | null
  ask: string | null
  feelings: string[]
  from: string | null
}

const VALID_STATES = new Set<ChatUrlState>(['empty', 'sent', 'session', 'proactive'])

const EXTRA_FEELING_LABELS: Record<string, string> = {
  sleep_card: 'Sleep',
  breathe: 'Breathe',
  calm: 'Calm',
  focus_card: 'Focus',
  reset: 'Reset',
  unwind: 'Unwind',
}

/** Resolve a feeling token (`sleep`, `stressed`, `breathe`, etc.) into a human label. */
export function feelingLabelFor(token: string): string {
  const clean = token.trim().toLowerCase()
  if (!clean) return ''
  const matched = FEELINGS.find((f) => f.id === clean)
  if (matched) return matched.label
  if (EXTRA_FEELING_LABELS[clean]) return EXTRA_FEELING_LABELS[clean]
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

/** Build a shareable `/chat?...` URL for a given state and optional context. */
export function buildChatStateUrl({ state, ask, feelings, from }: ChatUrlParams): string {
  const params = new URLSearchParams()
  if (state) params.set('state', state)
  if (from && from.trim()) params.set('from', from.trim())
  const cleanFeelings = (feelings ?? []).map((f) => f.trim().toLowerCase()).filter(Boolean)
  if (cleanFeelings.length > 0) params.set('feelings', cleanFeelings.join(','))
  if (ask && ask.trim()) params.set('ask', ask.trim())
  const qs = params.toString()
  return qs ? `/chat?${qs}` : '/chat'
}

/** Parse `/chat` search parameters safely into typed chat-state instructions. */
export function parseChatSearch(search: string): ParsedChatSearch {
  const params = new URLSearchParams(search)
  const rawState = params.get('state')?.trim().toLowerCase() ?? null
  const state = rawState && VALID_STATES.has(rawState as ChatUrlState) ? (rawState as ChatUrlState) : null
  const rawAsk = params.get('ask')?.trim() ?? ''
  const rawFeelings = params.get('feelings') ?? ''
  const feelings = rawFeelings
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  const from = params.get('from')?.trim() || null
  return {
    state,
    ask: rawAsk || null,
    feelings,
    from,
  }
}

export const DEFAULT_SENT_DEMO_ASK = 'I can’t sleep well and I’m stressed.'
