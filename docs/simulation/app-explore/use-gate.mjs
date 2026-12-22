// J456 (prepared, not run): the naturalness gate for app event logs. A simulated person must use the app the way a
// person can: no impossible speed, no reading faster than reading, no perfect path every time, pauses inside human
// ranges, and every typed line passing the chat side's persona rules. Pure; reads a log in the click-insights schema
// (src/api/clicks.ts) plus the explorer's `decisions` and optional `typed` lines.
//   node docs/simulation/app-explore/use-gate.mjs [events.json …]      default: the J449 dry run
// Rules and sources: NATURAL-USE.md §4.

export const UCHECKS = {
  U1: 'Time runs forward: an event stamped before the one before it',
  U2: 'Impossible speed: an action less than the person’s minimum action time after the event before it (300 ms; 450 ms at 55+)',
  U3: 'Read faster than reading: a screen left by a tap sooner than its dwell floor (800 ms)',
  U4: 'A pause outside human ranges: more than 10 minutes between two events that is not listening (the player) or a told wait',
  U5: 'A perfect path every time: in a run of 3+ sessions, more than 80% of sessions with no detour (back, dead or mis-tap, wait, give-up)',
  U6: 'A session longer than 60 minutes outside the player',
  U7: 'Typed text that breaks the persona voice rules: digits, over 60 words, thanks or app praise, therapy or metric words, a line sent twice',
  U8: 'A tap with no recorded reason (every simulated tap carries the persona’s why)',
  // J459 / U352 (.claude/skills/natural-app-use/ §5): judged on logs of the human model (`log.human`); a log written
  // before it (the J449 dry run) is not judged on them and says so in `info`.
  U9: 'A tap with no expectation record (intent, expect, got, match, feel), or a match that contradicts expect and got',
  U10: 'No learning: over a person’s days, screens seen on 4+ earlier days are not read faster than on the first visit',
  U11: 'A leave for frustration with no friction (a dead tap, a result that did not match, a confusion) earlier in that session',
  U12: 'A confusion on a label the map does not make ambiguous (confusion must come from the labels, never from nowhere)',
  U13: 'An interruption outside human ranges: back to tapping less than 800 ms after resuming (no re-reading), or away over 10 minutes inside one session',
  // J461 (.claude/skills/natural-app-use/ §3.7–3.12): judged on logs that carry the J461 behaviours (`log.j461`).
  U14: 'A banner skip on an element the map does not make ad-like (banner blindness must come from how the element looks)',
  U15: 'A re-find of something never seen on an earlier day (memory from nowhere)',
  U16: 'A slow-network exit or an impatient re-tap with no load to wait for, or a load beyond the 45 s cap',
  U17: 'A tap on a target below the fold with no scroll to it on that screen visit',
  U18: 'A slip with no cause: a target of 44 px or more in the natural zone (or held in two hands)',
  U19: 'Scripted pacing: one exact gap of over 1 s making more than 10% of a person’s gaps (at least 5 times)',
  U20: 'No hesitation before a commit: a Begin, Send, Save, Done, Confirm or Continue tap less than 1 s after its screen opened',
}
const BANNED = /\b(thank(s| you)|love this app|great app|aurelia|stateflip|hrv|readiness|self-care|journey|validate)\b/i
const wc = (t) => t.trim().split(/\s+/).filter(Boolean).length

