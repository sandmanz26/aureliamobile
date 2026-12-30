// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { FEELINGS, UNSURE_ASK, feelingSentence } from '../lib/feelings'
import { replyTo, FALLBACK } from '../lib/replies'
import { StartersV24 } from './StartersV24'

const read = (f: string) => readFileSync(resolve(__dirname, '../..', f), 'utf8')

describe('v24 (J528): ready-made first messages', () => {
  it('offers every feeling, a person to talk to and typing your own', () => {
    const pick = vi.fn()
    const close = vi.fn()
    render(<MemoryRouter><StartersV24 onPick={pick} onClose={close} /></MemoryRouter>)
    for (const f of FEELINGS) expect(screen.getByText(f.label)).toBeTruthy()
    expect(screen.getByText('Need someone now?')).toBeTruthy()
    fireEvent.click(screen.getByText('Hard to sleep'))
    expect(pick).toHaveBeenCalledWith(feelingSentence(['sleep']))
    fireEvent.click(screen.getByText('Not sure'))
    expect(pick).toHaveBeenCalledWith(UNSURE_ASK)
    fireEvent.click(screen.getByText('Type my own'))
    expect(close).toHaveBeenCalled()
  })
  it('sends only sentences the chat has an answer of its own for', () => {
    for (const f of FEELINGS) expect(replyTo(f.id === 'unsure' ? UNSURE_ASK : feelingSentence([f.id])), f.id).not.toBe(FALLBACK)
  })
  it('is offered once, on design 24, before anything was sent', () => {
    const composer = read('src/components/chat/ChatComposer.tsx')
    expect(composer).toContain("if (!big || !starters || offer !== 'ready' || value || replyingTo) return")
    expect(read('src/pages/ChatPage.tsx')).toContain("starters={v24 && !messages.some((m) => m.from === 'user')}")
  })
})

describe('v24 (J528): a chapter can be ended early, and Data sources shows a few apps', () => {
  it('has Finish now on the chapter screen, 44px', () => {
    const src = read('src/v24/ChapterV24.tsx')
    expect(src).toContain('data-v24-finish=""')
    expect(src.slice(src.indexOf('data-v24-finish'), src.indexOf('Finish now'))).toContain('min-h-[44px]')
  })
  it('lists a few apps on the page and only the others behind More', () => {
    const src = read('src/components/wellness/DataSourcesV6.tsx')
    expect(src).toContain('const rows = [...connected, ...(few ? open.slice(0, FEW_SOURCES) : open)]')
    expect(src).toContain('const more = few ? open.slice(FEW_SOURCES) : open')
    expect(src).toContain('list={few && !direct ? more : undefined}')
    expect(read('src/pages/WellnessPage.tsx')).toContain('few={v24}')
  })
})

describe('v24 (J529): the chapter runs as lines, like lyrics', () => {
  const src = read('src/v24/ChapterV24.tsx')
  it('lists every line of the chapter and marks the one being said', () => {
    expect(src).toContain('const { cues } = useMemo(() => timeline(practice, minutes), [practice, minutes])')
    expect(src).toContain("data-v24-line={i === at ? 'now' : i < at ? 'said' : 'next'}")
    expect(src).toContain('onClick={() => clock.seek(c.at)}')
  })
  it('keeps the picture small and every line 44px to tap', () => {
    expect(src).toContain('relative size-64 shrink-0 overflow-hidden rounded-16')
    expect(src).not.toContain('h-[148px]')
    expect(src.slice(src.indexOf('data-v24-line='), src.indexOf('{c.say}'))).toContain('min-h-[44px]')
  })
  it('does not glide when motion is reduced, and still says the line to a screen reader', () => {
    expect(src).toContain("behavior: calm ? 'auto' : 'smooth'")
    expect(src).toContain('<p data-v24-cue="" aria-live="polite" className="sr-only">')
  })
})

describe('v24 (J530): the room above the tab bar', () => {
  it('keeps 24px for the floating ask on phones, on design 24 only', () => {
    const css = read('src/styles/motion.css')
    const at = css.indexOf("[data-ui-version='24'] [data-ask-fab-space]")
    expect(at).toBeGreaterThan(0)
    expect(css.slice(at, at + 90)).toContain('height: 24px')
    expect(css.slice(css.lastIndexOf('@media', at), at)).toContain('max-width: 1023.98px')
  })
  it('lets Create’s own ground run under that room, so no strip of another colour shows', () => {
    expect(read('src/pages/HomePage.tsx')).toContain("v24 ? '-mb-96 pb-[144px] lg:mb-0 lg:pb-48' : 'pb-48'")
  })
})

