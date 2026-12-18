import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BrainDataSourcesPage } from './BrainDataSourcesPage'

describe('BrainDataSourcesPage', () => {
  it('shows the registry, signals, rules, consent and removed list', () => {
    render(<BrainDataSourcesPage />)
    const reg = screen.getByRole('table', { name: 'Source registry' })
    expect(within(reg).getByText('Apple Health')).toBeTruthy()
    expect(within(reg).queryByText('Sleep Cycle')).toBeNull()
    expect(within(screen.getByRole('table', { name: 'Removed sources' })).getByText('Sleep Cycle')).toBeTruthy()
    expect(within(screen.getByRole('table', { name: 'Signals' })).getByText('energy.bodyBattery')).toBeTruthy()
    expect(within(screen.getByRole('table', { name: 'Rules' })).getAllByText('Needs review').length).toBeGreaterThan(5)
    expect(screen.getByText(/Add Whoop to the approved list/)).toBeTruthy()
  })
})
