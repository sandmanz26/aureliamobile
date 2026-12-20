// Iteration 1st (J406): each persona's connected sources (watch, calendar, to-do) and seeded example readings.
export default {
  id: 'data-sources', title: 'Connected sources: watch, calendar and to-do example readings', since: '1st', request: 'J406', worldKind: 'people',
  source: 'docs/simulation/board/series-b/iteration1/sources.mjs, src/admin/data/simulation/personaSignals.ts',
  /** The sources the simulator can produce example readings for (personaSignals.ts): the denominator of "used". */
  simulatable: ['apple-health', 'health-connect', 'garmin', 'todoist', 'google-calendar'],
  /** The app's source registry (src/admin/data/sourceRegistry.ts): the denominator a reader expects (13). */
  registryFile: 'src/admin/data/sourceRegistry.ts',
  connected: (ps) => [...new Set(ps.flatMap((p) => p.sources ?? []))],
  used: (ps) => [...new Set(ps.flatMap((p) => p.chapters.flatMap((c) => c.data?.used ?? [])))],
}
