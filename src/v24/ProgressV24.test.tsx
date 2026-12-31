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
    for (const gone of ['[data-v24-chatlist]', '[data-v24-chats-empty]', '[data-v24-plan-picker]', '[data-v24-chat-new]', '[data-v23-row="Analytics"]', '[data-v24-row-others]', '[data-v24-look-switch]', '[data-v24-summary-label]']) expect(q(gone), gone).toBeNull()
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
    // The picker and the rule: the plan the person is on, then by latest chat.
    expect(all('[data-v24-plan-tab]').map((e) => e.textContent)).toEqual(['All', 'Sleep better', 'Feel calmer', 'More energy'])
    expect(q('[data-v24-not-mine]')).toBeNull()
  })
  it('picking a plan shows it without making it the plan the person is on; playing its chapter does', () => {
    three()
    show(24)
    fireEvent.click(q('[data-v24-plan-tab="calm"]')!)
    expect(q('[data-v24-summary-label]')?.textContent).toBe('Feel calmer · not the plan you are on')
    expect(q('[data-v23-sentence]')?.textContent).toBe('Chapter 1 done. It’s a start.')
    // One check-in: a statement, not a flat line.
    expect(q('[data-v23-line]')).toBeNull()
    expect(cards()).toEqual([['I’m stressed.', '']])
    expect(screen.getByText('Chats in this plan')).toBeTruthy()
    expect(q('[data-v24-not-mine]')?.textContent).toBe('Playing it makes this your plan.')
    expect(JSON.parse(localStorage.getItem('aurelia.journey') ?? '{}').goal).toBe('sleep')
    // The words in the picker stay where they were.
    expect(all('[data-v24-plan-tab]').map((e) => e.textContent)).toEqual(['All', 'Sleep better', 'Feel calmer', 'More energy'])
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
    fireEvent.click(q('[data-v24-plan-tab="calm"]')!)
    expect(q('[data-v24-chats-empty]')?.textContent).toBe('No chats in this plan yet.')
    expect(q('[data-v23-sentence]')?.textContent).toBe('It begins with chapter 1.')
    fireEvent.click(q('[data-v24-plan-tab="all"]')!)
    expect(cards()).toHaveLength(1)
  })
  it('shows a few chats and a way to all of them, in place', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [3])))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 9, open: null, chats: Array.from({ length: 8 }, (_, i) => kept(i + 1, `Sleep question ${i + 1}`, 'sleep', 10 * (i + 1))) }))
    show(24)
    expect(cards()).toHaveLength(6)
    expect(q('[data-v24-show-all]')?.textContent).toBe('Show all 8 chats')
    fireEvent.click(q('[data-v24-show-all]')!)
    expect(cards()).toHaveLength(8)
    expect(q('[data-v24-show-all]')).toBeNull()
    expect(q('[data-v24-manage]')?.getAttribute('href')).toBe('/chats')
  })
  it('a card opens its chat, which says its plan and leads back to it on Progress', () => {
    three()
    show(24)
    fireEvent.click(q('[data-v24-chat-card="4"]')!)
    expect(screen.getByTestId('where').textContent).toBe('/chat?from=progress')
    expect(q('[data-v24-chat-plan]')?.textContent).toBe('Sleep better · chapter 4 next')
    expect(q('[data-v24-chat-plan]')?.getAttribute('href')).toBe('/wellness?plan=sleep')
    fireEvent.click(q('[data-v24-chat-plan]')!)
    expect(q('[data-v24-plan-tab="sleep"]')?.getAttribute('aria-pressed')).toBe('true')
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
