// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { ChatSessionProvider } from '../chat/ChatSessionContext'
import ProgressHomeV23 from '../v23/ProgressHomeV23'
import { ProgressToolsV24 } from './ProgressToolsV24'

const NOW = Date.now()
const msgs = (text: string, at: number) => [{ id: 1, from: 'user', text, at }, { id: 2, from: 'aurelia', text: 'Noted.', at }]
const kept = (id: number, text: string, goal: string | null, minAgo: number, versions: unknown[] = []) => ({ id, title: text, at: NOW - minAgo * 60_000, goal, snap: { messages: msgs(text, NOW - minAgo * 60_000), publishedVersionId: null, applied: [], deck: [], sessionSlug: null, draft: { title: 'Draft', slug: 'deep-sleep' }, versions, currentVersionId: null, nextId: 3, nextVersionNo: 1 } })
const journey = (goal: string, name: string, moods: number[]) => ({ goal, name, slug: 'deep-sleep', href: '/play/deep-sleep?v=1', checkIns: moods.map((mood, i) => ({ at: NOW - (moods.length - i) * 86_400_000, mood })) })

const Where = () => <p data-testid="where">{useLocation().pathname + useLocation().search}</p>
const seen: string[] = []
function show(version: number) {
  localStorage.setItem('aurelia.ui.version', String(version))
  seen.length = 0
  return render(
    <AudioPlayerProvider>
      <ChatSessionProvider>
        <MemoryRouter initialEntries={['/wellness']}>
          <Routes>
            <Route path="/wellness" element={<><ProgressToolsV24 /><ProgressHomeV23 onOpen={(v) => seen.push(v)} /></>} />
            <Route path="*" element={<Where />} />
          </Routes>
        </MemoryRouter>
      </ChatSessionProvider>
    </AudioPlayerProvider>,
  )
}
const cards = () => [...document.querySelectorAll('[data-v24-chat-card]')].map((e) => e.textContent)

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('design 24, Progress as the plan and the chats (J547)', () => {
  it('a new person: one sentence, one action, no chats yet, and help', () => {
    show(24)
    expect(document.querySelector('[data-v23-sentence]')?.textContent).toBe('It starts with one chat.')
    expect(document.querySelector('[data-v24-start]')?.getAttribute('href')).toBe('/chat')
    expect(screen.getByText(/No chats yet/)).toBeTruthy()
    expect(document.querySelector('[data-v24-plan-picker]')).toBeNull()
    expect(document.querySelector('[data-v24-help="progress"]')).toBeTruthy()
    expect(document.querySelector('[data-v24-look-switch]')).toBeNull()
    // One thing to do, said once: the tools do not repeat it.
    expect(document.querySelector('[data-v24-progress-new]')).toBeNull()
  })
  it('lists every chat under its plan, with the plan’s chapters said once', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [2, 3, 4])))
    localStorage.setItem('aurelia.v24.plans', JSON.stringify([journey('calm', 'Feel calmer', [])]))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 6, open: null, chats: [kept(1, 'I can’t sleep well.', 'sleep', 600, [{ id: 'v1', label: 'v1', change: 'x', at: 1, slug: 'deep-sleep' }]), kept(2, 'I’m stressed.', 'calm', 30), kept(3, 'Just saying hello', null, 5), kept(4, 'Awake again at three', 'sleep', 90), kept(5, 'I have no energy', 'energy', 200)] }))
    show(24)
    expect(cards()).toHaveLength(5)
    const groups = [...document.querySelectorAll('[data-v24-group]')].map((g) => g.getAttribute('data-v24-group'))
    // Plans by their newest chat; chats with no plan last. Energy was only talked about: a plan not started yet.
    expect(groups).toEqual(['calm', 'sleep', 'energy', 'none'])
    const sleep = document.querySelector('[data-v24-group="sleep"]') as HTMLElement
    expect(within(sleep).getByText(/3 chapters done · chapter 4 is next/)).toBeTruthy()
    expect(within(sleep).getAllByText(/chapter 4 is next/)).toHaveLength(1)
    expect([...sleep.querySelectorAll('[data-v24-chat-card]')].map((e) => e.textContent)).toEqual(['Awake again at three1 h ago', 'I can’t sleep well.10 h ago · Session built here'])
    expect(within(document.querySelector('[data-v24-group="energy"]') as HTMLElement).getByText(/Not started yet/)).toBeTruthy()
    expect(within(document.querySelector('[data-v24-group="none"]') as HTMLElement).getByText('No plan yet')).toBeTruthy()
    // The summary is the plan the person is on.
    expect(document.querySelector('[data-v24-summary]')?.textContent).toContain('Your plan · Sleep better')
    expect(document.querySelector('[data-v24-next]')).toBeTruthy()
  })
  it('picking a plan in the header row shows that plan and only its chats; All brings the rest back', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [2, 3])))
    localStorage.setItem('aurelia.v24.plans', JSON.stringify([journey('calm', 'Feel calmer', [4])]))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 4, open: null, chats: [kept(1, 'I can’t sleep well.', 'sleep', 600), kept(2, 'I’m stressed.', 'calm', 30), kept(3, 'Too much pressure', 'calm', 10)] }))
    show(24)
    expect([...document.querySelectorAll('[data-v24-plan-tab]')].map((e) => e.textContent)).toEqual(['All', 'Sleep better', 'Feel calmer'])
    fireEvent.click(document.querySelector('[data-v24-plan-tab="calm"]')!)
    expect(cards()).toEqual(['Too much pressure10 min ago', 'I’m stressed.30 min ago'])
    expect(document.querySelector('[data-v24-summary]')?.textContent).toContain('Your plan · Feel calmer')
    expect(screen.getByText('Chats in this plan')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem('aurelia.journey') ?? '{}').goal).toBe('calm')
    // The plan left is kept, with its check-ins.
    expect(JSON.parse(localStorage.getItem('aurelia.v24.plans') ?? '[]').find((p: { goal: string }) => p.goal === 'sleep').checkIns).toHaveLength(2)
    // The words in the picker stay where they were.
    expect([...document.querySelectorAll('[data-v24-plan-tab]')].map((e) => e.textContent)).toEqual(['All', 'Sleep better', 'Feel calmer'])
    fireEvent.click(document.querySelector('[data-v24-plan-tab="all"]')!)
    expect(cards()).toHaveLength(3)
  })
  it('a card opens its chat and says where to come back to; the tools start a chat and open the chats page', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [3])))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 2, open: null, chats: [kept(1, 'I can’t sleep well.', 'sleep', 60)] }))
    const first = show(24)
    expect(document.querySelector('a[aria-label="All chats"]')?.getAttribute('href')).toBe('/chats')
    fireEvent.click(document.querySelector('[data-v24-chat-card="1"]')!)
    expect(screen.getByTestId('where').textContent).toBe('/chat?from=progress')
    first.unmount()
    show(24)
    fireEvent.click(document.querySelector('[data-v24-progress-new]')!)
    expect(screen.getByTestId('where').textContent).toBe('/chat?state=empty&from=progress')
  })
  it('keeps the journey, the data sources, others and help one tap away', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [3, 4])))
    show(24)
    for (const sel of ['[data-v23-row="Analytics"]', '[data-v23-row="Connect"]', '[data-v24-row-others]']) fireEvent.click(document.querySelector(sel)!)
    expect(seen).toEqual(['Analytics', 'Connect', 'Others'])
    expect(document.querySelectorAll('[data-v24-help="progress"]')).toHaveLength(1)
  })
  it('on design 23 the page is the one it was', () => {
    localStorage.setItem('aurelia.journey', JSON.stringify(journey('sleep', 'Sleep better', [2, 3])))
    localStorage.setItem('aurelia.v24.chats', JSON.stringify({ next: 2, open: null, chats: [kept(1, 'I can’t sleep well.', 'sleep', 60)] }))
    show(23)
    expect(document.querySelector('[data-v24-progress-page]')).toBeNull()
    expect(document.querySelector('[data-v24-chatlist]')).toBeNull()
    expect(document.querySelector('[data-v23-next]')).toBeTruthy()
    expect(document.querySelector('[data-v23-rows]')?.querySelectorAll('li')).toHaveLength(2)
    expect(document.querySelector('#v23-you')?.textContent).toBe('You')
    expect(document.querySelector('[data-v23-impact]')).toBeTruthy()
  })
})
