import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SimulationBoardPage } from './SimulationBoardPage'

describe('SimulationBoardPage', () => {
  it('opens on Series B · Iteration 1 with the data-source summary and sources per persona', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Series B summary' }, { timeout: 5000 })
    expect((screen.getByLabelText('Iteration') as HTMLSelectElement).value).toBe('series-b-iteration-1')
    // Series A is deleted (U301): the picker offers the one run.
    expect([...document.querySelectorAll('#sim-iteration option')].map((o) => o.textContent)).toEqual(['Series B · Iteration 1 · 18 Dec 2026 · seed “iter1”'])
    expect(screen.getByText('Data-source effect')).toBeTruthy()
    expect(document.querySelector('[data-sim-sources]')).toBeTruthy()
    expect(screen.getAllByText(/Brain · data sources/).length).toBeGreaterThan(0)
  })

  it('switches persona and chapter, and draws the phone scaled down', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    const list = await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    expect(screen.getByText('Simulated · not real users')).toBeTruthy()
    expect(within(list).getAllByRole('button')).toHaveLength(10)

    fireEvent.click(within(list).getByText('Tomás'))
    expect(screen.getByRole('heading', { level: 2, name: /Tomás/ })).toBeTruthy()
    expect(screen.getByText('Ch 1 of 18')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Next chapter' }))
    expect(screen.getByText('Ch 2 of 18')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Chapter 18: StateFlip' }))
    expect(screen.getByText('Ch 18 of 18')).toBeTruthy()
    // The phone is the real chat in its own 402px frame, drawn at 0.7 so the device fits a laptop screen.
    const frame = document.querySelector<HTMLIFrameElement>('iframe[data-sim-frame]')!
    expect(frame.getAttribute('src')).toBe('/__sim/chat.html')
    expect(frame.style.width).toBe('402px')
    expect(frame.style.transform).toBe('scale(0.7)')
    expect(screen.getByLabelText(/^Clock: Day \d+ · /)).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: /All chapters/ }))
    const nav = screen.getByRole('navigation', { name: 'Chapters' })
    expect(within(nav).getAllByRole('button').length).toBe(18)
    fireEvent.click(within(nav).getByRole('button', { name: 'Chapter 12' }))
    expect(screen.getByText('Ch 12 of 18')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
  })

  it('autoplays a chapter, pauses on Show all', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()
    expect(screen.getByRole('switch', { name: 'Autoplay' })).toHaveProperty('checked', true)
    fireEvent.click(screen.getByRole('button', { name: /Show all/ }))
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
    expect(screen.getByText(/Behind the scenes/i)).toBeTruthy()
    expect(screen.getAllByText(/Creates chapter|Prepares chapter/).length).toBeGreaterThan(0)
  })

  it('keeps each summary card short, with the full sentence behind the ⓘ', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Series B summary' }, { timeout: 5000 })
    const cards = [...document.querySelectorAll('[data-sim-finding]')]
    expect(cards).toHaveLength(3)
    expect(screen.getByText('outcomes changed by data')).toBeTruthy()
    expect(screen.queryByText(/most insights fire and are never seen/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'What “insights the person saw” means' }))
    expect(screen.getByRole('tooltip').textContent).toMatch(/most insights fire and are never seen/)
    expect(document.querySelector('[data-sim-next]')?.textContent).toBe('Next: show every new insight on a card.')
  })
})
