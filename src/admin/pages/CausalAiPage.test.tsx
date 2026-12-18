import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { CausalAiPage } from './CausalAiPage'

describe('CausalAiPage (U309)', () => {
  it('explains the causal chain, the loop and the limits, with live numbers from the board', { timeout: 15000 }, async () => {
    render(<MemoryRouter><CausalAiPage /></MemoryRouter>)
    expect(screen.getByRole('region', { name: 'The causal chain' })).toBeTruthy()
    expect(screen.getByRole('region', { name: 'How it learns' }).textContent).toMatch(/Lead AKP only/)
    expect(screen.getByText('We cannot say')).toBeTruthy()
    expect((await screen.findAllByText(/of 20/, {}, { timeout: 8000 })).length).toBe(2)
    expect(screen.getByRole('link', { name: /Open the Learning tab/ }).getAttribute('href')).toBe('/admin/simulation?tab=learning')
  })
})
