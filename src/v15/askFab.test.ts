import { describe, expect, it } from 'vitest'
import { parseChatSearch } from '../v13/chatParams'
import { ASK_DOCK } from '../v14/askDock'
import { askFabUrl, askFabVisible, keyboardInset, liftClear, overlaps } from './askFab'

describe('v15 ask as a floating button', () => {
  it('sends what was typed from the menu it was asked on', () => {
    for (const ctx of Object.values(ASK_DOCK)) {
      const q = parseChatSearch(askFabUrl(ctx, '  Why was Tuesday harder?  ').split('?')[1])
      expect(q).toMatchObject({ state: 'sent', from: ctx.from, ask: 'Why was Tuesday harder?' })
    }
  })

  it('with nothing typed opens the clean chat that knows the menu, as the v14 bar did', () => {
    const q = parseChatSearch(askFabUrl(ASK_DOCK.progress, '   ').split('?')[1])
    expect(q).toMatchObject({ state: 'empty', from: 'progress', ask: null })
  })

  it('keeps the v14 bar’s rules while closed, and stays open for its own field', () => {
    const base = { open: false, typing: false, keyboard: false, overlay: false, afterHero: false, heroGone: true }
    expect(askFabVisible(base)).toBe(true)
    expect(askFabVisible({ ...base, typing: true })).toBe(false)
    expect(askFabVisible({ ...base, keyboard: true })).toBe(false)
    expect(askFabVisible({ ...base, afterHero: true, heroGone: false })).toBe(false)
    expect(askFabVisible({ ...base, open: true, typing: true, keyboard: true })).toBe(true)
    // A sheet or dialog wins even over an open field.
    expect(askFabVisible({ ...base, open: true, overlay: true })).toBe(false)
  })

  it('rises clear of the review-annotations pen, and only when they meet', () => {
    const fab = { left: 326, right: 382, top: 738, bottom: 794 }
    expect(overlaps(fab, { left: 346, right: 386, top: 742, bottom: 782 })).toBe(true)
    expect(liftClear(fab, { left: 346, right: 386, top: 742, bottom: 782 })).toBe(64)
    expect(liftClear(fab, { left: 20, right: 60, top: 742, bottom: 782 })).toBe(0)
    expect(liftClear(fab, null)).toBe(0)
  })

  it('reads the keyboard from the visual viewport, ignoring small toolbar changes', () => {
    expect(keyboardInset(874, null)).toBe(0)
    expect(keyboardInset(874, { height: 874, offsetTop: 0 })).toBe(0)
    expect(keyboardInset(874, { height: 820, offsetTop: 0 })).toBe(0)
    expect(keyboardInset(874, { height: 540, offsetTop: 0 })).toBe(334)
  })
})
