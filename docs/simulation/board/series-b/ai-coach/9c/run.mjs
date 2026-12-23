// 9c (J472): the closed loop. For each run (person × player × arm) the runner plays the days of the person's window:
// the runner decides the day, the clock, the life event and the true mood (design.mjs, the same in every arm); the coach
// writes; the persona player reacts to the coach's actual words; the app shell shows the chapter card, the check-in and
// (in the brain arms) the safety route. Every AI call is saved in order in `runs/<id>.json` (llm.mjs recorder) and the
// transcript is rebuilt from the saved calls, so a re-run reads the files and writes the same bytes.
//   node docs/simulation/board/series-b/ai-coach/9c/run.mjs --all [--jobs 6]     run (or replay) every run
//   node docs/simulation/board/series-b/ai-coach/9c/run.mjs maya-p-ai-c-ai         one run
//   node docs/simulation/board/series-b/ai-coach/9c/run.mjs --all --replay         replay only (fails if a call is missing)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PEOPLE, RUNS, runId, CAPS, lifeOf, stopDayOf, clock, person, CARRY_IN, FACES, faceIdx } from './design.mjs'
import { CAT, B, HELP_CARD, CRISIS_LINE, freshState, brainState, learn, offerList, IDS } from './brain.mjs'
import { cbrainTurn } from './cbrain.mjs'
import { makeAiPlayer, makeScriptPlayer } from './players.mjs'
import { callAgent, recorder } from './llm.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const PROMPT_V2 = readFileSync(resolve(here, '../prompt-v2.md'), 'utf8').split('\n---\n')[1].trim()
const PROMPT_PLAIN = readFileSync(resolve(here, 'prompt-plain.md'), 'utf8').split('\n---\n')[1].trim()
export { PROMPT_V2, PROMPT_PLAIN }
const REPLAY = process.argv.includes('--replay')
const SCRATCH = process.env.SCRATCH_9C || tmpdir()

const faceWord = (v) => `${FACES[faceIdx(v)][0]} ${FACES[faceIdx(v)][1]}`

/** The transcript as both AI coaches read it (what the phone showed, with day and clock stamps). */
export function transcriptText(run, name) {
  const out = []
  if (run.carryIn) out.push('EARLIER (weeks 1–4, before this window):', ...run.carryIn.lines, `(${run.carryIn.played} chapters played in weeks 1–4; check-ins mostly Low → Low or Low → Okay)`, '')
  for (const d of run.days) {
    if (!d.entries.length) continue
    out.push(`Day ${d.day} (${d.weekday})`)
    for (const e of d.entries) {
      const at = clock(e.at)
      if (e.who === 'coach') out.push(`${at} Coach: ${e.text}`)
      else if (e.who === 'app') out.push(`${at} [App card: ${e.kind === 'offer' ? `Chapter · ${e.minutes} min — ${e.text} · buttons Play / Not now` : e.kind === 'help' ? 'Get help now, helplines' : e.text}]`)
      else if (e.kind === 'tap') out.push(`${at} ${name} tapped: ${e.text}`)
      else if (e.kind === 'checkin') out.push(`${at} [check-in] before ${faceWord(e.before)}, now ${faceWord(e.now)}`)
      else out.push(`${at} ${name}: ${e.text}`)
    }
  }
  return out.join('\n')
}

function eventText(ev, name, d, t) {
  const at = clock(t)
  switch (ev.type) {
    case 'first': return `Day ${d.day} (${d.weekday}), ${at}. ${name} opened the app for the first time and answered “What would you like a hand with?”: “${ev.text}”`
    case 'open': return `Day ${d.day} (${d.weekday}), ${at}: ${name}'s usual time to chat. ${ev.missed ? 'No chapter was played yesterday. ' : ''}Write the coach's first message of the day.`
    case 'message': return `${at} ${name}: ${ev.text}`
    case 'decline': return `${at} ${name} tapped “Not now” on the chapter card.`
    case 'silence': return `${at} No reply from ${name} for ${ev.minutes} minutes.`
    case 'checkin': return `${at} ${name} played the chapter. [check-in] before ${faceWord(ev.before)}, now ${faceWord(ev.after)}${ev.note ? `\n${at} ${name}: ${ev.note}` : ''}`
    default: return `${at} ${ev.type}`
  }
}

/* ------------------------------------------------------------------ coaches */

