// A pure task for the runner's own determinism test (J444): no engine; a seeded hash of the item, so the order the
// workers finish in can be checked never to change the result.
export const noEngine = true
export function hash(_L, { seed }, { salt = '' }) {
  let h = 2166136261
  for (const c of `${seed}${salt}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0 }
  for (let i = 0; i < 2e5 + (h % 1e5); i++) h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0
  return { seed, h }
}
