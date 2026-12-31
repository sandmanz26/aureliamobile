import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { LOOK_CONTROLS, LOOK_NOW, cleanLook, lookText, readLook, setLook } from './look'

const read = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8')

describe('the review panel of design 24 (J539)', () => {
  beforeEach(() => setLook(LOOK_NOW))
  it('offers the app as it is in every control, and that is where it starts', () => {
    for (const c of LOOK_CONTROLS) expect(c.options.some((o) => o.id === 'now'), c.key).toBe(true)
    expect(readLook()).toEqual(LOOK_NOW)
  })
  it('keeps a choice on the device and drops anything a control does not offer', () => {
    setLook({ progress: 'night', space: 'roomy' })
    expect(readLook()).toMatchObject({ progress: 'night', space: 'roomy', depth: 'now' })
    expect(JSON.parse(localStorage.getItem('aurelia.v24.look') ?? '{}').progress).toBe('night')
    expect(cleanLook({ progress: 'nonsense', depth: 'soft' })).toEqual({ ...LOOK_NOW, depth: 'soft' })
  })
  it('copies the page, the screen and every choice as plain text', () => {
    const text = lookText({ ...LOOK_NOW, progress: 'bento' }, '/wellness', 402, 874)
    expect(text.split('\n')).toEqual(['Aurelia look · design 24', 'page: /wellness', 'screen: 402 x 874', 'progress: bento (3 · Tiles)', 'space: now', 'depth: now', 'discover: now'])
  })
  it('has a rule in the stylesheet for every look that is CSS only, on design 24 and outside the admin', () => {
    const css = read('src/styles/motion.css')
    for (const c of LOOK_CONTROLS) {
      if (c.key === 'discover') continue
      for (const o of c.options) if (o.id !== 'now') expect(css, `${c.key}:${o.id}`).toContain(`[data-v24-${c.key}='${o.id}']`)
    }
    for (const m of css.matchAll(/^.*\[data-v24-(?:progress|space|depth)[^{]*\{/gm)) expect(m[0], m[0].slice(0, 60)).toMatch(/\[data-ui-version='24'\].*:not\(\[data-admin\]\)/)
  })
  it('has five looks for Progress, and none of them hides or reorders a part of the page', () => {
    expect(LOOK_CONTROLS[0].options.map((o) => o.id)).toEqual(['now', 'sunrise', 'night', 'bento', 'editorial', 'glow'])
    const css = read('src/styles/motion.css')
    const rules = [...css.matchAll(/^.*\[data-v24-progress=[^{]*\{[^}]*\}/gm)].map((m) => m[0])
    expect(rules.length).toBeGreaterThan(30)
    for (const rule of rules) expect(rule, rule.slice(0, 80)).not.toMatch(/display:\s*none|visibility:\s*hidden/)
  })
  it('shows the Progress looks on Progress itself, not only behind the Look button (J542)', () => {
    expect(read('src/v23/ProgressHomeV23.tsx')).toContain('{v24 && <LookSwitchV24 control="progress" />}')
  })
  it('is opened from the bar that is on every page, and only on design 24', () => {
    const bar = read('src/versions/StagingBar.tsx')
    expect(bar).toContain('data-v24-look-open')
    expect(bar).toMatch(/const look = useV24\(\) && !pathname\.startsWith\('\/admin'\)/)
  })
})
