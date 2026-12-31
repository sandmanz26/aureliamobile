import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { act, render } from '@testing-library/react'
import { Moon, Star } from 'lucide-react'
import { afterEach, describe, expect, it } from 'vitest'
import { ICON_SETS, ICON_SET_KEY, setIconSet } from './set'

afterEach(() => act(() => setIconSet('lucide')))

describe('icon sets (J550)', () => {
  it('the generated files cover every Lucide icon the app imports', () => {
    expect(execFileSync('node', ['scripts/icons/build-shim.mjs', '--check'], { encoding: 'utf8' })).toContain('up to date')
  })

  it('every icon has a drawing in the other family, so a set is never mixed', () => {
    const names = [...readFileSync('src/icons/lucide.tsx', 'utf8').matchAll(/^export const (\w+) = swap/gm)].map((m) => m[1])
    const mapped = new Set([...readFileSync('src/icons/phosphorMap.ts', 'utf8').matchAll(/^ {2}(\w+): \w+,$/gm)].map((m) => m[1]))
    expect(names.length).toBeGreaterThan(200)
    expect(names.filter((n) => !mapped.has(n))).toEqual([])
  })

  it('with Lucide chosen an icon is the Lucide icon, unchanged', () => {
    const { container } = render(<Moon size={20} className="text-icon-default" />)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('class')).toContain('lucide-moon')
    expect(svg.getAttribute('stroke-width')).toBe('2')
    expect(svg.getAttribute('width')).toBe('20')
    expect(svg.hasAttribute('data-icon-set')).toBe(false)
  })

  it('the lighter Lucide keeps a line an icon asked for itself', () => {
    act(() => setIconSet('lucide-light'))
    const { container } = render(<><Moon /><Star strokeWidth={1.75} /></>)
    const [a, b] = [...container.querySelectorAll('svg')]
    expect(a.getAttribute('stroke-width')).toBe('1.5')
    expect(b.getAttribute('stroke-width')).toBe('1.75')
  })

  it('a Phosphor set draws the other family once it has loaded, keeps size and class, and fills what was filled', async () => {
    const { container } = render(<><Moon size={20} className="text-icon-default" /><Star className="fill-gold-400 text-gold-400" /></>)
    act(() => setIconSet('phosphor'))
    await act(async () => { await import('./phosphorMap') })
    await act(async () => { await Promise.resolve() })
    const [moon, star] = [...container.querySelectorAll('svg')]
    expect(moon.getAttribute('data-icon-set')).toBe('phosphor')
    expect(moon.getAttribute('width')).toBe('20')
    expect(moon.getAttribute('class')).toContain('text-icon-default')
    expect(moon.getAttribute('class') ?? '').not.toContain('lucide')
    // A regular outline and a solid drawing are different paths.
    act(() => setIconSet('phosphor-fill'))
    expect(container.querySelectorAll('svg')[1].innerHTML).toBe(star.innerHTML)
    expect(localStorage.getItem(ICON_SET_KEY)).toBe('phosphor-fill')
  })

  it('choosing Lucide again forgets the choice', () => {
    act(() => setIconSet('phosphor-bold'))
    act(() => setIconSet('lucide'))
    expect(localStorage.getItem(ICON_SET_KEY)).toBeNull()
    expect(ICON_SETS[0].id).toBe('lucide')
  })
})
