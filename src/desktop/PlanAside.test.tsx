import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { applySample } from '../v15/store'
import { markRisk } from '../v18/store'
import { PlanAside } from './PlanAside'

const at = (width: number) =>
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: width >= Number(/(\d+)px/.exec(q)?.[1]), addEventListener() {}, removeEventListener() {} }))
const show = () => render(<MemoryRouter><PlanAside /></MemoryRouter>)

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('the plan beside the chat (J503)', () => {
  it('never renders on a phone or a small window', () => {
    applySample('tonight')
    for (const w of [402, 768, 1024]) {
      at(w)
      show()
      expect(screen.queryByLabelText('Your plan')).toBeNull()
    }
  })

  it('shows where the plan stands and the next chapter on a wide screen', () => {
    applySample('tonight')
    at(1440)
    show()
    expect(screen.getByLabelText('Your plan')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Play chapter 3/ })).toBeTruthy()
  })

  it('shows nothing before there is a plan', () => {
    at(1440)
    show()
    expect(screen.queryByLabelText('Your plan')).toBeNull()
  })

  it('does not push a chapter on a day that began with something heavy', () => {
    applySample('tonight')
    markRisk()
    at(1440)
    show()
    expect(screen.queryByRole('button', { name: /Play chapter/ })).toBeNull()
  })
})
