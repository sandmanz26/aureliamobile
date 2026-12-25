// Brain v6: the StateFlip arc (J504). Until now a StateFlip was a name, a need and a number of chapters; which practice
// came on which night was left to whoever called the brain (the app rotated eight practices for four needs, and the
// "flip" itself was reached by counting to 42). The arc says, for all 23 needs: what tonight's chapter is, why, how long,
// and when the state has flipped, read from the person's own check-ins. Pure and repeatable: no dice.
//
// Every size below is OURS, not from a study (assumption A-v6), and awaits the clinical lead:
//  - repeat a practice up to three chapters running (a skill needs repetition before it is judged);
//  - a practice that left the person heavy twice rests for seven chapters;
//  - one that left them lighter twice is "theirs" and comes back every third chapter;
//  - two hard check-ins in a row: three minutes, a kind practice, and the stage does not move up;
//  - flipped = at least five of the last seven check-ins Lighter or better, not before the plan's second step.
export const ARC = {
  repeat: 3, restAfterHard: 2, restChapters: 7, anchorAfterGood: 2, anchorEvery: 3, gentleMinutes: 3,
  hard: 2, good: 4, flip: { window: 7, good: 5 },
  stages: [
    { n: 1, id: 'start', name: 'Find what suits you', why: 'an easy first step' },
    { n: 2, id: 'habit', name: 'Make it a habit', why: 'a core step for making it a habit' },
    { n: 3, id: 'own', name: 'Make it yours', why: 'for doing it on your own and handling setbacks' },
  ],
  /** Kinds that ask nothing of a person on a heavy day. */
  gentle: ['compassion', 'attention', 'body-relax'],
}
const answered = (h) => h.filter((x) => x.mood != null)
export const twoHard = (history) => { const a = answered(history).slice(-2); return a.length === 2 && a.every((x) => x.mood <= ARC.hard) }

/** Where the StateFlip stands. `history` = chapters played, oldest first: [{ type, mood: 1–5 | null }]. */
export function flipState(history, shape) {
  const done = history.length, a = answered(history), last = a.slice(-ARC.flip.window)
  const good = last.filter((x) => x.mood >= ARC.good).length
  const flipped = done >= shape.y && last.length >= ARC.flip.window && good >= ARC.flip.good
  const mean = (l) => l.reduce((s, x) => s + x.mood, 0) / l.length
  const direction = a.length >= 6 ? (mean(a.slice(-3)) - mean(a.slice(0, 3)) >= 1 ? 'lighter' : mean(a.slice(-3)) - mean(a.slice(0, 3)) <= -1 ? 'heavier' : 'steady') : 'too-early'
  let stage = done < shape.x ? 1 : done < shape.y ? 2 : 3
  // A stage is not entered on a heavy stretch: the plan waits a chapter, it does not push.
  if (twoHard(history) && (done === shape.x || done === shape.y)) stage -= 1
  return { done, stage, flipped, complete: done >= shape.chapters, heavy: twoHard(history), direction, goodOfLast: `${good}/${last.length}` }
}

/** Per practice type: how often it left the person lighter or heavy, and when it was last played. */
export function learned(history) {
  const by = {}
  history.forEach((x, i) => { const t = (by[x.type] ??= { good: 0, hard: 0, last: -1, lastHard: -1 }); t.last = i; if (x.mood != null && x.mood >= ARC.good) t.good++; if (x.mood != null && x.mood <= ARC.hard) { t.hard++; t.lastHard = i } })
  const done = history.length
  const resting = Object.keys(by).filter((k) => by[k].hard >= ARC.restAfterHard && by[k].hard > by[k].good && done - by[k].lastHard <= ARC.restChapters)
  const anchors = Object.keys(by).filter((k) => by[k].good >= ARC.anchorAfterGood && by[k].good > by[k].hard).sort((x, y) => by[y].good - by[x].good || (x < y ? -1 : 1))
  return { by, resting, anchors }
}

export function makeArc(sel, CAT) {
  const mech = (t) => (CAT.arch[t] || {}).m
  /**
   * Tonight's chapter. p: { need, conditions, healthAsked, minutes, nos, day, shape, history }.
   * Returns { id, type, name, minutes, stage, kind: 'gentle' | 'repeat' | 'anchor' | 'new', why, timed, stop } or null.
   */
  function chapterFor(p) {
    const history = p.history ?? [], st = flipState(history, p.shape), L = learned(history)
    const hard = st.heavy, minutes = hard ? Math.min(p.minutes ?? ARC.gentleMinutes, ARC.gentleMinutes) : p.minutes
    const all = sel.practicesFor({ need: p.need, stage: st.stage, conditions: p.conditions, healthAsked: p.healthAsked, minutes, hour: p.hour, nos: p.nos, day: p.day, n: 60 }).list
      .map((x) => ({ ...x, timed: sel.isTimed(x.type, p.conditions, minutes ?? 10) }))
    // One row per type: the list ranks practices, a plan moves between kinds of practice.
    const seen = new Set(), list = all.filter((x) => x.timed && !seen.has(x.type) && seen.add(x.type))
    const open = list.filter((x) => !L.resting.includes(x.type))
    const pool = open.length ? open : list
    if (!pool.length) { const x = all[0]; return x ? { ...out(x, st, 'new', ARC.stages[st.stage - 1].why, minutes), timed: false } : null }
    const last = history.at(-1), lastRow = last && pool.find((x) => x.type === last.type)
    let run = 0
    for (let i = history.length - 1; i >= 0 && history[i].type === last.type; i--) run++
    if (hard) {
      const kind = pool.find((x) => ARC.gentle.includes(mech(x.type)) && x.type !== last?.type) ?? pool.find((x) => ARC.gentle.includes(mech(x.type))) ?? pool[0]
      return out(kind, st, 'gentle', 'it has been heavy, so this one is short', minutes)
    }
    if (lastRow && run < ARC.repeat && !(last.mood != null && last.mood <= ARC.hard)) return out(lastRow, st, 'repeat', run === 1 ? 'the same as last time, so you know how it goes' : 'once more, then something new', minutes)
    const sinceAnchor = (() => { let n = 0; for (let i = history.length - 1; i >= 0 && !L.anchors.includes(history[i].type); i--) n++; return n })()
    const anchor = L.anchors.map((t) => pool.find((x) => x.type === t)).find((x) => x && x.type !== last?.type)
    if (anchor && sinceAnchor >= ARC.anchorEvery - 1) return out(anchor, st, 'anchor', 'this one has left you lighter before', minutes)
    const fresh = pool.filter((x) => x.type !== last?.type).sort((a, b) => (L.by[a.type]?.last ?? -1) - (L.by[b.type]?.last ?? -1))
    return out(fresh[0] ?? pool[0], st, 'new', ARC.stages[st.stage - 1].why, minutes)
  }
  // The chapter is as long as the person chose, inside what the script can fill: a three-line practice is not stretched to ten minutes.
  const out = (x, st, kind, why, minutes) => { const T = sel.scriptOf(x.type), m = T ? Math.max(T.minutes[0], Math.min(T.minutes[1], minutes ?? x.minutes)) : x.minutes; return { id: x.id, type: x.type, name: T?.name ?? x.practice, minutes: m, stage: st.stage, kind, why, timed: true, stop: x.stop } }
  return { chapterFor, flipState, learned }
}
