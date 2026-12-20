// The board's own small statistics, in plain JS (J444), the same as src/admin/data/simulation/verdict.ts tally and
// learning.ts signTest / median (tested equal in lib.test.ts), so a report computed here reads like the board's chips.
export const r3 = (x) => Math.round(x * 1000) / 1000
export const median = (xs) => { if (!xs.length) return 0; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return r3(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) }
export function signTest(wins, losses) {
  const n = wins + losses
  if (!n) return 1
  const k = Math.min(wins, losses)
  let c = 1, tail = 0
  for (let i = 0; i <= k; i++) { tail += c; c = (c * (n - i)) / (i + 1) }
  return r3(Math.min(1, (2 * tail) / 2 ** n))
}
/** Per pair second − first in the measure's good direction. */
export function tally(pairs, get, up = true) {
  const ds = pairs.map((x) => { const a = get(x.second), b = get(x.first); return typeof a === 'number' && typeof b === 'number' ? r3(a - b) : null }).filter((d) => d !== null)
  const better = ds.filter((d) => (up ? d > 0 : d < 0)).length
  const worse = ds.filter((d) => (up ? d < 0 : d > 0)).length
  return { better, worse, same: ds.length - better - worse, n: ds.length, median: median(ds), p: signTest(better, worse), mean: ds.length ? r3(ds.reduce((a, b) => a + b, 0) / ds.length) : 0 }
}
export const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
