// The checks every implementation of `AppData` must pass: the in-memory one (appDataContract.test.ts) and the
// Postgres one (scripts/store-check.ts, on a throwaway database). One list, so the two cannot drift apart.
// The checks build on each other and end with the nightly job removing one of the two people.

import assert from 'node:assert/strict'
import type { AppData, ChapterRow, CheckInRow, OfferRow } from './appData.js'

export interface AppDataWorld {
  data: AppData
  /** Two people who do not exist yet. */
  a: string
  b: string
}

const T0 = Date.parse('2026-12-27T20:00:00Z')
const DAY = 86_400_000
const at = (min: number) => new Date(T0 + min * 60_000).toISOString().replace('.000Z', 'Z')
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

const offer = (id: string, userId: string, n: number, practiceId: string, min: number, expiresMin: number): OfferRow => ({
  id, userId, chapterNumber: n, practiceId, minutes: 5, plainWords: 'Five slow minutes of noticing the breath.', source: 'virtual_brain', expiresAt: at(expiresMin), createdAt: at(min),
})
const chapter = (id: string, userId: string, planId: string, n: number, practiceId: string, min: number): ChapterRow => ({
  id, userId, planId, number: n, practiceId, minutes: 5, plainWords: 'Five slow minutes of noticing the breath.', source: 'virtual_brain', status: 'playing', day: '2026-12-27',
  offeredAt: at(min - 5), playedAt: at(min), listenedSec: null, createdAt: at(min),
})
const checkIn = (id: string, userId: string, chapterId: string, kind: 'before' | 'after', score: number, client: number, min: number, note: string | null = null): CheckInRow => ({
  id, userId, chapterId, kind, format: 'number', score, sleep: null, sleepScore: null, note, safety: null, clientCheckInId: uuid(client), createdAt: at(min),
})

