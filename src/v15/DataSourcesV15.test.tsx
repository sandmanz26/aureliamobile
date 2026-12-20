import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { DataSourcesV15 } from './DataSourcesV15'

describe('DataSourcesV15', () => {
  beforeEach(() => localStorage.clear())
  it('lists approved sources by priority, native-only ones without a web connect, extras labelled, removed ones hidden', () => {
    render(<DataSourcesV15 onRequest={() => {}} />)
    const approved = within(screen.getByRole('region', { name: 'Health and activity' })).getAllByRole('listitem')
    expect(approved.map((li) => li.getAttribute('data-source'))).toEqual(['apple-health', 'health-connect', 'garmin', 'fitbit', 'samsung-health', 'strava', 'todoist'])
    expect(approved[0].getAttribute('data-source-state')).toBe('native')
    expect(screen.getAllByText('Available in the Aurelia app')).toHaveLength(3)
    expect(screen.queryByRole('switch', { name: /Apple Health/ })).toBeNull()
    const extras = within(screen.getByRole('region', { name: 'Also available' }))
    expect(extras.getByText('Whoop')).toBeTruthy()
    expect(extras.getAllByText('Existing')).toHaveLength(4)
    expect(screen.queryByText('Sleep Cycle')).toBeNull()
    expect(screen.queryByText(/MyFitnessPal/)).toBeNull()
    expect(screen.getByText('Summaries only, never raw messages. Pause any time.')).toBeTruthy()
  })
  it('connects, pauses and resumes a web source', () => {
    render(<DataSourcesV15 onRequest={() => {}} />)
    fireEvent.click(screen.getByRole('switch', { name: 'Connect Fitbit' }))
    fireEvent.click(screen.getByRole('switch', { name: 'Pause Fitbit' }))
    expect(screen.getByRole('switch', { name: 'Resume Fitbit' }).getAttribute('aria-checked')).toBe('false')
    expect(JSON.parse(localStorage.getItem('aurelia.sources.v15') ?? '{}').fitbit).toBe('paused')
  })
})
