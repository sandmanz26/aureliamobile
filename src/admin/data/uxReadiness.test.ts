import { describe, expect, it } from 'vitest'
import { FIRST_QUESTIONS } from './firstChapter'
import { FLOWS, NOT_MEASURED, SCREENS, scanSource, sourceOf, stepsToFirstSession, uxReadiness } from './uxReadiness'

describe('UX readiness scan', () => {
  it('reads the v10 sources', () => {
    expect(sourceOf('SteerCheckInV10.tsx')).toContain('SteerCheckInV10')
    expect(uxReadiness().files).toBeGreaterThanOrEqual(10)
  })

  it('finds the known items in the v10 screens', () => {
    const steer = scanSource('SteerCheckInV10.tsx', sourceOf('SteerCheckInV10.tsx'))
    const kinds = steer.issues.map((i) => i.kind)
    // Since the v12 round the check-in sheet is a dialog with Escape and focus handling; the radio state is still open.
    expect(kinds).not.toContain('sheet-dialog')
    expect(kinds).not.toContain('sheet-focus')
    expect(kinds).toContain('radio-state')
    const recap = scanSource('RecapStoryV10.tsx', sourceOf('RecapStoryV10.tsx'))
    expect(recap.issues.map((i) => i.kind)).not.toContain('sheet-dialog')
    const first = scanSource('FirstChapterV10.tsx', sourceOf('FirstChapterV10.tsx'))
    expect(first.issues.some((i) => i.kind === 'small-target' && i.detail.includes('size-40'))).toBe(true)
    expect(first.issues.map((i) => i.kind)).not.toContain('icon-button')
  })

  it('flags a synthetic screen', () => {
    const s = scanSource('x.tsx', `export default () => createPortal(<div className="fixed inset-0"><button type="button" className="size-24"><X /></button><div onClick={go}>Tap</div><p className="w-[480px]">Your StateFlip dose</p><Button>One</Button><Button>Two</Button></div>, document.body)`)
    const kinds = s.issues.map((i) => i.kind)
    for (const k of ['icon-button', 'small-target', 'click-div', 'sheet-dialog', 'sheet-escape', 'sheet-focus', 'overflow', 'jargon', 'primary']) expect(kinds).toContain(k)
    expect(s.jargon).toEqual(expect.arrayContaining(['StateFlip', 'dose']))
  })

  it('counts the taps to the first session from FIRST_QUESTIONS', () => {
    const st = stepsToFirstSession()
    expect(st.questions).toBe(FIRST_QUESTIONS.length)
    expect(st.taps).toBe(FIRST_QUESTIONS.length + 2)
  })

  it('scores every flow and lists what is not measured', () => {
    const u = uxReadiness()
    expect(u.flows.map((f) => f.id)).toEqual(FLOWS.map((f) => f.id))
    expect(u.screens).toHaveLength(SCREENS.length)
    expect(u.score).toBeGreaterThan(0)
    expect(u.score).toBeLessThanOrEqual(100)
    expect(NOT_MEASURED.length).toBeGreaterThan(0)
    expect(u.worst[0].severity).toBeGreaterThanOrEqual(u.worst.at(-1)!.severity)
  })
})
