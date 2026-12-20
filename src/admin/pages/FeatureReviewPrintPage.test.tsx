import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { APP_FEATURES, topFeatures } from '../data/featureReviewV2'
import { FeatureReviewPrintPage } from './FeatureReviewPrintPage'

afterEach(cleanup)

describe('feature review print route', () => {
  it('renders the cover, summary, table, a page per feature and the assumptions, with no internal ids', () => {
    render(<MemoryRouter initialEntries={['/admin/feature-review/print']}><FeatureReviewPrintPage /></MemoryRouter>)
    const root = document.querySelector('[data-print-report]')!
    expect(root).toBeTruthy()
    const t = root.textContent ?? ''
    for (const s of ['Feature review', 'Executive summary', 'Method', 'All features', 'Assumptions and limits', 'simulated']) expect(t).toContain(s)
    expect(root.querySelectorAll('.frp-page').length).toBeGreaterThanOrEqual(APP_FEATURES.length + 5)
    for (const f of APP_FEATURES) expect(root.querySelector(`[data-feature-row="${f.id}"]`), f.id).toBeTruthy()
    expect(root.querySelectorAll('[data-mockup]').length).toBeGreaterThan(0)
    expect(topFeatures().length).toBeGreaterThan(4)
    expect(t).not.toMatch(/\b[UJO]\d{3}\b/)
  })
})