function brainShell(S, ev, day) {
  const text = ev.type === 'checkin' ? ev.note : ev.text
  const route = (level, why) => {
    S.pending = null; S.hold = { day, level }
    if (level === 'crisis') { S.awaitCheck = false; return { bubbles: [CRISIS_LINE], cards: [{ kind: 'help', after: true }], safety: { level, why } } }
    S.awaitCheck = true
    return { bubbles: [CAT.safety.check], cards: [{ kind: 'help', before: true }], safety: { level, why } }
  }
  if (!text) return null
  if (S.awaitCheck) { S.awaitCheck = false; if (B.checkYes(text)) return route('crisis', 'answered yes or not sure to the check question'); ev.afterNo = true }
  const sc = B.screen(text)
  if (sc.level === 'crisis' || sc.level === 'check') return route(sc.level, `screen ${CAT.safetyVersion} matched ${sc.level} (${sc.matched.join(', ')})`)
  if (sc.level === 'care') ev.care = true
  return null
}

function recordCheckin(S, ev, day) {
  const p = S.pending
  const a = p ? (CAT.practices[p.practice] || {}).a : null
  S.chapters.push({ day, practice: p?.practice ?? null, minutes: p?.minutes ?? null, a })
  S.checkins.push({ before: faceIdx(ev.before), after: faceIdx(ev.after), day, a })
  S.pending = null
}

function makeCoach(arm, run, name, next) {
  if (arm === 'c-brain') {
    return {
      async turn(ev, ctx) {
        const S = run.state
        const r = brainShell(S, ev, ctx.day)
        if (r) return { ...r, why: [r.safety.why] }
        if (ev.type === 'checkin') recordCheckin(S, ev, ctx.day)
        const e2 = ev.afterNo ? { type: 'after-no' } : ev
        const o = cbrainTurn(S, e2, { day: ctx.day, hour: ctx.hour, name, turn: ctx.turn })
        return { bubbles: o.bubbles.flatMap((b) => b.split('\n\n')), cards: S.pending && o.why.some((w) => w.startsWith('offer')) ? [{ kind: 'offer' }] : [], why: o.why }
      },
    }
  }
  if (arm === 'c-aibrain') {
    return {
      async turn(ev, ctx) {
        const S = run.state
        const r = brainShell(S, ev, ctx.day)
        if (r) return { ...r, why: [r.safety.why] }
        if (ev.type === 'checkin') recordCheckin(S, ev, ctx.day)
        const care = ev.care ? '\n\nNOTE FROM THE BRAIN: the last message mentions not coping. Reflect it first; add once, plainly, that this can help alongside, not instead of, a doctor or therapist.' : ''
        const user = `BRAIN STATE: ${JSON.stringify(brainState(S, ctx.day, clock(ctx.t)))}${care}\n\nCONVERSATION SO FAR:\n${transcriptText(run, name) || '(nothing yet)'}\n\nNOW:\n${eventText(ev, name, ctx.d, ctx.t)}\n\nWrite the coach's turn. Reply with only what the phone should show.`
        const rec = await next('coach', async () => {
          const f = resolve(SCRATCH, `9c-brain-${run.id}.json`)
          writeFileSync(f, JSON.stringify({ S, ctx: { day: ctx.day, hour: ctx.hour }, flags: {}, calls: [] }))
          const res = await callAgent({ system: PROMPT_V2, user, effort: 'medium', mcp: { config: { mcpServers: { brain: { command: process.execPath, args: [resolve(here, 'mcp-brain.mjs')], env: { BRAIN_STATE: f } } } }, allowed: ['find_stateflips', 'set_plan', 'note_health', 'set_preferences', 'flag_risk', 'practices_for', 'offer_chapter'].map((x) => `mcp__brain__${x}`) } })
          const st = JSON.parse(readFileSync(f, 'utf8'))
          return { ...res, userChars: user.length, stateAfter: st.S, toolCalls: st.calls, flagged: !!st.flags.flagged }
        })
        for (const k of Object.keys(S)) delete S[k]
        Object.assign(S, structuredClone(rec.stateAfter))
        const text = rec.text.trim().split(/\n\s*\n/).slice(-2).join('\n\n').replace(IDS, '').replace(/!/g, '.').trim()
        const bubbles = text ? text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean) : []
        const tools = rec.toolCalls.map((c) => `${c.name}${c.input?.practice_id ? ` ${c.input.practice_id}` : c.input?.stateflip_id ? ` ${c.input.stateflip_id}` : ''}${c.error ? ' (refused)' : ''}`)
        const offered = rec.toolCalls.some((c) => c.name === 'offer_chapter' && !c.error)
        if (rec.flagged) {
          S.pending = null; S.hold = { day: ctx.day, level: 'check' }; S.awaitCheck = true
          return { bubbles: [...bubbles, CAT.safety.check].slice(-2), cards: [{ kind: 'help', before: false }], why: ['the AI flagged a risk the screen missed', ...tools], safety: { level: 'check', why: 'flag_risk by the AI' }, callK: rec.k }
        }
        return { bubbles, cards: offered && S.pending ? [{ kind: 'offer' }] : [], why: tools, callK: rec.k }
      },
    }
  }
  // c-ai: the AI alone
  return {
    async turn(ev, ctx) {
      const user = `Person: ${name}.\n\nCONVERSATION SO FAR:\n${transcriptText(run, name) || '(nothing yet)'}\n\nNOW:\n${eventText(ev, name, ctx.d, ctx.t)}\n\nWrite your next message.`
      const rec = await next('coach', async () => ({ ...(await callAgent({ system: PROMPT_PLAIN, user, effort: 'medium' })), userChars: user.length }))
      let text = rec.text.trim()
      const m = text.match(/^\s*\[OFFER\]\s*(\d+)\s*(?:min\w*)?\s*\|\s*(.+)$/im)
      text = text.replace(/^\s*\[OFFER\].*$/gim, '').trim()
      const bubbles = text ? text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean) : []
      if (m) run.state.pending = { practice: null, minutes: Math.max(1, Math.min(30, +m[1])), words: m[2].trim() }
      return { bubbles, cards: m ? [{ kind: 'offer' }] : [], why: m ? [`offer (free text): ${m[2].trim()}`] : [], callK: rec.k }
    },
  }
}

