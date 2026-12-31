import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/styles/motion.css', 'utf8')
const block = css.slice(css.indexOf('/* GRADIENTS (J550)'))

describe('gradients of design 24 (J550)', () => {
  it('has its block, at the end of motion.css', () => {
    expect(css.indexOf('/* GRADIENTS (J550)')).toBeGreaterThan(0)
  })
  it('every rule is design 24 outside the admin', () => {
    const rules = block.split('\n').filter((l) => /\{\s*$/.test(l) && !/^\s*(@|from|to|\d+%)/.test(l) && !l.startsWith('  '))
    expect(rules.length).toBeGreaterThan(6)
    for (const r of rules) expect(r, r).toContain(":root[data-ui-version='24']:not([data-admin])")
  })
  it('types no colour by hand: tokens, black for the mask and transparent only', () => {
    expect(block).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(block).not.toMatch(/rgba?\(/)
    for (const m of block.matchAll(/var\(--color-([a-z]+)-\d+\)/g)) expect(['gold', 'amber']).toContain(m[1])
  })
  it('moves nothing under reduce-motion: the aura stops, and the sheet light rests where it ends', () => {
    expect(block).toMatch(/prefers-reduced-motion: reduce\) \{\s*:root\[data-ui-version='24'\]:not\(\[data-admin\]\) \.v24-aura > span \{ animation: none; \}/)
    // The registered properties start at the values the sweep ends on.
    expect(block).toMatch(/@property --v24-glow \{[^}]*initial-value: 0\.42/)
    expect(block).toMatch(/100% \{ --v24-glow: 0\.42; --v24-glow-x: 72%; \}/)
  })
  it('the aura animates transforms only, and never takes a tap', () => {
    for (const m of block.matchAll(/@keyframes v24-aura-\w \{(.*)\}/g)) expect(m[1].replace(/(from|to) \{ transform: [^;]+; \}/g, '').trim()).toBe('')
    expect(block).toMatch(/\.v24-aura \{[^}]*pointer-events: none/)
  })
})
