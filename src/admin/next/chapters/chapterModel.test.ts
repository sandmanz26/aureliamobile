import { describe, expect, it } from 'vitest'
import { sleepTime } from '../../data/chapters'
import { chapterAnatomy, compareModels, flipTable, phaseChain, proposalCap } from './chapterModel'

describe('chapter model, explained', () => {
  it('anatomises a real sleep chapter: five slots, a phase, a check-in', () => {
    const a = chapterAnatomy(7)
    expect(a.of).toBe(42)
    expect(a.slots.map((s) => s.role)).toEqual(['Leads', 'Supports', 'Voice', 'Music', 'Image'])
    expect(a.scoreAfter).toBeGreaterThan(a.scoreBefore)
    expect(a.checkIn.questions.length).toBeGreaterThan(0)
  })

  it('chains the three phases over all 42 sleep chapters', () => {
    const p = phaseChain()
    expect(p.reduce((s, r) => s + r.chapters, 0)).toBe(42)
    expect(p[0].firstChapter).toBe(1)
    expect(p[1].firstChapter).toBe(p[0].lastChapter + 1)
    expect(p[2].lastChapter).toBe(42)
  })

  it('compares like for like: same chapters, listens and minutes; only days differ', () => {
    const t = sleepTime()
    const { today, proposal } = compareModels(t)
    expect(proposal.chapters).toBe(today.chapters)
    expect(proposal.listens).toBe(today.listens)
    expect(proposal.listeningMinutes).toBe(today.listeningMinutes)
    expect(today.listeningMinutes).toBe(t.totalMinutes)
    expect(today.days).toBe(t.days)
    expect(proposal.days).toBeGreaterThan(today.days)
    expect(proposal.restDays).toBe(Math.floor(proposal.days / 7))
  })

  it('applies the proposal caps: rest day 7, easier week 1, half in week 4', () => {
    expect(proposalCap(7, 15)).toBe(0)
    expect(proposalCap(1, 15)).toBe(10)
    expect(proposalCap(8, 15)).toBe(15)
    expect(proposalCap(22, 15)).toBe(8)
  })

  it('lists the StateFlips with model numbers', () => {
    const rows = flipTable()
    expect(rows[0].chapters).toBe(42)
    for (const r of rows) {
      expect(r.byPhase.mood + r.byPhase.habit + r.byPhase.skill).toBe(r.chapters)
      expect(r.daysProposal).toBeGreaterThanOrEqual(r.daysToday)
    }
  })
})
