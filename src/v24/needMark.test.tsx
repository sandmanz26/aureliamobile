import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { GOALS } from '../lib/onboarding'
import { ChatRowV24 } from './ChatRowV24'
import { NeedMarkV24 } from './NeedMarkV24'

afterEach(cleanup)
const svg = (el: Element) => el.querySelector('svg')?.getAttribute('class') ?? ''

describe('design 24: a chat row says its need with a mark (J549)', () => {
  it('has a different icon for each of the six needs, and one for no plan and for all plans', () => {
    const seen = new Set<string>()
    for (const g of GOALS) {
      const { container } = render(<NeedMarkV24 goal={g.id} />)
      seen.add(svg(container))
      cleanup()
    }
    expect(seen.size).toBe(GOALS.length)
    const none = svg(render(<NeedMarkV24 goal={null} />).container)
    cleanup()
    const all = svg(render(<NeedMarkV24 goal={null} all />).container)
    expect(seen.has(none)).toBe(false)
    expect(seen.has(all)).toBe(false)
    expect(none).not.toBe(all)
  })
  it('tints the mark only for the plan the person is on', () => {
    const { container } = render(<><NeedMarkV24 goal="sleep" yours /><NeedMarkV24 goal="calm" /></>)
    const [mine, other] = [...container.querySelectorAll('[data-v24-need-mark]')]
    expect(mine.className).toContain('from-gold-100')
    expect(other.className).not.toContain('gold')
  })
  it('keeps the row one button, with its words unchanged and the session as a chip', () => {
    const { container } = render(<ChatRowV24 id={1} title="I can’t sleep" when="3 h ago" line="Sleep better · chapter 4 next · Session: A slower afternoon" goal="sleep" yours onOpen={() => {}} />)
    expect(container.querySelectorAll('button, a')).toHaveLength(1)
    expect(container.querySelector('[data-v24-chat-line]')?.textContent).toBe('Sleep better · chapter 4 next · Session: A slower afternoon')
    expect(container.querySelector('[data-v24-chat-session]')?.textContent).toContain('A slower afternoon')
    expect(container.querySelector('[data-v24-need-mark="sleep"][data-v24-yours]')).not.toBeNull()
  })
})
