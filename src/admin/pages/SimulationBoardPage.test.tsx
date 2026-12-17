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
    expect(screen.getAllByText('StateFlip reached').length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('radio', { name: /All chapters/ }))
    expect(screen.getAllByRole('button', { expanded: false }).length).toBeGreaterThan(30)
  })
})
