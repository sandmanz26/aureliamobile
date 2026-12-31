// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { ChatSessionProvider } from '../chat/ChatSessionContext'
import ProgressHomeV23 from '../v23/ProgressHomeV23'
import { ChatPlanLineV24 } from './ChatPlanLineV24'
import ChatsPageV24 from './ChatsPageV24'
import { ProgressToolsV24 } from './ProgressToolsV24'

const NOW = Date.now()
const msgs = (text: string, at: number) => [{ id: 1, from: 'user', text, at }, { id: 2, from: 'aurelia', text: `About “${text}”: noted.`, at }]
const kept = (id: number, text: string, goal: string | null, minAgo: number, built?: string) => ({ id, title: text, at: NOW - minAgo * 60_000, goal, snap: { messages: msgs(text, NOW - minAgo * 60_000), publishedVersionId: null, applied: [], deck: [], sessionSlug: null, draft: { title: built ?? 'Draft', slug: 'deep-sleep' }, versions: built ? [{ id: 'v1', label: 'v1', change: text, at: 1, slug: 'deep-sleep' }] : [], currentVersionId: null, nextId: 3, nextVersionNo: 1 } })
const journey = (goal: string, name: string, moods: number[]) => ({ goal, name, slug: 'deep-sleep', href: '/play/deep-sleep?v=1', checkIns: moods.map((mood, i) => ({ at: NOW - (moods.length - i) * 86_400_000, mood })) })

