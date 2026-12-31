// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { FeatureFlagsProvider } from '../demo/FeatureFlags'
import { CURRENT_USER } from '../lib/people'
import DiscoverVariantsV24 from './DiscoverVariantsV24'
import { CREATORS, DISCOVER_LAYOUTS, FIRST_KIND, KINDS, OTHERS, PICK, ROWS, asLayout, creatorsFor, makes, meta, rowSessions, shortName, why, type DiscoverVariant } from './discoverLab'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')
const VARIANTS = DISCOVER_LAYOUTS.map((l) => l.id).filter((id) => id !== 'now') as DiscoverVariant[]
const FILES = ['src/v24/DiscoverVariantsV24.tsx', 'src/v24/discoverParts.tsx', 'src/v24/discoverLab.ts']
const show = (variant: DiscoverVariant) =>
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><FeatureFlagsProvider><DiscoverVariantsV24 variant={variant} /></FeatureFlagsProvider></MemoryRouter></QueryClientProvider>)
const words = (t: string) => t.trim().split(/\s+/).length
const sessionLinks = () => [...document.querySelectorAll('a[href^="/session/"]')].map((a) => a.getAttribute('href'))

afterEach(cleanup)

describe('Discover on design 24: two designs from the study of fundamentals (J545)', () => {
  it('offers the page as it is and two designs, and reads anything unknown as the page as it is', () => {
    expect(DISCOVER_LAYOUTS.map((l) => l.id)).toEqual(['now', 'editor', 'filter'])
    for (const l of DISCOVER_LAYOUTS) expect(l.about.length, l.id).toBeGreaterThan(10)
    expect(asLayout('filter')).toBe('filter')
    expect(asLayout('spotlight')).toBe('now')
    expect(asLayout('film')).toBe('now')
  })
  it('shows other people’s sessions only, and its rows hold every one of them exactly once', () => {
    expect(OTHERS.length).toBeGreaterThan(10)
    expect(OTHERS.some((s) => s.author === CURRENT_USER)).toBe(false)
    const inRows = ROWS.flatMap((r) => rowSessions(r.categories)).map((s) => s.slug)
    expect(inRows.toSorted()).toEqual(OTHERS.map((s) => s.slug).toSorted())
    expect(PICK.shelves).toContain('picked')
    expect(rowSessions(ROWS[0].categories, PICK).some((s) => s.slug === PICK.slug)).toBe(false)
  })
  it('rule 5: no row is longer than eight cards or shorter than three, and the catalogue’s picks lead each row', () => {
    for (const r of ROWS) {
      const list = rowSessions(r.categories)
      expect(list.length, r.title).toBeGreaterThanOrEqual(3)
      expect(list.length, r.title).toBeLessThanOrEqual(8)
      expect(list[0].shelves, r.title).toContain('picked')
    }
  })
  it('rule 4: every header is three to five plain words, and none is a generic label', () => {
    for (const t of [...ROWS.map((r) => r.title), ...KINDS.map((k) => k.title), 'In their own words']) {
      expect(words(t), t).toBeGreaterThanOrEqual(3)
      expect(words(t), t).toBeLessThanOrEqual(5)
      expect(t, t).not.toMatch(/popular|trending|featured|recommended|picked for|for you/i)
    }
  })
  it('rule 11: the one filter is the five categories as single words, opens on its first word and never empties', () => {
    expect(KINDS).toHaveLength(5)
    for (const k of KINDS) {
      expect(words(k.label), k.label).toBe(1)
      expect(rowSessions([k.category]).length, k.label).toBeGreaterThanOrEqual(3)
    }
    expect(FIRST_KIND).toBe(KINDS[0].category)
  })
  it('describes a creator by the sessions the catalogue holds, in one or two words', () => {
    for (const p of CREATORS) expect(makes(p)).toMatch(/^[A-Z][a-z]+( and [A-Z][a-z]+)?$/)
  })
  it('names people by their given name, and tells two with the same one apart', () => {
    const names = CREATORS.map((p) => p.name)
    const short = names.map((n) => shortName(n, names))
    expect(new Set(short).size).toBe(names.length)
    expect(shortName('Amara Osei', names)).toBe('Amara')
    expect(shortName('Daniel Brooks', names)).toBe('Daniel B.')
    for (const s of OTHERS) expect(meta(s).length, s.title).toBeLessThanOrEqual(20)
  })
  it('says why the pick in its maker’s own first words, nothing added', () => {
    expect(PICK.summary.startsWith(why(PICK).slice(0, -1))).toBe(true)
    expect(why(PICK).split(' ').length).toBeGreaterThanOrEqual(3)
    expect(why(PICK)).not.toMatch(/%|\d+k\b|proven|helps|reduce/i)
  })
  it('puts the creators who make a kind first under that kind, and keeps all of them', () => {
    for (const k of KINDS) {
      const list = creatorsFor(k.category)
      expect(list).toHaveLength(CREATORS.length)
      expect(list[0].sessions.some((s) => s.category === k.category), k.label).toBe(true)
    }
  })
  it('shows nothing invented: no counts, no sample role line, no claim from the one-line description', () => {
    for (const f of FILES) expect(read(f), f).not.toMatch(/\.plays\b|\.recreated\b|categoryLabel|libraryCount|\.description\b|\.role\b|authorRole/)
  })
  it('rule 2: the parts use four text styles, no light weight and nothing under 12px', () => {
    for (const f of ['src/v24/DiscoverVariantsV24.tsx', 'src/v24/discoverParts.tsx']) {
      const used = new Set([...read(f).matchAll(/text-style-[a-z-]+/g)].map((m) => m[0]))
      for (const u of used) expect(['text-style-title-large', 'text-style-body-large', 'text-style-body', 'text-style-body-small'], `${f}: ${u}`).toContain(u)
      expect(read(f), f).not.toMatch(/font-light|font-medium|font-bold|text-center|uppercase/)
    }
  })
  it('rule 6 and 12: the parts add no tint, glass, border or shadow to a card, and gold is on one class only', () => {
    const parts = read('src/v24/discoverParts.tsx')
    expect(parts).not.toMatch(/backdrop-blur|shadow-|gold-|amber-|text-text-brand/)
    // One gold action in each form of the lead card; a page renders one form (tested per design below).
    expect(parts.match(/v8-cta/g)).toHaveLength(2)
    expect(read('src/v24/DiscoverVariantsV24.tsx')).not.toMatch(/v8-cta|gold-|amber-|backdrop-blur|shadow-|text-text-brand/)
  })
  it.each(VARIANTS)('%s: Trusted Creators holds every creator, and they are the only circles with a photo (rule 10)', (variant) => {
    show(variant)
    const section = screen.getByRole('region', { name: 'Trusted Creators' })
    const links = within(section).getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/profile/'))
    expect(new Set(links.map((a) => a.getAttribute('href'))).size).toBe(CREATORS.length)
    expect(within(section).queryByRole('button')).toBeNull()
    const round = [...document.querySelectorAll('.rounded-full img')]
    expect(round).toHaveLength(CREATORS.length)
    for (const img of round) expect(section.contains(img)).toBe(true)
    expect(document.body.textContent).not.toMatch(/published sessions|\d+(\.\d+)?k\b|%/)
  })
  it.each(VARIANTS)('%s: at most one gold action and one Recreate, and never inside a repeated card (rules 6 and 8)', (variant) => {
    show(variant)
    expect(document.querySelectorAll('.v8-cta').length).toBeLessThanOrEqual(1)
    expect(screen.queryAllByRole('link', { name: 'Recreate' }).length).toBeLessThanOrEqual(1)
    const cards = [...document.querySelectorAll('[data-v24-card], [data-v24-creator], [data-v24-story]')]
    expect(cards.length).toBeGreaterThan(8)
    for (const c of cards) {
      expect(c.tagName, 'a card is one link').toBe('A')
      expect(c.querySelector('a, button'), 'nothing else to press in a card').toBeNull()
    }
  })
  it.each(VARIANTS)('%s: every header on the page is three to five words, Trusted Creators aside (rule 4)', (variant) => {
    show(variant)
    const heads = [...document.querySelectorAll('[data-v24-head]')].map((h) => h.textContent ?? '')
    expect(heads).toContain('Trusted Creators')
    expect(heads.length).toBeLessThanOrEqual(5)
    for (const h of heads.filter((x) => x !== 'Trusted Creators')) {
      expect(words(h), h).toBeGreaterThanOrEqual(3)
      expect(words(h), h).toBeLessThanOrEqual(5)
    }
  })
  it.each(VARIANTS)('%s: no session is on the page twice (the lead card’s own link aside)', (variant) => {
    show(variant)
    const cards = [...document.querySelectorAll('[data-v24-card]')].map((c) => c.getAttribute('data-v24-card'))
    expect(new Set(cards).size).toBe(cards.length)
    const lead = document.querySelector('[data-v24-lead]')?.getAttribute('data-v24-lead')
    if (lead) expect(cards).not.toContain(lead)
  })
  it('one pick holds the whole catalogue, in a row, a list of four and a last row, with one line on why', () => {
    show('editor')
    expect(new Set(sessionLinks()).size).toBe(OTHERS.length)
    expect(document.querySelectorAll('[data-v24-rail]')).toHaveLength(3)
    expect(document.querySelectorAll('[data-v24-list] [data-v24-card]')).toHaveLength(rowSessions(ROWS[1].categories).length)
    expect(document.querySelector('[data-v24-why]')?.textContent).toBe(why(PICK))
  })
  it('one filter: five options in one group, a tap changes the lead card and the list, and nothing empties', () => {
    show('filter')
    const group = screen.getByRole('group', { name: 'Kind of session' })
    const options = within(group).getAllByRole('button')
    expect(options.map((o) => o.textContent)).toEqual(KINDS.map((k) => k.label))
    expect(options.filter((o) => o.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
    expect(options[0].getAttribute('aria-pressed')).toBe('true')
    for (const k of KINDS) {
      fireEvent.click(within(group).getByRole('button', { name: k.label }))
      expect(document.querySelector('[data-v24-lead]')?.getAttribute('data-v24-lead')).toBe(rowSessions([k.category])[0].slug)
      expect(document.querySelectorAll('[data-v24-list] [data-v24-card]').length).toBe(rowSessions([k.category]).length - 1)
      expect(screen.getByRole('heading', { name: k.title })).toBeTruthy()
      expect(document.querySelectorAll('[data-v24-rail]')).toHaveLength(1)
      const first = document.querySelector('[data-v24-creators] [data-v24-creator]')?.getAttribute('data-v24-creator')
      expect(first).toBe(creatorsFor(k.category)[0].slug)
      expect(screen.queryByRole('link', { name: 'Recreate' })).toBeNull()
    }
  })
  it('is wired into the page in place of its sections, and the CSS looks are gone', () => {
    const page = read('src/pages/ExplorePage.tsx')
    expect(page).toContain("lazy(() => import('../v24/DiscoverVariantsV24'))")
    expect(page).toContain("const variant = v24 && layout !== 'now' ? layout : null")
    // The stuck title bar is solid on design 24, so nothing scrolling under it shows through.
    expect(page).toContain("stuck ? (v24 ? 'bg-background-default!' : '')")
    expect(page).not.toContain('data-v24-discover=')
    expect(read('src/index.css')).not.toContain('discover24')
  })
  it('keeps cards and chips still on hover inside a row that scrolls sideways', () => {
    expect(read('src/styles/motion.css')).toMatch(/\.overflow-x-auto :is\(\.u-lift, \.u-press\):hover \{\s*transform: none/)
  })
})
