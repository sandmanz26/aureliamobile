import { describe, expect, it } from 'vitest'
import { panView } from './akpGraphView'

describe('panView', () => {
  it('moves the view by the pointer travel from the pan start and keeps the zoom', () => {
    expect(panView({ x: 5, y: 5, k: 2 }, { sx: 10, sy: 10, vx: 0, vy: 0 }, { x: 40, y: 25 })).toEqual({ x: 30, y: 15, k: 2 })
  })
  it('works from a captured start, so the gesture ending before React applies it cannot break it', () => {
    const g: { pan?: { sx: number; sy: number; vx: number; vy: number } } = { pan: { sx: 0, sy: 0, vx: 1, vy: 1 } }
    const start = g.pan!
    const update = (v: { x: number; y: number; k: number }) => panView(v, start, { x: 4, y: 4 })
    g.pan = undefined // pointerup before the queued updater runs
    expect(update({ x: 0, y: 0, k: 1 })).toEqual({ x: 5, y: 5, k: 1 })
  })
  it('ignores a non-finite point', () => {
    const v = { x: 1, y: 2, k: 1 }
    expect(panView(v, { sx: 0, sy: 0, vx: 0, vy: 0 }, { x: NaN, y: 3 })).toBe(v)
  })
})
