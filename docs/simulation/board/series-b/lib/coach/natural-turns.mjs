import { countBy } from '../read.mjs'
// J423 / J429: the composer and the natural layer (one consent ask, says back, one memory callback, timing).
export default {
  id: 'natural-turns', title: 'Natural coach turns: one ask a turn, says back, remembers one thing', since: '1st (J423, J429, all iterations)', request: 'J429',
  coachKind: 'engine', what: 'iteration1/compose.mjs, coach.mjs, reflect.mjs, natural.mjs (MODE.compose, MODE.natural, MODE.nb)',
  fired: (ps) => countBy(ps, (c) => (c.natural ? 1 : 0)), firedLabel: 'chapters with natural turns',
}
