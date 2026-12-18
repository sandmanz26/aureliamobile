import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SimulationBoardPage } from './SimulationBoardPage'

describe('SimulationBoardPage', () => {
  it('opens on Series B · Iteration 1 with the data-source summary and sources per persona', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Series B summary' }, { timeout: 5000 })
    expect((screen.getByLabelText('Iteration') as HTMLSelectElement).value).toBe('series-b-iteration-1')
    const groups = [...document.querySelectorAll('#sim-iteration optgroup')].map((g) => g.getAttribute('label'))
    expect(groups).toEqual(['Series B · current', 'Archived · Series A'])
    expect(screen.getByText('Data-source effect')).toBeTruthy()
    expect(document.querySelector('[data-sim-sources]')).toBeTruthy()
    expect(screen.getAllByText(/Brain · data sources/).length).toBeGreaterThan(0)
  })

  it('loads the archived iteration 1, switches persona and chapter', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'iteration-1' } })
    await screen.findByText(/Archived: Series A\./, undefined, { timeout: 5000 })
    const list = await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    expect(screen.getByText('Simulated · not real users')).toBeTruthy()
    expect(within(list).getAllByRole('button')).toHaveLength(10)

    fireEvent.click(within(list).getByText('Tomás'))
    expect(screen.getByRole('heading', { level: 2, name: /Tomás/ })).toBeTruthy()
    expect(screen.getByText('Ch 1 of 40')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Next chapter' }))
    expect(screen.getByText('Ch 2 of 40')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Chapter 40: StateFlip' }))
    expect(screen.getByText('Ch 40 of 40')).toBeTruthy()
    // The phone is the real chat in its own 402px frame, and the routine is labelled an assumption.
    expect(document.querySelector('iframe[data-sim-frame]')?.getAttribute('src')).toBe('/__sim/chat.html')
    expect(screen.getByText(/16:00 slump/)).toBeTruthy()
    expect(screen.getByLabelText(/^Clock: Day \d+ · /)).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: /All chapters/ }))
    const nav = screen.getByRole('navigation', { name: 'Chapters' })
    expect(within(nav).getAllByRole('button').length).toBe(40)
    fireEvent.click(within(nav).getByRole('button', { name: 'Chapter 12' }))
    expect(screen.getByText('Ch 12 of 40')).toBeTruthy()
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

  it('shows iteration 2 with the comparison, bad-state chips and a plan-length timeline', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'iteration-2' } })
    const cmp = await screen.findByRole('region', { name: 'Compare with iteration 1' }, { timeout: 5000 })
    expect(within(cmp).getByText('Brain-model effect')).toBeTruthy()
    expect(within(cmp).getByText('Playbook effect')).toBeTruthy()
    const list = screen.getByRole('list', { name: 'Personas' })
    fireEvent.click(within(list).getByText('Sofia'))
    expect(screen.getByText('plan 12 ch · ~34 days')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Chapter 12: Not reached' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^Chapter 13:/ })).toBeNull()
  })
})
