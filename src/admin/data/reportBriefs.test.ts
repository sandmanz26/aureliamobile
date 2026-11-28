import { describe, expect, it } from 'vitest'
import appSource from '../../App.tsx?raw'
import { markedIds, plainText, unmarkedJargon, isTermId } from './glossary'
import { REPORT_BRIEF_ROUTES, TOOL_BRIEF_ROUTES, briefKind, briefSources, reportBrief, therapeuticFunnelBrief } from './reportBriefs'
import { buyerSummary, costFunction } from './reportSummaries'
import { funnelOptions } from './therapeuticFunnel'

// U151 (J208): every report and analysis Summary says what it is for, what it concludes and where it comes from.
const reportRoutes = [...appSource.matchAll(/<Route path="(reports[^"]*)"/g)].map((m) => `/admin/${m[1]}`)
const texts = (r: (typeof REPORT_BRIEF_ROUTES)[number]) => {
  const b = reportBrief(r)
  return [...(b.headline ? [b.headline] : []), b.purpose, b.answer, b.meaning, ...b.numbers.map((n) => n.label), ...b.next.map((s) => s.text)]
}
const sentences = (t: string) => plainText(t).split(/(?<=[.?!])\s+/).filter(Boolean)
const wordCount = (t: string) => t.split(/\s+/).filter(Boolean).length

describe('report briefs (U151)', () => {
  it('covers every report route', () => {
    for (const r of reportRoutes) expect(REPORT_BRIEF_ROUTES as readonly string[], r).toContain(r)
  })
  it.each(REPORT_BRIEF_ROUTES)('%s has a purpose, a conclusion and sources', (r) => {
    const b = reportBrief(r)
    expect(b.purpose.trim().length).toBeGreaterThan(20)
    expect(b.answer.trim().length).toBeGreaterThan(20)
    expect(b.meaning.trim().length).toBeGreaterThan(20)
    expect(b.next.length).toBeGreaterThan(0)
    expect(b.numbers.length).toBeGreaterThan(0)
    expect(b.numbers.length).toBeLessThanOrEqual(3)
    for (const n of b.numbers) expect(n.value.trim(), n.label).not.toBe('')
    expect(briefSources(r).length).toBeGreaterThan(0)
  })
  it.each(REPORT_BRIEF_ROUTES)('%s reads as plain English: one-sentence purpose, jargon marked', (r) => {
    const b = reportBrief(r)
    expect(plainText(b.purpose).match(/[.?!](\s|$)/g)?.length, b.purpose).toBe(1)
    expect(plainText(b.meaning).match(/[.?!](\s|$)/g)?.length, b.meaning).toBe(1)
    for (const t of texts(r)) {
      expect(unmarkedJargon(t), t).toEqual([])
      for (const id of markedIds(t)) expect(isTermId(id), `${r}: ${id}`).toBe(true)
    }
  })
  // U161 (J216): reports keep the report wording; AI brain pages read as tools and open on a headline.
  it('sorts pages into reports and tools', () => {
    expect(briefKind('/admin/reports')).toBe('report')
    expect(briefKind('/admin/reports/cost')).toBe('report')
    expect(TOOL_BRIEF_ROUTES).toEqual(['/admin/ai-brain', '/admin/stateflips', '/admin/personas', '/admin/user-journey', '/admin/business-funnel', '/admin/therapeutic-funnel', '/admin/healing-map', '/admin/session-builder'])
  })
  it.each(TOOL_BRIEF_ROUTES)('%s opens on one plain headline, and no sentence runs past 20 words', (r) => {
    const b = reportBrief(r)
    expect(b.headline, r).toBeTruthy()
    expect(sentences(b.headline!).length, b.headline).toBe(1)
    for (const t of [b.headline!, b.purpose, b.answer, b.meaning]) for (const x of sentences(t)) expect(wordCount(x), x).toBeLessThanOrEqual(20)
  })
  it('works its numbers out from the data, not typed in', () => {
    expect(reportBrief('/admin/reports/buyer-agent').numbers.map((n) => n.value)).toEqual(buyerSummary().tiles.slice(0, 3).map((t) => t.value))
    expect(reportBrief('/admin/reports').answer).toContain(`$${costFunction(1).costPerFlip.toFixed(2)}`)
  })
  it('follows the StateFlip picked on the therapeutic funnel', () => {
    const [a, b] = funnelOptions()
    expect(therapeuticFunnelBrief(a.id).answer).not.toBe(therapeuticFunnelBrief(b.id).answer)
  })
})
