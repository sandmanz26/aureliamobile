// The ten Series B personas (the board's named people; Series A's v4 set, J393/J406). Counted from a run's people.
export default {
  id: 'personas', title: 'The ten named personas (voices, traits, routines)', since: '1st', request: 'J406', worldKind: 'people',
  source: 'docs/simulation/board/v4/personas.mjs, voices iteration1/voices.mjs',
  /** The library the ten stand in for (persona set v4 and v5 each hold 1,000 people: src/admin/data/personasV4.ts, personasV5.ts). */
  library: { size: 1000, label: 'the 1,000-person library (persona sets v4 and v5)' },
  count: (ps) => ps.length, total: 10,
}
