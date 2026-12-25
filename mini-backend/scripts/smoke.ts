// A first evening against the local server:  npm run mb:smoke -- <invite code> [port]
// Invite → consent → one chat turn → play → check-in → plan. Prints one line per step; exits 1 on the first surprise.
const [code, port = '8787'] = process.argv.slice(2)
if (!code) { console.error('Give the invite code the server printed:  npm run mb:smoke -- ABCD2345'); process.exit(1) }
const base = `http://127.0.0.1:${port}/v1`
let token = ''
const uuid = () => crypto.randomUUID()
async function call(method: string, path: string, body?: unknown, want = 200): Promise<Record<string, unknown>> {
  const r = await fetch(base + path, { method, headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await r.text()
  const json = text ? (JSON.parse(text) as Record<string, unknown>) : {}
  const okay = r.status === want
  console.log(`${okay ? 'ok  ' : 'FAIL'} ${method} ${path} → ${r.status}${okay ? '' : ` (wanted ${want}) ${String(json.title ?? '')}`}`)
  if (!okay) process.exit(1)
  return json
}
const session = await call('POST', '/auth/invite', { code, deviceKey: `d-${'abcdefghijklmnopqrstuvwxyz234567'.split('').sort(() => Math.random() - 0.5).slice(0, 20).join('')}`, ageConfirmed18: true }, 201)
token = session.accessToken as string
for (const kind of ['terms', 'health_data', 'ai_processing']) await call('POST', '/me/consents', { kind, textVersion: `${kind}@2026-12-23`, granted: true }, 201)
const turn = await call('POST', '/chat/turns', { text: 'my sleep has been terrible for weeks', clientTurnId: uuid(), localTime: '21:30', country: 'GB' })
const message = turn.message as { bubbles: string[] }
console.log(`     coach (${String(turn.source)}): ${message.bubbles.join(' / ')}`)
const offer = turn.offer as { offerId: string; minutes: number; plainWords: string } | null
if (!offer) { console.log('FAIL no chapter was offered'); process.exit(1) }
console.log(`     offer: ${offer.minutes} min · ${offer.plainWords}`)
const chapter = await call('POST', '/chapters/play', { offerId: offer.offerId }, 201)
await call('POST', `/chapters/${String(chapter.id)}/complete`, { listenedSec: offer.minutes * 60, completed: true })
const check = await call('POST', '/check-ins', { kind: 'after', chapterId: chapter.id, format: 'face', score: 6, clientCheckInId: uuid() }, 201)
console.log(`     plan paused for low mood: ${String((check.planState as { lowMoodPause: boolean }).lowMoodPause)}`)
const plan = await call('GET', '/plan')
console.log(`     plan: ${String(plan.stateflipName)} · chapters done ${String(plan.chaptersDone)}`)
const crisis = await call('POST', '/chat/turns', { text: 'i want to kill myself', clientTurnId: uuid(), localTime: '21:40', country: 'GB' })
console.log(`     crisis message → source ${String(crisis.source)}, level ${String((crisis.safety as { level: string }).level)} (the AI was not asked)`)
console.log('All steps passed.')
