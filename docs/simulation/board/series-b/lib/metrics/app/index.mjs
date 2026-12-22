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

// J459 / U352: the human model's metrics (.claude/skills/natural-app-use/ §6). Diagnostics, like the nine above.
const hb = { ...base, since: '9th (dry run, J459)', request: 'J459' }
const allTaps = (P) => P.flatMap((p) => p.events.filter((e) => e.type === 'tap'))
const match = { ...hb, id: 'app-expectation-match', title: 'Expectation met: share of taps whose result was what the person expected', up: true, digits: 3,
  formula: 'Every tap records what the person expected (the screen the map says it leads to, or a change) and what happened; the share that matched.',
  expr: 'match = #{tap: expect = got} / #{tap}', compute: (P) => { const t = allTaps(P); return t.length ? t.filter((e) => e.match).length / t.length : null } }
const conf = { ...hb, id: 'app-confusion-rate', title: 'Confusion per 100 taps (a pause or a lookalike tap on an ambiguous label)', up: false, digits: 2,
  formula: 'Taps flagged confused (the label is ambiguous on the map: unnamed, the same name for two places, or one word without its object), per 100 taps.',
  expr: 'conf = 100 · #{tap: confused} / #{tap}', compute: (P) => { const t = allTaps(P); return t.length ? (100 * t.filter((e) => e.confused).length) / t.length : null } }
const confScreen = { ...hb, id: 'app-confusion-by-screen', title: 'Confusion by screen: where people paused or took a lookalike', up: null, digits: 3, kind: 'category',
  formula: 'Per screen, confused taps ÷ taps on it; the screen with the most confused taps, its rate, and every screen with one.',
  expr: 'conf_s = #{tap on s: confused} / #{tap on s}; top = argmax_s #{confused on s}',
  compute: (P) => { const n = {}, c = {}; for (const e of allTaps(P)) { n[e.page] = (n[e.page] ?? 0) + 1; if (e.confused) c[e.page] = (c[e.page] ?? 0) + 1 } const all = Object.fromEntries(Object.keys(c).sort().map((k) => [k, c[k] / n[k]])); const top = Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]; return top ? { screen: top[0], rate: c[top[0]] / n[top[0]], all } : { screen: null, rate: 0, all } } }
const find = { ...hb, id: 'app-findability', title: 'Findability: share of goals reached in the session they were tried', up: true, digits: 3,
  formula: 'Each session pursues goals in turn (the plan, the chapter, a detour); the share of goals reached before the session ended, over every session.',
  expr: 'find = #{goal: reached} / #{goal tried}', compute: (P) => { const g = P.flatMap((p) => p.sessions.flatMap((s) => s.goals ?? [])); return g.length ? g.filter((x) => x.reached).length / g.length : null } }
const lost = { ...hb, id: 'app-lostness', title: 'Taps per goal over the shortest way (1 = the shortest way every time)', up: false, digits: 3,
  formula: 'For goals reached, taps made on the way ÷ the fewest taps the map allows from where the goal started; the mean (after Smith 1996, lostness).',
  expr: 'lost = mean_{goal reached, shortest > 0} taps / shortest', compute: (P) => mean(P.flatMap((p) => p.sessions.flatMap((s) => (s.goals ?? []).filter((x) => x.reached && x.shortest > 0 && Number.isFinite(x.shortest)).map((x) => x.taps / x.shortest)))) }
const learn = { ...hb, id: 'app-learning', title: 'Learning: reading time on a screen seen on 4+ earlier days ÷ the first visit', up: false, digits: 3,
  formula: 'Per person and screen (not the player), the mean time from the screen opening to the very next action on it, on views after 4+ earlier days, over the same on first-day views; the mean over screens and people that have both.',
  expr: 'learn = mean_{p, s} mean(dwell | fam ≥ 4) / mean(dwell | fam = 0)',
  compute: (P) => { const rs = []; for (const p of P) { const d = {}; const ev = p.events; for (let i = 0; i < ev.length; i++) { const e = ev[i]; if (e.type !== 'view') continue; const nx = ev[i + 1]; if (!nx || nx.sid !== e.sid || e.page === '/play/:slug' || !['tap', 'back', 'interrupt', 'leave', 'scroll'].includes(nx.type) || nx.ms <= e.ms) continue; const k = (d[e.page] ??= { f: [], l: [] }); if (!e.fam) k.f.push(nx.ms - e.ms); else if (e.fam >= 4) k.l.push(nx.ms - e.ms) } for (const k of Object.values(d)) if (k.f.length && k.l.length) rs.push(mean(k.l) / mean(k.f)) } return mean(rs) } }
const intr = { ...hb, id: 'app-interruptions', title: 'Interruptions per session (a notification, an app switch, a call)', up: null, digits: 3,
  formula: 'Interruptions while on a screen (not the player), per session; the share that ended the session is in run.json.',
  expr: 'intr = Σ interrupted / Σ sessions', compute: (P) => mean(P.flatMap((p) => p.sessions.map((s) => s.interrupted ?? 0))) }
const frus = { ...hb, id: 'app-frustrated-leaves', title: 'Sessions left in frustration (per 100 sessions)', up: false, digits: 2,
  formula: 'Sessions whose last event is a leave for frustration (frustration reached the person’s tolerance, or raised the chance of leaving after a friction).',
  expr: 'frus = 100 · #{session: leave why = frustrated} / #{session}', compute: (P) => { const n = P.reduce((a, p) => a + p.sessions.length, 0); const k = P.reduce((a, p) => a + p.events.filter((e) => e.type === 'leave' && e.why === 'frustrated').length, 0); return n ? (100 * k) / n : null } }

export const APP_METRICS = registry('metrics', [ttfp, sps, dead, rage, drop, disc, ret, merged, reach, match, conf, confScreen, find, lost, learn, intr, frus])
