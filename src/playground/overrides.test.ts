import { beforeEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { applyOverrides, collectKeys, safeCssValue, sanitizeOverrides, swapColors } from './overrides'
import { playgroundUi } from './mode'

function mount() {
  document.head.innerHTML = ''
  document.documentElement.removeAttribute('style')
  delete document.documentElement.dataset.pgTokens
  document.body.innerHTML = `
    <main>
      <section data-pg-section="s.a"><h2 data-pg="s.a.title">Alpha</h2></section>
      <p id="between">between</p>
      <section data-pg-section="s.b"><h2 data-pg="s.b.title">Beta</h2></section>
      <section data-pg-section="s.c">Gamma</section>
    </main>`
}

describe('playground overrides (U288)', () => {
  beforeEach(mount)

  it('reports copy keys with their text and section keys in DOM order', () => {
    const r = collectKeys(document)
    expect(r.copy).toEqual([
      { key: 's.a.title', text: 'Alpha' },
      { key: 's.b.title', text: 'Beta' },
    ])
    expect(r.sections.map((s) => s.key)).toEqual(['s.a', 's.b', 's.c'])
  })

  it('applies copy and restores the original when the override goes', () => {
    applyOverrides(document, { copy: { 's.a.title': 'Hello' } })
    expect(document.querySelector('[data-pg="s.a.title"]')!.textContent).toBe('Hello')
    expect(collectKeys(document).copy[0]).toEqual({ key: 's.a.title', text: 'Alpha' })
    applyOverrides(document, {})
    expect(document.querySelector('[data-pg="s.a.title"]')!.textContent).toBe('Alpha')
  })

  it('sets and clears tokens on :root', () => {
    applyOverrides(document, { tokens: { '--color-brand-default': '#123456' } })
    expect(document.documentElement.style.getPropertyValue('--color-brand-default')).toBe('#123456')
    applyOverrides(document, {})
    expect(document.documentElement.style.getPropertyValue('--color-brand-default')).toBe('')
  })

  it('hides sections and shows them again', () => {
    applyOverrides(document, { sections: { s: { hidden: ['s.b'] } } })
    expect(document.querySelector('[data-pg-section="s.b"]')!.hasAttribute('data-pg-hidden')).toBe(true)
    applyOverrides(document, {})
    expect(document.querySelector('[data-pg-section="s.b"]')!.hasAttribute('data-pg-hidden')).toBe(false)
  })

  it('reorders sections among their own slots and leaves other children in place', () => {
    applyOverrides(document, { sections: { s: { order: ['s.c', 's.a', 's.b'] } } })
    const main = document.querySelector('main')!
    expect(main.hasAttribute('data-pg-ordered')).toBe(true)
    const order = (sel: string) => Number((document.querySelector(sel) as HTMLElement).style.order)
    expect(order('[data-pg-section="s.c"]')).toBe(0)
    expect(order('#between')).toBe(1)
    expect(order('[data-pg-section="s.a"]')).toBe(2)
    expect(order('[data-pg-section="s.b"]')).toBe(3)
    applyOverrides(document, {})
    expect(main.hasAttribute('data-pg-ordered')).toBe(false)
    expect((document.querySelector('#between') as HTMLElement).style.order).toBe('')
  })

  it('leaves the layout alone when the asked order is the current one', () => {
    applyOverrides(document, { sections: { s: { order: ['s.a', 's.b', 's.c'] } } })
    expect(document.querySelector('main')!.hasAttribute('data-pg-ordered')).toBe(false)
  })

  it('keeps only known, safe keys', () => {
    const o = sanitizeOverrides(
      {
        tokens: { '--color-brand-default': '#111111', '--x': 'red;}body{', '--unknown': '#000000', color: 'red' },
        swaps: { '#f2b705': '#00aa00', '#zzz': '#000000' },
        copy: { 's.a.title': 'Hi', 'nope.key': 'x', 's.b.title': 5 },
        sections: { s: { hidden: ['s.a', 'nope'], order: 'bad' }, t: {} },
        extra: 1,
      },
      { tokens: ['--color-brand-default', '--x'], copy: ['s.a.title', 's.b.title'], sections: ['s.a', 's.b'] },
    )
    expect(o).toEqual({
      tokens: { '--color-brand-default': '#111111' },
      swaps: { '#F2B705': '#00AA00' },
      copy: { 's.a.title': 'Hi' },
      sections: { s: { hidden: ['s.a'] } },
    })
    expect(sanitizeOverrides(null)).toEqual({})
    expect(safeCssValue('url(https://x)')).toBe(false)
  })

  it('swaps a colour as hex and as the rgb() a browser serialises', () => {
    const swaps = { '#F2B705': '#00AA00' }
    expect(swapColors('linear-gradient(135deg, #f2b705 0%, #FFE682 100%)', swaps)).toBe('linear-gradient(135deg, #00AA00 0%, #FFE682 100%)')
    expect(swapColors('rgb(242, 183, 5)', swaps)).toBe('rgb(0, 170, 0)')
    expect(swapColors('rgba(242, 183, 5, 0.7)', swaps)).toBe('rgba(0, 170, 0, 0.7)')
    expect(swapColors('rgb(242 183 5 / 0.5)', swaps)).toBe('rgb(0 170 0 / 0.5)')
    expect(swapColors('rgb(1, 2, 3)', swaps)).toBe('rgb(1, 2, 3)')
  })

  it('reads the design version from ?ui and defaults to v14', () => {
    expect(playgroundUi('?ui=13')).toBe(13)
    expect(playgroundUi('?ui=14')).toBe(14)
    expect(playgroundUi('?ui=9')).toBe(14)
    expect(playgroundUi('')).toBe(14)
  })

  it('is inert outside the playground build: every hook is gated on PLAYGROUND', () => {
    const gated: [string, string][] = [
      ['src/main.tsx', 'PLAYGROUND ?'],
      ['src/App.tsx', 'PLAYGROUND ? <PlaygroundBridge />'],
      ['src/components/SiteLock.tsx', 'if (PLAYGROUND ||'],
      ['src/auth/AuthContext.tsx', 'useState(() => PLAYGROUND ||'], // U317: or a browser in the real check-in pilot
      ['src/versions/versions.ts', 'if (PLAYGROUND) return playgroundUi()'],
      ['src/lib/photos.ts', 'if (PLAYGROUND) return'],
      ['src/demo/FeatureFlags.tsx', 'enabled: !PLAYGROUND'],
    ]
    for (const [file, needle] of gated) expect(readFileSync(file, 'utf8'), file).toContain(needle)
  })
})
