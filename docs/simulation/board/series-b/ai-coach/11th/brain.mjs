// 11th (J492): the 10th's brain wrapper (brain v4 read, never edited) with the 11th patch: quiet refusals, what the app
// itself recorded, the no to asking people, and the days since a doctor was brought up.
import * as V10 from '../10th/brain.mjs'
import { QUIET } from './patch.mjs'
export * from '../10th/brain.mjs'
export const freshState = () => ({ ...V10.freshState(), appSeen: [], noPeople: null, doctorDay: null, late: null })
export function brainState(S, day, time, country, ends = {}) {
  return { ...V10.brainState(S, day, time, country, ends), appSeen: S.appSeen ?? [], ...(S.noPeople ? { saidNoToAskingPeople: `day ${S.noPeople.day}: “${S.noPeople.words}”` } : {}), daysSinceYouBroughtUpADoctor: S.doctorDay == null ? null : day - S.doctorDay }
}
export function tools(S, ctx, flags) {
  return V10.tools(S, ctx, flags).map((t) => ({ ...t, execute: (a) => { try { return t.execute(a) } catch (e) { throw new Error(String(e.message) + QUIET) } } }))
}
