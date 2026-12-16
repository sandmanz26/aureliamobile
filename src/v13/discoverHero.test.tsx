import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { DiscoverHeroV13 } from './DiscoverHeroV13'
import { discoverHeroKind } from './discoverHero'
import { plainDate } from './plainDate'
import { tonightChapter } from './tonightChapter'

const show = (search: string) => render(<MemoryRouter initialEntries={[`/explore${search}`]}><DiscoverHeroV13 /></MemoryRouter>)

describe('Discover hero takes turns (U286)', () => {
  afterEach(() => localStorage.clear())

  it('swaps every day, also across a month end, and stays put within one', () => {
    const on = (d: number, h = 12) => discoverHeroKind('', new Date(2026, 11, d, h))
    expect(on(31)).not.toBe(on(32))
    expect(on(16)).not.toBe(on(17))
    expect(on(16, 0)).toBe(on(16, 23))
    expect(discoverHeroKind('?hero=film')).toBe('film')
    expect(discoverHeroKind('?hero=nonsense', new Date(2026, 11, 16))).toBe(on(16))
  })

  it('offers the chapter Progress offers, and opens the same chat', async () => {
    const chapter = tonightChapter()!
    expect(chapter.title).toBe('Deeper Evening Downshift')
    show('?hero=chapter')
    expect((await screen.findByRole('link', { name: /Begin Deeper Evening Downshift/ })).getAttribute('href')).toBe(`/chat/${chapter.slug}`)
  })

  it('still shows the film', () => {
    show('?hero=film')
    expect(screen.getByTestId('discover-hero-video')).toBeTruthy()
  })

  it('writes dates in words', () => {
    expect(plainDate('2026.6.21')).toBe('21 Jun 2026')
    expect(plainDate('soon')).toBe('soon')
  })
})
