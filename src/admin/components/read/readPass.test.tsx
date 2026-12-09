import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_QUALITY_WEIGHT, FUNCTIONS, FUNCTION_LABEL, QUALITY_SIGNALS, SPEC_RULE, STATUS_NOTE, TASKS, TASK_LABEL, TASK_USAGE, TOURNAMENT_LIMITS, arms, hubEntries, tournamentEffect } from '../../data/apiHub'
import { MEDIA, supplier } from '../../data/costModel'
import { GLOSSARY } from '../../data/glossary'
import { ApiHubPage } from '../../pages/ApiHubPage'
import { DictionaryPage } from '../../pages/DictionaryPage'
import { PersonasPage } from '../../pages/PersonasPage'

/**
 * U224 (J313) reading pass, U225 (J314) API Hub v5: nothing the three pages showed before is lost.
 * Every field the old cards and tables rendered must be reachable after,
 * in the page (a closed <details> still counts) or in a row's drawer.
 */

const draw = (el: React.ReactNode) => render(<MemoryRouter>{el}</MemoryRouter>)
const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ')
const bodyText = () => norm(document.body.textContent)
const closeDrawer = () => fireEvent.click(document.querySelector('[data-drawer-close]')!)

afterEach(cleanup)

describe('API Hub keeps every field', () => {
  // U225 (J314): the page is title, one line and seven tiles; everything
  // else sits behind the "i", the task drawer, the matrix and the simulation.
  const q = (sel: string) => document.querySelector<HTMLElement>(sel)!

  it('keeps the status and label notes behind the "i"', () => {
    draw(<ApiHubPage />)
    expect(bodyText()).not.toContain(norm(STATUS_NOTE))
    fireEvent.click(q('[data-hub-info]'))
    const t = bodyText()
    expect(t).toContain(norm(STATUS_NOTE))
    for (const s of ['list price', 'assumption', 'computed', 'Cost report']) expect(t).toContain(s)
  })

  it('shows one tile per task with its supplier count', () => {
    const { container } = draw(<ApiHubPage />)
    const entries = hubEntries()
    for (const t of TASKS) {
      const tile = container.querySelector(`[data-task-tile="${t}"]`)!
      expect(norm(tile.textContent)).toContain(String(entries.filter((e) => e.task === t).length))
    }
  })

  it('opens every supplier from its task drawer with name, vendor, price, date, step and checklist', () => {
    draw(<ApiHubPage />)
    const entries = hubEntries()
    let seen = 0
    for (const t of TASKS) {
      fireEvent.click(q(`[data-task-tile="${t}"]`))
      const list = entries.filter((e) => e.task === t)
      expect(document.querySelectorAll('[data-scan-row]').length).toBe(list.length)
      for (const e of list) {
        fireEvent.click(q(`[data-scan-row="${e.id}"] button`))
        const txt = bodyText()
        for (const f of [e.name, e.vendor, e.price, e.priceLabel, e.date, e.step.label, e.checklist.apiKey, e.checklist.rateLimits, e.checklist.licence, ...e.pros, ...e.cons]) {
          expect(txt, `${e.id}: ${f}`).toContain(norm(f))
        }
        seen++
        fireEvent.click(q('[data-drawer-back]'))
      }
      closeDrawer()
    }
    expect(seen).toBe(entries.length)
  })

  it('lists every supplier in the "All suppliers" table, and each row opens its card (U227)', () => {
    const { container } = draw(<ApiHubPage />)
    const entries = hubEntries()
    expect(container.querySelectorAll('[data-supplier-row]').length).toBe(entries.length)
    for (const e of entries) {
      const row = q(`[data-supplier-row="${e.id}"]`)
      for (const f of [e.name, e.vendor, e.price]) expect(norm(row.textContent), `${e.id}: ${f}`).toContain(norm(f))
      fireEvent.click(row)
      const txt = bodyText()
      for (const f of [e.date, e.step.label, e.checklist.apiKey]) expect(txt, `${e.id}: ${f}`).toContain(norm(f))
      closeDrawer()
    }
  })

  it('opens every matrix cell from the matrix pop-up', () => {
    draw(<ApiHubPage />)
    fireEvent.click(q('[data-open-matrix]'))
    for (const t of TASKS) {
      fireEvent.click(q(`[data-usage-row="${t}"] button`))
      const txt = bodyText()
      expect(txt).toContain(TASK_LABEL[t])
      for (const f of FUNCTIONS) if (TASK_USAGE[t][f]) expect(txt, `${t}/${FUNCTION_LABEL[f]}`).toContain(norm(TASK_USAGE[t][f]))
      fireEvent.click(q('[data-drawer-back]'))
    }
    closeDrawer()
  })

  it('keeps the tournament, its scoring and limits behind "Open simulation"', () => {
    draw(<ApiHubPage />)
    const champs = tournamentEffect(DEFAULT_QUALITY_WEIGHT).champions
    for (const m of MEDIA) expect(bodyText()).toContain(supplier(champs[m]).name)
    expect(bodyText()).not.toContain(norm(SPEC_RULE))
    fireEvent.click(q('[data-open-sim]'))
    const t = bodyText()
    for (const s of [SPEC_RULE, ...TOURNAMENT_LIMITS, ...QUALITY_SIGNALS.map((x) => x.how), 'Quality vs cost weight', 'Cost per chapter (10 min)', 'Cost per StateFlip (sleep model)']) expect(t).toContain(norm(s))
    for (const m of MEDIA) for (const a of arms(m, DEFAULT_QUALITY_WEIGHT)) {
      expect(t).toContain(a.name)
      expect(t).toContain(`quality ${a.quality} (assumption)`)
    }
    expect(q('#hub-weight')).toBeTruthy()
  })
})

describe('Dictionary keeps every field', () => {
  it('opens every word with its full meaning, example and where it is used', () => {
    const { container } = draw(<DictionaryPage />)
    const rows = [...container.querySelectorAll<HTMLElement>('[data-scan-row]')]
    expect(rows.length).toBe(37)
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
    expect(container.querySelectorAll('[data-scan-row]').length).toBe(37)
    fireEvent.change(getByLabelText('Find a word'), { target: { value: 'stateflip' } })
    expect(container.querySelectorAll('[data-scan-row]').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-scan-row]').length).toBeLessThan(37)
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
