import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  // CountUp (inside ChatHeader's CoinPill) reads this at import time; jsdom lacks it.
  if (!window.matchMedia) window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
})
import data from '../admin/data/simulation/seriesB-iteration1.json'
import type { Persona, SimData } from '../admin/data/simulation/simulation'
import { thread } from '../admin/data/simulation/simulation'
import { toScreen, withBuilds } from '../admin/data/simulation/toThread'
import { useChatSession } from '../chat/ChatSessionContext'
import { forceVersion, readVersion } from '../versions/versions'
import { SimChatScreen } from './SimChatScreen'
import { SimChatSessionProvider } from './SimChatSessionProvider'
import { scriptedSession } from './scriptedSession'

const maya = (data as unknown as SimData).personas[0] as Persona
const c = maya.chapters[0]
const steps = withBuilds(c, thread(maya, c))

describe('scripted chat session', () => {
  it('holds the given messages; every setter is a no-op', () => {
    const m = [{ id: 1, from: 'aurelia' as const, text: 'Hi', at: 0 }]
    const v = scriptedSession(m)
    v.setMessages([])
    v.reset()
    expect(v.messages).toBe(m)
    function Probe() {
      return <p>{useChatSession().messages.length} messages</p>
    }
    render(<SimChatSessionProvider messages={m}><Probe /></SimChatSessionProvider>)
    expect(screen.getByText('1 messages')).toBeTruthy()
  })
})

describe('forceVersion', () => {
  afterEach(() => forceVersion(null))
  it('pins the design version without storage, and clears', () => {
    forceVersion(15)
    expect(readVersion()).toBe(15)
    forceVersion(null)
    expect(readVersion()).not.toBe(Number.NaN)
  })
})

describe('SimChatScreen renders the real chat components', () => {
  beforeEach(() => forceVersion(15))
  afterEach(() => forceVersion(null))

  it('header, Aurelia text, prompts, build card, thinking and composer', () => {
    const b = steps.findIndex((s) => s.k === 'build')
    const sc = toScreen(maya, c, steps, b + 1, true)
    const { container } = render(<MemoryRouter><SimChatScreen screen={{ ...sc, typing: true }} /></MemoryRouter>)
    // ChatMessageItem marks every bubble with data-message-id.
    expect(container.querySelectorAll('[data-message-id]').length).toBeGreaterThan(0)
    // ThinkingV13, the app's own "Aurelia is thinking".
    expect(screen.getByRole('status', { name: 'Aurelia is thinking' })).toBeTruthy()
    // ChatComposer and ChatHeader.
    expect(container.querySelector('textarea, input')).toBeTruthy()
    expect(screen.getByText('Day 1 · Mon')).toBeTruthy()
    // The build is the live one: SessionProgressCardV2 (no "Here it is:" yet).
    expect(screen.queryByText('Here it is:')).toBeNull()
  })

  // J429: a finished chapter shows its plain label ("Tonight · 3 min wind-down"), without the "Here it is: Reasoning"
  // header and without the practice's catalogue title; the consent offers Ready / Not now.
  it('a finished build shows the chapter’s plain label; confirm shows Ready / Not now prompts', () => {
    const conf = steps.findIndex((s) => s.k === 'ai' && s.e.ui === 'confirm' && !!s.e.opts)
    const sc = toScreen(maya, c, steps, conf + 1, false)
    const { container } = render(<MemoryRouter><SimChatScreen screen={sc} /></MemoryRouter>)
    expect(screen.queryByText('Here it is:')).toBeNull()
    expect(container.querySelector('[data-sim-chapter]')?.textContent).toMatch(/· \d+ min /)
    expect(container.querySelector('[data-sim-chapter]')?.textContent).not.toContain(c.steered.lead ?? c.brain.lead)
    expect(screen.getByRole('button', { name: 'Ready' })).toBeTruthy()
  })

  // J453: the phone is design v15's chat: ChatPage's footer caveat as v15 shows it and the coach card surface.
  it('uses the v15 footer and CoachCardV15’s surface for data cards', () => {
    const sc = toScreen(maya, c, steps, steps.length, false)
    const card = { type: 'card' as const, key: 'k', card: { kind: 'data', lines: ['Two good nights.'], sources: ['oura'] } }
    const { container } = render(<MemoryRouter><SimChatScreen screen={{ ...sc, items: [...sc.items, card as never] }} /></MemoryRouter>)
    expect(screen.getByText('Aurelia AI can make mistakes. Check important info.')).toBeTruthy()
    const dc = container.querySelector('[data-sim-datacard]')
    expect(dc?.className).toContain('rounded-24')
    expect(dc?.className).toContain('border-[#F1DDB4]')
  })
})
