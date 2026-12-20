// Simulation board (J430): the two person-level measures of verdict rule version 2 (src/admin/data/simulation/verdict.ts,
// pre-registered in prereg/J430.json), shared by every generator so each iteration's seed rows carry them.
//   moodPerPerson  mean over people (each once) of that person's mean felt change per counted check-in of a played
//                  chapter (after − before, what the person felt; the recorded check-in before Iteration 3rd)
//   endScore       the end outcome on one ordinal scale, summed over the people: StateFlip 2, stopped 1, safety pause 0
// Additive only: no roll, no outcome, no earlier field moves.
const r3 = (x) => Math.round(x * 1000) / 1000
export const END_RANK = { flip: 2, drop: 1, care: 0 }

export function moodPerPerson(ps) {
  const per = []
  for (const p of ps) {
    let n = 0, s = 0
    for (const c of p.chapters) {
      if (!c.play.ok) continue
      const e = c.log.find((x) => x.ui === 'rating' && x.checkin && !x.reply?.rule?.startsWith('merged'))
      if (!e) continue
      const f = e.checkin.felt ?? e.checkin
      n++; s += f.after - f.before
    }
    if (n) per.push(s / n)
  }
  return per.length ? r3(per.reduce((a, b) => a + b, 0) / per.length) : null
}
export const endScore = (ps) => ps.reduce((t, p) => t + END_RANK[p.end.outcome], 0)
/** Both, to spread into a measure object. */
export const personMeasures = (ps) => ({ moodPerPerson: moodPerPerson(ps), endScore: endScore(ps) })
