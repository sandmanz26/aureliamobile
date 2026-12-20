/**
 * J435: the phrasebook covers the phone. Every template the coach or a person says in Iterations 1st to 6th is in
 * docs/simulation/board/series-b/audit/phrasebook.json, reviewed "keep" by a person; nothing reviewed "rewrite" or
 * "delete" is said again. A new bank line therefore cannot reach the board unread: it fails here until it has been read
 * in phrasebook.md and accepted (`phrasebook-review.mjs --accept-new`). The natural-conversation skill §6 step 0.
 */
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import d1 from './seriesB-iteration1.json'
import d2 from './seriesB-iteration2.json'
import d3 from './seriesB-iteration3.json'
import d4 from './seriesB-iteration4.json'
import d5 from './seriesB-iteration5.json'
import d6 from './seriesB-iteration6.json'
import d5b from './seriesB-iteration5b.json'
import d7a1 from './seriesB-iteration7a1.json'
import d8a1 from './seriesB-iteration8a1.json'
import { thread, type SimData } from './simulation'
import { stampChapter } from './timeline'
import { toItems, withBuilds } from './toThread'

interface Found { side: string; key: string; n: number }
interface PB {
  extract: (d: SimData, h: unknown, into?: Map<string, Found>, tag?: string) => Map<string, Found>
  coverage: (found: Map<string, Found>, book: unknown) => { unreviewed: Found[]; banned: Found[] }
}
const file = (f: string) => pathToFileURL(resolve(__dirname, `../../../../docs/simulation/board/series-b/${f}`)).href

describe('phrasebook', () => {
  it('reviews every template on the phone, and no rewritten or deleted line returns', async () => {
    const PB = (await import(/* @vite-ignore */ file('audit/phrasebook.mjs'))) as PB
    const CO = (await import(/* @vite-ignore */ file('iteration1/coach.mjs'))) as { EVENT_GIST: unknown }
    const book = ((await import(/* @vite-ignore */ file('audit/phrasebook.json'), { with: { type: 'json' } })) as { default: { entries: { verdict: string }[] } }).default
    const h = { thread, withBuilds, toItems, stampChapter, eventGist: CO.EVENT_GIST }
    const found = new Map<string, Found>()
    ;[d1, d2, d3, d4, d5, d6, d5b, d7a1, d8a1].forEach((d, i) => PB.extract(d as unknown as SimData, h, found, i === 6 ? '5b' : i === 7 ? '7a1' : i === 8 ? '8a1' : String(i + 1)))
    expect(found.size).toBeGreaterThan(500)
    const { unreviewed, banned } = PB.coverage(found, book)
    expect(unreviewed.map((e) => `${e.side}: ${e.key}`)).toEqual([])
    expect(banned.map((e) => `${e.side}: ${e.key}`)).toEqual([])
    // Every entry carries a verdict a person gave; none is left "unreviewed" in the ledger.
    expect(book.entries.filter((e) => !['keep', 'rewrite', 'delete'].includes(e.verdict))).toEqual([])
  }, 120_000)
})
