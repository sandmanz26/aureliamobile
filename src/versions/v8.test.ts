/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { brainMetrics } from '../admin/data/aiBrain'
import { v8MetricRows } from '../admin/data/v8Metrics'
import { V8_FEATURES } from './v8Features'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from './versions'

// Design v8 (U222, J311): staging only, cumulative, and scoped so v1–v7 render unchanged.
// Read from disk: a `?raw` import of a .css file comes back empty under Vitest.
const css = readFileSync(resolve(process.cwd(), 'src/styles/versions.css'), 'utf8')

describe('design version 8', () => {
  it('is offered on staging after v7, and not on production', () => {
    expect(UI_VERSIONS.map((v) => v.id).slice(0, 8)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 8)).toBe(false)
  })

  it('says in its "what changes" dialog that its uplifts are assumptions wired to MVP targets', () => {
    const v8 = UI_VERSIONS.find((v) => v.id === 8)!
    const wired = v8.changes.find((c) => c.group.startsWith('Wired to MVP targets'))!
    expect(wired.group).toContain('assumptions')
    expect(wired.items).toHaveLength(V8_FEATURES.length)
    for (const line of wired.items) expect(line).toMatch(/\(assumed\)/)
  })

  it('scopes every v8 rule to data-ui-version 8, 9 and 10 only, so v1–v7 never match it', () => {
    const rules = css.split('}').filter((r) => /\.v8-/.test(r.split('{')[0] ?? ''))
    expect(rules.length).toBeGreaterThan(5)
    for (const r of rules) {
      const selector = r.split('{')[0]
      if (!/\.v8-/.test(selector) || selector.includes('@keyframes')) continue
      for (const part of selector.split(/,(?![^(]*\))/)) {
        if (!/\.v8-/.test(part)) continue
        // v9 inherits v8 (A93), v10 inherits v9 (U261), v11 inherits v10, v12 inherits v11, v13 branches off v8, and v14 is v13: widened with :is(), never to v1–v7.
        expect(part).toContain(":root:is([data-ui-version='8'], [data-ui-version='9'], [data-ui-version='10'], [data-ui-version='11'], [data-ui-version='121'], [data-ui-version='122'], [data-ui-version='123'], [data-ui-version='124'], [data-ui-version='13'], [data-ui-version='14'], [data-ui-version='15'], [data-ui-version='16'], [data-ui-version='17'], [data-ui-version='18'], [data-ui-version='19'], [data-ui-version='20'], [data-ui-version='21'], [data-ui-version='22'], [data-ui-version='23'], [data-ui-version='24'])")
      }
    }
  })

  it('keeps the v4 tab bar in v8, without widening it to v1–v3', () => {
    const line = css.split('\n').find((l) => l.includes("[aria-label='Open menu']"))!
    expect(line).toContain("[data-ui-version='8']")
    for (const n of [1, 2, 3]) expect(line).not.toContain(`[data-ui-version='${n}']`)
  })

  it('respects reduced motion for the story and the deck', () => {
    const reduced = css.slice(css.indexOf('Version 8')).split('@media (prefers-reduced-motion: reduce)')[1] ?? ''
    for (const cls of ['.v8-bar-fill', '.v8-card-in', '.v8-flip-inner', '.v8-swipe-card']) expect(reduced).toContain(cls)
  })
})

describe('v8 features wired to the AI brain’s MVP targets', () => {
  const metrics = brainMetrics()

  it('repeats the brain’s target for every metric the brain has', () => {
    for (const f of V8_FEATURES) {
      const m = metrics.find((x) => x.id === f.metric)
      if (f.target == null) expect(m).toBeUndefined()
      else expect(m?.target).toBe(f.target)
    }
  })

  it('shows v7 → v8 as the brain’s prediction plus the assumed uplift', () => {
    for (const r of v8MetricRows()) {
      if (r.before == null) continue
      expect(r.after).toBeCloseTo(Math.min(1, r.before + r.uplift), 10)
    }
  })
})
