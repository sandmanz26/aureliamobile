import { RELEASES } from './releases'

/**
 * Design versions from v13 on are one line: each is the one before plus its own changes (v14 = v13 + …, v16 = v15 + …).
 * `lineOn(ui, from)` is true when the picked version is `from` or a later one of that line, and that version is released.
 */
const LINE: [number, boolean][] = [[13, RELEASES.uiV13], [14, RELEASES.uiV14], [15, RELEASES.uiV15], [16, RELEASES.uiV16], [17, RELEASES.uiV17]]
export const lineOn = (ui: number, from: number): boolean => LINE.some(([id, on]) => id === ui && on && id >= from)
