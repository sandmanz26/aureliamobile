// Token budgets with hard caps and alerts (OWASP LLM10 unbounded consumption, API4 unrestricted
// resource consumption). The USD caps in coach/limits.ts bound money; these bound tokens, which also
// protects against a price change, a mis-set price table or a provider that bills differently.
//
// - Per person per UTC day, and global per UTC day.
// - Before a turn calls the AI, the worst case (every allowed step at the full input estimate and the full
//   output limit) must fit under BOTH caps, or the turn goes to the virtual brain (it never blocks a person
//   from talking; the coach just stops costing money).
// - After the turn, the real usage is added. Alerts fire once per threshold crossing (50 %, 80 %, 100 %).
// Counters live in the same store as the USD counters (KV in production), under `tok:` keys.

export interface TokenCaps {
  userDailyTokens: number
  globalDailyTokens: number
  alertAt: readonly number[]
}

export interface CounterStore {
  spent(key: string): Promise<number>
  addSpend(key: string, amount: number): Promise<void>
  alert(kind: string, detail: string): Promise<void>
}

export const tokenKeys = (userId: string, day: string) => ({ user: `tok:user:${userId}:${day}`, global: `tok:global:${day}` })

export type TokenDecision = { ok: true } | { ok: false; reason: 'user_tokens' | 'global_tokens' }

export async function checkTokens(store: CounterStore, caps: TokenCaps, userId: string, day: string, worstCaseTokens: number): Promise<TokenDecision> {
  const k = tokenKeys(userId, day)
  const [user, global] = await Promise.all([store.spent(k.user), store.spent(k.global)])
  if (global + worstCaseTokens > caps.globalDailyTokens) return { ok: false, reason: 'global_tokens' }
  if (user + worstCaseTokens > caps.userDailyTokens) return { ok: false, reason: 'user_tokens' }
  return { ok: true }
}

export async function addTokens(store: CounterStore, caps: TokenCaps, userId: string, day: string, tokens: number): Promise<void> {
  if (tokens <= 0) return
  const k = tokenKeys(userId, day)
  const before = await store.spent(k.global)
  await store.addSpend(k.user, tokens)
  await store.addSpend(k.global, tokens)
  for (const a of caps.alertAt) {
    if (before < a * caps.globalDailyTokens && before + tokens >= a * caps.globalDailyTokens) {
      await store.alert('tokens', `Global tokens today crossed ${Math.round(a * 100)}% of ${caps.globalDailyTokens}`)
    }
  }
}