const Where = () => <p data-testid="where">{useLocation().pathname + useLocation().search}</p>
const seen: string[] = []
function show(version: number, at = '/wellness') {
  localStorage.setItem('aurelia.ui.version', String(version))
  seen.length = 0
  return render(
    <AudioPlayerProvider>
      <ChatSessionProvider>
        <MemoryRouter initialEntries={[at]}>
          <Routes>
            <Route path="/wellness" element={<><ProgressToolsV24 /><ProgressHomeV23 onOpen={(v) => seen.push(v)} /></>} />
            <Route path="/chats" element={<ChatsPageV24 />} />
            <Route path="/chat" element={<><ChatPlanLineV24 /><Where /></>} />
            <Route path="*" element={<Where />} />
          </Routes>
        </MemoryRouter>
      </ChatSessionProvider>
    </AudioPlayerProvider>,
  )
}
const q = (s: string) => document.querySelector(s)
const all = (s: string) => [...document.querySelectorAll(s)]
const cards = () => all('[data-v24-chat-card]').map((e) => [e.querySelector('[data-v24-chat-title]')?.textContent, e.querySelector('[data-v24-chat-line]')?.textContent ?? ''])
/** Open the plan sheet and choose a row (null is All plans); `choose: false` leaves it open. */
function pickPlan(goal: string | null, choose = true) {
  fireEvent.click(q('[data-v24-plan-control]')!)
  if (choose) fireEvent.click(q(`[data-v24-plan-row="${goal ?? 'all'}"]`)!)
}
const three = () => {
  localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [2, 3, 4])))
  localStorage.setItem('aurelia.v24.plans', JSON.stringify([journey('calm', 'Feel calmer', [3])]))
  localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 6, open: null, chats: [kept(1, 'I can’t sleep well.', 'sleep', 600, 'Deep Sleep Descent'), kept(2, 'I’m stressed.', 'calm', 30), kept(3, 'Just saying hello', null, 5), kept(4, 'Awake at night again', 'sleep', 90), kept(5, 'I have no energy', 'energy', 200)] }))
}

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('design 24, Progress as the plan and the chats (J547)', () => {
  it('a new person: one sentence and one action, said once; nothing that means nothing yet; help in reach', () => {
    show(24)
    expect(q('[data-v23-sentence]')?.textContent).toBe('It starts with one chat.')
    expect(q('[data-v24-start]')?.getAttribute('href')).toBe('/chat')
    for (const gone of ['[data-v24-chatlist]', '[data-v24-chats-empty]', '[data-v24-plan-control]', '[data-v24-chat-new]', '[data-v23-row="Analytics"]', '[data-v24-row-others]', '[data-v24-look-switch]', '[data-v24-summary-label]']) expect(q(gone), gone).toBeNull()
    expect(q('[data-v23-row="Connect"]')).toBeTruthy()
    expect(q('[data-v24-help="progress"]')?.getAttribute('href')).toBe('/help-now')
  })
  it('lists every chat, newest first, each with its plan, where the plan stands, and its own session', () => {
    three()
    show(24)
    expect(cards()).toEqual([
      ['Just saying hello', 'No plan yet'],
      ['I’m stressed.', 'Feel calmer · chapter 2 next'],
      ['Awake at night again', 'Sleep better · chapter 4 next'],
      ['I have no energy', 'More energy · not started'],
      ['I can’t sleep well.', 'Sleep better · chapter 4 next · Session: Deep Sleep Descent'],
    ])
    // The summary says which plan and why this one.
    expect(q('[data-v24-summary-label]')?.textContent).toBe('The plan you are on · Sleep better')
    expect(q('[data-v24-play]')?.getAttribute('aria-label')).toBe('Play chapter 4')
    // One control, no strip of tabs; its sheet lists every plan with where it stands, its chats and the one the person is on.
    expect(q('[data-v24-plan-control]')?.textContent).toBe('All plans')
    expect(q('[role="tablist"], [data-v24-plan-tab]')).toBeNull()
    expect(q('[data-v24-chats-head]')?.textContent).toBe('Your chats · 5')
    expect(q('[data-v24-see-all]')).toBeNull()
    pickPlan(null, false)
    expect(q('[role="dialog"][aria-modal="true"]')?.getAttribute('aria-labelledby')).toBeTruthy()
    expect(all('[data-v24-plan-row]').map((e) => e.textContent)).toEqual(['All plans5 chats', 'Sleep betterchapter 4 next · 2 chats · the plan you are on', 'Feel calmerchapter 2 next · 1 chat', 'More energynot started · 1 chat'])
    expect(q('[data-v24-plan-row="all"]')?.getAttribute('aria-current')).toBe('true')
    expect(document.activeElement).toBe(q('[data-v24-plan-row="all"]'))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(q('[data-v24-plan-sheet]')).toBeNull()
    expect(document.activeElement).toBe(q('[data-v24-plan-control]'))
  })
  it('picking a plan shows it without making it the plan the person is on; playing its chapter does', () => {
    three()
    show(24)
    pickPlan('calm')
    expect(q('[data-v24-plan-control]')?.textContent).toBe('Feel calmer')
    expect(q('[data-v24-summary-label]')?.textContent).toBe('Not your plan now · play its chapter to switch')
    expect(q('[data-v23-sentence]')?.textContent).toBe('Chapter 1 done. It’s a start.')
    // One check-in: a statement, not a flat line.
    expect(q('[data-v23-line]')).toBeNull()
    expect(cards()).toEqual([['I’m stressed.', '']])
    expect(q('[data-v24-chats-head]')?.textContent).toBe('Chats in this plan · 1')
    expect(JSON.parse(localStorage.getItem('aurelia.journey') ?? '{}').goal).toBe('sleep')
    // The order in the sheet stays as it was.
    pickPlan(null, false)
    expect(all('[data-v24-plan-row-name]').map((e) => e.textContent)).toEqual(['All plans', 'Sleep better', 'Feel calmer', 'More energy'])
    fireEvent.click(q('[data-v24-plan-sheet]')!)
    expect(q('[data-v24-plan-sheet]')).toBeNull()
    fireEvent.click(q('[data-v24-play]')!)
    expect(JSON.parse(localStorage.getItem('aurelia.journey') ?? '{}').goal).toBe('calm')
    expect(JSON.parse(localStorage.getItem('aurelia.v24.plans') ?? '[]').find((p: { goal: string }) => p.goal === 'sleep').checkIns).toHaveLength(3)
    expect(screen.getByTestId('where').textContent).toBe('/play/deep-sleep')
  })
  it('a plan with no chat says so once; All brings every chat back', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [2, 3])))
    localStorage.setItem('aurelia.v24.plans', JSON.stringify([journey('calm', 'Feel calmer', [])]))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 2, open: null, chats: [kept(1, 'I can’t sleep well.', 'sleep', 60)] }))
    show(24)
    expect(q('[data-v23-line]')).toBeTruthy()
    pickPlan('calm')
    expect(q('[data-v24-chats-empty]')?.textContent).toBe('No chats in this plan yet.')
    // Nothing hangs under an empty list.
    expect(q('[data-v24-chatlist]')?.querySelectorAll('a, button')).toHaveLength(0)
    expect(q('[data-v23-sentence]')?.textContent).toBe('It begins with chapter 1.')
    pickPlan(null)
    expect(cards()).toHaveLength(1)
  })
  it('with a hundred chats: the latest five, the total in the header, and one way to all of them that keeps the plan', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [3])))
    localStorage.setItem('aurelia.v24.plans', JSON.stringify([journey('calm', 'From persistent stress to tranquility', [])]))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 101, open: null, chats: Array.from({ length: 100 }, (_, i) => kept(i + 1, `Question ${i + 1}`, i % 4 === 0 ? 'calm' : 'sleep', 10 * (i + 1))) }))
    show(24)
    expect(cards().map((c) => c[0])).toEqual(['Question 1', 'Question 2', 'Question 3', 'Question 4', 'Question 5'])
    expect(q('[data-v24-chats-head]')?.textContent).toBe('Your chats · 100')
    expect(q('[data-v24-see-all]')?.getAttribute('href')).toBe('/chats')
    expect(q('[data-v24-show-all], [data-v24-manage]')).toBeNull()
    pickPlan('calm')
    expect(q('[data-v24-plan-control]')?.textContent).toBe('From persistent stress to tranquility')
    expect(cards()).toHaveLength(5)
    expect(q('[data-v24-chats-head]')?.textContent).toBe('Chats in this plan · 25')
    expect(q('[data-v24-see-all]')?.getAttribute('href')).toBe('/chats?plan=calm')
    fireEvent.click(q('[data-v24-see-all]')!)
    expect(q('[data-v24-chats-page] [data-v24-plan-control]')?.getAttribute('data-v24-plan-control')).toBe('calm')
    expect(q('[data-v24-chat-count]')?.textContent).toBe('20 of 25')
  })
  it('the Chats page with a hundred: twenty at a time, found by typing, by plan and by when; deleting asks first', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [3])))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 101, open: null, chats: Array.from({ length: 100 }, (_, i) => kept(i + 1, i === 70 ? 'The dog keeps me awake at night' : `Question ${i + 1}`, i % 4 === 0 ? 'calm' : i % 10 === 1 ? null : 'sleep', 600 * i + 1)) }))
    show(24, '/chats')
    expect(all('[data-v24-chat-row]')).toHaveLength(20)
    expect(q('[data-v24-chat-count]')?.textContent).toBe('20 of 100')
    expect(all('[data-v24-chat-group]').length).toBeGreaterThan(1)
    expect(q('[data-v24-chat-more]')?.textContent).toBe('Show 20 more')
    fireEvent.click(q('[data-v24-chat-more]')!)
    expect(all('[data-v24-chat-row]')).toHaveLength(40)
    expect(q('[data-v24-chat-count]')?.textContent).toBe('40 of 100')
    // Typing filters over the first words, and goes back to the first twenty.
    fireEvent.change(q('[data-v24-chat-search]')!, { target: { value: 'dog awake' } })
    expect(cards().map((c) => c[0])).toEqual(['The dog keeps me awake at night'])
    expect(q('[data-v24-chat-count]')?.textContent).toBe('1 chat')
    fireEvent.change(q('[data-v24-chat-search]')!, { target: { value: 'zebra' } })
    expect(q('[data-v24-chats-none]')?.textContent).toContain('No chat found for “zebra”.')
    fireEvent.click(q('[data-v24-chat-clear]')!)
    expect(q('[data-v24-chat-count]')?.textContent).toBe('20 of 100')
    // By plan, and the chats that named no need.
    pickPlan('calm')
    expect(q('[data-v24-chat-count]')?.textContent).toBe('20 of 25')
    pickPlan('(none)')
    expect(q('[data-v24-chat-count]')?.textContent).toBe('10 chats')
    pickPlan(null)
    // Deleting asks first; Keep has the focus and keeps it.
    const firstTitle = cards()[0][0]
    fireEvent.click(all('[data-v24-chat-delete]')[0])
    expect(q('[role="alertdialog"]')).toBeTruthy()
    expect(document.activeElement).toBe(q('[data-v24-keep-chat]'))
    expect(JSON.parse(localStorage.getItem('aurelia.v24.chats') ?? '{}').chats).toHaveLength(100)
    fireEvent.click(q('[data-v24-keep-chat]')!)
    expect(q('[role="alertdialog"]')).toBeNull()
    expect(cards()[0][0]).toBe(firstTitle)
    fireEvent.click(all('[data-v24-chat-delete]')[0])
    fireEvent.click(q('[data-v24-delete-chat-yes]')!)
    expect(cards()[0][0]).not.toBe(firstTitle)
    expect(q('[data-v24-chat-count]')?.textContent).toBe('20 of 99')
  })
  it('a card opens its chat, which says its plan and leads back to it on Progress', () => {
    three()
    show(24)
    fireEvent.click(q('[data-v24-chat-card="4"]')!)
    expect(screen.getByTestId('where').textContent).toBe('/chat?from=progress')
    expect(q('[data-v24-chat-plan]')?.textContent).toBe('Sleep better · chapter 4 next')
    expect(q('[data-v24-chat-plan]')?.getAttribute('href')).toBe('/wellness?plan=sleep')
    fireEvent.click(q('[data-v24-chat-plan]')!)
    expect(q('[data-v24-plan-control]')?.getAttribute('data-v24-plan-control')).toBe('sleep')
    expect(q('[data-v24-summary-label]')?.textContent).toBe('The plan you are on')
    expect(cards().map((c) => c[0])).toEqual(['Awake at night again', 'I can’t sleep well.'])
  })
  it('a chat that named no need shows no plan line', () => {
    three()
    show(24)
    fireEvent.click(q('[data-v24-chat-card="3"]')!)
    expect(q('[data-v24-chat-plan]')).toBeNull()
  })
  it('New chat starts one and comes back here; the Chats page uses the same row and the same pill', () => {
    three()
    const first = show(24)
    fireEvent.click(q('[data-v24-chat-new]')!)
    expect(screen.getByTestId('where').textContent).toBe('/chat?state=empty&from=progress')
    first.unmount()
    show(24, '/chats')
    expect(all('[data-v24-chat-row]')).toHaveLength(5)
    expect(cards()[1]).toEqual(['I’m stressed.', 'Feel calmer · chapter 2 next'])
    expect(q('[data-v24-chat-new]')?.className).not.toContain('v8-cta')
    expect(all('[data-v24-chat-delete]')).toHaveLength(5)
  })
  it('keeps the journey, the data sources, others and help one tap away for a person with a plan', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [3, 4])))
    show(24)
    for (const sel of ['[data-v23-row="Analytics"]', '[data-v23-row="Connect"]', '[data-v24-row-others]']) fireEvent.click(q(sel)!)
    expect(seen).toEqual(['Analytics', 'Connect', 'Others'])
    expect(all('[data-v24-help="progress"]')).toHaveLength(1)
  })
  it('on design 23 the page is the one it was', () => {
    three()
    show(23)
    for (const gone of ['[data-v24-progress-page]', '[data-v24-chatlist]']) expect(q(gone), gone).toBeNull()
    expect(q('[data-v23-next]')).toBeTruthy()
    expect(q('[data-v23-rows]')?.querySelectorAll('li')).toHaveLength(2)
    expect(q('#v23-you')?.textContent).toBe('You')
    expect(q('[data-v23-impact]')).toBeTruthy()
    expect(q('#v23-line')).toBeTruthy()
  })
})
