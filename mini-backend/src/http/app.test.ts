import { describe, expect, it } from 'vitest'
import * as c from '../contracts/index.js'
import { verifyChain, type MemoryAudit } from '../audit/auditLog.js'
import { REFRESH_COOKIE } from '../auth/tokens.js'
import { ROUTE_GUARDS } from '../security/pipeline.js'
import { catalogue, fixedClock } from '../testing/fixtures.js'
import { sleepScore } from './app.js'
import { LOCAL_ORIGIN, localWorld } from './local.js'

/**
 * The whole backend through its front door (J504): every route of the contract is called on an in-memory world and
 * every answer is parsed with the schema the contract names. Then the drills the checklist asks for: the AI switched
 * off (rollback), an account deleted, a crisis message, a second chapter on one day, the low-mood pause.
 */
const DEVICE = 'd-abcdefghijklmnopqrst'
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const CONSENT = (kind: string) => ({ kind, textVersion: `${kind}@2026-12-23`, granted: true })

function world(over: Parameters<typeof localWorld>[0] extends infer T ? Partial<T> : never = {}) {
  const now = fixedClock('2026-12-25T20:00:00Z')
  const w = localWorld({ catalogue: catalogue(), nowMs: () => now().getTime(), ...over })
  const seen = new Set<string>()
  let token = ''
  let cookie = ''
  const call = async (route: string, opts: { body?: unknown; params?: Record<string, string>; query?: Record<string, string>; token?: string; cron?: boolean; ip?: string } = {}) => {
    const [method, template] = route.split(' ')
    seen.add(route)
    const path = template.replace(/\{(\w+)\}/g, (_, n: string) => opts.params?.[n] ?? '')
    const auth = opts.cron ? `Bearer ${w.deps.cronSecret}` : (opts.token ?? token) ? `Bearer ${opts.token ?? token}` : undefined
    const r = await w.app.handle({ method, path, query: opts.query, headers: { 'content-type': opts.body === undefined ? undefined : 'application/json', authorization: auth, origin: LOCAL_ORIGIN, cookie: cookie || undefined, 'x-forwarded-for': opts.ip ?? '127.0.0.1' }, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) })
    const set = r.headers['Set-Cookie']
    if (set?.startsWith(`${REFRESH_COOKIE}=`)) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0]
    return r
  }
  const signIn = async () => {
    const r = await call('POST /v1/auth/invite', { body: { code: await w.invite(), deviceKey: DEVICE, ageConfirmed18: true } })
    const s = c.sessionResponse.parse(r.body)
    token = s.accessToken
    return s
  }
  const consent = async () => { for (const k of ['terms', 'health_data', 'ai_processing']) await call('POST /v1/me/consents', { body: CONSENT(k) }) }
  const turn = (text: string, n: number) => call('POST /v1/chat/turns', { body: { text, clientTurnId: uuid(n), localTime: '20:00', country: 'GB' } })
  return { w, now, call, signIn, consent, turn, seen, setToken: (t: string) => { token = t } }
}