describe('v24 (J533): rounder corners and tidied text', () => {
  const css = read('src/styles/motion.css')
  const tokens = read('src/styles/tokens.css')
  const block = css.slice(css.indexOf("--radius-12: 16px") - 80, css.indexOf("--radius-32: 40px") + 30)
  it('steps the radius scale up with the scale’s own values, for the consumer app on design 24 only', () => {
    expect(block).toContain(":root[data-ui-version='24']:not([data-admin])")
    for (const [from, to] of [[12, 16], [16, 20], [24, 32], [32, 40]]) {
      expect(block).toContain(`--radius-${from}: ${to}px;`)
      expect(tokens, `radius ${to} is a token`).toContain(`--radius-${to}: ${to}px;`)
    }
    expect(block).not.toMatch(/--radius-(2|4|8):/)
    expect(read('src/admin/AdminLayout.tsx')).toContain("setAttribute('data-admin', '')")
  })
  it('moves hand-typed text sizes to steps of the type scale, with the step’s line height', () => {
    const rules = [...css.matchAll(/:root\[data-ui-version='24'\]:not\(\[data-admin\]\) :is\(([^)]*)\) \{ font-size: var\(--text-(\d+)\); line-height: var\(--text-(\d+)--line-height\); \}/g)]
    expect(rules.length).toBe(10)
    for (const [, , size, lh] of rules) {
      expect(size).toBe(lh)
      expect(tokens).toContain(`--text-${size}:`)
    }
    for (const typed of [11, 13, 15, 34, 44]) expect(rules.some(([, sel]) => sel.includes(`text-\\[${typed}px\\]`)), `${typed}px`).toBe(true)
  })
})

describe('v24 (J534): the ready-made first messages are offered where a chat starts', () => {
  it('on Create, in the floating ask and in the chat, once each, never over words already typed', () => {
    const home = read('src/pages/HomePage.tsx')
    expect(home).toContain("if (v24 && starters === 'ready' && !ask && feelings.length === 0) {")
    expect(home).toContain('submitAsk(text)')
    const fab = read('src/v15/AskFabV15.tsx')
    expect(fab).toContain("if (!v24 || starters !== 'ready' || text) return")
    expect(fab).toContain('navigate(askFabUrl(ctx, picked))')
    expect(read('src/components/chat/ChatComposer.tsx')).toContain("offer !== 'ready'")
  })
})

describe('v24 (J536): one text style for each kind of element, on a phone', () => {
  const css = read('src/styles/motion.css')
  const at = css.indexOf('Design v24 (J535')
  // The block ends where the next request's rules begin (J539 added rules after it).
  const block = css.slice(at, css.indexOf('/* J539: a row that scrolls sideways'))
  const rule = (sel: string) => block.split('\n').find((l) => l.includes(`#root ${sel} {`)) ?? ''
  it('is for phones, the consumer app and design 24 only', () => {
    expect(at).toBeGreaterThan(0)
    expect(block).toContain('@media (max-width: 1023.98px)')
    const rules = block.split('\n').filter((l) => l.includes('{') && l.includes('font-'))
    expect(rules.length).toBe(9)
    for (const r of rules) expect(r).toContain(":root[data-ui-version='24']:not([data-admin]) #root ")
  })
  it('gives every screen title, section heading, card heading and main button one style', () => {
    // Important: Sessions' title carries `font-normal!`, which would otherwise keep it regular.
    expect(rule('h1')).toContain('font-size: var(--text-24); line-height: var(--text-24--line-height); font-weight: 600 !important;')
    expect(rule('h2:is(.text-style-body, .text-style-body-small, .text-style-title)')).toContain('font-size: var(--text-18); line-height: var(--text-18--line-height); font-weight: 600;')
    expect(rule('h3')).toContain('font-size: var(--text-16); line-height: var(--text-16--line-height); font-weight: 600;')
    expect(rule(':is(.v8-cta, .bg-button-primary-background)')).toContain('font-weight: 600;')
    expect(rule('[data-v23-sentence]')).toContain('font-size: var(--text-20)')
  })
  it('keeps nothing under 12px and no light weight on small text', () => {
    const small = block.split('\n').find((l) => l.includes('.text-style-caption, .text-style-caption-light')) ?? ''
    expect(small).toContain('font-size: var(--text-12)')
    expect(small, 'the staging bar keeps its own size').toContain(':not(.z-\\[90\\] *)')
    expect(block).toMatch(/\.font-light, [^)]*\) \{ font-weight: 400; \}/)
  })
  it('writes design 24’s own parts in the same roles', () => {
    for (const f of ['NextChapterV24.tsx', 'ChapterV24.tsx', 'CareV24.tsx', 'MoreV24.tsx']) expect(read(`src/v24/${f}`), f).not.toMatch(/text-style-label-(regular|light)/)
    for (const f of ['StartersV24.tsx', 'ChatsV24.tsx', 'MoreV24.tsx']) expect(read(`src/v24/${f}`), f).not.toContain('text-style-title-large')
  })
})
