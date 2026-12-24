import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { usePlayerKeys } from './usePlayerKeys'

function Player({ onSpace, onEscape }: { onSpace: () => void; onEscape: () => void }) {
  usePlayerKeys({ onSpace, onEscape })
  return <><button type="button">Play</button><input aria-label="Note" /></>
}

describe('a player answers the keyboard (J503)', () => {
  it('plays or pauses on Space and leaves on Escape', () => {
    const onSpace = vi.fn()
    const onEscape = vi.fn()
    render(<Player onSpace={onSpace} onEscape={onEscape} />)
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' })
    fireEvent.keyDown(document.body, { key: 'Escape', code: 'Escape' })
    expect(onSpace).toHaveBeenCalledTimes(1)
    expect(onEscape).toHaveBeenCalledTimes(1)
  })

  it('leaves Space to a focused button and to a field, so nothing happens twice', () => {
    const onSpace = vi.fn()
    render(<Player onSpace={onSpace} onEscape={vi.fn()} />)
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ', code: 'Space' })
    fireEvent.keyDown(screen.getByRole('textbox'), { key: ' ', code: 'Space' })
    expect(onSpace).not.toHaveBeenCalled()
  })
})
