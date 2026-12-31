import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { LOOK_CHOSEN, LOOK_CONTROLS, LOOK_NOW, cleanLook, lookText, readLook, setLook } from './look'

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
    expect(LOOK_CONTROLS[0].options.map((o) => o.id)).toEqual(['now', 'tidy', 'dense'])
    expect(LOOK_CONTROLS[1].options.map((o) => o.id)).toEqual(['now', 'tidy', 'large'])
    for (const c of LOOK_CONTROLS) expect(c.options.some((o) => o.id === 'now'), c.key).toBe(true)
    for (const c of LOOK_CONTROLS) for (const o of c.options) expect(o.about.length, `${c.key}:${o.id}`).toBeGreaterThan(8)
    expect(readLook()).toEqual(LOOK_NOW)
  })

  it('keeps a choice on the device and drops anything a control does not offer, old choices included', () => {
    setLook({ space: 'tidy', type: 'large' })
    expect(readLook()).toMatchObject({ space: 'tidy', type: 'large', depth: 'now' })
    expect(JSON.parse(localStorage.getItem('aurelia.v24.look.2') ?? '{}').space).toBe('tidy')
    // What the panel offered before: a Progress look, spacing called tight, roomy, balanced or airy, type called clear.
    expect(cleanLook({ progress: 'night', space: 'balanced', type: 'clear', depth: 'soft' })).toEqual({ ...LOOK_CHOSEN, depth: 'soft' })
  })

  it('opens on the product owner’s choice (J551), which every control offers, and still offers the app as built', () => {
    expect(LOOK_CHOSEN).toEqual({ space: 'dense', type: 'tidy', depth: 'soft', discover: 'editor' })
    expect(cleanLook({})).toEqual(LOOK_CHOSEN)
    expect(cleanLook(LOOK_NOW)).toEqual(LOOK_NOW)
  })

  it('copies the page, the screen and every choice as plain text', () => {
    const text = lookText({ ...LOOK_NOW, space: 'tidy', type: 'tidy' }, '/explore', 402, 874)
    expect(text.split('\n')).toEqual(['Aurelia look · design 24', 'page: /explore', 'screen: 402 x 874', 'space: tidy (Tidy)', 'type: tidy (Tidy)', 'depth: now', 'discover: now'])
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
    expect(css).not.toMatch(/data-v24-(?:space|type)='(?:tight|roomy|compact|balanced|airy|clear|editorial)'/)
  })

  it('gives every spacing preset one gap for each job, on a 4px grid, with more space above a heading than under it', () => {
    const names = ['top', 'above', 'title', 'section', 'head', 'block', 'card', 'bottom']
    for (const id of ['tidy', 'dense']) {
      const block = vars(id)
      for (const n of names) {
        expect(px(block, n), `${id} ${n}`).toBeGreaterThan(0)
        expect(px(block, n) % 4, `${id} ${n} on the grid`).toBe(0)
      }
      expect(px(block, 'section'), `${id}: section >= 2 x head`).toBeGreaterThanOrEqual(2 * px(block, 'head'))
      expect(px(block, 'section'), `${id}: a section is further than a block`).toBeGreaterThan(px(block, 'block'))
    }
    // Dense is a step closer than Tidy in every job, not a near copy of it.
    for (const n of names) expect(px(vars('dense'), n), n).toBeLessThan(px(vars('tidy'), n))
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
    expect(type.length).toBeGreaterThanOrEqual(12)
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

  it('brings every screen to one title band: the same space over a title and under it', () => {
    // Each screen that has a title has a rule that works from the two variables, whatever its own band is made of.
    for (const sel of ["[data-desk='library'] > .u-sticky-top", '[data-desk] > header.u-sticky-top.py-16', '[data-desk].py-16:has(> header.u-sticky-top)', 'header.u-sticky-top.h-68', '[data-v24-chats-page]', "section[data-v24-at='create'][data-v24-next]"]) {
      const rule = panel.split('\n').find((l) => l.includes(`#root ${sel} {`) || l.includes(`#root .u-page ${sel} {`))
      expect(rule, sel).toBeTruthy()
      expect(rule, sel).toContain('var(--v24-s-above)')
    }
    // A title beside tools sits in a 44px row; the rules follow the title's line height, which a type preset changes.
    expect(panel).toContain('--v24-title-off: calc((44px - var(--v24-title-lh)) / 2)')
    expect(panel).toMatch(/\[data-v24-type='tidy'\]:not\(\[data-admin\]\) \{ --v24-title-lh: 28px; \}/)
    expect(panel).toMatch(/\[data-v24-type='large'\]:not\(\[data-admin\]\) \{ --v24-title-lh: 36px; \}/)
  })

  it('leaves the chapter screen out of the type presets, and the Create greeting out of Large', () => {
    const rules = panel.split('\n').filter((l) => /\[data-v24-type='(tidy|large)'\][^{]*#root/.test(l))
    expect(rules.length).toBeGreaterThanOrEqual(12)
    for (const r of rules) expect(r, r.slice(60, 140)).toContain(':not([data-v24-chapter] *)')
    // The greeting is an h1: J536 gives it 24. Large may not give it more (it would wrap); Tidy may give it less.
    const large = rules.filter((r) => r.includes("[data-v24-type='large']") && / h1/.test(r))
    expect(large).toHaveLength(1)
    expect(large[0]).toContain('h1:not([data-v24-greeting])')
    const home = read('src/pages/HomePage.tsx')
    expect(home.match(/data-v24-greeting=\{v24 \? '' : undefined\}/g)).toHaveLength(2)
  })

  it('keeps Sessions titles whole on design 24: the title box is as tall as its line', () => {
    const page = read('src/pages/SessionsPage.tsx')
    expect(page).toContain("`${honest ? 'h-20' : 'h-16'} truncate text-[14px] leading-[20px] ")
    expect(page).toContain("data-v24-session-card={honest ? '' : undefined}")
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
