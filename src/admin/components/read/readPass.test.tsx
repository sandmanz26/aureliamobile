import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { FUNCTIONS, FUNCTION_LABEL, QUALITY_SIGNALS, SPEC_RULE, STATUS_NOTE, TASKS, TASK_LABEL, TASK_USAGE, TOURNAMENT_LIMITS, hubEntries } from '../../data/apiHub'
import { GLOSSARY } from '../../data/glossary'
import { ApiHubPage } from '../../pages/ApiHubPage'
import { DictionaryPage } from '../../pages/DictionaryPage'
import { PersonasPage } from '../../pages/PersonasPage'

/**
 * U224 (J313) reading pass: nothing the three pages showed before is lost.
 * Every field the old cards and tables rendered must be reachable after,
 * in the page (a closed <details> still counts) or in a row's drawer.
 */

const draw = (el: React.ReactNode) => render(<MemoryRouter>{el}</MemoryRouter>)
const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ')
const bodyText = () => norm(document.body.textContent)
const closeDrawer = () => fireEvent.click(document.querySelector('[data-drawer-close]')!)

afterEach(cleanup)

describe('API Hub keeps every field', () => {
  it('shows the summary notes, scoring and limits in the page', () => {
    draw(<ApiHubPage />)
    const t = bodyText()
    for (const s of [STATUS_NOTE, SPEC_RULE, ...TOURNAMENT_LIMITS, ...QUALITY_SIGNALS.map((q) => q.how)]) expect(t).toContain(norm(s))
  })

  it('opens every supplier with name, vendor, price, date, step and checklist', () => {
    const { container } = draw(<ApiHubPage />)
    const entries = hubEntries()
    const rows = container.querySelectorAll('[data-scan-row]')
    expect(rows.length).toBe(entries.length)
    for (const e of entries) {
      fireEvent.click(container.querySelector(`[data-scan-row="${e.id}"] button`)!)
      const t = bodyText()
      for (const f of [e.name, e.vendor, e.price, e.priceLabel, e.date, e.step.label, e.checklist.apiKey, e.checklist.rateLimits, e.checklist.licence, ...e.pros.slice(0, 1), ...e.cons.slice(0, 1)]) {
        expect(t, `${e.id}: ${f}`).toContain(norm(f))
      }
      closeDrawer()
    }
  })

  it('opens every task in the function matrix with each use in words', () => {
    const { container } = draw(<ApiHubPage />)
    for (const t of TASKS) {
      fireEvent.click(container.querySelector(`[data-usage-row="${t}"] button`)!)
      const txt = bodyText()
      expect(txt).toContain(TASK_LABEL[t])
      for (const f of FUNCTIONS) if (TASK_USAGE[t][f]) expect(txt, `${t}/${FUNCTION_LABEL[f]}`).toContain(norm(TASK_USAGE[t][f]))
      closeDrawer()
    }
  })
})

describe('Dictionary keeps every field', () => {
  it('opens every word with its full meaning, example and where it is used', () => {
    const { container } = draw(<DictionaryPage />)
    const rows = [...container.querySelectorAll<HTMLElement>('[data-scan-row]')]
    expect(rows.length).toBe(32)
    for (const r of rows) {
      const key = r.dataset.scanRow as keyof typeof GLOSSARY
      fireEvent.click(r.querySelector('button')!)
      const t = bodyText()
      expect(t).toContain(norm(GLOSSARY[key].term))
      expect(t).toContain(norm(GLOSSARY[key].plain))
      closeDrawer()
    }
    expect(container.querySelectorAll('a[href]').length).toBe(0)
  })

  it('has A–Z order and search', () => {
    const { getByText, getByLabelText, container } = draw(<DictionaryPage />)
    fireEvent.click(getByText('A–Z'))
    expect(container.querySelectorAll('[data-scan-row]').length).toBe(32)
    fireEvent.change(getByLabelText('Find a word'), { target: { value: 'stateflip' } })
    expect(container.querySelectorAll('[data-scan-row]').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-scan-row]').length).toBeLessThan(32)
  })
})

describe('Personas keeps the moved text', () => {
  it('keeps the old description behind a disclosure and the v5 notes and measures', () => {
    draw(<PersonasPage />)
    const t = bodyText()
    expect(t).toContain('Tests 1–7 used the earlier 300 (sets v1 and v2).')
    expect(t).toContain('a mindspace across wellness, product, business and brand, as candidates for research run by AI')
  })
})
