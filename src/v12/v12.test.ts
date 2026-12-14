/// <reference types="node" />
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RELEASES } from '../versions/releases'
import { PRODUCTION_VERSIONS, UI_VERSIONS, hasPerScreenChanges, versionLabel } from '../versions/versions'
import { V12_VARIANTS } from '../versions/v12Variants'
import type { V10CheckIn } from '../v10/store'
import { ARRIVING, MILESTONES, careLine, dayPart, greeting, milestoneFor, nextMilestone, noticeLine, planName, whatHelped } from './store'

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')
const css = read('src/styles/versions.css')
const ci = (chapter: number, before: number, after: number, at: number, lead = 'WS-SK9'): V10CheckIn => ({ chapter, before, after, lead, at })

describe('design v12.1–12.4, the warmth explorations', () => {
  it('four siblings on staging, labelled 12.1–12.4, not on production', () => {
    expect(RELEASES.uiV12).toBe(true)
    const v12 = UI_VERSIONS.filter((v) => V12_VARIANTS.some((x) => x.id === v.id))
    expect(v12.map((v) => versionLabel(v))).toEqual(['12.1', '12.2', '12.3', '12.4'])
    expect(V12_VARIANTS.map((v) => v.name)).toEqual(['Paper', 'Night', 'Cover', 'Constellation'])
    for (const v of v12) expect(PRODUCTION_VERSIONS.some((p) => p.ui === v.id)).toBe(false)
  })

  it('each inherits every v11 rule in the stylesheet', () => {
    const rules = css.split('}').map((r) => r.split('{')[0]).filter((x) => x.includes("[data-ui-version='11']"))
    expect(rules.length).toBeGreaterThan(30)
    for (const r of rules) for (const id of [121, 122, 123, 124]) expect(r, r).toContain(`[data-ui-version='${id}']`)
  })

  it('every style names the AKPs it is drawn from, and ships short previews', () => {
    for (const v of V12_VARIANTS) expect(v.akps.length).toBeGreaterThanOrEqual(2)
    for (const v of UI_VERSIONS.filter((x) => x.id > 100)) {
      expect(hasPerScreenChanges(v.previews)).toBe(true)
      for (const p of v.previews!) for (const c of p.changes!) expect(c.split(' ').length, c).toBeLessThanOrEqual(8)
    }
  })

  it('pages import only the light helpers from src/v12', () => {
    for (const dir of ['src/pages', 'src/components/chat', 'src/components/wellness', 'src/layouts']) {
      for (const f of readdirSync(resolve(process.cwd(), dir))) {
        if (!/\.tsx?$/.test(f)) continue
        for (const m of read(`${dir}/${f}`).matchAll(/^import [^\n]* from '(?:\.\.\/)+v12\/([A-Za-z]+)'/gm)) expect(['useV12', 'store'], `${dir}/${f}`).toContain(m[1])
      }
    }
    expect(read('src/v12/store.ts')).not.toMatch(/brain/)
  })
})

describe('the voice: notice, give permission, stay honest', () => {
  const lines = [
    ...ARRIVING.map((a) => a.reply),
    ...MILESTONES.map((m) => m.line),
    careLine(5, 8), careLine(6, 4), careLine(5, 5), careLine(5, 1),
    noticeLine([]), noticeLine([ci(1, 4, 6, 0)], 1000), noticeLine([ci(1, 6, 4, 0)], 1000), noticeLine([ci(1, 4, 6, 0)], 5 * 86_400_000),
    greeting('Adam', 'morning'), greeting('Adam', 'night'), greeting('Adam', 'after-shift'),
  ]
  it('no exclamation marks, no "journey", no scores of a plan', () => {
    for (const l of lines) {
      expect(l, l).not.toMatch(/!/)
      expect(l, l).not.toMatch(/journey/i)
      expect(l, l).not.toMatch(/\bof \d+\b/)
    }
  })

  it('a heavy arrival keeps help in reach and shortens the chapter', () => {
    const heavy = ARRIVING.find((a) => a.id === 'heavy')!
    expect(heavy.reply).toMatch(/help/)
    expect(heavy.minutes).toBe(3)
  })

  it('greets by the hour, and after a shift by the shift', () => {
    expect(dayPart(new Date(2026, 11, 11, 8), { mode: 'standard', time: '21:00', minutes: 10 })).toBe('morning')
    expect(dayPart(new Date(2026, 11, 11, 23, 30), { mode: 'standard', time: '21:00', minutes: 10 })).toBe('night')
    expect(dayPart(new Date(2026, 11, 11, 8), { mode: 'shift', time: '21:00', minutes: 10, shiftEnd: '07:00' })).toBe('after-shift')
    expect(greeting('Adam', 'evening')).toBe('Good evening, Adam.')
  })

  it('what helped reads their own check-ins (two plays or more, a real lift)', () => {
    expect(whatHelped([ci(1, 4, 6, 0)])).toBeNull()
    expect(whatHelped([ci(1, 4, 6, 0), ci(2, 4, 7, 0), ci(3, 5, 5, 0, 'WS-M2'), ci(4, 5, 5, 0, 'WS-M2')])).toMatchObject({ lead: 'WS-SK9', lift: 2.5, plays: 2 })
  })

  it('milestones at 7, 14 and 21, and the plan named by where it goes', () => {
    expect(milestoneFor(6)).toBeNull()
    expect(milestoneFor(15)!.at).toBe(14)
    expect(nextMilestone(15)!.at).toBe(21)
    expect(planName({ good: 'Good sleep' })).toBe('your plan for good sleep')
  })
})

