import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { familyRows, SNAPSHOT_1_0_TOTAL, today } from '../../data/akpProposal'
import { baseAkps } from '../../data/akps'
import { AkpProposal2Page } from './AkpProposal2Page'
import { AkpProposalPage } from './AkpProposalPage'

const draw = (el: React.ReactNode) => render(<MemoryRouter>{el}</MemoryRouter>).container

describe('AKP proposal 2.0: BEFORE · 1.0 is exactly 1.0’s AFTER (U184)', () => {
  it('keeps 1.0 on its snapshot: 3,106 AKPs, Wellness 1,443, Product 754, Business 304, Brand 400, Analysis 205', () => {
    expect(today().total).toBe(SNAPSHOT_1_0_TOTAL)
    const sum = (g: string) => familyRows().filter((r) => r.group === g).reduce((s, r) => s + r.count, 0)
    expect(['wellness', 'product', 'business', 'brand', 'analysis'].map(sum)).toEqual([1443, 754, 304, 400, 205])
    // Today's catalogue is bigger (the AKP update's import, on both sites since U184); 1.0 does not move with it.
    expect(baseAkps().length).toBeGreaterThan(SNAPSHOT_1_0_TOTAL)
  })

  it('draws the same blocks with the same numbers on both pages', () => {
    const one = draw(<AkpProposalPage />)
    const two = draw(<AkpProposal2Page />)
    for (const id of ['p1-functions', 'p1-steps', 'p1-one']) {
      const a = one.querySelector(`[data-testid="${id}"]`)
      const b = two.querySelector(`[data-testid="${id}"]`)
      expect(a, id).toBeTruthy()
      expect(b?.textContent, id).toBe(a?.textContent)
    }
    const fn = two.querySelector('[data-testid="p1-functions"]')!.textContent!
    for (const x of ['1,443', '754', '304', '400', '205']) expect(fn).toContain(x)
    expect(two.querySelector('[data-testid="p2-snapshot"]')?.textContent).toBe('3,106')
    expect(two.textContent).toContain('Before · 1.0')
  })
})
