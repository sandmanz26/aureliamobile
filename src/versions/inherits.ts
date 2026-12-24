import { RELEASES } from './releases'

/**
 * Design versions from v13 on are one line: each is the one before plus its own changes (v14 = v13 + …, v16 = v15 + …).
 * `lineOn(ui, from)` is true when the picked version is `from` or a later one of that line, and that version is released.
 * A version may name the one it was built on (third value): v18 was built on v15 (J489), so it is v15 plus its own
 * changes and does not carry v16's or v17's.
 */
const LINE: [number, boolean, number?][] = [[13, RELEASES.uiV13], [14, RELEASES.uiV14], [15, RELEASES.uiV15], [16, RELEASES.uiV16], [17, RELEASES.uiV17], [18, RELEASES.uiV18, 15]]
export const lineOn = (ui: number, from: number): boolean => LINE.some(([id, on, base]) => id === ui && on && (from === id || from <= (base ?? id)))
