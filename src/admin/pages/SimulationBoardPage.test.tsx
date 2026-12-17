import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SimulationBoardPage } from './SimulationBoardPage'

describe('SimulationBoardPage', () => {
  it('loads iteration 1, switches persona and chapter', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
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
})
