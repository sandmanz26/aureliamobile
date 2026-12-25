// Brain v6 selection (J504): brain v5's selector, unchanged, with three things on top:
//  1. the health answer is read by the v6 reader;
//  2. "timed" is true for 58 practice types (29 new scripts), and the timeline is v6's;
//  3. the StateFlip arc: chapterFor (tonight's chapter and why) and flipState (has the state flipped).
import { brainV5 } from './brain-v5-select.mjs'
import { readHealthAnswer6 } from './brain-v6-health.mjs'
import { TIMED6, TIMED_NOT6, timeline6 } from './brain-v6-timed.mjs'
import { makeArc } from './brain-v6-arc.mjs'

export function brainV6(CAT) {
  const base = brainV5(CAT)
  const detect = (text) => ({ ...base.detect(text), conditions: readHealthAnswer6(text).conditions })
  const isTimed = (type, conditions, minutes) => !!TIMED6[type] && !(TIMED_NOT6[type] || []).some((c) => (conditions || []).includes(c)) && TIMED6[type].minutes[0] <= minutes
  const scriptOf = (type) => TIMED6[type]
  function practicesFor(p = {}) {
    const res = base.practicesFor(p)
    return { ...res, list: res.list.map((x) => ({ ...x, timed: isTimed(x.type, p.conditions, x.minutes) })) }
  }
  const sel = { ...base, detect, practicesFor, readHealthAnswer: readHealthAnswer6, timeline: timeline6, isTimed, scriptOf }
  return { ...sel, ...makeArc(sel, CAT) }
}