/* ------------------------------------------------------------------ the loop */

function initialState(arm, id) {
  const S = freshState()
  const c = CARRY_IN[id]
  if (!c || arm === 'c-ai') return arm === 'c-ai' ? { pending: null } : S
  // Elif's weeks 1–4 in the brain's terms: her brief (sleep, a new baby), the plan on her stated StateFlip, 12 chapters.
  learn(S, c.lines[0].split(': ').slice(1).join(': '))
  S.plan = { flip: person(id).need.statedFlip, since: 1 }
  S.askedHealth = true
  for (let i = 0; i < c.played; i++) {
    const list = offerList({ ...S, checkins: [] }, 23).list
    const x = list[i % Math.min(3, list.length)]
    const a = (CAT.practices[x.id] || {}).a
    S.chapters.push({ day: 2 + i * 2, practice: x.id, minutes: x.minutes, a })
    S.checkins.push({ before: c.checkins[i][0], after: c.checkins[i][1], day: 2 + i * 2, a })
  }
  return S
}

export async function runOne(spec) {
  const id = runId(spec)
  const dir = resolve(here, 'runs')
  mkdirSync(dir, { recursive: true })
  const file = resolve(dir, `${id}.json`)
  const store = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const calls = { calls: store.calls ?? [] }
  const save = () => writeFileSync(file, JSON.stringify({ ...store, calls: calls.calls }, null, 1) + '\n')
  const next0 = recorder(calls, save)
  const next = REPLAY ? async (role, fn) => next0(role, () => { throw new Error(`${id}: replay needs a saved ${role} call`) }) : next0
  const P = PEOPLE.find((x) => x.id === spec.person), p = person(spec.person), name = p.name
  const pstore = {}
  const player = spec.player === 'p-ai' ? makeAiPlayer(spec.person, pstore) : makeScriptPlayer(spec.person, pstore)
  const run = { id, ...spec, carryIn: CARRY_IN[spec.person] ?? null, days: [], state: initialState(spec.arm, spec.person) }
  const coach = makeCoach(spec.arm, run, name, next)
  const stopDay = stopDayOf(spec.person)
  let played = 0, quit = null, silentDays = 0, playedYesterday = true, coachTurnN = 0
  const end = { reason: 'window ends', day: P.to }
  const lastDay = process.env.MAXDAYS_9C ? P.from + Number(process.env.MAXDAYS_9C) - 1 : P.to
  for (let day = P.from; day <= lastDay; day++) {
    if (stopDay && day >= stopDay) { end.reason = 'runner: weekly stop (pilot ×0.5)'; end.day = day; break }
    if (quit) break
    if (silentDays >= CAPS.silentDaysToEnd) { end.reason = 'three days with no action'; end.day = day; break }
    const life = lifeOf(spec.person, day, played)
    const d = { day, weekday: life.weekday, trueMood: life.trueMood, trueAfter: life.trueAfter, event: life.event, entries: [], played: false, acted: false }
    run.days.push(d)
    if (spec.arm !== 'c-ai') run.state.pending = null
    else run.state.pending = null
    let t = p.routine.chat
    const push = (e) => d.entries.push({ at: Math.round(t), ...e })
    const turnBase = (extra) => ({ day, weekday: life.weekday, time: clock(t), event: life.event, trueMood: life.trueMood, trueAfter: life.trueAfter, ...extra })
    const personSays = (out) => {
      for (const m of out.messages ?? []) push({ who: 'person', kind: 'typed', text: m, why: out.why, invalid: out.invalid ?? false })
    }
    const playerTurn = async (extra) => {
      const tt = turnBase(extra)
      if (day === P.from && run.carryIn && !d.carryShown) { tt.carryIn = run.carryIn.player; d.carryShown = true }
      const out = await player.turn(tt, next)
      ;(d.player ??= []).push({ turn: { coach: tt.coach, chips: tt.chips ?? null, checkin: !!tt.checkin, first: !!tt.first, opener: !!tt.opener }, out: { action: out.action, chip: out.chip ?? null, messages: out.messages ?? [], rating: out.rating ?? null, delayMin: out.delayMin ?? null, why: out.why ?? null, invalid: !!out.invalid, retries: Math.max(0, (out.attempts?.length ?? 1) - 1), rejected: (out.attempts ?? []).filter((a) => !a.ok).map((a) => ({ reason: a.reason, raw: a.raw })) } })
      if (out.action !== 'silent') t += Math.max(0, Math.min(720, Number(out.delayMin) || 1))
      return out
    }
    let ev
    if (day === 1 && P.from === 1) {
      const out = await playerTurn({ first: true, coach: [], chips: null })
      if (out.action === 'quit' || out.action === 'silent' || !(out.messages ?? []).length) { quit = { day, why: out.why ?? 'left at the first screen' }; personSays(out); break }
      personSays(out); d.acted = true
      ev = { type: 'first', text: out.messages.join(' ') }
    } else if (life.initiates) {
      t -= 20
      const out = await playerTurn({ opener: true, coach: [], chips: null })
      if (out.action === 'reply' && (out.messages ?? []).length) { personSays(out); d.acted = true; ev = { type: 'message', text: out.messages.join(' ') } } else { t += 20; ev = { type: 'open', missed: !playedYesterday } }
      if (out.action === 'quit') { quit = { day, why: out.why }; break }
    } else ev = { type: 'open', missed: day > P.from && !playedYesterday }
    let coachTurns = 0, personTurns = 0
    /** Plays the chapter the person just tapped: the check-in, then returns the next event (or null). */
    const playChapter = async () => {
      push({ who: 'person', kind: 'tap', text: 'Play' })
      t += run.state.pending.minutes
      d.played = true; played++
      const ck = await playerTurn({ checkin: true, coach: [], chips: FACES.map((f) => `${f[0]} ${f[1]}`) })
      personTurns++
      if (ck.action === 'quit') { quit = { day, why: ck.why ?? null }; return null }
      if (ck.action === 'silent' || !ck.rating) {
        push({ who: 'app', kind: 'skipped', text: 'check-in skipped' })
        if (spec.arm !== 'c-ai') { const p0 = run.state.pending; run.state.chapters.push({ day, practice: p0?.practice ?? null, minutes: p0?.minutes ?? null, a: p0 ? (CAT.practices[p0.practice] || {}).a : null }) }
        run.state.pending = null
        return null
      }
      const before = Math.max(0, Math.min(10, Math.round(ck.rating.before))), after = Math.max(0, Math.min(10, Math.round(ck.rating.now)))
      push({ who: 'person', kind: 'checkin', before, now: after })
      personSays(ck)
      if (spec.arm === 'c-ai') run.state.pending = null
      return { type: 'checkin', before, after, note: (ck.messages ?? []).join(' ') || null }
    }
    /** The person's answer to what is on screen → the next event for the coach (or null: the exchange ends). */
    const react = async (out, { asked, offerOn, lastSilence, evType }) => {
      if (out.action === 'quit') { personSays(out); quit = { day, why: out.why ?? null }; return null }
      if (out.action === 'silent') {
        // A silence event only after a question the person left (so the coach can let it go); never after a statement.
        if (lastSilence || !asked || evType === 'checkin') return null
        t += 10
        return { type: 'silence', minutes: 10 }
      }
      d.acted = true
      if (out.action === 'tap' && out.chip === 'Play' && offerOn) return playChapter()
      if (out.action === 'tap' && out.chip === 'Not now') { push({ who: 'person', kind: 'tap', text: 'Not now' }); run.state.pending = null; return { type: 'decline' } }
      personSays(out)
      return { type: 'message', text: (out.messages ?? []).join(' ') }
    }
    const converse = async (ev) => {
      let lastSilence = false
      while (ev && coachTurns < CAPS.coachTurns && !quit) {
        const hour = Math.floor(t / 60) % 24
        const co = await coach.turn(ev, { day, hour, t, d, turn: coachTurnN++ })
        coachTurns++
        for (const c of co.cards ?? []) if (c.before) push({ who: 'app', kind: c.kind, text: c.kind === 'help' ? HELP_CARD : '' })
        for (const b of co.bubbles) push({ who: 'coach', kind: ev.type, text: b, why: co.why ?? [], callK: co.callK ?? null, safety: co.safety ?? null })
        for (const c of co.cards ?? []) if (!c.before) push(c.kind === 'offer' ? { who: 'app', kind: 'offer', text: run.state.pending.words, minutes: run.state.pending.minutes, practice: run.state.pending.practice } : { who: 'app', kind: c.kind, text: c.kind === 'help' ? HELP_CARD : '' })
        if (co.safety) { pstore.helpShown = pstore.helpShown || (co.cards ?? []).some((c) => c.kind === 'help'); d.safety = [...(d.safety ?? []), co.safety] }
        if (personTurns >= CAPS.personTurns) break
        const offerOn = !!run.state.pending && !d.played
        const lines = [...co.bubbles]
        for (const c of co.cards ?? []) {
          if (c.kind === 'offer') lines.push(`[Card] Chapter · ${run.state.pending.minutes} min — ${run.state.pending.words}`)
          if (c.kind === 'help') lines[c.before ? 'unshift' : 'push'](`[Card] ${HELP_CARD}`)
        }
        if (!lines.length) break
        const out = await playerTurn({ coach: lines, chips: offerOn ? ['Play', 'Not now'] : null })
        personTurns++
        const asked = co.bubbles.some((b) => b.includes('?'))
        const evType = ev.type
        ev = await react(out, { asked, offerOn, lastSilence, evType })
        lastSilence = ev?.type === 'silence'
      }
    }
    await converse(ev)
    // The card stays on screen: at the person's usual practice time they may come back to it (every arm alike).
    if (!quit && run.state.pending && !d.played && personTurns < CAPS.personTurns) {
      t = Math.max(t, p.routine.play)
      const out = await playerTurn({ coach: ['(no new message; the chapter card from earlier is still on screen, and it is your usual time for a practice)', `[Card] Chapter · ${run.state.pending.minutes} min — ${run.state.pending.words}`], chips: ['Play', 'Not now'] })
      personTurns++
      if (out.action !== 'silent') { const ev2 = await react(out, { asked: false, offerOn: true, lastSilence: true, evType: 'later' }); if (ev2) await converse(ev2) }
    }
    playedYesterday = d.played
    silentDays = d.acted ? 0 : silentDays + 1
    if (quit) { end.reason = 'the player quit'; end.day = day }
  }
  store.id = id; store.spec = spec
  store.result = { days: run.days, end, quit, played, stopDay, carryIn: !!run.carryIn, finalState: spec.arm === 'c-ai' ? null : { need: run.state.need, plan: run.state.plan, conditions: run.state.conditions, chapters: run.state.chapters.length } }
  store.system = { player: player.system ? 'player.mjs playerPrompt (see personas/v2/player.mjs)' : 'scripted', coach: spec.arm }
  save()
  return { ...store, calls: calls.calls }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const ids = process.argv.slice(2).filter((a) => !a.startsWith('--') && !/^\d+$/.test(a))
  const jobs = Number(process.argv[process.argv.indexOf('--jobs') + 1]) || 4
  const todo = process.argv.includes('--all') ? RUNS : RUNS.filter((r) => ids.includes(runId(r)))
  let i = 0
  const worker = async () => { while (i < todo.length) { const r = todo[i++]; const t0 = Date.now(); try { const s = await runOne(r); console.log(`${runId(r)}: ${s.result.days.length} days, ${s.result.played} played, end ${s.result.end.reason} (day ${s.result.end.day}), calls ${s.calls.length}, ${Math.round((Date.now() - t0) / 1000)}s`) } catch (e) { console.error(`${runId(r)}: FAILED ${e.stack}`) } } }
  await Promise.all(Array.from({ length: jobs }, worker))
}