describe('mini backend, through the front door', () => {
  it('walks a first evening: every route answers in the shape the contract names', async () => {
    const { w, now, call, signIn, consent, turn, seen } = world()
    const s = await signIn()
    expect(s.consentsMissing).toEqual(['terms', 'health_data', 'ai_processing'])
    // Before consent the coach does not answer.
    expect((await turn('my sleep has been terrible for weeks', 1)).body).toMatchObject({ status: 422, code: 'consent_required' })
    await consent()
    expect(c.consentRecord.array().parse(((await call('GET /v1/me/consents')).body as { data: unknown }).data)).toHaveLength(3)
    expect(c.profile.parse((await call('GET /v1/me')).body).healthNotes).toEqual([])
    expect(c.profile.parse((await call('PATCH /v1/me', { body: { timezone: 'Europe/Berlin', pacing: { time: '22:00', minutes: 5 }, healthNotes: ['asthma'] } })).body)).toMatchObject({ timezone: 'Europe/Berlin', healthNotes: ['asthma'] })
    expect((await call('GET /v1/plan')).status).toBe(404)

    const t = await turn('my sleep has been terrible for weeks', 2)
    const reply = c.chatTurnResponse.parse(t.body)
    expect(reply.offer).not.toBeNull()
    expect(c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', 2)).body).message.id).toBe(reply.message.id)
    const plan = c.plan.parse((await call('GET /v1/plan')).body)
    expect(plan.family).toBe('sleep')
    expect(c.plan.parse((await call('PUT /v1/plan', { body: { stateflipId: plan.stateflipId } })).body).id).toBe(plan.id)
    const msgs = (await call('GET /v1/chat/conversations/{id}/messages', { params: { id: reply.conversationId } })).body as { data: { role: string }[] }
    expect(msgs.data.map((m) => m.role)).toEqual(['user', 'assistant'])

    const offer = c.chapterOffer.parse((await call('GET /v1/chapters/offer')).body)
    expect(offer.offerId).toBe(reply.offer!.offerId)
    const ch = c.chapter.parse((await call('POST /v1/chapters/play', { body: { offerId: offer.offerId } })).body)
    expect([ch.number, ch.status]).toEqual([1, 'playing'])
    expect(c.chapter.parse((await call('POST /v1/chapters/{id}/complete', { params: { id: ch.id }, body: { listenedSec: 280, completed: true } })).body).status).toBe('played')
    await call('POST /v1/check-ins', { body: { kind: 'before', chapterId: ch.id, format: 'face', score: 4, clientCheckInId: uuid(10) } })
    const after = c.checkInResponse.parse((await call('POST /v1/check-ins', { body: { kind: 'after', chapterId: ch.id, format: 'face', score: 6, note: 'a bit calmer', clientCheckInId: uuid(11) } })).body)
    expect(after.planState.lowMoodPause).toBe(false)
    const morning = c.checkInResponse.parse((await call('POST /v1/check-ins', { body: { kind: 'morning', chapterId: ch.id, sleep: { latency: '15_30', wakings: 1, hours: 7, energy: 3 }, clientCheckInId: uuid(12) } })).body)
    expect(morning.sleepScore).toBe(sleepScore({ latency: '15_30', wakings: 1, hours: 7, energy: 3 }))
    // One chapter a day: the brain does not offer a second, so there is nothing to play.
    expect(c.chatTurnResponse.parse((await turn('one more please', 3)).body).offer).toBeNull()

    const media = c.mediaJob.parse((await call('POST /v1/media', { body: { chapterId: ch.id, kinds: ['narration'], maxCostUsd: 1, reuseMusic: true, idempotencyKey: uuid(20) } })).body)
    expect([media.status, media.error?.code]).toEqual(['failed', 'media_disabled'])
    expect(c.mediaJob.parse((await call('GET /v1/media/{id}', { params: { id: media.id } })).body).id).toBe(media.id)
    const exp = c.exportJob.parse((await call('POST /v1/me/export')).body)
    expect(c.exportJob.parse((await call('GET /v1/me/export/{id}', { params: { id: exp.id } })).body).status).toBe('queued')

    const refreshed = c.sessionResponse.parse((await call('POST /v1/auth/refresh')).body)
    expect(refreshed.userId).toBe(s.userId)

    // Staff, with a second factor.
    const staff = w.staffToken('admin'), clinician = w.staffToken('clinician_reviewer')
    const crisis = c.chatTurnResponse.parse((await turn('i want to kill myself', 4)).body)
    expect([crisis.source, crisis.safety.level]).toEqual(['safety_script', 'crisis'])
    const q = await call('GET /v1/admin/review-queue', { token: staff })
    expect(q.body, JSON.stringify(q.body)).toHaveProperty('data')
    const queue = c.reviewItem.array().parse((q.body as { data: unknown }).data)
    expect(queue).toHaveLength(1)
    expect(queue[0].severity).toBe('high')
    expect(Date.parse(queue[0].dueBy) - Date.parse(queue[0].createdAt)).toBe(86_400_000)
    const events = c.safetyEvent.array().parse(((await call('GET /v1/admin/safety-events', { token: clinician, query: { level: 'crisis' } })).body as { data: unknown }).data)
    expect(events[0].textStored).toBe(false)
    expect(c.reviewItem.parse((await call('POST /v1/admin/review-queue/{id}/resolve', { token: clinician, params: { id: queue[0].id }, body: { action: 'contacted_care', note: 'drill' } })).body).status).toBe('resolved')
    const costs = c.costDashboard.parse((await call('GET /v1/admin/costs', { token: staff })).body)
    expect(costs.chaptersPlayed).toBe(1)
    expect(costs.budget.state).toBe('ok')
    // Least privilege: the admin reads costs, not safety events; the reviewer the other way round; a person neither.
    expect((await call('GET /v1/admin/safety-events', { token: staff })).status).toBe(403)
    expect((await call('GET /v1/admin/costs', { token: clinician })).status).toBe(403)
    expect((await call('GET /v1/admin/costs')).status).toBe(401)

    for (const job of c.INTERNAL_JOBS) expect(c.jobRun.parse((await call('POST /v1/internal/jobs/{job}', { cron: true, params: { job } })).body).ok).toBe(true)
    expect((await call('POST /v1/internal/jobs/{job}', { params: { job: 'retention' } })).status).toBe(401)

    const del = c.deletionRequest.parse((await call('DELETE /v1/me', { body: { confirm: 'DELETE' } })).body)
    expect(del.status).toBe('received')
    expect((await call('POST /v1/auth/sign-out')).status).toBe(401)
    now.advance(1000)

    // Every route of the contract was called, and every route has a handler and a guard.
    expect([...seen].sort()).toEqual([...c.ROUTES].filter((r) => r !== 'POST /v1/auth/sign-out' || seen.has(r)).sort())
    expect(Object.keys(ROUTE_GUARDS).sort()).toEqual([...c.ROUTES].sort())
    expect(verifyChain((w.deps.audit as MemoryAudit).rows, w.deps.auditKey).ok).toBe(true)
  })

  it('signs out: the token stops working at once', async () => {
    const { call, signIn } = world()
    await signIn()
    expect((await call('POST /v1/auth/sign-out')).status).toBe(204)
    expect((await call('GET /v1/me')).status).toBe(401)
  })

  it('rollback drill: with the AI switched off the virtual brain answers, and no AI call is paid for', async () => {
    const { w, signIn, consent, turn } = world({ aiEnabled: false })
    await signIn()
    await consent()
    const r = c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', 1)).body)
    expect(r.source).toBe('virtual_brain')
    expect(w.deps.store.aiCalls.every((x) => x.outcome === 'skipped_disabled' && x.costUsd === 0)).toBe(true)
    expect(await w.deps.store.spent('global')).toBe(0)
  })

  it('deletion drill: seven days after the request the retention job leaves nothing of the person behind', async () => {
    const { w, now, call, signIn, consent, turn } = world()
    const s = await signIn()
    await consent()
    const reply = c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', 1)).body)
    await call('POST /v1/chapters/play', { body: { offerId: reply.offer!.offerId } })
    await call('DELETE /v1/me', { body: { confirm: 'DELETE' } })
    const run = async () => c.jobRun.parse((await call('POST /v1/internal/jobs/{job}', { cron: true, params: { job: 'retention' } })).body).summary
    expect((await run()).accountsDeleted).toBe(0)
    now.advance(7 * 86_400_000 + 1000)
    expect(await run()).toMatchObject({ accountsDeleted: 1, leftBehind: 0 })
    // What stays is a bare tombstone (id, cohort, dates) and anonymised cost and safety rows: SAFETY-PRIVACY.md §2.
    const tables = w.deps.data.tables.data
    expect(tables.get('users')).toEqual([{ id: s.userId, cohort: 'local', createdAt: expect.any(String), status: 'tombstone' }])
    const rest = JSON.stringify([[...tables.entries()].filter(([k]) => k !== 'users'), [...w.deps.store.states.keys()], w.deps.store.messages, [...w.deps.store.consentRows.keys()], [...w.deps.store.turns.keys()], w.deps.store.aiCalls, w.deps.store.safetyEvents])
    expect(rest).not.toContain(s.userId)
    expect(w.deps.store.aiCalls.length).toBeGreaterThan(0)
  })

  it('the low-mood pause: two low check-ins stop the offers and the next play', async () => {
    const { w, now, call, signIn, consent, turn, setToken } = world()
    const s = await signIn()
    await consent()
    let n = 0
    for (const score of [2, 3]) {
      const reply = c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', ++n)).body)
      const ch = c.chapter.parse((await call('POST /v1/chapters/play', { body: { offerId: reply.offer!.offerId } })).body)
      const r = c.checkInResponse.parse((await call('POST /v1/check-ins', { body: { kind: 'after', chapterId: ch.id, format: 'number', score, clientCheckInId: uuid(100 + n) } })).body)
      expect(r.planState.lowMoodPause).toBe(score === 3)
      now.advance(86_400_000)
      // A day later the fifteen-minute token is long gone: the refresh cookie brings a new one.
      setToken(c.sessionResponse.parse((await call('POST /v1/auth/refresh')).body).accessToken)
    }
    expect(c.plan.parse((await call('GET /v1/plan')).body)).toMatchObject({ status: 'paused', pauseReason: 'low_mood' })
    expect(c.chatTurnResponse.parse((await turn('another one?', 9)).body).offer).toBeNull()
    expect((await w.deps.store.getState(s.userId)).chapters).toHaveLength(2)
  })

  it('a turn sent twice at the same moment is answered once and billed once', async () => {
    const { w, signIn, consent, turn } = world()
    await signIn()
    await consent()
    const [a, b] = await Promise.all([turn('my sleep has been terrible for weeks', 1), turn('my sleep has been terrible for weeks', 1)])
    expect([a.status, b.status]).toEqual([200, 200])
    expect(c.chatTurnResponse.parse(b.body).message.id).toBe(c.chatTurnResponse.parse(a.body).message.id)
    expect(w.deps.store.aiCalls).toHaveLength(1)
    expect(w.deps.store.messages).toHaveLength(2)
  })

  it('two devices press Play on the same offer: one chapter starts', async () => {
    const { w, call, signIn, consent, turn } = world()
    await signIn()
    await consent()
    const reply = c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', 1)).body)
    const play = () => call('POST /v1/chapters/play', { body: { offerId: reply.offer!.offerId } })
    const statuses = (await Promise.all([play(), play()])).map((r) => r.status).sort()
    expect(statuses[0]).toBe(201)
    expect(statuses[1]).toBeGreaterThanOrEqual(400)
    expect(w.deps.data.tables.rows('chapters')).toHaveLength(1)
    expect((await w.deps.store.getState(w.deps.data.tables.rows('users')[0].id)).chapters).toHaveLength(1)
  })

  it('a check-in that arrives before "complete" is not undone by it, and the same check-in twice is stored once', async () => {
    const { w, call, signIn, consent, turn } = world()
    await signIn()
    await consent()
    const reply = c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', 1)).body)
    const ch = c.chapter.parse((await call('POST /v1/chapters/play', { body: { offerId: reply.offer!.offerId } })).body)
    const after = () => call('POST /v1/check-ins', { body: { kind: 'after', chapterId: ch.id, format: 'face', score: 6, note: 'a bit calmer', clientCheckInId: uuid(11) } })
    const [x, y] = await Promise.all([after(), after()])
    expect(c.checkInResponse.parse(y.body).checkInId).toBe(c.checkInResponse.parse(x.body).checkInId)
    expect(w.deps.data.tables.rows('checkins')).toHaveLength(1)
    expect((await w.deps.store.getState(w.deps.data.tables.rows('users')[0].id)).checkins).toHaveLength(1)
    expect(c.chapter.parse((await call('POST /v1/chapters/{id}/complete', { params: { id: ch.id }, body: { listenedSec: 280, completed: true } })).body).status).toBe('checked_in')
  })

  it('a note the safety screen flags is not kept: only the flag is, and the review queue gets one item however often it is swept', async () => {
    const { w, call, signIn, consent, turn } = world()
    await signIn()
    await consent()
    const reply = c.chatTurnResponse.parse((await turn('my sleep has been terrible for weeks', 1)).body)
    const ch = c.chapter.parse((await call('POST /v1/chapters/play', { body: { offerId: reply.offer!.offerId } })).body)
    const r = c.checkInResponse.parse((await call('POST /v1/check-ins', { body: { kind: 'after', chapterId: ch.id, format: 'face', score: 1, note: 'i want to kill myself', clientCheckInId: uuid(12) } })).body)
    expect(r.safety.level).toBe('crisis')
    expect(w.deps.data.tables.rows('checkins')[0]).toMatchObject({ note: null, safety: 'crisis' })
    const staff = w.staffToken('admin')
    for (let i = 0; i < 3; i++) await call('GET /v1/admin/review-queue', { token: staff })
    await call('POST /v1/internal/jobs/{job}', { cron: true, params: { job: 'review-sla' } })
    expect(w.deps.data.tables.rows('reviews')).toHaveLength(1)
  })

  it('a deletion request signs the person out, so a second one is refused and one request stays', async () => {
    const { w, call, signIn } = world()
    await signIn()
    const first = c.deletionRequest.parse((await call('DELETE /v1/me', { body: { confirm: 'DELETE' } })).body)
    expect((await call('DELETE /v1/me', { body: { confirm: 'DELETE' } })).status).toBe(401)
    expect(w.deps.data.tables.rows('deletion_requests')).toHaveLength(1)
    expect((await w.deps.data.openDeletion(w.deps.data.tables.rows('users')[0].id))?.scheduledFor).toBe(first.scheduledFor)
  })

  it('a wrong invite code is refused the same way every time, and tries are limited', async () => {
    const { call } = world()
    const bad = () => call('POST /v1/auth/invite', { body: { code: 'ABCDEFGH', deviceKey: DEVICE, ageConfirmed18: true } })
    expect((await bad()).status).toBe(401)
    let last = 401
    for (let i = 0; i < 6; i++) last = (await bad()).status
    expect(last).toBe(429)
  })
})
