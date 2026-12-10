/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PRODUCTION_VERSIONS, UI_VERSIONS } from './versions'

// Design v9 (A93): v8 + simplicity. Staging only, cumulative, v1–v8 unchanged.
const css = readFileSync(resolve(process.cwd(), 'src/styles/versions.css'), 'utf8')

describe('design version 9', () => {
  it('is offered on staging after v8, and not on production', () => {
    expect(UI_VERSIONS.map((v) => v.id).slice(0, 9)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 9)).toBe(false)
  })

  it('has a short "what changes" dialog', () => {
    const v9 = UI_VERSIONS.find((v) => v.id === 9)!
    const items = v9.changes.flatMap((c) => c.items)
    expect(items.length).toBeLessThanOrEqual(10)
    expect(items.join(' ')).toMatch(/three questions/)
  })

  it('keeps the tab bar (inherits v4–v8) without widening it to v1–v3', () => {
    const line = css.split('\n').find((l) => l.includes("[aria-label='Open menu']"))!
    expect(line).toContain("[data-ui-version='9']")
    for (const n of [1, 2, 3]) expect(line).not.toContain(`[data-ui-version='${n}']`)
  })

  it('scopes its own rules to v9 only', () => {
    const own = css.slice(css.indexOf('Version 9: simplicity'))
    const selectors = own.split('}').map((r) => r.split('{')[0]).filter((x) => /v9-|data-v9-hide/.test(x))
    expect(selectors.length).toBeGreaterThan(0)
    // Widened to v10 in U261 (v10 inherits v9); never to v1–v8.
    for (const s of selectors) {
      expect(s).toContain("[data-ui-version='9']")
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) expect(s).not.toContain(`[data-ui-version='${n}']`)
    }
  })
})
