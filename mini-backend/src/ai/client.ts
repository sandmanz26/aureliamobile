// A provider-agnostic AI client. The coach handler talks only to this
// interface, so the provider (or the backend team's own model) can be swapped
// without touching the brain, the safety screen or the validator.
//
// One `step` = one model call. The handler runs the tool loop itself (call →
// tool calls → run them in the brain → call again), so every tool result goes
// through the brain's checks and every step is logged with its own usage.
//
// No real implementation lives in this folder: no SDK, no key, no network. A
// real adapter reads its key from an environment variable named in SECURITY.md
// and is added only at ROLLOUT.md phase 2.

import type { ModelTier } from '../contracts/common.js'
import type { ToolDef } from '../brain/tools.js'

export type AiMessage =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string; toolCalls?: AiToolCall[] }
  | { role: 'tool'; toolCallId: string; name: string; content: string }

export interface AiToolCall {
  id: string
  name: string
  input: unknown
}

export interface AiRequest {
  tier: ModelTier
  /** The versioned system prompt (coach rules + safety rules), byte-stable for caching. */
  system: string
  promptVersion: string
  messages: AiMessage[]
  tools: ToolDef[]
  maxOutputTokens: number
}

export interface AiUsage {
  inputTokens: number
  outputTokens: number
  /** Cached input tokens, when the provider reports them (billed lower). */
  cachedInputTokens?: number
}

export interface AiStep {
  text: string
  toolCalls: AiToolCall[]
  stop: 'end' | 'tool_use' | 'refusal' | 'max_tokens'
  usage: AiUsage
  /** The provider's own request id, for support; never shown to the person. */
  providerRef?: string
}

export interface AiClient {
  /** A label for logs, e.g. "mock" or the adapter's name; never a key. */
  readonly provider: string
  step(req: AiRequest, signal?: AbortSignal): Promise<AiStep>
}

/** Errors an adapter maps every failure to; the handler falls back on all of them. */
export class AiError extends Error {
  readonly code: 'timeout' | 'rate_limited' | 'unavailable' | 'bad_response' | 'aborted'
  constructor(code: AiError['code'], message?: string) {
    super(message ?? code)
    this.code = code
    this.name = 'AiError'
  }
}

/** Run a step with a hard timeout; a slow provider becomes an `AiError('timeout')`. */
export async function stepWithTimeout(client: AiClient, req: AiRequest, timeoutMs: number): Promise<AiStep> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      reject(new AiError('timeout', `No answer in ${timeoutMs} ms`))
    }, timeoutMs)
  })
  try {
    return await Promise.race([client.step(req, controller.signal), timeout])
  } finally {
    clearTimeout(timer)
  }
}
