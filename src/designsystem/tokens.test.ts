import { describe, expect, it } from 'vitest'
import raw from '../../design-tokens/figma-export.json?raw'
import { parseExport, semanticUsage } from './tokens'

describe('design system tokens', () => {
  const t = parseExport(raw)

  it('counts the same variables the design-system history records', () => {
    // 257 since J533 (radius 20 and 40, not in Figma yet); 255 since J521: the four dusk colours are in the snapshot and not in Figma yet (docs/DESIGN-SYSTEM-HISTORY.md).
    expect(t.total).toBe(257)
    expect(Object.fromEntries(t.collections.map((c) => [c.name, c.count]))).toEqual({
      'Aurelia Brand': 72,
      'Aurelia Primitives': 68,
      'Aurelia Semantic': 33,
      'Aurelia Numbers': 52,
      'Aurelia Typography': 32,
    })
  })

  it('lists all sixteen text styles with sizes from the scale', () => {
    expect(t.textStyles).toHaveLength(16)
    expect(t.textStyles.find((s) => s.name === 'display')).toMatchObject({ size: 48, lineHeight: 56, weightValue: 600 })
  })

  it('keeps the radius scale closed and ordered', () => {
    // 20 and 40 since J533: asked for by the product owner for design 24's rounder look; not in Figma yet.
    expect(t.radius.map(([k]) => k)).toEqual(['0', '2', '4', '8', '12', '16', '20', '24', '32', '40', 'full'])
  })

  it('names what every semantic colour is for', () => {
    expect(t.semantic.every((s) => semanticUsage(s.name))).toBe(true)
  })
})
