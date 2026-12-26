// A real model behind the backend's AI interface, for a rehearsal on a developer's machine only (J515).
// It is NOT the production adapter: it reaches the model through the simulation harness's isolated agent process
// (docs/simulation/board/series-b/ai-coach/9d/llm.mjs: clean context, no tools, no account details), and it asks for
// tool calls as one JSON line because that process has no tool channel of its own. What it proves is the part that
// does not depend on the provider: the brain's tools, the guards, the validator and the fallback, with a model that
// was not written to behave. Lives in scripts/, never in src/: nothing the backend ships imports it.
import type { AiClient, AiMessage, AiRequest, AiStep, AiToolCall } from '../src/ai/client.js'
import { AiError } from '../src/ai/client.js'

type CallAgent = (o: { system: string; user: string; effort?: string; timeoutMs?: number }) => Promise<{ text: string; ms: number; usage: { in: number; cached?: number; out: number } }>

export const TOOL_PROTOCOL = (tools: AiRequest['tools']) => `

TOOLS (how to call them here): you have these tools: ${JSON.stringify(tools)}
To call tools, reply with ONLY one line of JSON and nothing else: {"tool_calls":[{"name":"<tool>","input":{...}}]}
You will then get the results and can call again or answer. When you are ready to answer the person, reply with only the words the phone should show (no JSON).`

const render = (m: AiMessage): string =>
  m.role === 'user' ? `[THE APP SENT]\n${m.content}`
  : m.role === 'tool' ? `[RESULT OF ${m.name}]\n${m.content}`
  : m.toolCalls?.length ? `[YOU CALLED]\n${JSON.stringify({ tool_calls: m.toolCalls.map((c) => ({ name: c.name, input: c.input })) })}`
  : `[YOU SAID]\n${m.content}`

/** Read a model's reply as tool calls (one JSON object with tool_calls) or as words. */
export function parseStep(text: string, seq: () => string): Pick<AiStep, 'text' | 'toolCalls' | 'stop'> {
  const t = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')
  if (t.startsWith('{') && t.includes('"tool_calls"')) {
    try {
      const j = JSON.parse(t) as { tool_calls?: { name?: unknown; input?: unknown }[] }
      const toolCalls: AiToolCall[] = (j.tool_calls ?? []).map((c) => ({ id: seq(), name: String(c.name ?? ''), input: c.input ?? {} }))
      if (toolCalls.length) return { text: '', toolCalls, stop: 'tool_use' }
    } catch { /* not JSON after all: treat as words, and the validator judges them */ }
  }
  return { text: t, toolCalls: [], stop: 'end' }
}

export interface StepLog { tag: string; ms: number; in: number; out: number; tools: string[]; text: string; error?: string }

export function agentClient(callAgent: CallAgent, opts: { tag: () => string; log: (s: StepLog) => void; timeoutMs?: number }): AiClient {
  let n = 0
  return {
    provider: 'rehearsal-agent',
    async step(req) {
      const user = req.messages.map(render).join('\n\n') + '\n\n[YOUR TURN]'
      try {
        const r = await callAgent({ system: req.system + TOOL_PROTOCOL(req.tools), user, effort: 'low', timeoutMs: opts.timeoutMs ?? 120_000 })
        const step = parseStep(r.text, () => `call_${++n}`)
        opts.log({ tag: opts.tag(), ms: r.ms, in: r.usage.in, out: r.usage.out, tools: step.toolCalls.map((c) => c.name), text: step.text })
        return { ...step, usage: { inputTokens: r.usage.in, outputTokens: r.usage.out, cachedInputTokens: r.usage.cached } }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        opts.log({ tag: opts.tag(), ms: 0, in: 0, out: 0, tools: [], text: '', error: msg })
        throw new AiError(msg === 'timeout' ? 'timeout' : 'unavailable', msg)
      }
    },
  }
}
