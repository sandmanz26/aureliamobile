// Brain v5 selection (J501): brain v4's selector (frozen) with three additions, nothing taken away:
//  1. conditions are read by the v5 health reader, not by v4's word list (which knew 8 of 15 conditions);
//  2. after a "no" the KIND changes, "too long" keeps the next ones short, "I want to move" leads with movement (R23);
//  3. every practice carries a plain way to stop, and says whether a timed script exists for it.
// With no recorded no and no v5 condition the order is brain v4's own order over the v5 catalogue.
import { brainV4 } from './brain-v4-select.mjs'
import { readHealthAnswer } from './brain-v5-health.mjs'
import { ACTIVE, NO_DAYS, QUIET, SHORT_MINUTES, STOP, lowMoodStep, readNo } from './brain-v5-research.mjs'
import { TIMED, TIMED_NOT, timeline } from './brain-v5-timed.mjs'

/** Kinds of practice we want to have ready before the health question is answered. */
export const ROOM = 5

export function brainV5(CAT) {
  const base = brainV4(CAT)
  const mech = (a) => (CAT.arch[a] || {}).m
  const detect = (text) => ({ ...base.detect(text), conditions: readHealthAnswer(text).conditions })
  /** p.nos = [{ a: type offered, day, text }] and p.day; everything else as brain v4. */
  function practicesFor(p = {}) {
    const n = p.n || 10
    const recent = (p.nos || []).filter((x) => p.day == null || p.day - x.day <= NO_DAYS)
    const reads = new Set(recent.flatMap((x) => x.reads || readNo(x.text)))
    const short = reads.has('long')
    const ask = (minutes) => base.practicesFor({ ...p, minutes, n: recent.length ? 60 : n })
    let res = ask(short ? Math.min(p.minutes || 99, SHORT_MINUTES) : p.minutes)
    if (short && res.list.length < 4) res = ask(Math.min(p.minutes || 99, 5))
    let list = res.list
    // Before the health question is answered only practices safe for everyone are left, and few of them are first-stage:
    // the later stages fill the list up, because a safe practice is better than no choice.
    if (p.healthAsked === false) for (const stage of [2, 3]) if (new Set(list.map((x) => x.type)).size < ROOM && stage > (p.stage || 1)) { const have = new Set(list.map((x) => x.type)); list = [...list, ...base.practicesFor({ ...p, minutes: p.minutes, stage, n: 60 }).list.filter((x) => !have.has(x.type) && have.add(x.type))].slice(0, recent.length ? 60 : n) }
    if (recent.length) {
      const types = new Set(recent.map((x) => x.a))
      list = list.filter((x) => !types.has(x.type))
      if (reads.has('still')) { const calm = list.filter((x) => (CAT.arch[x.type].e || 0) < 1); if (calm.length >= 3) list = calm }
      const lastNo = recent[recent.length - 1], onlyLong = (lastNo.reads || readNo(lastNo.text)).join() === 'long'
      const quietNos = recent.filter((x) => QUIET.includes(mech(x.a))).length
      const move = !reads.has('still') && (reads.has('move') || quietNos >= 2)
      const away = new Set(onlyLong ? [] : recent.map((x) => mech(x.a)))
      const lead = (x) => (move && ACTIVE.includes(mech(x.type)) ? 0 : away.has(mech(x.type)) ? 2 : 1)
      list = list.map((x, i) => [lead(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]).slice(0, n)
    }
    return { ...res, afterNo: [...reads], list: list.map((x) => { const A = CAT.arch[x.type]; const ok = TIMED[x.type] && !(TIMED_NOT[x.type] || []).some((c) => (p.conditions || []).includes(c)); return { ...x, stop: STOP[A.m] || STOP.meaning, timed: !!ok && TIMED[x.type].minutes[0] <= x.minutes } }) }
  }
  /** v4's offer check keeps its own stage rule; before the health answer it accepts what this list may show. */
  const allowedIds = (p) => { const s = base.allowedIds(p); if (p && p.healthAsked === false) for (const x of practicesFor({ ...p, n: 60 }).list) s.add(x.id); return s }
  return { ...base, allowedIds, detect, practicesFor, readHealthAnswer, readNo, lowMoodStep, timeline }
}
