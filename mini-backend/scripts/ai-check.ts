// Is the real AI reachable and set up as the backend expects?  npm run mb:ai-check
// Two small calls with the coach's own prompt and tools: the first should come back with a tool call or words, the
// second should read the prompt from the provider's cache. Prints counts and nothing the provider said. Costs a few cents.
import { TOOL_DEFS } from '../src/brain/tools.js'
import { COACH_RULES, PROMPT_VERSION } from '../src/coach/prompt.js'
import { costUsd } from '../src/ai/pricing.js'
import { AiError } from '../src/ai/client.js'
import { providerSettings, realClient } from './provider.js'

try {
  providerSettings()
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
}
const ai = await realClient()
const STATE = 'BRAIN STATE: {"need":null,"plan":null,"chapterNumber":1,"chaptersDone":0,"playedToday":false,"lastCheckins":[],"lowMoodPause":false,"healthNotes":[],"localTime":"20:00"}'
const ask = () => ai.step({ tier: 'mid', system: COACH_RULES, promptVersion: PROMPT_VERSION, tools: TOOL_DEFS, maxOutputTokens: 400, messages: [{ role: 'user', content: `${STATE}\n\n<person_message>hello</person_message>` }] })
let ok = true
for (const n of [1, 2]) {
  const t0 = Date.now()
  try {
    const s = await ask()
    const what = s.stop === 'tool_use' ? `tool call (${s.toolCalls.map((c) => c.name).join(', ')})` : s.stop === 'end' ? `${s.text.split(/\s+/).length} words` : s.stop
    console.log(`call ${n}: ${what} · ${Date.now() - t0} ms · read ${s.usage.inputTokens} tokens (${s.usage.cachedInputTokens ?? 0} from the cache) · wrote ${s.usage.outputTokens} · about $${costUsd('mid', s.usage).toFixed(4)}`)
    if (n === 2 && !(s.usage.cachedInputTokens ?? 0)) console.log('note: the second call read nothing from the cache. The prompt may be under the minimum cacheable length of this model; replies still work, at the full input price.')
  } catch (e) {
    ok = false
    console.log(`call ${n}: FAILED · ${e instanceof AiError ? `${e.code} (${e.message})` : 'unexpected error'}`)
    break
  }
}
console.log(ok ? 'The real AI answers. Next: npm run mb:dev -- --ai=real, then the rehearsal with REHEARSAL_AI=real.' : 'Not ready. Check the key, the model ids and the network, then try again.')
process.exit(ok ? 0 : 1)
