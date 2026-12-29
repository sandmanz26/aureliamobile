import { RELEASES } from './releases'

/**
 * Design versions from v13 on are one line: each is the one before plus its own changes (v14 = v13 + …, v16 = v15 + …).
 * `lineOn(ui, from)` is true when the picked version is `from` or a later one of that line, and that version is released.
 * A version may name the one it was built on (third value): v18 was built on v15 (J489), so it is v15 plus its own
 * changes and does not carry v16's or v17's. v19 was built on v18 (J504), so it carries what v18 carries.
 */
const LINE: [number, boolean, number?][] = [[13, RELEASES.uiV13], [14, RELEASES.uiV14], [15, RELEASES.uiV15], [16, RELEASES.uiV16], [17, RELEASES.uiV17], [18, RELEASES.uiV18, 15], [19, RELEASES.uiV19, 18], [20, RELEASES.uiV20, 19], [21, RELEASES.uiV21, 20], [22, RELEASES.uiV22, 21], [23, RELEASES.uiV23, 8], [24, RELEASES.uiV24, 23]]
/** Is `from` the version `id` or one it was built on? A base is followed to its own base: v19 is v18, so v15, and not v16 or v17. */
const carries = (id: number, from: number): boolean => {
  if (from === id) return true
  const base = LINE.find(([x]) => x === id)?.[2]
  return base === undefined ? from <= id : carries(base, from)
}
export const lineOn = (ui: number, from: number): boolean => LINE.some(([id, on]) => id === ui && on && carries(id, from))
