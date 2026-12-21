// J457 / U350 (READINESS item 5): the app metrics, a section of the metrics registry. Kept apart from METRICS
// (../index.mjs) on purpose: every manifest of the 1st to 8th lists METRICS, so adding these there would move eight
// committed manifests that did not use them. A run with an app layer writes these into its app manifest.
// Each module: `{ id, title, since, request, aRow, role, up, digits, formula, expr, compute(persons, ctx) }`;
// `persons` = the runner's per-person results for one seed, `ctx` = { days }.
import { registry } from '../../registry.mjs'
import { FEATURES } from '../../app/world.mjs'

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const base = { since: '9th (dry run)', request: 'J457', aRow: 'A173', role: 'diagnostic' }
const abs = (e) => (e.day - 1) * 86400000 + e.ms

const ttfp = { ...base, id: 'app-time-to-first-play', title: 'Time to first play: minutes from the first open to the first chapter', up: false, digits: 1,
  formula: 'Per person, minutes from the first app open to the first view of the player; the median over people who played.',
  expr: 'ttfp = median_p (t(first view /play/:slug) − t(first open)) / 60000',
  compute: (P) => median(P.map((p) => { const o = p.events.find((e) => e.type === 'open'), v = p.events.find((e) => e.type === 'view' && e.page === '/play/:slug'); return o && v ? (abs(v) - abs(o)) / 60000 : null }).filter((x) => x !== null)) }
const sps = { ...base, id: 'app-screens-per-session', title: 'Screens per session', up: null, digits: 2,
  formula: 'Screens viewed per session, the mean over every session of every person.',
  expr: 'sps = Σ views / Σ sessions', compute: (P) => mean(P.flatMap((p) => p.sessions.map((s) => s.views))) }
const dead = { ...base, id: 'app-dead-taps', title: 'Dead taps per 100 taps (a tap that changed nothing)', up: false, digits: 2,
  formula: 'Taps whose effect is nothing (not a link, not an option, not a sheet in the app map), per 100 taps.',
  expr: 'dead = 100 · #{tap: fx = nothing} / #{tap}', compute: (P) => { const t = P.flatMap((p) => p.events.filter((e) => e.type === 'tap')); return t.length ? (100 * t.filter((e) => e.fx === 'nothing').length) / t.length : null } }
const rage = { ...base, id: 'app-rage-taps', title: 'Rage taps per person (three taps on a dead element within a second or so)', up: false, digits: 2,
  formula: 'Bursts of repeated taps on the same dead element, per person.',
  expr: 'rage = #{tap: why = rage} / 2 / N', compute: (P) => P.reduce((a, p) => a + p.events.filter((e) => e.why === 'rage').length / 2, 0) / P.length }
const drop = { ...base, id: 'app-drop-off-screen', title: 'Drop-off screen: where the last session ended', up: null, digits: 2, kind: 'category',
  formula: 'For each person, the screen of their last session’s last event; the most common one and its share.',
  expr: 'drop = mode_p last(p).page; share = #{p: last = drop} / N',
  compute: (P) => { const c = {}; for (const p of P) { const s = p.sessions.at(-1); if (s) c[s.last] = (c[s.last] ?? 0) + 1 } const top = Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]; return top ? { screen: top[0], share: top[1] / P.length, all: c } : null } }
const disc = { ...base, id: 'app-feature-discovery', title: 'Feature discovery: share of the ten features a person opened', up: true, digits: 3,
  formula: `Share of the features (${FEATURES.map((f) => f.id).join(', ')}) a person viewed at least once in D days; the mean over people.`,
  expr: 'disc = mean_p #{f: ∃ view in f.screens} / |F|', compute: (P) => mean(P.map((p) => new Set(p.events.filter((e) => e.type === 'view' && e.feature).map((e) => e.feature)).size / FEATURES.length)) }
const ret = { ...base, id: 'app-return-days', title: 'Return days: share of days 2..D with at least one app session', up: true, digits: 3,
  formula: 'Days after the first with at least one session, over D − 1; the mean over people.',
  expr: 'ret = mean_p #{d ∈ 2..D: sessions(p, d) > 0} / (D − 1)', compute: (P, { days }) => mean(P.map((p) => new Set(p.sessions.filter((s) => s.day > 1).map((s) => s.day)).size / (days - 1))) }
const merged = { ...base, id: 'app-merged-retention', title: 'Retention, merged: active (played or opened) in the last 3 days, chat only vs with the app', up: true, digits: 3,
  formula: 'Chat only: the person played a chapter in days D−2..D (the chat simulation’s own record). Merged: played, or opened the app, in those days. The difference is the app layer’s effect on the measure, never on the chat’s outcomes.',
  expr: 'chat = #{p: ∃ d ∈ [D−2, D] played} / N; merged = #{p: ∃ d ∈ [D−2, D] played ∨ session} / N; effect = merged − chat',
  compute: (P, { days }) => { const w = (d) => d >= days - 2 && d <= days; const chat = P.filter((p) => p.chat.playedDays.some(w)).length / P.length; const mergedR = P.filter((p) => p.chat.playedDays.some(w) || p.sessions.some((s) => w(s.day))).length / P.length; return { chat, merged: mergedR, effect: mergedR - chat } } }
const reach = { ...base, id: 'app-chapter-reach', title: 'Chapter reached in the app on the days the chat played one', up: true, digits: 3,
  formula: 'Of the days the chat simulation says a chapter was played, the share whose app session reached the player (a miss is a UI finding, a held note; it never changes the chat’s outcome).',
  expr: 'reach = #{(p, d) played ∧ app reached /play} / #{(p, d) played}',
  compute: (P) => { let n = 0, k = 0; for (const p of P) for (const d of p.chat.playedDays) { n++; if (p.sessions.some((s) => s.day === d && s.played)) k++ } return n ? k / n : null } }

export const APP_METRICS = registry('metrics', [ttfp, sps, dead, rage, drop, disc, ret, merged, reach])
