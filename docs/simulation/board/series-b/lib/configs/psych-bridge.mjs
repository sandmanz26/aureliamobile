import c8a1 from './8a1.mjs'
// The persona psychology bridge check (J448): the 8th's attempt 1 exactly as committed, with the psychology world module
// ON and every trait mapping at zero. It must regenerate seriesB-iteration8a1.json byte for byte:
//   node docs/simulation/board/series-b/lib/build.mjs psych-bridge --check
// Never on the board; never written (it shares the 8th's key so it is compared with the 8th's own file).
export default {
  ...c8a1,
  world: [...c8a1.world, 'persona-psychology'],
  psych: { beta: 'zero' },
  example: 'psych-bridge',
}
