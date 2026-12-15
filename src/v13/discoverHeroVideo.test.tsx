/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DISCOVER_HERO_POSTER, DISCOVER_HERO_VIDEO, DiscoverHeroVideoV13 } from './DiscoverHeroVideoV13'

describe('DiscoverHeroVideoV13 (U270)', () => {
  it('shows the poster, loads nothing and plays with sound on tap', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const { container } = render(<DiscoverHeroVideoV13 />)
    const video = container.querySelector('video')!
    expect(video.getAttribute('poster')).toBe(DISCOVER_HERO_POSTER)
    expect(video.getAttribute('src')).toBe(DISCOVER_HERO_VIDEO)
    expect(video.getAttribute('preload')).toBe('none')
    expect(video.autoplay).toBe(false)
    expect(video.muted).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: /play today/i }))
    expect(play).toHaveBeenCalled()
    expect(video.muted).toBe(false)
    expect(video.controls).toBe(true)
    play.mockRestore()
  })

  it('keeps the film and poster out of the service worker precache', () => {
    const config = readFileSync(resolve(__dirname, '../../vite.config.ts'), 'utf8')
    expect(config).toMatch(/globIgnores:[^\n]*'media\/\*\*'/)
    expect(config).not.toMatch(/globPatterns:[^\n]*mp4/)
  })
})
