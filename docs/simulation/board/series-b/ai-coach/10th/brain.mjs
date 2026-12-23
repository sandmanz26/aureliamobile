// 10th (J478): the 9th's brain wrapper (9d's brain v4 port + the 9th patch) with the 10th patch: the short health
// question, the safe-for-everyone mode while it stays unanswered, declined practices out for a week, and the person's own
// rhythm in the state. Brain v4 itself is read, never edited.
import * as V9 from '../9th/brain.mjs'
import { HEALTH_ASK, healthUnknown, dropDeclined, rhythm, PERSONAL_GAP, sensationGuard, rotationGuard } from './patch.mjs'
import { person } from './design.mjs'
export * from '../9th/brain.mjs'
export const freshState = () => ({ ...V9.freshState(), healthAsks: [], declined: [], checks: [], helpShownN: 0, lastPersonalQ: null, who: null })
export const patchedList = (S, day, hour) => { const r = V9.patchedList(S, day, hour); return { ...r, list: dropDeclined(r.list, S, day) } }
export function brainState(S, day, time, country, ends = {}) {
  const [h, m] = String(time).split(':').map(Number)
  const { healthQuestionAnswered, ...st } = V9.brainState(S, day, time, country, ends)
  return { ...st, healthQuestion: healthQuestionAnswered ? 'answered' : healthUnknown(S) ? 'not answered after two tries: only practices safe for everyone' : (S.healthAsks ?? []).length ? 'asked, not answered yet' : 'not asked yet', ...(S.who ? rhythm(h * 60 + m, person(S.who).routine) : {}), daysSinceYouAskedAboutTheirLife: S.lastPersonalQ == null ? null : day - S.lastPersonalQ }
}
export { PERSONAL_GAP }
export function tools(S, ctx, flags) {
  return V9.tools(S, ctx, flags).map((t) => {
    if (t.name === 'set_plan') return { ...t, execute: (a) => { const r = t.execute(a); return r.ask_health_once ? { ...r, ask_health_once: `Before the first chapter, ask one short open question: ${HEALTH_ASK} Never a list.` } : r } }
    if (t.name === 'practices_for') return { ...t, execute: () => {
      if (!S.plan) throw new Error('No plan yet: call set_plan first.')
      const r = patchedList(S, ctx.day, ctx.hour)
      const note = S.healthAnswered ? {} : healthUnknown(S) ? { note: 'The health question was asked twice and not answered: only practices safe for everyone are listed. You may offer one of these.' } : { note: 'Health question not answered yet: no chapter can be offered until it is, or until it has been asked twice.' }
      return { family: V9.famLabel(r.family), stage: r.stage, switched_after_flat: r.flat, ...note, list: r.list.map(({ type, stage, proposed, ...x }) => x) }
    } }
    if (t.name === 'offer_chapter') return { ...t, execute: (a) => {
      const id = String(a.practice_id)
      if ((S.declined ?? []).some((d) => d.practice === id && ctx.day - d.day <= 7) && !a.person_asked_again) throw new Error('They said Not now to this practice this week. Offer a different one from practices_for.')
      if (S.healthAnswered || !healthUnknown(S)) return t.execute(a)
      // Amendment 1 (after the first run): the first version switched the answer on for the call, which also changed the list
      // the call was checked against, so allowed practices were refused. Now the safe-for-everyone list is the one checked.
      const x = V9.offerList(S, ctx.hour).list.find((p) => p.id === id)
      if (!x) throw new Error('Not an allowed practice id; use practices_for.')
      const Pr = V9.CAT.practices[x.id], max = Math.min(Pr.r[1], S.prefs.minutes || Pr.r[1]), mins = Math.max(Pr.r[0], Math.min(Number(a.minutes) || x.minutes, max))
      const bad = V9.B.checkOfferFull({ id: x.id, minutes: mins, words: a.plain_words }, V9.profileOf(S, ctx.hour), { ...V9.offerState(S, ctx.day), healthAnswered: true })
        || sensationGuard(a.plain_words, S.conditions) || rotationGuard(S, x.id, ctx.day, { askedAgain: !!a.person_asked_again, askedForOne: !!a.person_asked_for_one })
      if (bad) throw new Error(bad)
      S.pending = { practice: x.id, minutes: mins, words: String(a.plain_words).slice(0, 200) }
      S.offers.push({ day: ctx.day, practice: x.id })
      return { ok: true, minutes: mins }
    } }
    return t
  })
}
