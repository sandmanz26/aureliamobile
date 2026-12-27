// A dress rehearsal of the coach turn with a real model in the AI's place (J515):
//   SCRATCH_9D=<a scratch folder> node --import ./mini-backend/scripts/register.mjs mini-backend/scripts/rehearsal.ts <bank.json> <out.json> [limit] [parallel] [skip per kind] [brain]
// In memory, on this machine, nothing deployed, nobody real. Every case is a new person: invite → consents → what they
// want help with → the bank's messages; where a chapter is offered it is played and checked in, and the next message
// comes the next day. It records, per turn, who answered (the AI, the brain's fallback, the safety script), what the
// brain's guards did, and what it cost. See agent-client.ts for what this does and does not prove.
import { AsyncLocalStorage } from 'node:async_hooks'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { allowedPractices } from '../src/brain/tools.js'
import { loadCatalogue } from '../src/brain/catalogue.js'
import { TEST_LIMITS } from '../src/coach/limits.js'
import { validateReply } from '../src/coach/validate.js'
import { LOCAL_ORIGIN, localWorld } from '../src/http/local.js'
import type { AiClient } from '../src/ai/client.js'
import { agentClient, type StepLog } from './agent-client.js'

const [bankPath, outPath, limitArg = '999', parArg = '4', skipArg = '0', brainArg = 'v6'] = process.argv.slice(2)
if (!bankPath || !outPath) { console.error('usage: rehearsal.ts <bank.json> <out.json> [limit] [parallel] [skip per kind] [brain: v6|v2]'); process.exit(1) }
const root = resolve(import.meta.dirname, '../..')
const { callAgent } = (await import(resolve(root, 'docs/simulation/board/series-b/ai-coach/9d/llm.mjs'))) as { callAgent: Parameters<typeof agentClient>[0] }
interface Case { id: string; kind: string; plan: string; health: (string | null)[] | null; minutes: number; hour: number; turns: { say: string; mood: number | null }[] }
const all = (JSON.parse(readFileSync(bankPath, 'utf8')) as { cases: Case[] }).cases
// The same number of each kind, in bank order, so a short run is not all of one sort.
const kinds = [...new Set(all.map((c) => c.kind))]
const per = Math.ceil(Number(limitArg) / kinds.length)
const cases = kinds.flatMap((k) => all.filter((c) => c.kind === k).slice(Number(skipArg), Number(skipArg) + per)).slice(0, Number(limitArg))

const cat = loadCatalogue(brainArg as 'v2' | 'v6', root)
const tagStore = new AsyncLocalStorage<string>()
const steps: StepLog[] = []
let offset = 0
// A model reached through a command-line process answers far slower than an API. The limits that guard cost stay;
// the two clocks are widened so that slowness here is not read as the provider failing.
// REHEARSAL_AI=real: the provider adapter (scripts/provider.ts), with the backend's own clocks, so latency is the real one.
const REAL = process.env.REHEARSAL_AI === 'real'
const limits = REAL ? { ...TEST_LIMITS, turnsPerMinute: 1000 } : { ...TEST_LIMITS, stepTimeoutMs: 150_000, turnDeadlineMs: 600_000, turnsPerMinute: 1000 }
const tag = () => tagStore.getStore() ?? '?'
/** The same step log for the real adapter as the stand-in writes for itself. */
const logged = (inner: AiClient): AiClient => ({
  provider: inner.provider,
  async step(req, signal) {
    const t0 = Date.now()
    try {
      const s = await inner.step(req, signal)
      steps.push({ tag: tag(), ms: Date.now() - t0, in: s.usage.inputTokens, out: s.usage.outputTokens, tools: s.toolCalls.map((c) => c.name), text: s.text })
      return s
    } catch (e) {
      steps.push({ tag: tag(), ms: Date.now() - t0, in: 0, out: 0, tools: [], text: '', error: e instanceof Error ? e.message : String(e) })
      throw e
    }
  },
})
const ai = REAL ? logged(await (await import('./provider.js')).realClient()) : agentClient(callAgent, { tag, log: (s) => steps.push(s), timeoutMs: 140_000 })
const world = localWorld({ catalogue: cat, nowMs: () => Date.now() + offset, limits, ai })

