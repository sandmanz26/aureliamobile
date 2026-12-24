import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import ten from '../data/simulation/iteration10.json'
import { checkins, dayScreen, outcomeOf } from '../data/simulation/aiBoard'
import type { DataAi } from '../data/simulation/iterationAi'
import { Simulation10Page } from './Simulation10Page'
import { Simulation11Page } from './Simulation11Page'
import { Simulation9Page } from './Simulation9Page'
import { SimulationBoardPage } from './SimulationBoardPage'

const D = ten as unknown as DataAi
const shape = () => ({
  h1: document.querySelector('h1')?.textContent,
  tabs: screen.getAllByRole('tab').map((t) => t.textContent),
  groups: [...document.querySelectorAll('[data-sim-group]')].map((x) => x.getAttribute('data-sim-group')),
})

describe('the 9th to 11th follow the 8th (J482, J492)', () => {
  it('the same header, tabs and Results sections in the same order', async () => {
    const a = render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Data-source summary' }, { timeout: 8000 })
    const eight = shape()
    a.unmount()
    for (const Page of [Simulation9Page, Simulation10Page, Simulation11Page]) {
      const b = render(<MemoryRouter><Page /></MemoryRouter>)
      expect(shape()).toEqual(eight)
      expect(document.querySelector('#sim-iteration')).toBeTruthy()
      expect(screen.getByRole('button', { name: 'Progress summary' })).toBeTruthy()
      b.unmount()
    }
  }, 20000)

  it('the Simulation tab has the 8th’s sections, twenty people and the phone; every tab opens', () => {
    render(<MemoryRouter initialEntries={['/admin/simulation/10?tab=simulation&p=ken']}><Simulation10Page /></MemoryRouter>)
    expect(shape().groups).toEqual(['chats', 'moments', 'built'])
    expect(within(screen.getByRole('list', { name: 'Personas' })).getAllByRole('button')).toHaveLength(20)
    expect(screen.getByRole('heading', { level: 3, name: /^Ken/ })).toBeTruthy()
    expect(document.querySelector('iframe[data-sim-frame]')?.getAttribute('src')).toBe('/__sim/chat.html')
    fireEvent.click(screen.getByRole('button', { name: 'Next day' }))
    expect(screen.getByText('Day 2 of 8')).toBeTruthy()
    for (const t of ['Learning', 'Data used', 'Next iteration', 'Loop & math']) {
      fireEvent.click(screen.getByRole('tab', { name: t }))
      expect(document.querySelectorAll('[data-sim-group]').length).toBeGreaterThan(0)
    }
  })

  it('reads the saved run only: check-ins, outcomes and a day on the phone', () => {
    const runs = Object.values(D.runs['10th']!)
    expect(checkins(runs).n).toBe(86)
    expect(D.people.filter((p) => outcomeOf(D.runs['10th']![p.id]) === 'help').map((p) => p.id)).toEqual(['elif', 'grace'])
    const d = D.runs['10th']!.ken.days[0]
    const texts = dayScreen(d, 'x', d.entries.length, false, null).items.flatMap((i) => (i.type === 'message' ? [i.message.text] : i.type === 'build' ? [i.title] : []))
    expect(texts).toEqual(d.entries.map((e) => e.text))
  })

  it('the 11th shows the app and the chat, and lists every app step with what was expected and what happened (J492)', () => {
    render(<MemoryRouter initialEntries={['/admin/simulation/11?tab=simulation&p=maya']}><Simulation11Page /></MemoryRouter>)
    expect(document.querySelector('iframe[data-sim-app-frame]')?.getAttribute('src')).toBe('/__sim/app.html')
    expect(document.querySelector('iframe[data-sim-frame]')).toBeTruthy()
    const steps = within(screen.getByRole('region', { name: 'Behind the scenes' }))
    expect(steps.getByText('Opens the app for the first time')).toBeTruthy()
    expect(steps.getAllByText(/^Expected and got: /).length).toBeGreaterThan(0)
    expect(steps.getAllByText(/^Expected: .+ Got: /).length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Replay to step 1' }))
    expect(document.querySelector('[data-phone-surface]')?.getAttribute('data-phone-surface')).toBe('app')
    fireEvent.click(screen.getByRole('radio', { name: '10th' }))
    expect(document.querySelector('iframe[data-sim-app-frame]')).toBeNull()
  })

  it('the 11th sums up the app and keeps its notes; the 10th says it is the chat only', () => {
    const a = render(<MemoryRouter><Simulation11Page /></MemoryRouter>)
    expect(document.querySelector('[data-sim-app-where]')?.textContent).toContain('visits')
    fireEvent.click(screen.getByRole('tab', { name: 'Next iteration' }))
    expect(document.querySelector('[data-sim-app-notes]')?.textContent).toContain('nothing was changed')
    a.unmount()
    render(<MemoryRouter><Simulation10Page /></MemoryRouter>)
    expect(within(document.querySelector<HTMLElement>('[data-sim-ai-note]')!).getByRole('link', { name: 'Iteration 11th' }).getAttribute('href')).toBe('/admin/simulation/11')
    expect(document.querySelector('[data-sim-app-where]')).toBeNull()
  })
})
