import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PUBLISHED_SESSIONS, sessionsInCategory } from '../lib/sessions'
import { DISCOVER_LAYOUTS, NEEDS, forHour, matches, readLayout, writeLayout } from './discoverLab'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')

describe('Discover layouts on design 24 (J539)', () => {
  it('offers the page as it is and four others, and opens on the page as it is', () => {
    expect(DISCOVER_LAYOUTS.map((l) => l.id)).toEqual(['now', 'need', 'feed', 'find', 'time'])
    localStorage.clear()
    expect(readLayout()).toBe('now')
    writeLayout('feed')
    expect(readLayout()).toBe('feed')
    localStorage.setItem('aurelia.v24.discover', 'nonsense')
    expect(readLayout()).toBe('now')
  })
  it('has sessions behind every need', () => {
    for (const n of NEEDS) expect(sessionsInCategory(n.category).length, n.label).toBeGreaterThan(0)
  })
  it('picks a category for every hour of the day', () => {
    expect(forHour(7).category).toBe('Energy')
    expect(forHour(13).category).toBe('Meditations')
    expect(forHour(19).category).toBe('Calm')
    expect(forHour(23).category).toBe('Sleep')
    expect(forHour(2).category).toBe('Sleep')
  })
  it('searches the title, the maker, the category and the tags, every word', () => {
    const s = PUBLISHED_SESSIONS[0]
    expect(matches(s, '')).toBe(true)
    expect(matches(s, s.title.toUpperCase())).toBe(true)
    expect(matches(s, `${s.author.split(' ')[0]} ${s.category}`)).toBe(true)
    expect(matches(s, 'zzzz')).toBe(false)
  })
  it('shows no invented count in the new layouts', () => {
    expect(read('src/v24/DiscoverLabV24.tsx')).not.toMatch(/\.plays\b|\.recreated\b|categoryLabel|\.description\b/)
    expect(read('src/pages/ExplorePage.tsx')).toContain('label={v24 ? filter : categoryLabel(filter)}')
  })
  it('keeps cards and chips still on hover inside a row that scrolls sideways', () => {
    expect(read('src/styles/motion.css')).toMatch(/\.overflow-x-auto :is\(\.u-lift, \.u-press\):hover \{\s*transform: none/)
  })
})