/** Lint one log. `opts.minActionMs` from the persona's natural-use file (default 300). Returns { counts, findings, info }. */
export function lintUse(log, { minActionMs = 300, examples = 5 } = {}) {
  const counts = Object.fromEntries(Object.keys(UCHECKS).map((k) => [k, 0]))
  const findings = Object.fromEntries(Object.keys(UCHECKS).map((k) => [k, []]))
  const hit = (k, s) => { counts[k]++; if (findings[k].length < examples) findings[k].push(s) }
  const ev = log.events ?? []
  const ms = (e) => Date.parse(e.t)
  const sessions = new Map()
  // Measurement (J456, the dry run): Minimise keeps the session playing in the mini player, so the pause until the next
  // tap is listening, not idling (the dry run's ten minutes on /chat after Minimise).
  let mini = false
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i], p = ev[i - 1]
    ;(sessions.get(e.sid) ?? sessions.set(e.sid, []).get(e.sid)).push(e)
    if (!p || p.sid !== e.sid) { mini = false; continue }
    const gap = ms(e) - ms(p)
    if (gap < 0) hit('U1', `${e.page} ${e.t} before ${p.t}`)
    if (e.type === 'click' && gap >= 0 && gap < minActionMs) hit('U2', `${e.page} “${e.label}” ${gap} ms after the event before`)
    if (e.type === 'click' && p.type === 'view' && gap >= 0 && gap < 800) hit('U3', `${e.page} “${e.label}” ${gap} ms after the screen opened`)
    const listening = /^\/play\//.test(p.page) || /^\/play\//.test(e.page) || (mini && gap <= 60 * 60000)
    if (e.type === 'click') mini = /^\/play\//.test(e.page) && /^minimi[sz]e$/i.test(e.label ?? '') ? true : mini && e.type === 'click' ? false : mini
    if (gap > 10 * 60000 && !listening) hit('U4', `${p.page} → ${e.page}: ${Math.round(gap / 60000)} min`)
  }
  for (const [sid, xs] of sessions) {
    let play = 0
    for (let i = 1; i < xs.length; i++) if (/^\/play\//.test(xs[i - 1].page)) play += ms(xs[i]) - ms(xs[i - 1])
    const len = ms(xs.at(-1)) - ms(xs[0]) - play
    if (len > 60 * 60000) hit('U6', `${sid}: ${Math.round(len / 60000)} min outside the player`)
  }
  // U5: detours per session (a back, a dead tap, a mis-tap, a wait, a step given up)
  const dec = log.decisions ?? []
  const detourSids = new Set(ev.filter((e) => e.type === 'click' && (e.dead || /^(back|go back)$/i.test(e.label ?? '') || e.misTap)).map((e) => e.sid))
  const anyDecisionDetour = dec.some((d) => d.outcome === 'gave up' || d.wait || d.back)
  const nS = sessions.size
  const perfect = [...sessions.keys()].filter((s) => !detourSids.has(s) && !(nS === 1 && anyDecisionDetour)).length
  const info = { sessions: nS, perfectSessions: perfect, clicks: ev.filter((e) => e.type === 'click').length }
  if (nS >= 3 && perfect / nS > 0.8) hit('U5', `${perfect} of ${nS} sessions with no detour`)
  if (nS < 3) info.U5 = `not judged: ${nS} session(s); ${perfect ? 'the one session has no detour (a person on a first visit usually has one)' : 'has a detour'}`
  // J459: U9–U13 on logs of the human model.
  if (log.human) {
    const bySid = new Map()
    for (const e of ev) (bySid.get(e.sid) ?? bySid.set(e.sid, []).get(e.sid)).push(e)
    const dw = new Map() // page -> { first: [], late: [] }
    for (const xs of bySid.values()) {
      let friction = 0
      for (let i = 0; i < xs.length; i++) {
        const e = xs[i]
        if (e.type === 'click' && e.label !== 'Back') {
          if (!e.why || e.expect == null || e.got == null || typeof e.match !== 'boolean' || !e.feel) hit('U9', `${e.page} “${e.label}” has no expectation record`)
          else if (e.match !== (e.expect === e.got)) hit('U9', `${e.page} “${e.label}” match ${e.match} but expect ${e.expect}, got ${e.got}`)
          if (e.dead || e.match === false || e.confused) friction++
          if (e.confused && !(e.amb > 0)) hit('U12', `${e.page} “${e.label}” confused, ambiguity 0`)
        }
        if (e.type === 'leave' && e.why === 'frustrated' && !friction) hit('U11', `${e.sid} ${e.page}`)
        if (e.type === 'interrupt') {
          const r = xs.slice(i + 1).find((x) => x.type === 'resume')
          if (r && ms(r) - ms(e) > 10 * 60000) hit('U13', `${e.page}: away ${Math.round((ms(r) - ms(e)) / 60000)} min`)
        }
        if (e.type === 'resume') { const c = xs.slice(i + 1).find((x) => x.type === 'click'); if (c && ms(c) - ms(e) < 800) hit('U13', `${e.page} “${c.label}” ${ms(c) - ms(e)} ms after resuming`) }
        if (e.type === 'view') {
          // Reading time: the screen opening to the very next action on it (not the player, where they listen).
          const nx = xs[i + 1]
          if (nx && !/^\/play\//.test(e.page) && ['click', 'interrupt', 'leave', 'scroll', 'idle', 'skip'].includes(nx.type) && ms(nx) > ms(e)) {
            const d = dw.get(e.page) ?? dw.set(e.page, { first: [], late: [] }).get(e.page)
            if (!e.fam) d.first.push(ms(nx) - ms(e)); else if (e.fam >= 4) d.late.push(ms(nx) - ms(e))
          }
        }
      }
    }
    const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
    const ratios = [...dw.entries()].filter(([, d]) => d.first.length && d.late.length).map(([p, d]) => [p, avg(d.late) / avg(d.first)])
    info.learning = ratios.length ? Math.round(avg(ratios.map((r) => r[1])) * 1000) / 1000 : null
    if (ratios.length >= 3 && avg(ratios.map((r) => r[1])) >= 1) hit('U10', `late ÷ first dwell ${info.learning} over ${ratios.length} screens`)
    if (ratios.length < 3) info.U10 = `not judged: ${ratios.length} screen(s) seen on a first visit and again after 4+ earlier days`
  } else info.human = 'U9–U13 not judged: the log predates the human model (J459)'
  // J461: U14–U20 on logs of the J461 behaviours.
  if (log.j461) {
    const bySid = new Map()
    for (const e of ev) (bySid.get(e.sid) ?? bySid.set(e.sid, []).get(e.sid)).push(e)
    const gaps = new Map()
    for (const xs of bySid.values()) {
      let lastView = null, scrolled = false
      for (let i = 0; i < xs.length; i++) {
        const e = xs[i], p = xs[i - 1]
        if (p) { const g = ms(e) - ms(p); if (g > 1000) gaps.set(g, (gaps.get(g) ?? 0) + 1) }
        if (e.type === 'view') { lastView = e; scrolled = false }
        if (e.type === 'scroll') scrolled = true
        if (e.type === 'skip' && !(e.ad > 0)) hit('U14', `${e.page} “${e.label}” skipped, ad-likeness ${e.ad ?? 0}`)
        if (e.type === 'refind' && !(e.seenDay < e.day)) hit('U15', `${e.page} → ${e.target}: seen day ${e.seenDay}, today ${e.day}`)
        if (e.type === 'load' && e.lat > 45000) hit('U16', `${e.page}: load ${e.lat} ms`)
        const lastLoad = (i0) => xs.slice(0, i0).reverse().find((y) => !(y.type === 'click' && y.why === 'impatient re-tap'))
        if (e.type === 'leave' && e.why === 'slow network' && !(lastLoad(i)?.type === 'load' && lastLoad(i).lat > lastLoad(i).gap)) hit('U16', `${e.sid} ${e.page}: left for the network with no long load before`)
        if (e.type === 'click' && e.why === 'impatient re-tap' && !xs.slice(0, i).reverse().find((y) => y.type !== 'click')?.type?.match(/^load$/)) hit('U16', `${e.page} “${e.label}” re-tapped with no load`)
        if (e.type === 'click' && e.below && !scrolled) hit('U17', `${e.page} “${e.label}” below the fold, no scroll`)
        if (e.type === 'click' && /^slip/.test(e.why ?? '') && !((e.size != null && e.size < 44) || e.zone === 'stretch' || e.zone === 'hard')) hit('U18', `${e.page} “${e.label}” slip on ${e.size} px, ${e.zone}`)
        if (e.type === 'click' && e.commit && lastView && ms(e) - ms(lastView) < 1000) hit('U20', `${e.page} “${e.label}” ${ms(e) - ms(lastView)} ms after the screen opened`)
        if (e.type === 'click') scrolled = false
      }
    }
    const nG = [...gaps.values()].reduce((a, b) => a + b, 0)
    for (const [g, n] of gaps) if (n >= 5 && n / nG > 0.1) hit('U19', `${g} ms is ${n} of ${nG} gaps`)
    info.gaps = nG
  } else info.j461 = 'U14–U20 not judged: the log predates the J461 behaviours'
  // U7 typed text
  const seen = new Set()
  for (const t of log.typed ?? []) {
    const s = typeof t === 'string' ? t : t.text
    if (/\d/.test(s)) hit('U7', `digits: “${s}”`)
    if (wc(s) > 60) hit('U7', `${wc(s)} words`)
    if (BANNED.test(s)) hit('U7', `banned word: “${s.slice(0, 50)}”`)
    const k = s.toLowerCase().replace(/[^a-z ]/g, '').trim()
    if (wc(s) >= 3 && seen.has(k)) hit('U7', `sent twice: “${s.slice(0, 50)}”`)
    seen.add(k)
  }
  // U8 every tap explained: the decisions name the taps (the dry run's `decisions` carry a `taps` count per step)
  if (dec.length) {
    const explained = dec.reduce((a, d) => a + (d.taps ?? (d.tapped ? 1 : 0)), 0)
    if (explained < info.clicks) hit('U8', `${info.clicks - explained} of ${info.clicks} taps without a reason`)
  }
  return { counts, findings, info, failed: Object.values(counts).reduce((a, b) => a + b, 0) }
}

const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { readFileSync } = await import('node:fs')
  const { resolve, dirname } = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
  const files = process.argv.slice(2).filter((a) => !a.startsWith('--'))
  for (const f of files.length ? files : [resolve(root, 'docs/reports/app-explore/dry-run/events.json')]) {
    const log = JSON.parse(readFileSync(f, 'utf8'))
    const age = log.persona?.age ?? 40
    const r = lintUse(log, { minActionMs: age >= 55 ? 450 : 300 })
    console.log(`${f.split('/').slice(-3).join('/')}: ${r.failed} findings · ${JSON.stringify(r.info)}`)
    for (const [k, n] of Object.entries(r.counts)) { console.log(`  ${n ? 'FAIL' : 'pass'} ${k} ${String(n).padStart(3)}  ${UCHECKS[k]}`); for (const x of r.findings[k]) console.log(`        ${x}`) }
    if (process.argv.includes('--check') && r.failed) process.exitCode = 1
  }
}
