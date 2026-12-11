/// <reference types="node" />
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RELEASES } from './releases'
import { PRODUCTION_VERSIONS, UI_VERSIONS, hasPerScreenChanges } from './versions'

// Design v11: v10 + the market-validation UX. Staging only, cumulative, v1–v10 unchanged.
const css = readFileSync(resolve(process.cwd(), 'src/styles/versions.css'), 'utf8')
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')

describe('design version 11', () => {
  it('is offered on staging after v10, behind RELEASES.uiV11, and not on production', () => {
    expect(RELEASES.uiV11).toBe(true)
    expect(UI_VERSIONS.find((v) => v.id === 11)).toBeTruthy()
    expect(PRODUCTION_VERSIONS.some((v) => v.ui === 11)).toBe(false)
  })

  it('inherits every v10 rule: each selector naming v10 also names v11', () => {
    const rules = css.split('}').map((r) => r.split('{')[0]).filter((x) => x.includes("[data-ui-version='10']"))
    expect(rules.length).toBeGreaterThan(30)
    for (const r of rules) expect(r, r).toContain("[data-ui-version='11']")
  })

  it('ships a short dialog with a capture and 2–4 short bullets beside every screen', () => {
    const v11 = UI_VERSIONS.find((v) => v.id === 11)!
    expect(hasPerScreenChanges(v11.previews)).toBe(true)
    for (const p of v11.previews!) {
      expect(p.after).toBe(`/versions/v11/${p.key}.webp`)
      expect(p.changes!.length).toBeGreaterThanOrEqual(2)
      expect(p.changes!.length).toBeLessThanOrEqual(4)
      for (const c of p.changes!) expect(c.split(' ').length, c).toBeLessThanOrEqual(8)
    }
    expect(v11.changes.flatMap((c) => c.items).length).toBeLessThanOrEqual(8)
  })

  it('keeps the AI brain lazy: pages import only useV11 and store from src/v11, and the store never names it', () => {
    for (const dir of ['src/pages', 'src/components/chat', 'src/components/wellness', 'src/layouts']) {
      for (const f of readdirSync(resolve(process.cwd(), dir))) {
        if (!/\.tsx?$/.test(f)) continue
        const src = read(`${dir}/${f}`)
        for (const m of src.matchAll(/^import [^\n]* from '(?:\.\.\/)+v11\/([A-Za-z]+)'/gm)) expect(['useV11', 'store'], `${dir}/${f}`).toContain(m[1])
      }
    }
    expect(read('src/v11/store.ts')).not.toMatch(/brain/)
  })
})
