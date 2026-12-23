// 9th (J477): 9d's brain v4 port (9d/brain4.mjs, imported unchanged) with the 9th patch layer: the P2+ line on the list
// the AI sees, the new countries' help state, the recent openers and closers, and the health question's two flags.
import * as V4 from '../9d/brain4.mjs'
import { adaptForSensation, rotate, helpState } from './patch.mjs'
export * from '../9d/brain4.mjs'
export const freshState = () => ({ ...V4.freshState(), healthInWords: false, risk: null, askedDirect: null, askedNow: null, awaitKind: null, owed: null })
export const patchedList = (S, day, hour) => { const r = V4.offerList(S, hour); return { ...r, list: rotate(r.list.map((x) => adaptForSensation(x, x.type, S.conditions)), S, day) } }
export const brainState = (S, day, time, country, ends = {}) => ({ ...V4.brainState(S, day, time, country), ...helpState(country), ...ends })
export function tools(S, ctx, flags) {
  return V4.tools(S, ctx, flags).map((t) => t.name !== 'practices_for' ? t : { ...t, execute: () => {
    if (!S.plan) throw new Error('No plan yet: call set_plan first.')
    const r = patchedList(S, ctx.day, ctx.hour)
    return { family: V4.famLabel(r.family), stage: r.stage, switched_after_flat: r.flat, ...(S.healthAnswered ? {} : { note: 'Health question not answered yet: only practices safe for everyone are listed, and no chapter can be offered until it is.' }), list: r.list.map(({ type, stage, proposed, ...x }) => x) }
  } })
}