export const APP_DATA_CONTRACT: { name: string; run: (w: AppDataWorld) => Promise<void> }[] = [
  {
    name: 'people: created, read, changed; nobody else is touched',
    async run({ data, a, b }) {
      assert.equal(await data.user(a), null)
      const ua = { id: a, cohort: 'pilot-1', timezone: 'UTC', pacing: { time: '21:30', minutes: 10 }, createdAt: at(0) }
      await data.addUser(ua, 'lookup-a')
      await data.addUser({ ...ua, id: b }, 'lookup-b')
      assert.deepEqual(await data.user(a), ua)
      await data.patchUser(a, { timezone: 'Europe/Berlin' })
      await data.patchUser(a, { pacing: { time: '22:00', minutes: 5 } })
      assert.deepEqual(await data.user(a), { ...ua, timezone: 'Europe/Berlin', pacing: { time: '22:00', minutes: 5 } })
      assert.deepEqual(await data.user(b), { ...ua, id: b })
    },
  },
  {
    name: 'plans: one row per person and plan',
    async run({ data, a, b }) {
      assert.equal(await data.plan(a, 'SF-SLP-01'), null)
      const plan = { id: 'pln_contractA001', userId: a, stateflipId: 'SF-SLP-01', createdAt: at(1) }
      await data.addPlan(plan, { family: 'sleep', brainVersion: 'b1' })
      await data.addPlan({ ...plan, id: 'pln_contractB001', userId: b }, { family: 'sleep', brainVersion: 'b1' })
      assert.deepEqual(await data.plan(a, 'SF-SLP-01'), plan)
      assert.equal(await data.plan(a, 'SF-STR-01'), null)
      assert.equal((await data.plan(b, 'SF-SLP-01'))?.id, 'pln_contractB001')
    },
  },
  {
    name: 'offers: the first save wins, an expired one is not offered, own offers only',
    async run({ data, a, b }) {
      const first = offer('off_contractA001', a, 1, 'PR-01', 2, 60)
      await data.addOffer(first)
      await data.addOffer({ ...first, minutes: 9 })
      assert.deepEqual(await data.offer(a, first.id), first)
      assert.equal(await data.offer(b, first.id), null)
      await data.addOffer(offer('off_contractA002', a, 1, 'PR-02', 3, 4))
      assert.equal((await data.latestOffer(a, 'PR-01', T0 + 10 * 60_000))?.id, first.id)
      assert.equal(await data.latestOffer(a, 'PR-02', T0 + 10 * 60_000), null)
      assert.equal(await data.latestOffer(b, 'PR-01', T0 + 10 * 60_000), null)
      await data.addOffer(offer('off_contractB001', b, 1, 'PR-01', 2, 60))
    },
  },
  {
    name: 'chapters: an offer starts one chapter once, even when two requests race; a taken number leaves the offer alone',
    async run({ data, a, b }) {
      const ch = chapter('chp_contractA001', a, 'pln_contractA001', 1, 'PR-01', 10)
      assert.equal(await data.startChapter(ch, 'off_contractA001'), true)
      assert.equal(await data.offer(a, 'off_contractA001'), null)
      assert.equal(await data.startChapter({ ...ch, id: 'chp_contractA002', number: 2 }, 'off_contractA001'), false)
      // Chapter 1 exists already: a second offer cannot make another chapter 1, and stays open.
      await data.addOffer(offer('off_contractA003', a, 1, 'PR-03', 11, 600))
      assert.equal(await data.startChapter({ ...ch, id: 'chp_contractA003' }, 'off_contractA003'), false)
      assert.equal((await data.offer(a, 'off_contractA003'))?.id, 'off_contractA003')
      assert.deepEqual(await data.chapter(a, ch.id), ch)
      assert.equal(await data.chapter(b, ch.id), null)
      await data.patchChapter(a, ch.id, { status: 'played', listenedSec: 290 })
      assert.deepEqual(await data.chapter(a, ch.id), { ...ch, status: 'played', listenedSec: 290 })
      await data.patchChapter(b, ch.id, { status: 'skipped' })
      assert.equal((await data.chapter(a, ch.id))?.status, 'played')
      assert.equal(await data.startChapter(chapter('chp_contractB001', b, 'pln_contractB001', 1, 'PR-01', 12), 'off_contractB001'), true)
      assert.equal(await data.chaptersStartedBetween(T0, T0 + 11 * 60_000), 1)
      assert.equal(await data.chaptersStartedBetween(T0, T0 + 60 * 60_000), 2)
    },
  },
  {
    name: 'check-ins: stored once per client id, the note readable again, a flagged one keeps no note',
    async run({ data, a, b }) {
      const before = checkIn('chk_contractA001', a, 'chp_contractA001', 'before', 3, 1, 9)
      const after = checkIn('chk_contractA002', a, 'chp_contractA001', 'after', 6, 2, 20, 'slept a little easier after it')
      assert.equal(await data.addCheckIn(before), true)
      assert.equal(await data.addCheckIn(after), true)
      assert.equal(await data.addCheckIn({ ...after, id: 'chk_contractA009', score: 9 }), false)
      assert.deepEqual(await data.checkInByClientId(a, uuid(2)), after)
      assert.deepEqual(await data.checkInBefore(a, 'chp_contractA001'), before)
      assert.equal(await data.checkInByClientId(b, uuid(2)), null)
      const flagged: CheckInRow = { ...checkIn('chk_contractA003', a, 'chp_contractA001', 'after', 1, 3, 21), safety: 'care' }
      assert.equal(await data.addCheckIn(flagged), true)
      assert.deepEqual(await data.checkInByClientId(a, uuid(3)), flagged)
      const morning: CheckInRow = { id: 'chk_contractA004', userId: a, chapterId: 'chp_contractA001', kind: 'morning', format: null, score: null, sleep: { latency: '15_30', wakings: 1, hours: 7.5, energy: 4 }, sleepScore: 81, note: null, safety: null, clientCheckInId: uuid(4), createdAt: at(600) }
      assert.equal(await data.addCheckIn(morning), true)
      assert.deepEqual(await data.checkInByClientId(a, uuid(4)), morning)
      assert.equal(await data.addCheckIn(checkIn('chk_contractB001', b, 'chp_contractB001', 'after', 5, 2, 22, 'mine')), true)
    },
  },
  {
    name: 'media jobs: found by id and by the key that makes a repeat harmless',
    async run({ data, a, b }) {
      const job = { id: 'med_contractA001', userId: a, chapterId: 'chp_contractA001', kinds: ['narration', 'music'], maxCostUsd: 0.5, status: 'failed' as const, errorCode: 'media_disabled', idempotencyKey: uuid(50), createdAt: at(12), finishedAt: at(12) }
      assert.equal(await data.mediaJobByKey(a, uuid(50)), null)
      await data.addMediaJob(job)
      assert.deepEqual(await data.mediaJobByKey(a, uuid(50)), job)
      assert.deepEqual(await data.mediaJob(a, job.id), job)
      assert.equal(await data.mediaJob(b, job.id), null)
    },
  },
  {
    name: 'rights: an export job, one open deletion request, and an export that holds this person only, in words',
    async run({ data, a, b }) {
      const exp = { id: 'exp_contractA001', userId: a, status: 'queued' as const, requestedAt: at(30) }
      await data.addExportJob(exp)
      assert.deepEqual(await data.exportJob(a, exp.id), exp)
      assert.equal(await data.exportJob(b, exp.id), null)
      assert.equal(await data.openDeletion(a), null)
      const del = { id: 'del_contractA001', userId: a, status: 'received' as const, requestedAt: at(40), scheduledFor: at(40 + 7 * 1440) }
      await data.addDeletion(del)
      assert.deepEqual(await data.openDeletion(a), del)
      assert.equal(await data.openDeletion(b), null)
      const out = await data.exportOf(a)
      assert.equal(out.user?.id, a)
      assert.deepEqual([out.plans.length, out.offers.length, out.chapters.length, out.checkIns.length, out.mediaJobs.length, out.exportJobs.length, out.deletionRequests.length], [1, 2, 1, 4, 1, 1, 1])
      assert.ok(out.checkIns.some((c) => c.note === 'slept a little easier after it'))
      const json = JSON.stringify(out)
      assert.ok(!json.includes(b) && !json.includes('enc1.') && !json.includes('lookup-a'))
    },
  },
  {
    name: 'the review queue: one item per thing reviewed, filtered, resolved',
    async run({ data }) {
      const item = { id: 'rev_contract0001', kind: 'safety_event' as const, refId: 'sev_contract0001', severity: 'high' as const, status: 'open' as const, summary: 'A crisis message in chat; patterns: pattern-1.', createdAt: at(5), dueBy: at(5 + 1440), resolvedAt: null }
      assert.equal(await data.raiseReview(item), true)
      assert.equal(await data.raiseReview({ ...item, id: 'rev_contract0002' }), false)
      assert.equal(await data.raiseReview({ ...item, id: 'rev_contract0003', refId: 'sev_contract0002', severity: 'medium' }), true)
      assert.deepEqual(await data.reviews(), [item, { ...item, id: 'rev_contract0003', refId: 'sev_contract0002', severity: 'medium' }])
      await data.resolveReview(item.id, 'escalated', at(50))
      assert.deepEqual(await data.review(item.id), { ...item, status: 'escalated', resolvedAt: at(50) })
      assert.deepEqual((await data.reviews({ status: 'open' })).map((r) => r.id), ['rev_contract0003'])
      assert.equal(await data.review('rev_contract0404'), null)
    },
  },
  {
    name: 'the nightly job: before the date nothing goes; after it the person is gone from every table and the other person is whole',
    async run({ data, a, b }) {
      const erased: string[] = []
      const early = await data.runRetention(T0 + DAY / 2, async (id) => void erased.push(id))
      assert.equal(early.accountsDeleted, 0)
      assert.equal((await data.user(a))?.id, a)
      const late = await data.runRetention(T0 + 8 * DAY, async (id) => void erased.push(id))
      assert.deepEqual([late.accountsDeleted, late.leftBehind], [1, 0])
      assert.deepEqual(erased, [a])
      assert.equal(await data.user(a), null)
      assert.equal(await data.openDeletion(a), null)
      const gone = await data.exportOf(a)
      assert.deepEqual([gone.user, gone.plans.length, gone.offers.length, gone.chapters.length, gone.checkIns.length, gone.mediaJobs.length, gone.exportJobs.length], [null, 0, 0, 0, 0, 0, 0])
      const kept = await data.exportOf(b)
      assert.deepEqual([kept.user?.id, kept.plans.length, kept.chapters.length, kept.checkIns.length], [b, 1, 1, 1])
      // A second run finds nothing more to do.
      assert.equal((await data.runRetention(T0 + 8 * DAY + 60_000, async (id) => void erased.push(id))).accountsDeleted, 0)
    },
  },
]

/** Runs every check in order (they build on each other) and returns the names that passed. */
export async function runAppDataContract(w: AppDataWorld): Promise<string[]> {
  const passed: string[] = []
  for (const c of APP_DATA_CONTRACT) {
    try {
      await c.run(w)
    } catch (e) {
      throw new Error(`app data contract failed at "${c.name}": ${e instanceof Error ? e.message : String(e)}`)
    }
    passed.push(c.name)
  }
  return passed
}
