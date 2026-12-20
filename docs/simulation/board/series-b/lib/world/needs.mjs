// What each persona needs: a bad state and its StateFlip (Series A iteration 2's pairing table, planForBadState).
export default {
  id: 'needs', title: 'Needs: each persona’s bad state and the StateFlip it aims for', since: '1st', request: 'J406', worldKind: 'people',
  source: 'docs/simulation/board/iteration2/badStates.mjs, src/admin/data/badStatePlan.ts',
  /** The five needs of the AI brain's bad states (A142, src/admin/data/badStates.ts CALIBRATED_IDS: sleep, stress,
   *  anxiety, low mood and foggy head), three severities each, and the catalogue's 125 StateFlips (docs/akp/akps.json). */
  needs: { sleep: 'SF-PHY-01', stress: 'SF-EMO-11', anxiety: 'SF-EMO-02', 'low-mood': 'SF-EMO-01', fog: 'SF-MEN-04' },
  severities: ['mild', 'moderate', 'severe'],
  goals: ['sleep', 'stress', 'anxiety', 'low-mood', 'fog'], stateflipsTotal: 125,
  /** need × severity cells a run's people cover: `sleep|moderate` from a plan key `sleep|moderate|racing-mind`. */
  cells: (ps) => [...new Set(ps.map((p) => String(p.plan?.key ?? '').split('|').slice(0, 2).join('|')).filter((x) => x.includes('|')))],
  shapes: (ps) => [...new Set(ps.map((p) => p.plan?.key).filter(Boolean))],
  flips: (ps) => [...new Set(ps.map((p) => p.plan?.flip).filter(Boolean))],
  goalOf: (key) => String(key).split('|')[0],
}
