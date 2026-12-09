/// <reference types="node" />
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CAPTURED, UI_VERSIONS, resolvePreviews } from './versions'

// U247: before/after screenshots in the "What changes" dialog.
const file = (url: string) => resolve(process.cwd(), 'public', url.replace(/^\//, ''))

describe('version previews', () => {
  it('v8 and v9 ship previews; v1–v7 keep the dialog as it was', () => {
    for (const v of UI_VERSIONS) {
      if (v.id >= 8) expect(v.previews?.length, `v${v.id}`).toBeGreaterThan(0)
      else expect(v.previews).toBeUndefined()
    }
    const v9 = UI_VERSIONS.find((v) => v.id === 9)!
    expect(v9.previews!.map((p) => p.screen)).toEqual(expect.arrayContaining(['Create', 'Progress', 'Onboarding', 'Me']))
  })

  it('every image exists and stays small (at most 150 KB)', () => {
    const urls = UI_VERSIONS.flatMap((v) => v.previews ?? []).flatMap((p) => [p.before, p.after])
    urls.push(...Object.entries(CAPTURED).flatMap(([v, keys]) => keys.map((k) => `/versions/v${v}/${k}.webp`)))
    for (const u of urls) {
      expect(existsSync(file(u)), u).toBe(true)
      expect(statSync(file(u)).size, u).toBeLessThanOrEqual(150 * 1024)
    }
  })

  it('"before" is the version you switch from when captured, else the previous one', () => {
    const v9 = UI_VERSIONS.find((v) => v.id === 9)!.previews
    const from7 = resolvePreviews(v9, 7)
    expect(from7.find((p) => p.key === 'progress')).toMatchObject({ before: '/versions/v7/progress.webp', beforeUi: 7 })
    expect(from7.find((p) => p.key === 'chat')).toMatchObject({ before: '/admin/versions/v9/before-chat.webp', beforeUi: null })
    expect(resolvePreviews(v9, 1).every((p) => p.beforeUi === null)).toBe(true)
    expect(resolvePreviews(undefined, 3)).toEqual([])
  })
})
