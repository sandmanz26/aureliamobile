import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LIST_SHOWS, NO_PLAN, builtV24, chatLine, listV24, pickerOrder, planState, whenV24 } from './progressV24'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')
const NOW = 1_800_000_000_000
const chat = (id: number, goal: string | null, minAgo: number, versions: unknown[] = [], title?: string) => ({ id, title: `chat ${id}`, at: NOW - minAgo * 60_000, goal, snap: { versions, draft: title === undefined ? undefined : { title } } })
const plan = (goal: string, name: string, n: number) => ({ goal, name, checkIns: Array.from({ length: n }, (_, i) => ({ at: i, mood: 3 })) })
const PLANS = [plan('sleep', 'Sleep better', 3), plan('calm', 'Feel calmer', 0), plan('energy', 'More energy', 1)]

describe('design 24, Progress: the rules of the chat list (J547)', () => {
  it('says where a plan stands, from its check-ins', () => {
    expect([planState(plan('calm', 'x', 0)), planState(plan('energy', 'x', 1)), planState(plan('sleep', 'x', 3))]).toEqual(['not started', 'chapter 2 next', 'chapter 4 next'])
  })
  it('puts on a chat its plan and where the plan stands, and its own session; never a chapter of its own', () => {
    expect(chatLine(chat(1, 'sleep', 5), PLANS, false)).toBe('Sleep better · chapter 4 next')
    expect(chatLine(chat(2, 'calm', 5), PLANS, false)).toBe('Feel calmer · not started')
    expect(chatLine(chat(3, null, 5), PLANS, false)).toBe(NO_PLAN)
    expect(chatLine(chat(4, 'unknown', 5), PLANS, false)).toBe(NO_PLAN)
    expect(chatLine(chat(5, 'sleep', 5, [{}], 'Deep Sleep Descent'), PLANS, false)).toBe('Sleep better · chapter 4 next · Session: Deep Sleep Descent')
    // With a plan picked every card would name the same plan: it is left out, the session stays.
    expect(chatLine(chat(5, 'sleep', 5, [{}], 'Deep Sleep Descent'), PLANS, true)).toBe('Session: Deep Sleep Descent')
    expect(chatLine(chat(1, 'sleep', 5), PLANS, true)).toBe('')
  })
  it('names a built session only when the chat holds a cut', () => {
    expect(builtV24(chat(1, 'sleep', 0, [], 'A name'))).toBeNull()
    expect(builtV24(chat(1, 'sleep', 0, [{}], 'A name'))).toBe('Session: A name')
    expect(builtV24(chat(1, 'sleep', 0, [{}], ' '))).toBe('Session built here')
    expect(builtV24({ id: 1, title: '', at: 0, goal: null, snap: {} })).toBeNull()
  })
  it('lists every chat once, newest first; with a plan picked, that plan’s', () => {
    const chats = [chat(1, 'sleep', 300), chat(2, 'calm', 10), chat(3, null, 1), chat(4, 'sleep', 5)]
    expect(listV24(chats, null).map((c) => c.id)).toEqual([3, 4, 2, 1])
    expect(listV24(chats, 'sleep').map((c) => c.id)).toEqual([4, 1])
    expect(listV24(chats, 'energy')).toEqual([])
    expect(LIST_SHOWS).toBe(6)
  })
  it('orders the picker by one rule: the plan the person is on, then by latest chat, then the rest', () => {
    const chats = [chat(1, 'sleep', 300), chat(2, 'calm', 10), chat(3, 'energy', 100)]
    expect(pickerOrder(PLANS, chats, 'sleep').map((p) => p.goal)).toEqual(['sleep', 'calm', 'energy'])
    expect(pickerOrder(PLANS, chats, 'energy').map((p) => p.goal)).toEqual(['energy', 'calm', 'sleep'])
    expect(pickerOrder(PLANS, [], null).map((p) => p.goal)).toEqual(['sleep', 'calm', 'energy'])
  })
  it('says when in plain words', () => {
    expect([whenV24(NOW, NOW), whenV24(NOW - 5 * 60_000, NOW), whenV24(NOW - 125 * 60_000, NOW), whenV24(NOW - 3 * 86_400_000, NOW)]).toEqual(['Just now', '5 min ago', '2 h ago', '3 d ago'])
  })
  it('keeps gold for the one action, and shows nothing invented', () => {
    const page = read('src/v24/ProgressV24.tsx')
    // Two in the file, never together: Play on the next chapter, or "Start a chat" when there is no plan.
    expect(page.match(/v8-cta/g) ?? []).toHaveLength(2)
    expect(page).toMatch(/\{shown \? \(\s*<NextRowV24[\s\S]*?\) : \(\s*<Link to="\/chat" data-v24-start=""/)
    expect(page).not.toMatch(/gold-|amber-|LookSwitchV24|ImpactCardV23|HelpRowV24|\.plays\b|\.recreated\b/)
    expect(page).toContain('<LineV23 p={p} height={64} caption="sr-only" ink />')
    expect(read('src/v24/ChatRowV24.tsx')).not.toMatch(/gold-|v8-cta/)
    expect(read('src/v24/ProgressToolsV24.tsx')).not.toMatch(/gold-|v8-cta/)
  })
  it('uses one chat row and one New chat on Progress and on the Chats page', () => {
    for (const f of ['src/v24/ProgressV24.tsx', 'src/v24/ChatsPageV24.tsx']) expect(read(f), f).toContain('<ChatRowV24 ')
    expect(read('src/v24/ChatsPageV24.tsx')).toContain('<NewChatV24 />')
    expect(read('src/pages/WellnessPage.tsx')).toContain('<ProgressToolsV24 />')
  })
  it('leaves design 23’s page as it was: no part of design 24 in it', () => {
    const v23 = read('src/v23/ProgressHomeV23.tsx')
    const only = v23.slice(v23.indexOf('function ProgressHomeV23Only'))
    expect(only).not.toMatch(/v24|V24|\bink\b/)
    expect(only).toContain('data-v23-next')
    expect(only).toContain('<ImpactCardV23')
    expect(only).toContain('<LineV23 p={p} />')
  })
})
