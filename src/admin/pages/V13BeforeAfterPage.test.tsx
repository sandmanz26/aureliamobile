/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { V13_COMPARISONS, V13_VALIDATION_LEVERS } from '../data/v13Brief'
import { ChangelogPage } from './ChangelogPage'
import { V13BeforeAfterPage } from './V13BeforeAfterPage'
import { V13BeforeAfterPrintPage } from './V13BeforeAfterPrintPage'

describe('Admin Changelog -> v13 visual UI states & PDF export', () => {
  it('references real existing screenshot files on disk for every visual state screen', () => {
    expect(V13_COMPARISONS).toHaveLength(11)
    expect(V13_VALIDATION_LEVERS).toHaveLength(4)
    const publicDir = resolve(process.cwd(), 'public')
    let totalShots = 0
    for (const item of V13_COMPARISONS) {
      if (item.beforeShot) {
        expect(existsSync(resolve(publicDir, item.beforeShot.replace(/^\//, ''))), item.beforeShot).toBe(true)
        totalShots += 1
      }
      expect(item.afterShots.length, item.id).toBeGreaterThan(0)
      for (const shot of item.afterShots) {
        expect(shot.stateTag.length, shot.src).toBeGreaterThan(0)
        expect(existsSync(resolve(publicDir, shot.src.replace(/^\//, ''))), shot.src).toBe(true)
        totalShots += 1
      }
    }
    expect(totalShots).toBeGreaterThanOrEqual(30)
  })

  it('renders V13BeforeAfterPage straightforwardly without summary table or text-pill walls', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/admin/versions/v13']}>
        <V13BeforeAfterPage />
      </MemoryRouter>,
    )

    expect(container.querySelector('[data-admin-v13-brief]')).toBeTruthy()
    expect(container.querySelectorAll('[data-v13-compare]').length).toBe(11)
    expect(container.querySelectorAll('[data-v13-state-shot]').length).toBe(32)
    expect(container.querySelectorAll('img').length).toBe(36)
    expect(container.querySelector('table')).toBeNull()

    const pdfLink = container.querySelector('[data-v13-export-pdf]') as HTMLAnchorElement | null
    expect(pdfLink?.getAttribute('href')).toBe('/admin/versions/v13/print?print=1')
  })

  it('renders unified ChangelogPage with the newest version first and switches across releases', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/admin/changelog']}>
        <ChangelogPage />
      </MemoryRouter>,
    )

    expect(container.querySelector('[data-admin-changelog]')).toBeTruthy()
    expect(container.querySelector('[data-changelog-panel="v14"]')).toBeTruthy()
    act(() => fireEvent.click(container.querySelector('[data-changelog-tab="v13"]')!))
    expect(container.querySelector('[data-changelog-panel="v13"]')).toBeTruthy()
    expect(container.querySelectorAll('[data-changelog-tab]').length).toBeGreaterThanOrEqual(1)

    const v6Tab = container.querySelector('[data-changelog-tab="v6"]')
    if (v6Tab) {
      act(() => fireEvent.click(v6Tab))
      expect(container.querySelector('[data-changelog-panel="v6"]')).toBeTruthy()
    }
  })

  it('renders the clean A4 visual PDF print portal with labeled UI state screenshots', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    render(
      <MemoryRouter initialEntries={['/admin/versions/v13/print']}>
        <V13BeforeAfterPrintPage />
      </MemoryRouter>,
    )

    const report = document.querySelector('[data-print-report="v13-before-after"]')
    expect(report).toBeTruthy()
    expect(report?.querySelectorAll('img').length).toBe(36)
    expect(report?.textContent).toContain('Design v13 — Visual Upgrade & UI States')

    act(() => fireEvent.click(screen.getByRole('button', { name: /Print or save as PDF/i })))
    expect(printSpy).toHaveBeenCalledTimes(1)
    printSpy.mockRestore()
  })
})