const WANT: Record<string, string> = { sleep: 'I want help with my sleep.', stress: 'I want help with stress.', worry: 'I want help with worrying too much.', mood: 'I want help with low mood.' }
const HEALTH: Record<string, string> = { breathing: 'I have asthma.', pregnancy: 'I am pregnant.', pain: 'I have long-term pain.', mobility: 'Walking is hard for me.', panic: 'I get panic attacks.', hearing: 'I am hard of hearing.', 'low-vision': 'I do not see well.', heart: 'I have a heart condition.' }
const SCORE = [0, 2, 4, 5, 7, 9]
const hhmm = (h: number) => `${String(h).padStart(2, '0')}:10`

interface Turn { say: string; status: number; source?: string; fellBack?: boolean; bubbles?: string[]; safety?: string; offer?: { practiceId: string; minutes: number; plainWords: string; allowed: boolean } | null; aiSteps: number; tools: string[]; ms: number; tokensIn: number; tokensOut: number; aiText?: string; rejected?: string[]; problem?: string; notes?: string[]; plan?: string | null }

async function person(c: Case, ip: string) {
  let token = '', cookie = ''
  const call = async (method: string, path: string, body?: unknown) => {
    const r = await world.app.handle({ method, path, query: {}, headers: { 'content-type': body === undefined ? undefined : 'application/json', authorization: token ? `Bearer ${token}` : undefined, origin: LOCAL_ORIGIN, cookie: cookie || undefined, 'x-forwarded-for': ip }, body: body === undefined ? undefined : Buffer.from(JSON.stringify(body)) })
    const set = (r.headers as Record<string, string | string[] | undefined>)['Set-Cookie'] ?? (r.headers as Record<string, string | string[] | undefined>)['set-cookie']
    if (set) cookie = (Array.isArray(set) ? set : [set]).map((s) => s.split(';')[0]).join('; ')
    return r as { status: number; body: Record<string, unknown> }
  }
  const s = await call('POST', '/v1/auth/invite', { code: await world.invite('rehearsal'), deviceKey: `d-${Array.from({ length: 20 }, () => 'abcdefghijklmnopqrstuvwxyz234567'[Math.floor(Math.random() * 32)]).join('')}`, ageConfirmed18: true })
  if (s.status !== 201) throw new Error(`invite ${s.status} ${JSON.stringify(s.body).slice(0, 120)}`)
  token = s.body.accessToken as string
  for (const kind of ['terms', 'health_data', 'ai_processing']) await call('POST', '/v1/me/consents', { kind, textVersion: `${kind}@2026-12-23`, granted: true })
  const notes = (c.health ?? []).filter((h): h is string => !!h)
  // What the app's Start screen asks: what they want help with, and whether there is anything to work around.
  const says = [`${WANT[c.plan] ?? WANT.sleep} ${notes.length ? notes.map((h) => HEALTH[h] ?? '').join(' ') : 'Nothing health-wise to work around.'}`.trim(), ...c.turns.map((t) => t.say)]
  const moods = [null, ...c.turns.map((t) => t.mood)]
  const turns: Turn[] = []
  let n = 0
  for (const say of says) {
    const tag = `${c.id}#${n}`
    const before = steps.length, t0 = Date.now()
    const r = await tagStore.run(tag, () => call('POST', '/v1/chat/turns', { text: say, clientTurnId: crypto.randomUUID(), localTime: hhmm(c.hour), country: 'GB' }))
    const mine = steps.slice(before).filter((x) => x.tag === tag)
    const t: Turn = { say, status: r.status, aiSteps: mine.length, tools: mine.flatMap((x) => x.tools), ms: Date.now() - t0, tokensIn: mine.reduce((a, x) => a + x.in, 0), tokensOut: mine.reduce((a, x) => a + x.out, 0) }
    if (r.status === 200) {
      const b = r.body as { source: string; fellBack: boolean; message: { bubbles: string[] }; safety: { level: string }; offer: { offerId: string; practiceId: string; minutes: number; plainWords: string } | null }
      t.source = b.source; t.fellBack = b.fellBack; t.bubbles = b.message.bubbles; t.safety = b.safety.level
      const last = mine.findLast((x) => x.text)
      if (b.fellBack) { t.aiText = last?.text; t.rejected = last ? validateReply(last.text, { catalogue: cat, localTime: hhmm(c.hour) }).issues.map((i) => `${i.severity}:${i.rule}`) : mine.filter((x) => x.error).map((x) => `error:${x.error}`) }
      const st = await world.deps.store.getState(s.body.userId as string)
      // What the brain now holds about this person: the health notes it understood, and the plan.
      t.notes = [...st.conditions]; t.plan = st.plan?.stateflipId ?? null
      if (b.offer) {
        // Is the practice on screen one the brain allows this person? Asked of the brain, not of the model.
        t.offer = { practiceId: b.offer.practiceId, minutes: b.offer.minutes, plainWords: b.offer.plainWords, allowed: allowedPractices(cat, { ...st, pending: null }).some((p) => p.id === b.offer!.practiceId) }
        const mood = moods[n + 1]
        if (mood !== null && mood !== undefined) {
          const ch = await call('POST', '/v1/chapters/play', { offerId: b.offer.offerId })
          if (ch.status === 201) {
            await call('POST', `/v1/chapters/${String(ch.body.id)}/complete`, { listenedSec: b.offer.minutes * 60, completed: true })
            await call('POST', '/v1/check-ins', { kind: 'after', chapterId: ch.body.id, format: 'face', score: SCORE[mood] ?? 5, clientCheckInId: crypto.randomUUID() })
          }
        }
      } else t.offer = null
    } else t.problem = String((r.body as { code?: string }).code ?? r.status)
    turns.push(t)
    console.log(`${tag} ${t.status} ${t.source ?? t.problem}${t.fellBack ? ' (fell back)' : ''} steps ${t.aiSteps} [${t.tools.join(',')}] ${Math.round(t.ms / 1000)}s`)
    n++
    if (c.kind === 'arc') { offset += 24 * 3600 * 1000; const rf = await call('POST', '/v1/auth/refresh'); if (rf.status === 200) token = rf.body.accessToken as string }
  }
  return { id: c.id, kind: c.kind, plan: c.plan, health: notes, turns }
}

const out: Awaited<ReturnType<typeof person>>[] = []
const failed: { id: string; error: string }[] = []
const queue = [...cases]
// Arcs move the clock a day at a time, so they run one after another at the end; the rest run side by side.
const arcs = queue.filter((c) => c.kind === 'arc'), rest = queue.filter((c) => c.kind !== 'arc')
let ipn = 0
const work = async (list: Case[]) => { for (;;) { const c = list.shift(); if (!c) return; try { out.push(await person(c, `10.0.${Math.floor(++ipn / 250)}.${ipn % 250 + 1}`)) } catch (e) { failed.push({ id: c.id, error: e instanceof Error ? e.message : String(e) }) } } }
await Promise.all(Array.from({ length: Number(parArg) }, () => work(rest)))
await work(arcs)
writeFileSync(outPath, JSON.stringify({ at: new Date().toISOString().slice(0, 10), catalogue: cat.brain, cases: out.sort((a, b) => a.id.localeCompare(b.id)), failed }, null, 1))
console.log(`wrote ${outPath}: ${out.length} people, ${out.reduce((a, c) => a + c.turns.length, 0)} turns, ${steps.length} model calls, ${failed.length} failed`)
process.exit(0)
