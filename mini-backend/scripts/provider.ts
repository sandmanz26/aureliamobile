// The one place the mini backend touches a real AI provider (J516): the official SDK is imported here and the key is
// read here, from the environment, and nowhere in src/. Used by the local server (`--ai=real`), the rehearsal
// (`REHEARSAL_AI=real`) and `npm run mb:ai-check`. A route file will do the same at ROLLOUT.md phase 2.
//
// Environment (names only; SETUP.md says where each is kept):
//   AI_API_KEY                 the provider key
//   AI_MODEL_MID, AI_MODEL_SMALL (and AI_MODEL_TOP)   the provider's model id for each tier
//   AI_BASE_URL                optional https endpoint
//   AI_EFFORT                  optional: low (default), medium or high
import type { AiClient } from '../src/ai/client.js'
import { messagesClient, type CreateMessage, type Effort, type WireResponse } from '../src/ai/messagesClient.js'

export function providerSettings(env: Record<string, string | undefined> = process.env) {
  const missing = ['AI_API_KEY', 'AI_MODEL_MID', 'AI_MODEL_SMALL'].filter((k) => !env[k])
  if (missing.length) throw new Error(`Not set: ${missing.join(', ')}. The real AI needs a key and a model id for the mid and small tiers (mini-backend/SETUP.md).`)
  if (env.AI_BASE_URL && !env.AI_BASE_URL.startsWith('https://')) throw new Error('AI_BASE_URL must be an https URL.')
  const effort = (env.AI_EFFORT ?? 'low') as Effort
  if (!['low', 'medium', 'high'].includes(effort)) throw new Error('AI_EFFORT must be low, medium or high.')
  return { apiKey: env.AI_API_KEY as string, baseURL: env.AI_BASE_URL || undefined, effort, models: { small: env.AI_MODEL_SMALL, mid: env.AI_MODEL_MID, top: env.AI_MODEL_TOP } }
}

export async function realClient(env: Record<string, string | undefined> = process.env): Promise<AiClient> {
  const s = providerSettings(env)
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  // One retry by the SDK on a connection error or an overloaded answer; the turn has its own timeout and fallback.
  const sdk = new Anthropic({ apiKey: s.apiKey, baseURL: s.baseURL, maxRetries: 1, timeout: 60_000 })
  const create: CreateMessage = (req, opts) => sdk.messages.create(req as never, { signal: opts.signal }) as unknown as Promise<WireResponse>
  return messagesClient(create, { models: s.models, effort: s.effort, provider: 'messages-api' })
}
