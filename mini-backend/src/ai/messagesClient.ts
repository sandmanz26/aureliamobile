// The adapter for a real provider's Messages API (J516), behind the same `AiClient` the mock and the rehearsal use.
//
// It imports nothing: the provider's call is handed in (`create`), so this folder stays free of SDKs, keys and
// network, and every line here can be tested with a made-up answer. `scripts/provider.ts` is where the official SDK
// is imported and the key is read.
//
// What it does, and why:
// - Tiers, not model names: the ids come from configuration (AI_MODEL_SMALL / MID / TOP).
// - The system prompt and the tools are marked for the provider's prompt cache. They are byte-stable (prompt.ts), so
//   every reply after the first reads them at the cached price. The person's state is in the last user message,
//   after the mark.
// - Tool calls are real tool calls. Results of one step go back together in one user message.
// - What the model returned for a step (its reasoning blocks included) is handed back unchanged on the next call of
//   the same turn (`providerState`). Rebuilding it from the text would drop or alter those blocks.
// - Models that always reason spend output tokens on reasoning first, so the ceiling sent to the provider is the
//   reply's own limit plus room for that. The reply's length is still held by the validator.
// - A refusal, a cut-off answer and every error become what the turn already knows how to fall back from.
import type { ModelTier } from '../contracts/common.js'
import type { AiClient, AiMessage, AiRequest, AiStep, AiToolCall } from './client.js'
import { AiError } from './client.js'

/* The parts of the provider's request and response this adapter uses. The official SDK's types are wider; the call
   in scripts/provider.ts is cast to this. */
export type WireBlock =
  | { type: 'text'; text: string; cache_control?: { type: 'ephemeral' } }
  | { type: 'tool_use'; id: string; name: string; input: unknown }
  | { type: 'tool_result'; tool_use_id: string; content: string }
  | { type: string; [k: string]: unknown }
export interface WireMessage { role: 'user' | 'assistant'; content: string | WireBlock[] }
export interface WireRequest {
  model: string
  max_tokens: number
  system: { type: 'text'; text: string; cache_control?: { type: 'ephemeral' } }[]
  tools: { name: string; description: string; input_schema: Record<string, unknown>; cache_control?: { type: 'ephemeral' } }[]
  messages: WireMessage[]
  output_config?: { effort: Effort }
}
export interface WireResponse {
  id?: string
  content: WireBlock[]
  stop_reason: string | null
  usage: { input_tokens: number; output_tokens: number; cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null }
}
export type Effort = 'low' | 'medium' | 'high'
export type CreateMessage = (req: WireRequest, opts: { signal?: AbortSignal }) => Promise<WireResponse>

export interface MessagesClientOptions {
  /** The provider's model id for each tier the backend may use. Never written in this repository. */
  models: Partial<Record<ModelTier, string>>
  /** How hard the model thinks before a reply. Low by default: a chat turn, not a research task. */
  effort?: Effort
  /** Output tokens allowed on top of the reply's own limit, for models that reason before they write. */
  reasoningRoom?: number
  /** A label for logs. */
  provider?: string
}

export const DEFAULT_REASONING_ROOM = 2000

/** The backend's messages in the provider's shape. Tool results of one step are one user message. */
export function toWire(messages: AiMessage[]): WireMessage[] {
  const out: WireMessage[] = []
  for (const m of messages) {
    if (m.role === 'user') { out.push({ role: 'user', content: m.content }); continue }
    if (m.role === 'assistant') {
      if (Array.isArray(m.providerState)) { out.push({ role: 'assistant', content: m.providerState as WireBlock[] }); continue }
      if (m.toolCalls?.length) {
        out.push({ role: 'assistant', content: [...(m.content ? [{ type: 'text', text: m.content } as WireBlock] : []), ...m.toolCalls.map((c): WireBlock => ({ type: 'tool_use', id: c.id, name: c.name, input: c.input ?? {} }))] })
        continue
      }
      // An assistant turn with no words cannot be sent; it carried nothing.
      if (m.content) out.push({ role: 'assistant', content: m.content })
      continue
    }
    const result: WireBlock = { type: 'tool_result', tool_use_id: m.toolCallId, content: m.content }
    const last = out.at(-1)
    if (last && last.role === 'user' && Array.isArray(last.content) && last.content.every((b) => b.type === 'tool_result')) last.content.push(result)
    else out.push({ role: 'user', content: [result] })
  }
  return out
}

