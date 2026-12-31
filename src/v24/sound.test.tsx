import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SoundToggleV24 } from './SoundToggleV24'

describe('music on Create before sign-in, design 24 (J551)', () => {
  it('says what a tap will do, and shows whether music is on', () => {
    const onToggle = vi.fn()
    const { rerender } = render(<SoundToggleV24 playing muted={false} onToggle={onToggle} />)
    const b = screen.getByRole('button', { name: 'Turn music off' })
    expect(b.getAttribute('aria-pressed')).toBe('true')
    expect(b.getAttribute('data-v24-sound')).toBe('playing')
    fireEvent.click(b)
    expect(onToggle).toHaveBeenCalledTimes(1)
    rerender(<SoundToggleV24 playing={false} muted onToggle={onToggle} />)
    expect(screen.getByRole('button', { name: 'Turn music on' }).textContent).toBe('Music off')
  })

  it('plays only before sign-in, on designs 13 and 24, and never over a session', () => {
    const page = readFileSync('src/pages/HomePage.tsx', 'utf8')
    expect(page).toContain('useHomeAmbientAudio((v13 || v24) && !signedIn && !playing)')
    expect(page).toContain('{(v13 || v24) && !signedIn && (\n        <audio')
  })
})
