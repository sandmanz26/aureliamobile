import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DonutChart, GroupedColumnChart, HorizontalBarChart } from './ReportCharts'
import { CHART_TONES } from './reportColors'

describe('Admin Reports -> Editorial SVG ReportCharts', () => {
  it('renders DonutChart with arcs, center metric, legend, and interactive hover readout', () => {
    const { container } = render(
      <DonutChart
        title="Churn breakdown"
        centerValue="53%"
        centerLabel="Addressable"
        slices={[
          { id: 'sp', label: 'Success Paradox', value: 31, displayValue: '31%', color: CHART_TONES.gold },
          { id: 'rw', label: 'Rough week', value: 22, displayValue: '22%', color: CHART_TONES.critical },
          { id: 'ot', label: 'Other', value: 47, displayValue: '47%', color: CHART_TONES.slate },
        ]}
      />,
    )

    expect(container.querySelector('[data-report-chart="donut"]')).toBeTruthy()
    expect(container.querySelectorAll('svg circle').length).toBe(4) // track + 3 slices
    expect(container.textContent).toContain('53%')

    const firstRow = container.querySelector('li')!
    fireEvent.mouseEnter(firstRow)
    expect(container.textContent).toContain('31% · Success Paradox')
  })

  it('renders HorizontalBarChart with bars, highlight, and target line', () => {
    const { container } = render(
      <HorizontalBarChart
        title="Annual pricing"
        targetValue={89}
        targetLabel="Aurelia target ($89/yr)"
        items={[
          { id: 'calm', label: 'Calm', value: 70, displayValue: '$69.99' },
          { id: 'aurelia', label: 'Aurelia', value: 89, displayValue: '$89', highlight: true },
        ]}
      />,
    )

    expect(container.querySelector('[data-report-chart="horizontal-bar"]')).toBeTruthy()
    expect(container.querySelectorAll('li').length).toBe(2)
    expect(container.textContent).toContain('Aurelia target ($89/yr)')
  })

  it('renders GroupedColumnChart with SVG bars and legend', () => {
    const { container } = render(
      <GroupedColumnChart
        title="Cost vs Profit"
        categories={['Stage 1', 'Stage 2']}
        formatValue={(v) => `$${v}`}
        series={[
          { id: 'cost', label: 'Cost', color: CHART_TONES.critical, values: [12, 8] },
          { id: 'profit', label: 'Profit', color: CHART_TONES.good, values: [40, 55] },
        ]}
      />,
    )

    expect(container.querySelector('[data-report-chart="grouped-column"]')).toBeTruthy()
    expect(container.querySelectorAll('svg rect').length).toBe(4)
    expect(container.textContent).toContain('Stage 1')
    expect(container.textContent).toContain('Profit')
  })
})