/** The whole request. Same input, same bytes: nothing here depends on the clock or on order of insertion. */
export function buildRequest(req: AiRequest, o: MessagesClientOptions): WireRequest {
  const model = o.models[req.tier]
  if (!model) throw new AiError('unavailable', `No model is configured for the ${req.tier} tier`)
  return {
    model,
    max_tokens: req.maxOutputTokens + (o.reasoningRoom ?? DEFAULT_REASONING_ROOM),
    // Render order is tools, then system, then messages: one mark at the end of the system prompt covers both.
    system: [{ type: 'text', text: req.system, cache_control: { type: 'ephemeral' } }],
    tools: req.tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.inputSchema })),
    messages: toWire(req.messages),
    output_config: { effort: o.effort ?? 'low' },
  }
}

const STOPS: Record<string, AiStep['stop']> = { end_turn: 'end', stop_sequence: 'end', tool_use: 'tool_use', refusal: 'refusal', max_tokens: 'max_tokens' }

/** The provider's answer as one step. Tool calls count only when the model stopped to make them. */
export function fromWire(res: WireResponse): AiStep {
  if (!res || !Array.isArray(res.content) || !res.usage) throw new AiError('bad_response', 'The provider answered in a shape this adapter does not know')
  const stop = STOPS[res.stop_reason ?? '']
  // Anything else (a pause, a schema failure, a new reason) can leave calls that must not run.
  if (!stop) throw new AiError('bad_response', `The provider stopped for a reason this adapter does not handle: ${String(res.stop_reason)}`)
  const text = res.content.filter((b): b is { type: 'text'; text: string } => b.type === 'text' && typeof (b as { text?: unknown }).text === 'string').map((b) => b.text).join('\n\n').trim()
  const toolCalls: AiToolCall[] = stop === 'tool_use' ? res.content.filter((b): b is { type: 'tool_use'; id: string; name: string; input: unknown } => b.type === 'tool_use').map((b) => ({ id: String(b.id), name: String(b.name), input: b.input ?? {} })) : []
  if (stop === 'tool_use' && !toolCalls.length) throw new AiError('bad_response', 'The provider stopped for a tool call and sent none')
  const cached = res.usage.cache_read_input_tokens ?? 0
  return {
    text,
    toolCalls,
    stop,
    usage: { inputTokens: res.usage.input_tokens + (res.usage.cache_creation_input_tokens ?? 0) + cached, outputTokens: res.usage.output_tokens, cachedInputTokens: cached },
    providerRef: res.id,
    providerState: res.content,
  }
}

/** Any failure of the call, as one of the five the turn falls back from. Read by shape: no SDK class is imported here. */
export function toAiError(e: unknown, signal?: AbortSignal): AiError {
  if (e instanceof AiError) return e
  const x = (e ?? {}) as { status?: unknown; name?: unknown; message?: unknown }
  const status = typeof x.status === 'number' ? x.status : 0
  const name = String(x.name ?? '')
  // The message is the provider's own; it is logged, never shown, and holds no key.
  const note = `${name || 'error'}${status ? ` ${status}` : ''}`
  if (signal?.aborted || name === 'AbortError' || name === 'APIUserAbortError') return new AiError('aborted', note)
  if (name === 'APIConnectionTimeoutError' || status === 408) return new AiError('timeout', note)
  if (status === 429) return new AiError('rate_limited', note)
  if (status >= 500 || status === 529 || name === 'APIConnectionError') return new AiError('unavailable', note)
  return new AiError('bad_response', note)
}

export function messagesClient(create: CreateMessage, options: MessagesClientOptions): AiClient {
  return {
    provider: options.provider ?? 'messages-api',
    async step(req, signal) {
      const wire = buildRequest(req, options)
      try {
        return fromWire(await create(wire, { signal }))
      } catch (e) {
        throw toAiError(e, signal)
      }
    },
  }
}
