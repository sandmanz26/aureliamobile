import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { COMPETITOR_PROFILES, MACRO_BENCHMARKS } from '../../data/competitorResearch'
import { CompetitorResearchPage } from './CompetitorResearchPage'
import { CompetitorResearchPrintPage } from './CompetitorResearchPrintPage'

describe('Admin Reports -> Competitor research & A4 PDF export', () => {
  it('contains 8 cited competitors across all 4 arenas with valid https sources and macro benchmarks', () => {
    expect(COMPETITOR_PROFILES).toHaveLength(8)
    expect(MACRO_BENCHMARKS).toHaveLength(4)
    const arenas = new Set(COMPETITOR_PROFILES.map((c) => c.arena))
    expect([...arenas].sort()).toEqual(['adaptive-audio', 'ai-companion', 'meditation', 'wearable'])
    for (const c of COMPETITOR_PROFILES) {
      expect(c.sources.length, c.id).toBeGreaterThan(0)
      for (const s of c.sources) expect(s.url, c.id).toMatch(/^https:\/\//)
    }
  })

  it('renders CompetitorResearchPage with arena filters, 2x2 positioning SVG, 4-pillar matrix, and Export PDF link', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/admin/reports/competitor-research']}>
        <CompetitorResearchPage />
      </MemoryRouter>,
    )

    expect(container.querySelector('[data-admin-competitor-research]')).toBeTruthy()
    expect(container.querySelectorAll('[data-research-competitor]').length).toBe(8)

    // Filter down to Wearable Biofeedback arena (Oura + WHOOP).
    act(() => fireEvent.click(screen.getByRole('button', { name: 'Wearables' })))
    expect(container.querySelectorAll('[data-research-competitor]').length).toBe(2)

    // Export PDF CTA targets the clean A4 print portal with ?print=1.
    const exportBtn = container.querySelector('[data-export-pdf-btn]') as HTMLAnchorElement | null
    expect(exportBtn).toBeTruthy()
    expect(exportBtn?.getAttribute('href')).toBe('/admin/reports/competitor-research/print?print=1')
  })

  it('renders the A4 print report portal and triggers window.print() cleanly on Print button click', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(
      <MemoryRouter initialEntries={['/admin/reports/competitor-research/print']}>
        <CompetitorResearchPrintPage />
      </MemoryRouter>,
    )

    const report = document.querySelector('[data-print-report="competitor-research"]')
    expect(report).toBeTruthy()
    expect(report?.textContent).toContain('Competitor Research Report (2025–2026)')
    expect(report?.textContent).toContain('UNCONTESTED WHITESPACE')
    expect(report?.textContent).toContain('Strategic playbook for Aurelia')

    act(() => fireEvent.click(screen.getByRole('button', { name: /Print or save as PDF/i })))
    expect(printSpy).toHaveBeenCalledTimes(1)
    printSpy.mockRestore()
  })
})
