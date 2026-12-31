// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { FeatureFlagsProvider } from '../demo/FeatureFlags'
import { CURRENT_USER } from '../lib/people'
import DiscoverVariantsV24 from './DiscoverVariantsV24'
import { CREATORS, DISCOVER_LAYOUTS, LEAD, MOODS, OTHERS, asLayout, creatorsFor, inMood, makes, type DiscoverVariant } from './discoverLab'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')
const VARIANTS = DISCOVER_LAYOUTS.map((l) => l.id).filter((id) => id !== 'now') as DiscoverVariant[]
const FILES = ['src/v24/DiscoverVariantsV24.tsx', 'src/v24/discoverParts.tsx', 'src/v24/discoverLab.ts']

afterEach(cleanup)

describe('Discover on design 24: six variants (J542)', () => {
  it('offers the page as it is and six variants, and reads anything unknown as the page as it is', () => {
    expect(DISCOVER_LAYOUTS.map((l) => l.id)).toEqual(['now', 'spotlight', 'people', 'moods', 'deck', 'mosaic', 'quiet'])
    for (const l of DISCOVER_LAYOUTS) expect(l.about.length, l.id).toBeGreaterThan(10)
    expect(asLayout('deck')).toBe('deck')
    expect(asLayout('gallery')).toBe('now')
  })
  it('shows other people’s sessions only, and has sessions behind every mood', () => {
    expect(OTHERS.length).toBeGreaterThan(10)
    expect(OTHERS.some((s) => s.author === CURRENT_USER)).toBe(false)
    expect(new Set(LEAD.map((s) => s.slug)).size).toBe(OTHERS.length)
    for (const m of MOODS) expect(inMood(m).length, m).toBeGreaterThan(0)
  })
  it('describes a creator by the sessions the catalogue holds, and keeps every creator under every mood', () => {
    for (const p of CREATORS) expect(makes(p)).toMatch(/^Makes [a-z ]+ sessions$/)
    for (const m of MOODS) {
      const list = creatorsFor(m)
      expect(list).toHaveLength(CREATORS.length)
      expect(list[0].sessions.some((s) => s.category === m) || !CREATORS.some((p) => p.sessions.some((s) => s.category === m))).toBe(true)
    }
  })
  it('shows nothing invented: no counts, no sample role line, no claim from the one-line description', () => {
    for (const f of FILES) expect(read(f), f).not.toMatch(/\.plays\b|\.recreated\b|categoryLabel|libraryCount|\.description\b|\.role\b|authorRole/)
  })
  it.each(VARIANTS)('%s has a Trusted Creators section with every creator in it, and sessions to play', (variant) => {
    render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><FeatureFlagsProvider><DiscoverVariantsV24 variant={variant} /></FeatureFlagsProvider></MemoryRouter></QueryClientProvider>)
    const section = screen.getByRole('region', { name: 'Trusted Creators' })
    const links = within(section).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/profile/'))
    expect(new Set(links.map((a) => a.getAttribute('href'))).size).toBe(CREATORS.length)
    expect(screen.getAllByRole('link', { name: /^Play / }).length).toBeGreaterThan(2)
    expect(document.body.textContent).not.toMatch(/published sessions|\d+(\.\d+)?k\b|%/)
  })
  it('is wired into the page in place of its sections, and the CSS looks are gone', () => {
    const page = read('src/pages/ExplorePage.tsx')
    expect(page).toContain("lazy(() => import('../v24/DiscoverVariantsV24'))")
    expect(page).toContain("const variant = v24 && layout !== 'now' ? layout : null")
    expect(page).not.toContain('data-v24-discover=')
    expect(read('src/index.css')).not.toContain('discover24')
  })
  it('keeps cards and chips still on hover inside a row that scrolls sideways', () => {
    expect(read('src/styles/motion.css')).toMatch(/\.overflow-x-auto :is\(\.u-lift, \.u-press\):hover \{\s*transform: none/)
  })
})
