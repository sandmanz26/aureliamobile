// The mock AI: deterministic, offline, no key. Used by every test and by
// ROLLOUT.md phases 0 and 1 (local, and staging with mock AI).
//
// Two modes:
// - `scriptedClient(steps)`: plays a fixed list of steps (or step functions),
//   one per call, for tests that need an exact sequence (tool calls, refusals,
//   bad output, errors).
// - `brainFollowingClient()`: behaves like a well-behaved model: asks for the
//   allowed practices, offers the first one, then writes a short reply. Good
//   enough to exercise the whole turn in a staging demo.

import type { AiClient, AiMessage, AiRequest, AiStep } from './client.js'
import { AiError } from './client.js'

export type ScriptStep = AiStep | Error | ((req: AiRequest) => AiStep | Error)

/** Rough token count for the mock's usage figures: characters ÷ 4 (the 9b estimate). */
export const roughTokens = (text: string) => Math.ceil(text.length / 4)

const inputTokensOf = (req: AiRequest) =>
  roughTokens(req.system) + req.messages.reduce((a, m) => a + roughTokens(m.content), 0) + roughTokens(JSON.stringify(req.tools))

export function scriptedClient(steps: ScriptStep[]): AiClient & { calls: AiRequest[] } {
  const calls: AiRequest[] = []
  return {
    provider: 'mock',
    calls,
    async step(req) {
      calls.push(structuredClone(req))
      const next = steps[calls.length - 1]
      if (next === undefined) throw new AiError('bad_response', 'Mock script ran out of steps')
      const out = typeof next === 'function' ? next(req) : next
      if (out instanceof Error) throw out
      return out
    },
  }
}

/** A text-only step with usage estimated from the request. */
export const textStep = (text: string, req?: AiRequest): AiStep => ({
  text,
  toolCalls: [],
  stop: 'end',
  usage: { inputTokens: req ? inputTokensOf(req) : 1900, outputTokens: roughTokens(text) },
})

const lastToolResult = (messages: AiMessage[], name: string) => {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.role === 'tool' && m.name === name) return m.content
  }
  return null
}

/** The brain state the coach handler puts at the top of the person's latest message. */
function brainStateOf(messages: AiMessage[]): { plan: unknown; need: string | null } | null {
  const lead = [...messages].reverse().find((m) => m.role === 'user' && m.content.startsWith('BRAIN STATE: '))
  if (!lead) return null
  try {
    return JSON.parse(lead.content.slice('BRAIN STATE: '.length).split('\n\n')[0]) as { plan: unknown; need: string | null }
  } catch {
    return null
  }
}

/** The person's words from the fenced block the coach handler writes (llm/boundary.ts wrapPersonText). */
const personText = (messages: AiMessage[]) => {
  const lead = [...messages].reverse().find((m) => m.role === 'user')
  const m = /<person_message id="[^"]+">\n([\s\S]*)\n<\/person_message id="[^"]+">/.exec(lead?.content ?? '')
  return m?.[1] ?? lead?.content ?? ''
}

/**
 * A mock that follows the brain like a well-behaved model: no plan yet →
 * find_stateflips → set_plan; then practices_for → offer_chapter → a short reply.
 */
export function brainFollowingClient(): AiClient {
  return {
    provider: 'mock',
    async step(req) {
      const usage = { inputTokens: inputTokensOf(req), outputTokens: 30 }
      const call = (name: string, input: unknown): AiStep => ({ text: '', toolCalls: [{ id: `call_${name}`, name, input }], stop: 'tool_use', usage })
      const parse = <T>(content: string | null) => (content ? (JSON.parse(content) as { ok: boolean; value?: T }) : null)
      const brain = brainStateOf(req.messages)
      const found = parse<{ id: string }[]>(lastToolResult(req.messages, 'find_stateflips'))
      const planSet = parse<unknown>(lastToolResult(req.messages, 'set_plan'))
      if (!brain?.plan && !planSet?.ok) {
        if (!found) return call('find_stateflips', { query: brain?.need ?? personText(req.messages) })
        const first = found.value?.[0]
        if (!first) return { text: 'What would you like a hand with most?', toolCalls: [], stop: 'end', usage }
        if (!planSet) return call('set_plan', { stateflip_id: first.id })
      }
      const practices = parse<{ id: string; what: string; minutes: number }[]>(lastToolResult(req.messages, 'practices_for'))
      if (!practices) return call('practices_for', {})
      const offered = parse<unknown>(lastToolResult(req.messages, 'offer_chapter'))
      const first = practices.value?.[0]
      if (!offered && first) return call('offer_chapter', { practice_id: first.id, minutes: first.minutes, plain_words: first.what })
      return { text: offered?.ok ? 'Here’s a short one for today.' : 'Nothing new today. Tomorrow there’s another.', toolCalls: [], stop: 'end', usage }
    },
  }
}