describe('round six: quiet and real', () => {
  it('your numbers come only from their own check-ins, empty when there are none', async () => {
    const { numberRows } = await import('./store')
    const now = new Date(2026, 11, 11, 20)
    const empty = numberRows([], now)
    expect(empty.map((r) => r.value)).toEqual(['–', '–', '0', '0'])
    for (const r of empty.slice(0, 3)) expect(r.points).toEqual([])
    const rows = numberRows([ci(1, 4, 6, new Date(2026, 11, 9).getTime()), ci(2, 5, 8, new Date(2026, 11, 11, 9).getTime())], now)
    expect(rows[0]).toMatchObject({ value: '8', when: 'Today' })
    expect(rows[1].value).toBe('+2.5')
    expect(rows[3].points).toEqual([0, 0, 0, 1])
  })

  it('the composer docks, sends their words to the chat, and Explore loads it lazily', () => {
    const c = read('src/v12/ComposerV12.tsx')
    expect(c).toMatch(/IntersectionObserver/)
    expect(c).toMatch(/state: \{ ask: a \}/)
    expect(read('src/pages/ExplorePage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/ComposerV12'\)\)/)
  })
})

describe('round six, app-wide', () => {
  it('chat, Progress and Me open on photographs, loaded lazily, and the theme reaches every page', () => {
    expect(read('src/pages/ChatPage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/ChatWelcomeV12'\)\)/)
    expect(read('src/pages/ProfilePage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/MeCoverV12'\)\)/)
    expect(read('src/v12/CareV12.tsx')).toMatch(/NumbersList/)
    expect(css).toMatch(/data-ui-version='121'\], \[data-ui-version='122'\], \[data-ui-version='123'\], \[data-ui-version='124'\]\) \{\n  --font-sans/)
  })

  it('the check-in and the player change too, and the check-in keeps the same 1–5 scale', () => {
    expect(read('src/components/daily/DailyCheckInSheet.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/\.\.\/v12\/DailyCheckInV12'\)\)/)
    expect(read('src/v12/DailyCheckInV12.tsx')).toMatch(/saveEntry\(entry\)/)
    expect(read('src/v12/DailyCheckInV12.tsx')).toMatch(/'Heavy', 'Low', 'Okay', 'Good', 'Light'/)
    expect(read('src/pages/PlayerPage.tsx')).toMatch(/useV12\(\)/)
  })

  it('no person on a personal surface: hero, chat, check-in and Progress use place photos, people covers are kept off the hero', () => {
    const photos = read('src/v12/photos.ts')
    expect(photos).toMatch(/no person on a personal surface/)
    expect(photos).toMatch(/PEOPLE_COVERS/)
    expect(read('src/v12/TodayV12.tsx')).toMatch(/!PEOPLE_COVERS\.includes\(t\.session\.photo\)/)
    for (const f of ['ChatWelcomeV12', 'DailyCheckInV12']) expect(read(`src/v12/${f}.tsx`), f).not.toMatch(/Can’t sleep|fall asleep/)
  })

  it('Me never puts the person on a photograph of someone else', () => {
    expect(read('src/v12/MeCoverV12.tsx')).not.toMatch(/HOUR_PHOTO/)
  })

  it('round seven: Discover, Library, SessionDetail, Upgrade, signed-out Home and SignIn ship lazy v12 views with full obsidian dark tokens on 12.2/12.4', () => {
    expect(read('src/pages/HomePage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/WelcomeHomeV12'\)\)/)
    expect(read('src/pages/auth/SignInPage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/\.\.\/v12\/SignInV12'\)\)/)
    expect(read('src/pages/ExplorePage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/DiscoverV12'\)\)/)
    expect(read('src/pages/SessionsPage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/LibraryV12'\)\)/)
    expect(read('src/pages/SessionDetailPage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/SessionDetailV12'\)\)/)
    expect(read('src/pages/UpgradePage.tsx')).toMatch(/lazy\(\(\) => import\('\.\.\/v12\/UpgradeV12'\)\)/)
    expect(read('src/v12/photos.ts')).toMatch(/assets\/v12\/sleep\.webp/)
    expect(read('src/v12/photos.ts')).not.toMatch(/unsplash/)
    expect(css).toMatch(/\[data-ui-version='122'\], \[data-ui-version='124'\]\) \{\n  --color-background-default: #0b0a09/)
    expect(css).not.toMatch(/--color-text-inverse: #0b0a09/)
  })
})

describe('round two: restraint and forgiveness', () => {
  it('Today counts totals, never a streak, and the landscape covers every arriving word', async () => {
    const { monthTotals, LANDSCAPE, ARRIVING: A, changeLine: c } = await import('./store')
    const now = new Date(2026, 11, 11, 20)
    expect(monthTotals([ci(1, 4, 6, new Date(2026, 11, 2).getTime()), ci(2, 4, 6, new Date(2026, 11, 9).getTime()), ci(3, 4, 6, new Date(2026, 10, 9).getTime())], now)).toEqual({ chapters: 2, minutes: 13 })
    expect(LANDSCAPE.flatMap((q) => q.words).sort()).toEqual(A.map((a) => a.id).sort())
    expect(c(4, 7)).toBe('You came in at 4 and leave at 7, out of 10.')
  })

  it('Today shows no Plus offer and keeps help one tap away', () => {
    const today = read('src/v12/TodayV12.tsx')
    expect(today).not.toMatch(/upgrade|Plus\b/)
    expect(today).toMatch(/to="\/help-now"/)
  })
})
