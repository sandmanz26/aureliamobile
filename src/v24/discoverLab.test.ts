import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DISCOVER_LAYOUTS, asLayout } from './discoverLab'

const root = resolve(__dirname, '../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf8')
const css = read('src/styles/discover24.css').replace(/\/\*[\s\S]*?\*\//g, '')
/** Every rule as [selectors, body], with the media wrapper taken off. */
const rules = [...css.replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as const)
const looks = DISCOVER_LAYOUTS.map((l) => l.id).filter((id) => id !== 'now')

describe('Discover looks on design 24 (J540)', () => {
  it('offers the page as it is and four looks, and reads anything unknown as the page as it is', () => {
    expect(DISCOVER_LAYOUTS.map((l) => l.id)).toEqual(['now', 'gallery', 'panels', 'bands', 'editorial'])
    expect(asLayout('bands')).toBe('bands')
    expect(asLayout('feed')).toBe('now')
    for (const l of DISCOVER_LAYOUTS) expect(l.about.length, l.id).toBeGreaterThan(10)
  })
  it('has rules for every look, each for design 24, outside the admin, under the look on the page', () => {
    expect(rules.length).toBeGreaterThan(40)
    for (const id of looks) expect(rules.filter(([s]) => s.includes(`[data-v24-discover='${id}']`)).length, id).toBeGreaterThan(7)
    for (const [selectors] of rules) for (const s of selectors.split(',\n')) {
      expect(s.trim(), s.trim().slice(0, 90)).toMatch(/^:root\[data-ui-version='24'\]:not\(\[data-admin\]\) #root \[data-v24-discover='(gallery|panels|bands|editorial)'\]/)
    }
  })
  it('never hides or reorders a part of the page, and types no colour by hand', () => {
    for (const [s, body] of rules) expect(body, s.slice(0, 90)).not.toMatch(/display:\s*none|visibility:\s*hidden|(^|[;\s])order:|content:/)
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })
  it('is one page: the look is an attribute, and the layouts that changed the content are gone', () => {
    const page = read('src/pages/ExplorePage.tsx')
    expect(page).toContain('data-v24-discover={lookId}')
    expect(page).toContain("const lookId = v24 && layout !== 'now' ? layout : undefined")
    expect(page).not.toContain('DiscoverLabV24')
    expect(existsSync(resolve(root, 'src/v24/DiscoverLabV24.tsx'))).toBe(false)
    expect(read('src/index.css')).toContain("@import './styles/discover24.css';")
  })
  it('shows no invented count beside a category on design 24', () => {
    expect(read('src/pages/ExplorePage.tsx')).toContain('label={v24 ? filter : categoryLabel(filter)}')
  })
})
