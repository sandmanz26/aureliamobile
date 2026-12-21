// Seed independence of the roll() hash (copied verbatim from the engine).
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const mk = (SEED) => (key) => { let t = (hash(SEED + '|' + key) + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return Math.round((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 1000) / 1000 }
const SEEDS = ['iter1', ...Array.from({ length: 19 }, (_, i) => `seed-${String(i + 2).padStart(2, '0')}`)]
const persons = ['maya','tomas','siti','ken','lina','arjun','sofia','budi','grace','hana']
const ids = Array.from({ length: 152 }, (_, i) => `ws-${['m','f','s','h'][i%4]}${i}`)
const resp = (u1, u2) => 0.5 * (2 * u1 - 1) + 0.5 * (2 * u2 - 1)
const table = (s) => { const r = mk(s); return persons.flatMap((p) => ids.map((id) => resp(r(`resp|akp|${id}`), r(`resp|${p}|${id}`)))) }
const generic = (s) => { const r = mk(s); return Array.from({ length: 3000 }, (_, i) => r(`${persons[i % 10]}|${i}|d`)) }
const cor = (x, y) => { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let s = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2 } return s / Math.sqrt(sx * sy) }
for (const [name, f] of [['resp table (10×152)', table], ['generic mood-noise rolls (3000)', generic]]) {
  const T = SEEDS.map(f); const cs = []
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) cs.push(cor(T[i], T[j]))
  cs.sort((a, b) => a - b)
  const n = T[0].length
  console.log(name, 'pairs', cs.length, 'min', cs[0].toFixed(3), 'median', cs[cs.length >> 1].toFixed(3), 'max', cs.at(-1).toFixed(3), '| |r|>3/sqrt(n):', cs.filter((c) => Math.abs(c) > 3 / Math.sqrt(n)).length, 'expected ~1 at most')
}
// uniformity
const all = SEEDS.flatMap(generic); const bins = Array(10).fill(0); for (const x of all) bins[Math.min(9, Math.floor(x * 10))]++; console.log('decile counts', bins.join(' '))
{ const T = SEEDS.map((s) => { const r = mk(s); return ids.map((id) => r(`resp|akp|${id}`)) }); const cs = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) cs.push(cor(T[i], T[j])); cs.sort((a, b) => a - b); console.log('shared AKP part only (152): min', cs[0].toFixed(3), 'max', cs.at(-1).toFixed(3), '|r|>0.243:', cs.filter((c) => Math.abs(c) > 0.243).length) }
