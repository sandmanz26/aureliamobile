import { describe, expect, it } from 'vitest'
import { faceFor, recommendations, shareText, storyCards, storyData } from './journeyStory'

describe('journey story (v8)', () => {
  const d = storyData([])

  it('reads the example from the model: chapter 3, 25 → 32, 11% of the way', () => {
    expect(d.example).toBe(true)
    expect(d.chaptersDone).toBe(3)
    expect(d.start).toBe(25)
    expect(d.now).toBe(32)
    expect(d.percent).toBe(11)
    expect(d.next).toEqual({ chapter: 4, minutes: 4 })
  })

  it('shows whole numbers only, and the driver share rounded to 5%', () => {
    for (const n of [d.start, d.now, d.percent]) expect(Number.isInteger(n)).toBe(true)
    expect(d.driver).not.toBeNull()
    expect(d.driver!.share % 5).toBe(0)
    expect(d.driver!.chapters).toBeGreaterThan(0)
    expect(d.driver!.minutes).toBeGreaterThan(0)
  })

  it('has six cards in order, and a share line', () => {
    expect(storyCards(d)).toEqual(['chapters', 'score', 'way', 'driver', 'next', 'share'])
    expect(shareText(d)).toContain('25 → 32')
  })

  it('maps scores to five faces', () => {
    expect([faceFor(0), faceFor(25), faceFor(85), faceFor(100)]).toEqual([0, 1, 4, 4])
  })

  it('recommends the next chapter first, each with a title, a line and minutes', () => {
    const r = recommendations(d)
    expect(r[0].kind).toBe('chapter')
    expect(r.length).toBeGreaterThanOrEqual(3)
    for (const x of r) {
      expect(x.title.length).toBeGreaterThan(0)
      expect(x.line.length).toBeLessThan(60)
      expect(x.minutes).toBeGreaterThan(0)
    }
  })

  it('gives every card two front stats and a back with three facts, a power of 5–100 rounded to 5, and a top line (U228)', () => {
    for (const x of recommendations(d)) {
      expect(x.stats).toHaveLength(2)
      expect(x.back.facts).toHaveLength(3)
      expect(x.back.power % 5).toBe(0)
      expect(x.back.power).toBeGreaterThanOrEqual(5)
      expect(x.back.power).toBeLessThan(100)
      expect(x.back.top.value.length).toBeGreaterThan(0)
      expect(x.back.why.length).toBeLessThan(60)
    }
  })
})
