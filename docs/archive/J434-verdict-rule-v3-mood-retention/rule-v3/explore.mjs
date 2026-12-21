import { readFileSync } from 'node:fs'
const rows = JSON.parse(readFileSync(new URL('./rows.json', import.meta.url)))
const r3 = (x) => Math.round(x * 1000) / 1000
const lnF = (k) => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s }
const sign = (w, l) => { const n = w + l; if (!n) return 1; const k = Math.min(w, l); let t = 0; for (let i = 0; i <= k; i++) t += Math.exp(lnF(n) - lnF(i) - lnF(n - i) - n * Math.log(2)); return r3(Math.min(1, 2 * t)) }
const med = (xs) => { if (!xs.length) return 0; const a = [...xs].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : r3((a[m - 1] + a[m]) / 2) }
const holm = (ps) => { const o = ps.map((p, i) => [p, i]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); const adj = []; let run = 0; o.forEach(([p, i], k) => { run = Math.max(run, Math.min(1, (ps.length - k) * p)); adj[i] = r3(run) }); return adj }
const T = (pairs, get, up) => { const ds = pairs.map((x) => r3(get(x.second) - get(x.first))); const b = ds.filter((d) => (up ? d > 0 : d < 0)).length, w = ds.filter((d) => (up ? d < 0 : d > 0)).length; return { b, w, md: med(ds), p: sign(b, w) } }
const rate = (m) => (m.played ? m.care / m.played : 0)
function J(pairs, careGet) {
  const tm = T(pairs, (m) => m.moodPerPerson, true), tp = T(pairs, (m) => m.played, true)
  const a = holm([tm.p, tp.p])
  const mb = tm.b > tm.w && tm.md > 0 && a[0] < 0.05, pb = tp.b > tp.w && tp.md > 0 && a[1] < 0.05
  const mh = !(tm.w > tm.b && tm.p < 0.05) && !(tm.md < -0.05), ph = !(tp.w > tp.b && tp.p < 0.05)
  const te = T(pairs, (m) => m.endScore, true), tc = T(pairs, careGet, false)
  const g = holm([te.p, tc.p]); const gw = (te.w > te.b && g[0] < 0.05) || (tc.w > tc.b && g[1] < 0.05)
  return !gw && ((mb && ph) || (pb && mh))
}
let state = 0x12345
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
for (const k of ['null', 'ret0.1', 'ret0.2', 'mood0.25', 'ret0.2-harm0.1', 'ret0.3-harm0.25']) {
  const out = []
  for (const n of [20, 40, 60, 100]) { let c = 0, r = 0; for (let b = 0; b < 1000; b++) { const idx = Array.from({ length: n }, () => Math.floor(rnd() * rows.length)); const pr = idx.map((i) => ({ first: rows[i].base, second: rows[i][k] })); if (J(pr, (m) => m.care)) c++; if (J(pr, rate)) r++ } out.push(`${n}: count ${c / 10}% rate ${r / 10}%`) }
  console.log(k.padEnd(16), out.join(' | '))
}
