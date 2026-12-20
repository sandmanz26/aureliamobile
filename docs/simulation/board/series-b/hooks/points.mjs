// Simulation board (J431): named hook points in the FROZEN engine, for iterations whose product change has to act
// inside a chapter (Iteration 5th: a way back after missed days; Iteration 6th: a known life event stays in view).
//
// The engine (../iteration1/simulate.mjs and the files in ../prereg/ENGINE.json) is never edited: its hash stays the
// one frozen at 37ddcf2 and Iterations 1st to 4th keep running on it byte for byte. Instead, a generator that needs a
// hook registers ./loader.mjs (via ./register.mjs) before it imports the engine; Node then loads the same file with the
// insertions below, at the same URL (so its relative imports and paths are unchanged). Each anchor must occur exactly
// once, or the load fails. Every insertion reads `hk`, the per-person hook object the iteration installs through
// `globalThis.__SIM_HOOKS__.start(...)`; with no hooks installed `hk` is null and every insertion does nothing, which the
// generators prove: the engine's own self-check (Iteration 1st byte-identical) runs on import, and the control arm is
// compared with Iteration 4th's committed re-run control on its seeds.
//
// The points, in the order a chapter meets them:
//   start      once per person run: hk = HOOKS.start({ P, plan, LIFE, data })
//   told       a life event the person told the coach (or the calendar showed): hk.told(...)
//   ongoing    a life event already known that is still on when a chapter is offered: hk.ongoing(...) may shorten the
//              chapter, move the reminder to the morning and add a line (Iteration 6th)
//   endAsk     before the playbook's questions: hk.endAsk(...) may ask one question of its own (Iteration 6th's check-in
//              once a told event is due to end); answered by the persona's existing typed-answer rule, new roll keys
//   callback   the natural layer's one memory callback in a chapter: hk.noCallback(ch) can hold it
//   attempt    each day's play chance: hk.attempt(...) may change one attempt's chance (Iteration 5th's way back, and the
//              power checks' planted effects); the attempt is marked
//   chapterStart  (J438) before a chapter's length is set: hk.chapterStart(...) may move the chapter to a later day
//   early      (J438) with hk.oneADay, no chapter is the day's early one (the natural layer's words follow the calendar)
//   facts      the end of the natural layer's post-pass: hk.facts(...) sees the memory store
//   end        after a chapter is recorded: hk.end(...) may rewrite its reminders, its label and what it built
export const POINTS = [
  {
    id: 'start',
    anchor: '  const LIFE = MODE.life ? lifeOf(P.id, roll) : []\n',
    insert: 'after',
    code: '  const hk = globalThis.__SIM_HOOKS__?.start ? globalThis.__SIM_HOOKS__.start({ P, plan, LIFE, data, roll }) : null\n',
  },
  {
    id: 'ongoing',
    anchor: '        if (st.told.has(ev.i)) continue\n',
    insert: 'replace',
    code: '        if (st.told.has(ev.i)) { const hh = hk?.ongoing ? hk.ongoing({ ev, ch, c, day: c.day + st.day, minutes, say1, CO, nx, NX }) : null; if (hh) { minutes = hh.minutes; if (hh.morning) morning = true; evLog.push(...hh.log); agentActs.push(...hh.acts) } continue }\n',
  },
  {
    id: 'told',
    anchor: '        if (!said && !calSeen) continue\n',
    insert: 'after',
    code: '        if (hk?.told) hk.told({ ev, said, calSeen, ch, day: c.day + st.day })\n',
  },
  {
    id: 'endAsk',
    anchor: '      if (dm && !stopped) prefix = NX ? ackTok(dm) : CK.ackOf(dm.reply.t, st.used.ack2, ch)\n',
    insert: 'after',
    code: [
      '      if (hk?.endAsk && NX && !stopped && nQ < 2) {',
      '        const q = hk.endAsk({ ch, day: c.day + st.day, say1, CO, nx, sent })',
      '        if (q) {',
      '          asks++',
      '          const r = roll(q.key), thr = talkNow(evNow), ok = r < thr',
      '          const ruleQ = `typed question (${q.what}): answers if roll < talk ${thr === P.talk ? P.talk : `${P.talk} × life event = ${thr}`}`',
      '          const e = { id: q.id, slot: 1, window: \'Before\', agent: AGENTS.FC, ui: \'typed\', text: take(q.text), akps: [], hook: q.hook }',
      '          e.reply = ok ? { t: q.answer(roll(`${q.key}|txt`)), kind: \'typed\', rule: ruleQ, roll: r, thr } : { t: null, kind: \'none\', rule: ruleQ, roll: r, thr }',
      '          e.sys = `typed ${q.what} → ${ok ? \'answered\' : \'no reply\'}`',
      '          log.push(e)',
      '          nQ++',
      '          if (!ok) { unansweredBefore++; stopped = true } else prefix = ackTok(e)',
      '        }',
      '      }',
      '',
    ].join('\n'),
  },
  {
    id: 'callback',
    anchor: '    const f = calledBack ? null : ',
    insert: 'replace',
    code: '    const f = calledBack || (hk?.noCallback && hk.noCallback(ch)) ? null : ',
  },
  {
    id: 'attempt',
    anchor: '        const pi = i === 0 ? (ep ? r2(clamp(p + ep, 0.05, 0.97)) : p) : r2(clamp(p + 0.05 - (clash ? 0.1 : 0) + ep, 0.05, 0.97))\n',
    insert: 'replace',
    code: [
      '        let pi = i === 0 ? (ep ? r2(clamp(p + ep, 0.05, 0.97)) : p) : r2(clamp(p + 0.05 - (clash ? 0.1 : 0) + ep, 0.05, 0.97))',
      '        const hp = hk?.attempt ? hk.attempt({ i, p, pi, ep, clash, minutes, unansweredBefore, ch, c, P, r2, clamp }) : null',
      '        if (hp) pi = hp.p',
      '',
    ].join('\n'),
  },
  {
    id: 'attemptMark',
    anchor: '        attempts.push({ day: c.day + st.day + i, p: pi, roll: r, ok: r < pi })\n',
    insert: 'replace',
    code: '        attempts.push({ day: c.day + st.day + i, p: pi, roll: r, ok: r < pi, ...(hp?.mark ?? {}) })\n',
  },
  // J438 (5th, attempt 2): one chapter a day. A chapter the plan puts on a day the last one was played (or earlier) is
  // offered the next day; and the natural layer is told that no chapter is the day's early one any more.
  {
    id: 'chapterStart',
    anchor: '    let minutes = st.nextMinutes ?? c.minutes\n',
    insert: 'before',
    code: '    if (hk?.chapterStart) hk.chapterStart({ c, st, chapters, ch })\n',
  },
  {
    id: 'early',
    anchor: '  const isEarlyNx = (next, pl) => !!next && pl.ok && next.day + st.day <= pl.attempts[pl.attempts.length - 1].day\n',
    insert: 'replace',
    code: '  const isEarlyNx = (next, pl) => !(hk?.oneADay) && !!next && pl.ok && next.day + st.day <= pl.attempts[pl.attempts.length - 1].day\n',
  },
  {
    id: 'facts',
    anchor: '    return R.label\n',
    insert: 'before',
    code: '    if (hk?.facts) hk.facts({ nx, ch, log })\n',
  },
  {
    id: 'end',
    anchor: '    if (pl.ok) st.lastLeadId = planC.leadAkps[lead]?.id ?? lead\n',
    insert: 'before',
    code: '    if (hk?.end) hk.end({ rec: chapters[chapters.length - 1], ch, c, next, end, minutes, routine, evening, say1, CO, nx, NX, chapters })\n',
  },
]

/** The engine's source with every point applied; throws unless each anchor occurs exactly once. */
export function patch(src) {
  let out = src
  for (const p of POINTS) {
    const n = out.split(p.anchor).length - 1
    if (n !== 1) throw new Error(`hook point ${p.id}: anchor found ${n} times (must be exactly once)`)
    const by = p.insert === 'after' ? p.anchor + p.code : p.insert === 'before' ? p.code + p.anchor : p.code
    out = out.replace(p.anchor, () => by)
  }
  return out
}
