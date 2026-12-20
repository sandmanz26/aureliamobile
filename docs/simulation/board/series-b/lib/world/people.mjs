// People as typed records from a persona library (J444): N is a parameter. The frozen engine carries ten written personas
// (profiles with their own voice banks, routines and sources); a run of N people is N/10 cohorts of those ten profiles,
// each cohort under its own seed `<seed>~p<k>` (its own days, answers, responses and life events) and its own learner ids
// `<id>~p<k>`, exactly as the 8th's earlier cohorts. Distinct new profiles (from persona sets v4/v5, 1,000 people) need
// their own reviewed voice banks first (natural-conversation skill), so they enter through the phrasebook, not here.
export const PROFILES = ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana']
/** N people as records: { id, profile, cohort, seedOf(seed) }. N must be a multiple of 10. */
export function peopleOf(n) {
  if (n % PROFILES.length) throw new Error('people come in cohorts of the ten profiles: N must be a multiple of 10')
  return Array.from({ length: n }, (_, i) => { const cohort = Math.floor(i / PROFILES.length), profile = PROFILES[i % PROFILES.length]; return { id: cohort ? `${profile}~p${cohort}` : profile, profile, cohort, seedOf: (seed) => (cohort ? `${seed}~p${cohort}` : seed) } })
}
export const cohortsOf = (n) => [...new Set(peopleOf(n).map((p) => p.cohort))]
