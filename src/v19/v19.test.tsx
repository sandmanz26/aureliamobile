import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { KICK_FLIPS } from '../v15/kickstart'
import { readHealth } from '../v18/store'
import { lineOn } from '../versions/inherits'
import { UI_VERSIONS } from '../versions/versions'
import { BRAIN_VERSION, healthHint } from './brain'
import { addKind, addNo, clearPlan19, history19, readHealth19, readKinds, readNos, writeHealth19 } from './store'
import { adoptSample, standing19, tonight19 } from './tonight'

/** Design v19 (J504): what it is built on, what it keeps in the browser, and the words on Journey. */
const sleep = KICK_FLIPS.find((k) => k.id === 'sleep')!
const read = (f: string) => readFileSync(resolve(__dirname, '../..', f), 'utf8')
const ins = (moods: number[]) => moods.map((mood, i) => ({ at: 1000 + i, mood }))

describe('design v19', () => {
  beforeEach(() => localStorage.clear())

  it('is v18 and what v18 is built on, and not v16 or v17', () => {
    expect([13, 14, 15, 18, 19].map((v) => lineOn(19, v))).toEqual([true, true, true, true, true])
    expect([16, 17].map((v) => lineOn(19, v))).toEqual([false, false])
    expect([lineOn(18, 19), lineOn(18, 16), lineOn(18, 15), lineOn(17, 16)]).toEqual([false, false, true, true])
    expect(UI_VERSIONS.some((v) => v.id === 19)).toBe(true)
  })
  it('every rule written for v18 also names v19', () => {
    for (const f of ['src/styles/versions.css', 'src/styles/motion.css', 'src/styles/desktop.css', 'src/v18/v18.css']) for (const sel of read(f).match(/[^{}]*\[data-ui-version='18'\][^{}]*\{/g) ?? []) expect(sel, `${f}: ${sel}`).toContain("[data-ui-version='19']")
  })
  it('the tab bar on a real phone (J505): clear of the home indicator, four even tabs, a centred pill, one baseline', () => {
    // Without viewport-fit=cover Safari reports a zero inset, and the bar sat on the home indicator.
    expect(read('index.html')).toMatch(/name="viewport" content="[^"]*viewport-fit=cover/)
    const bar = read('src/components/ui/TabBar.tsx')
    expect(bar).toContain('pb-[env(safe-area-inset-bottom)]')
    expect(bar).toContain('h-[calc(72px+env(safe-area-inset-bottom))]')
    // Every icon in the same 24px box: 22px and 24px icons used to put the labels on two baselines.
    expect(bar).toMatch(/v18-tab-icon flex size-24 items-center justify-center/)
    expect(bar).toMatch(/v18 \? 'px-8' : ''/)
    expect(bar).not.toContain("calc(25% - 16px)")
    const css = read('src/styles/versions.css')
    const rule = (sel: string) => css.slice(css.indexOf(`${sel} {`), css.indexOf('}', css.indexOf(`${sel} {`)))
    expect(rule('.v18-tab-slot')).toMatch(/left: 8px;[\s\S]*width: calc\(\(100% - 16px\) \/ 4\);[\s\S]*justify-content: center;[\s\S]*translateX\(calc\(var\(--i, 0\) \* 100%\)\)/)
    expect(rule('.v18-tab-pill')).toMatch(/width: min\(100% - 12px, 76px\)/)
    expect(rule('.v18-tab-pill')).not.toMatch(/position: absolute|left: 0/)
    expect(rule('.v18-tabbar')).toMatch(/background: rgba\(255, 251, 245/)
    // Today leaves room for the bar and the inset; a short phone can always reach the last button after a chapter.
    expect(read('src/v18/TodayV18.tsx')).toContain('-72px-env(safe-area-inset-bottom))]')
    expect(read('src/v18/v18.css')).toMatch(/@media \(max-height: 719px\) and \(max-width: 1023px\) \{[\s\S]*\[data-v18-after\]\) \{[\s\S]*overflow-y: auto/)
  })
  it('keeps the health notes in full, and v18’s four for the parts that are v18’s', () => {
    expect(readHealth19()).toBeNull()
    writeHealth19(['panic', 'hearing', 'pain'])
    expect(readHealth19()).toEqual(['panic', 'hearing', 'pain'])
    // Panic attacks rule out slow paced breathing, so v18's minute of breathing is not offered.
    expect(readHealth()).toEqual(['breathing', 'pain'])
    expect(healthHint(readHealth19())).toBe('Panic attacks, Hard of hearing, Pain or an injury')
    writeHealth19(null)
    expect([readHealth19(), readHealth()]).toEqual([null, null])
    expect(healthHint(null)).toMatch(/fine for everyone/)
    writeHealth19([])
    expect(healthHint(readHealth19())).toBe('Nothing to work around')
  })
  it('an answer given in v18 counts until v19 has its own', () => {
    localStorage.setItem('aurelia.v18.health', JSON.stringify(['heart']))
    expect(readHealth19()).toEqual(['heart'])
  })
  it('remembers which kind each chapter was, and reads the answer from the check-in of that time', () => {
    addKind(1000, 'pmr')
    addKind(1001, 'body-scan')
    expect(history19(ins([4]))).toEqual([{ type: 'pmr', mood: 4 }, { type: 'body-scan', mood: null }])
    addNo('pmr', 2)
    expect(readNos()).toEqual([{ type: 'pmr', done: 2, v: BRAIN_VERSION }])
    clearPlan19()
    expect([readKinds(), readNos()]).toEqual([[], []])
  })
  it('tonight: a first easy one, then the same again, with the reason in a line', () => {
    writeHealth19([])
    const first = tonight19(sleep, [], 0, 10)!
    expect([first.chapter.kind, first.why]).toEqual(['new', 'A first, easy one'])
    addKind(1000, first.chapter.type)
    const second = tonight19(sleep, ins([4]), 1, 10)!
    expect([second.chapter.type, second.why]).toEqual([first.chapter.type, 'The same as last time'])
    addKind(1001, first.chapter.type)
    expect(tonight19(sleep, ins([4, 1]), 2, 10)!.chapter.type).not.toBe(first.chapter.type)
    addKind(1002, 'pmr')
    const gentle = tonight19(sleep, ins([4, 1, 2]), 3, 10)!
    expect([gentle.chapter.kind, gentle.chapter.minutes <= 3, gentle.why]).toEqual(['gentle', true, 'Short, after heavy days'])
  })
  it('Journey says where it stands in plain words, and never calls it changed by counting', () => {
    expect(standing19(sleep, [], 0).line).toMatch(/Nothing to read yet/)
    expect(standing19(sleep, ins([4]), 1).line).toBe('1 of 1 so far left you lighter, after 1 chapter. A pattern takes 7.')
    expect(standing19(sleep, ins([3, 3, 3]), 3).line).toBe('Not lighter yet, after 3 chapters. A pattern takes 7.')
    expect(standing19(sleep, ins([3, 1, 2]), 3)).toMatchObject({ line: expect.stringMatching(/The last two were heavy/), state: { heavy: true } })
    const many = ins(Array.from({ length: 30 }, () => 3))
    expect(standing19(sleep, many, 30)).toMatchObject({ stage: 'Make it yours', state: { flipped: false } })
    expect(standing19(sleep, ins(Array.from({ length: 30 }, (_, i) => (i % 4 ? 4 : 3))), 30).state.flipped).toBe(true)
  })
  it('a review sample gets the kinds the brain would have picked; a real person’s past never does', () => {
    writeHealth19([])
    adoptSample(sleep, ins([4, 4, 3]), false, 10)
    expect(readKinds()).toEqual([])
    adoptSample(sleep, ins([4, 4, 3]), true, 10)
    expect(readKinds().map((k) => k.at)).toEqual([1000, 1001, 1002])
    expect(new Set(readKinds().map((k) => k.type)).size).toBe(1)
    expect(standing19(sleep, ins([4, 4, 3]), 3).works).toHaveLength(1)
  })
})
