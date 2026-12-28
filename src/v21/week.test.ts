import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { weekDays } from './week'

const DAY = 86_400_000
const now = new Date('2026-12-25T21:30:00').getTime()

describe('v21: the week as seven days', () => {
  it('is seven days, oldest first, today last', () => {
    const d = weekDays(now, [])
    expect(d).toHaveLength(7)
    expect(d.at(-1)!.today).toBe(true)
    expect(d.filter((x) => x.today)).toHaveLength(1)
    expect(d.every((x) => !x.on)).toBe(true)
    expect(d.at(-1)!.letter).toBe('F') // 25 December 2026 is a Friday
  })
  it('lights the days that had a chapter, once each, and nothing older than a week', () => {
    const d = weekDays(now, [now, now - 1000, now - 2 * DAY, now - 9 * DAY])
    expect(d.map((x) => x.on)).toEqual([false, false, false, false, true, false, true])
  })
})

describe('v21: the motion rules', () => {
  const css = readFileSync('src/v21/v21.css', 'utf8')
  it('names a version on every rule, so older versions cannot move', () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => /\{/.test(l) && !/^\s*(@|from|to|\d)/.test(l) && !/^@keyframes/.test(l))
    expect(rules.length).toBeGreaterThan(15)
    for (const r of rules) expect(r.trim()).toMatch(/^:root:is\((\[data-ui-version='20'\], )?\[data-ui-version='21'\], \[data-ui-version='22'\]\)/)
  })
  it('keeps the light still for health notes that rule out a breathing pace', () => {
    expect(css).toMatch(/\[data-v21-ring='still'\]\) \.v21-breath \{ animation: none/)
    expect(readFileSync('src/v20/CareV20.tsx', 'utf8')).toMatch(/n === 'breathing' \|\| n === 'panic'/)
  })
  it('switches every animation off for people who ask for less motion', () => {
    const reduce = css.slice(css.indexOf('prefers-reduced-motion'))
    for (const name of css.match(/\.v21-[a-z]+(?=[^{]*\{[^}]*animation:)/g) ?? []) expect(reduce).toContain(name)
  })
})
