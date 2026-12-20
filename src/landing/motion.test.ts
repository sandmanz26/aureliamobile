import { describe, expect, it } from 'vitest'
import { clamp, colourAt, filledCount, hourLine, illustrativeScore, luminance, mixHex, progressBetween, sectionProgress } from './motion'

describe('landing motion helpers', () => {
  it('clamps and maps progress', () => {
    expect(clamp(2)).toBe(1)
    expect(clamp(-1)).toBe(0)
    expect(progressBetween(50, 0, 100)).toBe(0.5)
    expect(progressBetween(5, 5, 5)).toBe(1)
  })
  it('measures a pinned section', () => {
    expect(sectionProgress(0, 3000, 1000)).toBe(0)
    expect(sectionProgress(-1000, 3000, 1000)).toBe(0.5)
    expect(sectionProgress(-5000, 3000, 1000)).toBe(1)
    expect(sectionProgress(10, 500, 1000)).toBe(0)
  })
  it('interpolates colours', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mixHex('#000', '#fff', 1)).toBe('#ffffff')
    expect(colourAt(['#000000', '#ff0000', '#ffffff'], 0.5)).toBe('#ff0000')
    expect(colourAt(['#000000', '#ff0000', '#ffffff'], 1)).toBe('#ffffff')
    expect(luminance('#ffffff')).toBeCloseTo(1)
    expect(luminance('#000000')).toBe(0)
  })
  it('draws the illustrative score 25 → 85, fastest early', () => {
    expect(illustrativeScore(1)).toBe(25)
    expect(illustrativeScore(8)).toBe(85)
    expect(illustrativeScore(2) - illustrativeScore(1)).toBeGreaterThan(illustrativeScore(8) - illustrativeScore(7))
  })
  it('fills dots and names hours', () => {
    expect(filledCount(0.5, 30)).toBe(15)
    expect(hourLine(23)).toBe('a good hour to wind down')
    expect(hourLine(7)).toBe('a good hour to rise slowly')
  })
})
