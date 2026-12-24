import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AudioPlayerProvider, useAudioPlayer } from './AudioPlayerContext'

const track = (slug: string) => ({ slug, href: '/x', title: slug, author: 'Aurelia', photo: 'avatar' as const, gradient: '' })
function Deck() {
  const { playTrack } = useAudioPlayer()
  return <>{['night-rain-sleep#ch1', 'ocean-breath#ch1', 'deep-grounding#ch1', 'golden-hour#ch1'].map((s) => <button key={s} onClick={() => playTrack(track(s))}>{s}</button>)}</>
}
afterEach(() => vi.restoreAllMocks())

describe('playTrack: one tap plays, whichever recording was on the deck before (J498)', () => {
  it('the file is on the element before play(), and nothing writes it again after', async () => {
    const log: string[] = []
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
      log.push(`play ${this.getAttribute('src')}`)
      return Promise.resolve()
    })
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    render(<AudioPlayerProvider><Deck /></AudioPlayerProvider>)
    const element = document.querySelector('audio')!
    const write = element.setAttribute.bind(element)
    element.setAttribute = (name: string, value: string) => {
      if (name === 'src') log.push(`src ${value}`)
      write(name, value)
    }
    for (const b of screen.getAllByRole('button')) {
      log.length = 0
      fireEvent.click(b)
      await Promise.resolve()
      const played = log.findIndex((l) => l.startsWith('play '))
      expect(played, b.textContent!).toBeGreaterThanOrEqual(0)
      expect(log.slice(played + 1).filter((l) => l.startsWith('src ')), b.textContent!).toEqual([])
      expect(log[played]).toBe(`play ${element.getAttribute('src')}`)
    }
  })
})
