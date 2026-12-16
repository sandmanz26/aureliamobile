import { describe, expect, it } from 'vitest'
import { parseChatSearch } from '../v13/chatParams'
import { ASK_DOCK, askDockFor, askDockUrl, askDockVisible, askPlaceholderFor } from './askDock'

describe('v14 ask bar on every menu', () => {
  it('sits on the four menus only, with words that follow the menu', () => {
    expect(askDockFor('/home')?.placeholder).toBe('Tell Aurelia what you need')
    expect(askDockFor('/explore')?.placeholder).toBe('Find something for tonight')
    expect(askDockFor('/wellness')?.placeholder).toBe('Ask about your progress')
    expect(askDockFor('/profile')?.placeholder).toBe('Ask Aurelia anything')
    expect(askDockFor('/wellness/')?.menu).toBe('Progress')
    for (const p of ['/chat', '/chat/night-rain-sleep', '/session/ocean-breath', '/settings', '/profile/maya-chen', '/recent', '/play/x']) expect(askDockFor(p), p).toBeNull()
  })

  it('opens a clean chat that knows the menu, and the chat field says the same words', () => {
    for (const ctx of Object.values(ASK_DOCK)) {
      const q = parseChatSearch(askDockUrl(ctx).split('?')[1])
      expect(q).toMatchObject({ state: 'empty', from: ctx.from, ask: null })
      expect(askPlaceholderFor(q.from)).toBe(ctx.placeholder)
    }
    expect(askPlaceholderFor('journey')).toBeNull()
    expect(askPlaceholderFor(null)).toBeNull()
  })

  it('only Create waits for its own composer to scroll away', () => {
    expect(Object.values(ASK_DOCK).filter((c) => c.afterHero).map((c) => c.menu)).toEqual(['Create'])
    const base = { typing: false, keyboard: false, overlay: false, heroGone: false }
    expect(askDockVisible({ ...base, afterHero: true })).toBe(false)
    expect(askDockVisible({ ...base, afterHero: true, heroGone: true })).toBe(true)
    expect(askDockVisible({ ...base, afterHero: false })).toBe(true)
  })

  it('steps aside for the keyboard and for any sheet', () => {
    const on = { typing: false, keyboard: false, overlay: false, afterHero: false, heroGone: true }
    expect(askDockVisible({ ...on, typing: true })).toBe(false)
    expect(askDockVisible({ ...on, keyboard: true })).toBe(false)
    expect(askDockVisible({ ...on, overlay: true })).toBe(false)
  })
})
