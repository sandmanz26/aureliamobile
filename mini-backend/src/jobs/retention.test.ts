import { describe, expect, it } from 'vitest'
import { planDeletions, planRetention, RETENTION_DAYS, scheduledFor, USER_TABLES } from './retention.js'

const NOW = new Date('2026-12-23T03:00:00Z')
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000).toISOString()

describe('retention', () => {
  it('redacts message text at 90 days and deletes the row at 180', () => {
    const actions = planRetention(
      [
        { table: 'messages', id: 'm1', createdAt: daysAgo(10), hasText: true },
        { table: 'messages', id: 'm2', createdAt: daysAgo(RETENTION_DAYS.messageText), hasText: true },
        { table: 'messages', id: 'm3', createdAt: daysAgo(RETENTION_DAYS.messageText + 1), hasText: false },
        { table: 'messages', id: 'm4', createdAt: daysAgo(RETENTION_DAYS.messagesRow), hasText: false },
      ],
      NOW,
    )
    expect(actions).toEqual([
      { table: 'messages', id: 'm2', action: 'redact_text' },
      { table: 'messages', id: 'm4', action: 'delete' },
    ])
  })

  it('drops safety-event text after 30 days but keeps the event', () => {
    expect(planRetention([{ table: 'safety_events', id: 's1', createdAt: daysAgo(31), hasText: true }], NOW)).toEqual([{ table: 'safety_events', id: 's1', action: 'redact_text' }])
    expect(planRetention([{ table: 'safety_events', id: 's2', createdAt: daysAgo(900), hasText: false }], NOW)).toEqual([])
  })

  it('deletes events, AI-call metadata, media and export links on their own clocks', () => {
    const actions = planRetention(
      [
        { table: 'events', id: 'e1', createdAt: daysAgo(181), hasText: false },
        { table: 'ai_calls', id: 'a1', createdAt: daysAgo(399), hasText: false },
        { table: 'ai_calls', id: 'a2', createdAt: daysAgo(401), hasText: false },
        { table: 'media_assets', id: 'x1', createdAt: daysAgo(200), hasText: false },
        { table: 'export_jobs', id: 'j1', createdAt: daysAgo(2), hasText: false },
      ],
      NOW,
    )
    expect(actions.map((a) => ('id' in a ? a.id : ''))).toEqual(['e1', 'a2', 'x1', 'j1'])
  })
})

describe('deletion requests', () => {
  it('schedules hard deletion within 7 days', () => {
    expect(scheduledFor(NOW).toISOString()).toBe('2026-12-30T03:00:00.000Z')
  })

  it('purges every user table, anonymises safety events and leaves a tombstone, only when due', () => {
    const ids = new Map([['usr_a', ['sev_1']]])
    const due = planDeletions([{ id: 'del_1', userId: 'usr_a', status: 'scheduled', scheduledFor: daysAgo(0) }], ids, NOW)
    expect(due[0]).toEqual({ table: 'safety_events', id: 'sev_1', action: 'anonymise' })
    expect(due.filter((a) => a.action === 'purge_user').map((a) => a.table)).toEqual([...USER_TABLES])
    expect(due.at(-2)).toEqual({ table: 'users', userId: 'usr_a', action: 'tombstone' })
    expect(due.at(-1)).toEqual({ table: 'deletion_requests', id: 'del_1', action: 'mark_done' })
    expect(planDeletions([{ id: 'del_2', userId: 'usr_b', status: 'scheduled', scheduledFor: '2026-12-29T00:00:00Z' }], ids, NOW)).toEqual([])
    expect(planDeletions([{ id: 'del_3', userId: 'usr_c', status: 'done', scheduledFor: daysAgo(3) }], ids, NOW)).toEqual([])
  })
})
