/// <reference types="node" />
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RELEASES } from './releases'
import { PRODUCTION_VERSIONS, UI_VERSIONS, hasPerScreenChanges } from './versions'

// Design v10 (U261, J350): v9 + the seven approved features. Staging only, cumulative, v1–v9 unchanged.
const css = readFileSync(resolve(process.cwd(), 'src/styles/versions.css'), 'utf8')
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')

describe('design version 10', () => {
  it('is offered on staging after v9 (v11 after it), behind RELEASES.uiV10, and not on production', () => {
    expect(RELEASES.uiV10).toBe(true)
    expect(UI_VERSIONS.map((v) => v.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 121, 122, 123, 124, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24])
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 10)).toBe(false)
  })

  it('inherits every v9 rule: each selector naming v9 also names v10, and none names v1–v3', () => {
    const rules = css.split('}').map((r) => r.split('{')[0]).filter((x) => x.includes("[data-ui-version='9']"))
    expect(rules.length).toBeGreaterThan(30)
    for (const r of rules) expect(r, r).toContain("[data-ui-version='10']")
    const tabs = css.split('\n').find((l) => l.includes("[aria-label='Open menu']"))!
    for (const n of [1, 2, 3]) expect(tabs).not.toContain(`[data-ui-version='${n}']`)
  })

  it('ships a short dialog with a 402px capture and 2–4 short bullets beside every screen', () => {
    const v10 = UI_VERSIONS.find((v) => v.id === 10)!
    expect(hasPerScreenChanges(v10.previews)).toBe(true)
    for (const p of v10.previews!) {
      expect(p.after).toBe(`/versions/v10/${p.key}.webp`)
      expect(p.changes!.length).toBeGreaterThanOrEqual(2)
      expect(p.changes!.length).toBeLessThanOrEqual(4)
      for (const c of p.changes!) expect(c.split(' ').length, c).toBeLessThanOrEqual(8)
    }
    expect(v10.changes.flatMap((c) => c.items).length).toBeLessThanOrEqual(8)
  })

  it('loads the AI brain lazily: only src/v10 screens import it, and pages import those with lazy()', () => {
    for (const dir of ['src/pages', 'src/components/chat', 'src/components/wellness', 'src/layouts']) {
      for (const f of readdirSync(resolve(process.cwd(), dir))) {
        if (!/\.tsx?$/.test(f)) continue
        const src = read(`${dir}/${f}`)
        expect(src, `${dir}/${f}`).not.toMatch(/from '\.\.\/(\.\.\/)?brain'/)
        // Static imports from src/v10 are limited to the light helpers.
        for (const m of src.matchAll(/^import [^\n]* from '(?:\.\.\/)+v10\/([A-Za-z]+)'/gm)) expect(['useV10', 'store'], `${dir}/${f}`).toContain(m[1])
      }
    }
    expect(read('src/v10/store.ts')).not.toMatch(/brain/)
  })
})
