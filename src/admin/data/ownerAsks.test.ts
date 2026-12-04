import { describe, expect, it } from 'vitest'
import appSrc from '../../App.tsx?raw'
import contextMd from '../../../docs/briefs/EUGENE-CONTEXT.md?raw'
import { ASK_LINKS, OWNER_ASKS, parseAsks, statusOf, withoutIds } from './ownerAsks'

/* U162 (J216): the ask tracker's links point at the page that answers each ask (foundation audit §3.3). */

const adminRoutes = new Set([...appSrc.matchAll(/<Route path="([a-z0-9/-]+)"/g)].map((m) => m[1]))

describe('ask tracker (U162)', () => {
  it('links every ask to a route the app has', () => {
    for (const [id, l] of Object.entries(ASK_LINKS)) {
      const path = l.to.split(/[?#]/)[0]
      if (path.startsWith('/wiki')) continue
      expect(path === '/admin' || adminRoutes.has(path.replace(/^\/admin\//, '')), `${id} → ${l.to}`).toBe(true)
    }
  })

  it('fixes the mappings the audit found wrong', () => {
    expect(ASK_LINKS.A4.to).toBe('/admin/therapeutic-funnel')
    expect(ASK_LINKS.A24.to).toBe('/admin/akps')
    expect(ASK_LINKS.A31.to).toBe('/admin/reports/cost?tab=detail#metric-lines')
    expect(ASK_LINKS.A44.to).toBe('/admin/personas')
    expect(ASK_LINKS.A22.to).toContain('#sf-cohort')
    expect(ASK_LINKS.A23.to).toContain('#sf-worked-out')
    for (const l of Object.values(ASK_LINKS)) expect(l.label).not.toMatch(/Report metrics|AKP catalogue/)
  })

  it('reads every ask from §0, the transcript asks A47+ included', () => {
    const ids = parseAsks(contextMd).map((a) => Number(a.id.slice(1)))
    expect(ids.length).toBe(OWNER_ASKS.length)
    expect(Math.max(...ids)).toBeGreaterThanOrEqual(58)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps the §0 header current', () => {
    expect(contextMd).not.toMatch(/Last updated 2026-11-24/)
    expect(statusOf('Partial: x')).toBe('partial')
    expect(statusOf('done as draft')).toBe('done')
  })
})

describe('ask tracker reads plainly (U204)', () => {
  it('shows no internal update ids or repository paths', () => {
    for (const a of OWNER_ASKS) {
      expect(a.statusText, a.id).not.toMatch(/\b[UJO]\d{2,3}\b|`|docs\//)
      expect(a.statusText, a.id).not.toMatch(/\(\s*\)|\(\s*[,;]|[,;]\s*\)/)
    }
    expect(withoutIds('partial (U196, J269; on production since U200): API Hub')).toBe('partial (on production): API Hub')
    expect(withoutIds('open (O54)')).toBe('open')
  })

  it('counts "partly done" as partial, not as not started', () => {
    expect(statusOf('partly done: AI brain page')).toBe('partial')
    expect(statusOf('drafted: 18 dimensions')).toBe('partial')
  })
})
