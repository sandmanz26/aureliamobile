import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { REPORT_BRIEF_ROUTES, briefKind, reportBrief } from '../../data/reportBriefs'
import { ReportHeaderCard } from './ReportHeaderCard'

// U151 (J208): every report and analysis Summary tab is one header card of about 180 words or fewer.
describe('report header card', () => {
  it.each(REPORT_BRIEF_ROUTES)('%s: three labelled blocks, 180 words or fewer', (route) => {
    const { container } = render(
      <MemoryRouter>
        <ReportHeaderCard route={route} brief={reportBrief(route)} />
      </MemoryRouter>,
    )
    for (const block of ['purpose', 'conclusion', 'sources']) expect(container.querySelector(`[data-block="${block}"]`), block).not.toBeNull()
    // U161 (J216): reports keep the report words and numbered circles; AI brain pages read as tools, with icons.
    const words = briefKind(route) === 'report' ? ['What this report is for', 'Conclusion', 'Where it comes from'] : ['What this page shows', 'What it tells us', 'Where the numbers come from']
    for (const w of words) expect(container.textContent).toContain(w)
    if (briefKind(route) === 'tool') {
      expect(container.textContent).not.toContain('What this report is for')
      expect(container.querySelectorAll('h2 svg').length).toBe(3)
      expect(container.querySelector('[data-headline]')).not.toBeNull()
    } else {
      expect(container.querySelectorAll('h2 svg').length).toBe(0)
    }
    expect(container.querySelectorAll('[data-key-number]').length).toBeLessThanOrEqual(3)
    const all = (container.textContent ?? '').replace(/([a-z?%)])([A-Z0-9])/g, '$1 $2').split(/\s+/).filter(Boolean)
    expect(all.length, all.join(' ')).toBeLessThanOrEqual(180)
  })
})
