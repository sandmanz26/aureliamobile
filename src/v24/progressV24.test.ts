import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GROUP_SHOWS, NO_PLAN, builtV24, chapterLine, chatMeta, groupsV24, whenV24 } from './progressV24'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')
const NOW = 1_800_000_000_000
const chat = (id: number, goal: string | null, minAgo: number, versions: unknown[] = []) => ({ id, title: `chat ${id}`, at: NOW - minAgo * 60_000, goal, snap: { versions } })
const plan = (goal: string, name: string, n: number) => ({ goal, name, checkIns: Array.from({ length: n }, (_, i) => ({ at: i, mood: 3 })) })
const PLANS = [plan('sleep', 'Sleep better', 3), plan('calm', 'Feel calmer', 0), plan('energy', 'More energy', 1)]

describe('design 24, Progress: the rules of the chat list (J547)', () => {
  it('says what is true of a plan’s chapters, from its check-ins', () => {
    expect(chapterLine(plan('calm', 'x', 0))).toBe('Not started yet')
    expect(chapterLine(plan('energy', 'x', 1))).toBe('1 chapter done · chapter 2 is next')
    expect(chapterLine(plan('sleep', 'x', 3))).toBe('3 chapters done · chapter 4 is next')
  })
  it('lists every chat once, newest first, under its plan; plans by their newest chat; no plan last', () => {
    const chats = [chat(1, 'sleep', 300), chat(2, 'calm', 10), chat(3, null, 1), chat(4, 'sleep', 5), chat(5, 'nothing-known', 2)]
    const groups = groupsV24(chats, PLANS, null)
    expect(groups.map((g) => g.goal)).toEqual(['sleep', 'calm', null])
    expect(groups.map((g) => g.chats.map((c) => c.id))).toEqual([[4, 1], [2], [3, 5]])
    expect(groups.flatMap((g) => g.chats)).toHaveLength(chats.length)
    expect(groups[0]).toMatchObject({ name: 'Sleep better', chapters: '3 chapters done · chapter 4 is next' })
    expect(groups[2]).toMatchObject({ name: NO_PLAN, chapters: '' })
  })
  it('with a plan picked shows only that plan, even when it has no chat', () => {
    const chats = [chat(1, 'sleep', 300), chat(2, 'calm', 10)]
    expect(groupsV24(chats, PLANS, 'sleep').map((g) => [g.goal, g.chats.map((c) => c.id)])).toEqual([['sleep', [1]]])
    expect(groupsV24(chats, PLANS, 'energy')).toEqual([{ goal: 'energy', name: 'More energy', chapters: '1 chapter done · chapter 2 is next', chats: [] }])
    expect(groupsV24(chats, PLANS, 'unknown')).toEqual([])
  })
  it('says of a chat only what is its own: when, and that a session was built in it', () => {
    expect(builtV24(chat(1, 'sleep', 0))).toBe(false)
    expect(builtV24(chat(1, 'sleep', 0, [{}]))).toBe(true)
    expect(builtV24({ id: 1, title: '', at: 0, goal: null, snap: {} })).toBe(false)
    expect(chatMeta(chat(1, 'sleep', 125), false, NOW)).toBe('2 h ago')
    expect(chatMeta(chat(1, 'sleep', 125, [{}]), false, NOW)).toBe('2 h ago · Session built here')
    expect(chatMeta(chat(1, 'sleep', 125), true, NOW)).toBe('Open now')
    expect([whenV24(NOW, NOW), whenV24(NOW - 5 * 60_000, NOW), whenV24(NOW - 3 * 86_400_000, NOW)]).toEqual(['Just now', '5 min ago', '3 d ago'])
  })
  it('never puts a chapter number on a chat: chapters are a plan’s', () => {
    expect(chatMeta(chat(1, 'sleep', 5, [{}]), false, NOW)).not.toMatch(/chapter/i)
    const page = read('src/v24/ProgressV24.tsx')
    // The chapters line is rendered from the group, not from a chat.
    expect(page).toContain('{g.chapters}')
    expect(page).not.toMatch(/chapterLine\(c\b/)
  })
  it('shows a few chats a plan and a way to all of them', () => {
    expect(GROUP_SHOWS).toBe(3)
    expect(read('src/v24/ProgressV24.tsx')).toContain('g.chats.length > GROUP_SHOWS')
  })
  it('has one gold action, no review box, and nothing invented', () => {
    const page = read('src/v24/ProgressV24.tsx')
    expect(page.match(/v8-cta/g) ?? []).toHaveLength(1)
    expect(page).not.toMatch(/LookSwitchV24|data-v24-you|ImpactCardV23|\.plays\b|\.recreated\b/)
    expect(read('src/v23/ProgressHomeV23.tsx')).not.toContain('LookSwitchV24')
  })
  it('leaves design 23’s page as it was: no part of design 24 in it', () => {
    const v23 = read('src/v23/ProgressHomeV23.tsx')
    const only = v23.slice(v23.indexOf('function ProgressHomeV23Only'))
    expect(only).not.toMatch(/v24|V24/)
    expect(only).toContain('data-v23-next')
    expect(only).toContain('<ImpactCardV23')
  })
})
