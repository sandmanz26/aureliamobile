import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { LOOK_CONTROLS, LOOK_NOW, cleanLook, lookText, readLook, setLook } from './look'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')
const css = read('src/styles/motion.css')
/** The rules of the panel: from its comment to the end of the stylesheet. */
const panel = css.slice(css.indexOf('/* J539, reworked in J546'))
const px = (block: string, name: string) => Number(new RegExp(`--v24-s-${name}: (\\d+)px`).exec(block)?.[1])
const vars = (id: string) => new RegExp(`\\[data-v24-space='${id}'\\]:not\\(\\[data-admin\\]\\) \\{([^}]*)\\}`).exec(panel)?.[1] ?? ''

describe('the review panel of design 24 (J539, J546)', () => {
  beforeEach(() => setLook(LOOK_NOW))

  it('offers spacing and typography first, then depth and Discover, each with the app as it is', () => {
    expect(LOOK_CONTROLS.map((c) => c.key)).toEqual(['space', 'type', 'depth', 'discover'])
    expect(LOOK_CONTROLS[0].options.map((o) => o.id)).toEqual(['now', 'compact', 'balanced', 'airy'])
    expect(LOOK_CONTROLS[1].options.map((o) => o.id)).toEqual(['now', 'compact', 'clear', 'editorial'])
    for (const c of LOOK_CONTROLS) expect(c.options.some((o) => o.id === 'now'), c.key).toBe(true)
    for (const c of LOOK_CONTROLS) for (const o of c.options) expect(o.about.length, `${c.key}:${o.id}`).toBeGreaterThan(8)
    expect(readLook()).toEqual(LOOK_NOW)
  })

  it('keeps a choice on the device and drops anything a control does not offer, old choices included', () => {
    setLook({ space: 'balanced', type: 'clear' })
    expect(readLook()).toMatchObject({ space: 'balanced', type: 'clear', depth: 'now' })
    expect(JSON.parse(localStorage.getItem('aurelia.v24.look') ?? '{}').space).toBe('balanced')
    // What the panel offered before J546: a Progress look, and spacing called tight or roomy.
    expect(cleanLook({ progress: 'night', space: 'roomy', type: 'nonsense', depth: 'soft' })).toEqual({ ...LOOK_NOW, depth: 'soft' })
  })

  it('copies the page, the screen and every choice as plain text', () => {
    const text = lookText({ ...LOOK_NOW, space: 'balanced', type: 'clear' }, '/explore', 402, 874)
    expect(text.split('\n')).toEqual(['Aurelia look · design 24', 'page: /explore', 'screen: 402 x 874', 'space: balanced (Balanced)', 'type: clear (Clear)', 'depth: now', 'discover: now'])
  })

  it('has rules for every choice that is CSS, each on design 24 and outside the admin, and none left for Progress', () => {
    for (const c of LOOK_CONTROLS) {
      if (c.key === 'discover') continue
      for (const o of c.options) if (o.id !== 'now') expect(panel, `${c.key}:${o.id}`).toContain(`[data-v24-${c.key}='${o.id}']`)
    }
    const rules = [...panel.matchAll(/^\s*:root[^{]*\{/gm)].map((m) => m[0])
    expect(rules.length).toBeGreaterThan(30)
    for (const r of rules) expect(r, r.slice(0, 70)).toMatch(/^\s*:root\[data-ui-version='24'\][^ ]*:not\(\[data-admin\]\)/)
    expect(css).not.toContain('data-v24-progress')
    expect(css).not.toMatch(/data-v24-space='(?:tight|roomy)'/)
  })

  it('gives every spacing preset one gap for each job, on a 4px grid, with more space above a heading than under it', () => {
    const names = ['top', 'title', 'section', 'head', 'block', 'card', 'bottom']
    for (const id of ['compact', 'balanced', 'airy']) {
      const block = vars(id)
      for (const n of names) {
        expect(px(block, n), `${id} ${n}`).toBeGreaterThan(0)
        expect(px(block, n) % 4, `${id} ${n} on the grid`).toBe(0)
      }
      expect(px(block, 'section'), `${id}: section >= 2 x head`).toBeGreaterThanOrEqual(2 * px(block, 'head'))
      expect(px(block, 'section'), `${id}: a section is further than a block`).toBeGreaterThan(px(block, 'block'))
    }
    expect(px(vars('compact'), 'section')).toBeLessThan(px(vars('balanced'), 'section'))
    expect(px(vars('balanced'), 'section')).toBeLessThan(px(vars('airy'), 'section'))
    // Every variable a preset defines is used by a rule.
    for (const n of names) expect(panel, n).toContain(`var(--v24-s-${n})`)
  })

  it('keeps the spacing off the screens that fill the viewport themselves, and on phones', () => {
    expect(panel).toMatch(/\.u-page:not\(:has\(\[data-v24-chapter\], \[data-onboarding\], \.h-dvh, \[class\*='100dvh'\]\)\) \{ padding-top: var\(--v24-s-top\)/)
    const outside = panel.replace(/@media \(max-width: 1023\.98px\) \{[\s\S]*?\n\}/g, '')
    expect(outside).not.toMatch(/margin-top|padding-top|font-size/)
  })

  it('sets type only from the scale and the weight tokens, and never under 12px', () => {
    const type = [...panel.matchAll(/^.*\[data-v24-type='[a-z]+'\][^{]*\{([^}]*)\}/gm)].map((m) => m[1])
    expect(type.length).toBeGreaterThanOrEqual(15)
    for (const body of type) {
      for (const m of body.matchAll(/font-size: ([^;]+);/g)) {
        expect(m[1], body).toMatch(/^var\(--text-(\d+)\)$/)
        expect(Number(/--text-(\d+)/.exec(m[1])?.[1]), body).toBeGreaterThanOrEqual(12)
      }
      for (const m of body.matchAll(/line-height: ([^;]+);/g)) expect(m[1], body).toMatch(/^var\(--text-\d+--line-height\)$/)
      for (const m of body.matchAll(/font-weight: ([^;]+);/g)) expect(m[1], body).toMatch(/^var\(--font-weight-(regular|semibold)\)( !important)?$/)
    }
    const tokens = read('src/styles/tokens.css')
    for (const n of new Set([...panel.matchAll(/var\(--text-(\d+)\)/g)].map((m) => m[1]))) expect(tokens, n).toContain(`--text-${n}:`)
  })

  it('is opened from the bar that is on every page, and only on design 24', () => {
    const bar = read('src/versions/StagingBar.tsx')
    expect(bar).toContain('data-v24-look-open')
    expect(bar).toContain('spacing &amp; type')
    expect(bar).toMatch(/const look = useV24\(\) && !pathname\.startsWith\('\/admin'\)/)
  })

  it('shows nothing for a control a page still names after it was removed', () => {
    expect(read('src/v24/LookSwitchV24.tsx')).toMatch(/if \(!c\) return null/)
  })
})
