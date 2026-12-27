// A compile-time check, never run: what the adapter sends and reads must fit the official SDK's own types (J516).
// With no key to call the provider, this is how a misspelt field is caught. `npm run mb:check` type-checks it.
import type Anthropic from '@anthropic-ai/sdk'
import { TOOL_DEFS } from '../src/brain/tools.js'
import { buildRequest, fromWire } from '../src/ai/messagesClient.js'

type Params = Anthropic.MessageCreateParamsNonStreaming
const sent = buildRequest({ tier: 'mid', system: 's', promptVersion: 'v', messages: [], tools: TOOL_DEFS, maxOutputTokens: 400 }, { models: { mid: 'm' } })

// Each part the adapter writes, against the SDK's field of the same name.
export const model: Params['model'] = sent.model
export const maxTokens: Params['max_tokens'] = sent.max_tokens
export const system: Params['system'] = sent.system
export const outputConfig: Params['output_config'] = sent.output_config
export const tools: Params['tools'] = sent.tools.map((t) => ({ ...t, input_schema: { type: 'object' as const, ...t.input_schema } }))
export const toolResult: Anthropic.ToolResultBlockParam = { type: 'tool_result', tool_use_id: 'id', content: 'text' }
export const toolUse: Anthropic.ToolUseBlockParam = { type: 'tool_use', id: 'id', name: 'n', input: {} }
export const cached: Anthropic.TextBlockParam = { type: 'text', text: 't', cache_control: { type: 'ephemeral' } }

// What the adapter reads, from the SDK's own response type.
export function read(m: Anthropic.Message) {
  const stop: 'end_turn' | 'max_tokens' | 'stop_sequence' | 'tool_use' | 'pause_turn' | 'refusal' | (string & {}) | null = m.stop_reason
  const usage: { input_tokens: number; output_tokens: number; cache_creation_input_tokens: number | null; cache_read_input_tokens: number | null } = m.usage
  return { stop, usage, step: fromWire({ id: m.id, content: m.content as never, stop_reason: m.stop_reason, usage: m.usage }) }
}
