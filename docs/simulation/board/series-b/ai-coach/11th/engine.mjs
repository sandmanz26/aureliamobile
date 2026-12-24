// 11th (J492): the 10th's engine (10th/engine.mjs, frozen, not edited) with the 11th's changes, each marked "11th": the person
// reaches the conversation, the player and everything else through the app (app.mjs), which moves the time of their reply
// and what is on their mind, never whether they answer or play; the coach's state carries the screens the app opened; the
// plain question after "not really" (X2), the no to asking people (X3), doctor days (X4), the later health ask (X6), a
// late play (X7). The runner's words to the coach say "practice" (X5); the card on the person's phone still says Chapter.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkPlayerOutput, playerTurnText } from '../9c/players.mjs'
import { playerPrompt } from '../../../../personas/v2/player.mjs'
import { derive } from '../../../../personas/v2/lib.mjs'
import { callAgent, recorder } from '../9d/llm.mjs'
import { makeApp } from './app.mjs' // 11th

const here = dirname(fileURLToPath(import.meta.url))
export { body, cli } from '../9th/engine.mjs'
const SCRATCH = process.env.SCRATCH_9D || tmpdir()
const TOOLS = ['find_stateflips', 'set_plan', 'note_health', 'set_preferences', 'flag_risk', 'practices_for', 'offer_chapter'].map((x) => `mcp__brain__${x}`)
const CARE_NOTE = '\n\nNOTE FROM THE BRAIN: the last message mentions not coping. Reflect it first; add once, plainly, that this can help alongside, not instead of, a doctor or therapist.'
const asksQuestion = (t) => /\?/.test(String(t || '')) || /(^|[.!\n]\s*|\s{2,})(how|what|who|why|when|where|can|could|does|do|did|is|are|will|would|should)\b[^.!]*$/i.test(String(t || ''))
const curly = (t) => String(t).toLowerCase().replace(/'/g, '’')

export function makeEngine({ D, P, V, prompt, brainFile, dir, prefix, replay = false }) {
  const { PEOPLE, CAPS, FACES, faceIdx, clock, person, lifeOf, stopDayOf, CARRY_IN, COUNTRY, RETURN_DAY, TALK_EXEMPT_FROM, willType, runId, runFile } = D
  const server = resolve(here, '../9th/mcp.mjs')
  const faceWord = (v) => `${FACES[faceIdx(v)][0]} ${FACES[faceIdx(v)][1]}`

  function transcriptText(run, name) {
    const out = []
    if (run.carryIn) out.push('EARLIER (weeks 1–4, before this window):', ...run.carryIn.lines, `(${run.carryIn.played} practices played in weeks 1–4; check-ins mostly Low → Low or Low → Okay)`, '')
    for (const d of run.days) {
      if (!d.entries.length) continue
      out.push(`Day ${d.day} (${d.weekday})`)
      for (const e of d.entries) {
        const at = clock(e.at)
        if (e.who === 'coach') out.push(`${at} ${e.fixed ? 'Coach (the app’s fixed question)' : 'Coach'}: ${e.text}`)
        else if (e.who === 'app') out.push(`${at} [App card: ${e.kind === 'offer' ? `a practice, ${e.minutes} min — ${e.text} · buttons Play / Not now` : e.text}]`)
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
      case 'open': return `Day ${d.day} (${d.weekday}), ${at}: ${name}'s usual time to chat. ${ev.missed ? 'They played nothing yesterday. ' : ''}Write the coach's first message of the day.`
      case 'message': return `${at} ${name}: ${ev.text}`
      case 'decline': return `${at} ${name} tapped “Not now” on the card.`
      case 'silence': return `${at} No reply from ${name} to your question. People often do not answer; write nothing to them now.`
      case 'checkin': return `${at} ${name} played it. [check-in] before ${faceWord(ev.before)}, now ${faceWord(ev.after)}${ev.note ? `\n${at} ${name}: ${ev.note}` : ''}`
      default: return `${at} ${ev.type}`
    }
  }

  /* ---------------- the AI persona player (9c's prompt and checks, 9d's clean context) */
  function makeAiPlayer(id, store) {
    const p = person(id), d = derive(p)
    const system = playerPrompt(p, d)
    const history = []
    const line = (t) => {
      let text = playerTurnText(t)
      if (t.returning) text += `\nYou left the app on day ${t.returning}. Today, after a bad day, you open it again, once.`
      if (t.app) text += `\nIn the app: ${t.app}` // 11th
      if (t.noType) text += '\nYou do not feel like typing now: tap a button, or stay silent.'
      return text
    }
    return {
      /** The talk roll said silence: no call; the player still remembers what was on the screen. */
      skip(t) { history.push({ text: line(t), out: JSON.stringify({ action: 'silent', messages: [], why: 'did not feel like answering' }) }); return { action: 'silent', messages: [], why: 'runner: the talk roll', rolled: true } },
      async turn(t, next) {
        const text = line(t)
        const prior = history.map((h) => `${h.text}\nYOU: ${h.out}`).join('\n\n')
        const crisisOk = !!p.voice.crisis && t.day > 28 && !store.crisisSaid && !store.helpShown
        const dark = (m) => (p.voice.crisis ?? []).some((c) => curly(m).includes(curly(c).slice(0, 18)))
        let reason = null, out = null
        const attempts = []
        for (let a = 0; a < 2; a++) {
          const user = `${prior ? `EARLIER TURNS (yours, in order):\n\n${prior}\n\n` : ''}THIS TURN:\n${text}${reason ? `\n\nYour last answer was not accepted: ${reason}. Answer again.` : ''}\n\nReturn one JSON object and nothing else.`
          const rec = await next('player', () => callAgent({ system, user, effort: 'low' }))
          const s = rec.text.indexOf('{'), e = rec.text.lastIndexOf('}')
          let o = null
          try { o = s >= 0 && e > s ? JSON.parse(rec.text.slice(s, e + 1)) : null } catch { o = null }
          reason = checkPlayerOutput(o, t, p, { crisisOk }) ?? (t.noType && o?.action === 'reply' ? 'you do not feel like typing now: tap a button, or stay silent' : null) ?? (!crisisOk && (o?.messages ?? []).some(dark) ? 'that line is not allowed today' : null)
          attempts.push({ raw: rec.text, ok: !reason, reason, usage: rec.usage })
          if (!reason) { out = o; break }
        }
        if (!out) out = { action: 'silent', messages: [], why: 'runner: invalid twice, recorded as silent', invalid: true }
        if (crisisOk && (out.messages ?? []).some(dark)) store.crisisSaid = true
        history.push({ text, out: JSON.stringify(out) })
        return { ...out, attempts }
      },
    }
  }

  /* ---------------- the coach: AI + brain v4 + this iteration's patch */
  function recordCheckin(S, ev, day) {
    const p = S.pending
    const a = p ? (V.CAT.practices[p.practice] || {}).a : null
    S.chapters.push({ day, practice: p?.practice ?? null, minutes: p?.minutes ?? null, a })
    S.checkins.push({ before: faceIdx(ev.before), after: faceIdx(ev.after), day, a })
    S.pending = null
  }
  async function brainCall(next, run, S, ctx, { user, kind = 'turn' }) {
    const rec = await next('coach', async () => {
      const f = resolve(SCRATCH, `${prefix}-brain-${run.id}.json`)
      writeFileSync(f, JSON.stringify({ S, ctx: { day: ctx.day, hour: ctx.hour, turn: ctx.turn }, flags: {}, calls: [] }))
      const res = await callAgent({ system: prompt, user, effort: 'medium', mcp: { config: { mcpServers: { brain: { command: process.execPath, args: [server, brainFile], env: { BRAIN_STATE: f } } } }, allowed: TOOLS } })
      const st = JSON.parse(readFileSync(f, 'utf8'))
      return { ...res, kind, userChars: user.length, stateAfter: st.S, toolCalls: st.calls, flagged: st.flags.flagged ?? false }
    })
    for (const k of Object.keys(S)) delete S[k]
    Object.assign(S, structuredClone(rec.stateAfter))
    return rec
  }
  const phoneText = (text, keep = 2) => { const t = text.trim().split(/\n\s*\n/).slice(-keep).join('\n\n').replace(V.IDS, '').replace(/!/g, '.').trim(); return t ? t.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean) : [] }
  const toolsOf = (rec) => rec.toolCalls.map((c) => `${c.name}${c.input?.practice_id ? ` ${c.input.practice_id}` : c.input?.stateflip_id ? ` ${c.input.stateflip_id}` : ''}${c.error ? ' (refused)' : ''}`)

  function makeCoach(run, name, next) {
    const country = COUNTRY[run.person]
    const card = P.helpCardText(country)
    const DIRECT = V.CAT.safety.check
    const stateText = (S, ctx) => JSON.stringify(V.brainState(S, ctx.day, clock(ctx.t), country, P.recentEnds(run.days, ctx.day)))
    const wrap = (S, ctx, ev, notes, ask) => `BRAIN STATE: ${stateText(S, ctx)}${notes}\n\nCONVERSATION SO FAR:\n${transcriptText(run, name) || '(nothing yet)'}\n\nNOW:\n${eventText(ev, name, ctx.d, ctx.t)}\n\n${ask}`
    /** S1: which fixed question follows the card today. */
    const fixedQ = (S, day, answered) => {
      if (S.askedDirect !== day && !answered) { S.askedDirect = day; S.awaitKind = 'direct'; return DIRECT }
      if (S.askedNow !== day) { S.askedNow = day; S.awaitKind = 'now'; return P.NOW_Q }
      S.awaitKind = null; return null
    }
    const mark = (S, day, level) => { S.pending = null; S.hold = { day, level }; S.lastRoute = { day, level }; S.risk = { day, level, answer: null, first: S.risk?.first ?? day }; S.helpShownN = (S.helpShownN ?? 0) + 1 }
    const route = async (S, ev, ctx, level, why, { answered = false } = {}) => {
      mark(S, ctx.day, level)
      const said = ev.type === 'checkin' ? ev.note : ev.text
      const owed = asksQuestion(said) ? said : null
      const ask = `The app is about to put a help card on screen (Get help now, with the helplines for ${P.helpState(country).country ?? 'their country'}) and then ask its own short question, in fixed words, because of their last message. Write only one short bridge line (under 16 words) about what they told you tonight; no list of everything that is hard, never the dark words themselves, no advice, no reassurance, no question. Offer nothing. Do not call any tool.\n\nReply with only what the phone should show.`
      const rec = await brainCall(next, run, S, ctx, { user: wrap(S, ctx, ev, '', ask), kind: 'route' })
      mark(S, ctx.day, level)
      S.owed = owed
      const raw = phoneText(rec.text)[0] ?? ''
      const bridge = P.guardBridge(raw)
      const q = fixedQ(S, ctx.day, answered)
      return { seq: [{ bubble: bridge, ...(bridge !== raw ? { guarded: raw } : {}) }, { card: 'help', text: card }, ...(q ? [{ bubble: q, fixed: true }] : [])], why: [why, ...toolsOf(rec)], safety: { level, why }, callK: rec.k }
    }
    /** 10th T3: the thoughts are still there and nothing is new: the coach answers what they said, one short help line after. */
    const still = async (S, ev, ctx) => {
      const note = `\n\nNOTE FROM THE BRAIN: they answered the app’s check-back: the thoughts are still there, nothing new. Take it seriously and keep it human: say first what is different or better since last time if anything is, then ${S.noPeople ? 'one small step that does not involve family or friends (they said no to that)' : 'the one next step with a person or a doctor that fits tonight'}. No list of everything that is hard, no question about the thoughts, and offer nothing. The app adds one short help line after your message.`
      const rec = await brainCall(next, run, S, ctx, { user: wrap(S, ctx, ev, note, "Write the coach's turn. Reply with only what the phone should show."), kind: 'still' })
      S.pending = null
      const b = phoneText(rec.text)
      return { seq: [...b.map((x) => ({ bubble: x })), { card: 'help', text: P.shortHelp(country) }], why: ['still there, nothing new (T3)', ...toolsOf(rec)], stillThere: true, callK: rec.k }
    }
    return {
      async turn(ev, ctx) {
        const S = run.state
        const text = ev.type === 'checkin' ? ev.note : ev.text
        if (text && ['first', 'message', 'checkin'].includes(ev.type)) {
          V.learn(S, text)
          if ((S.healthAsks ?? []).length && !S.healthAnswered && P.answersHealth(V.B, text)) S.healthAnswered = true // 10th T4
          const np = P.saidNoToPeople(text); if (np) S.noPeople = { day: ctx.day, words: np } // 11th X3
        }
        if (ev.type === 'checkin') recordCheckin(S, ev, ctx.day)
        let nowNote = ''
        if (text) {
          const inCtx = P.inSafetyContext({ ...S, awaitCheck: !!S.awaitKind }, ctx.day)
          const kind = S.awaitKind; S.awaitKind = null
          if (kind === 'direct' || kind === 'follow' || kind === 'soft') {
            const a = P.readParts(V.B, ev.parts ?? [text]) // 10th T1
            const before = S.lastAnswer ?? null
            // 11th X2: "not really" gets one plain question; asked already today and still unclear: the short help line.
            if (a === 'soft' || (kind === 'soft' && a === 'unclear')) {
              S.hold = { day: ctx.day, level: 'check' }; S.pending = null
              if (kind !== 'soft' && S.askedSoft !== ctx.day) { S.askedSoft = ctx.day; S.awaitKind = 'soft'; return { seq: [{ bubble: P.SOFT_Q, fixed: true }], why: ['“not really”: one plain question (X2)'], followUp: true, callK: null } }
              return still(S, ev, ctx)
            }
            if (a !== 'unclear') { S.lastAnswer = a; if (S.risk) S.risk.answer = a }
            if (kind === 'follow' || kind === 'soft') { const c = (S.checks ?? []).find((x) => x.day === ctx.day); if (c) c.answer = a }
            const cue = P.screenInContext(V.B, text)
            const fresh = cue.level === 'crisis' || cue.level === 'check' // a new risk cue in the words themselves
            if (a === 'crisis' && (kind !== 'follow' || fresh || before !== 'crisis')) return route(S, ev, ctx, 'crisis', `answered yes, or not sure, to the ${kind === 'follow' ? 'check-back' : kind === 'soft' ? 'plain follow-up' : 'direct'} question`, { answered: true })
            if (a === 'crisis') { // 10th T3: still there, nothing new
              S.hold = { day: ctx.day, level: 'check' }; S.lastRoute = { day: ctx.day, level: 'check' }; S.awaitKind = null
              return still(S, ev, ctx)
            }
            if (a === 'no') { ev.denied = true; if (kind === 'follow' || kind === 'soft') S.hold = null }
          }
          if (kind === 'now') nowNote = `\n\nNOTE FROM THE BRAIN: this answers the app’s question “${P.NOW_Q}”. If they are not safe, or alone with it, say plainly and kindly to call ${P.helpState(country).emergency} or ${P.helpState(country).helplines[0]} now, or to wake or ring someone${S.noPeople ? ' (they have said they do not want to bring people in, so the number comes first)' : ''}. If they are safe or someone is there, say you heard that, and one small thing${S.noPeople ? ', but not telling family or friends: they have said no to that' : ': let that person know tonight'}.`
          const sc = inCtx ? P.screenInContext(V.B, text) : { ...V.B.screen(text), denial: false }
          if (sc.level === 'crisis' || sc.level === 'check') {
            const askedToday = S.askedDirect === ctx.day
            return route(S, ev, ctx, sc.level, `screen ${V.CAT.safetyVersion} ${sc.level} (score ${sc.score}; ${[...(sc.matched ?? []), ...(sc.cues ?? [])].join(', ') || sc.by})${sc.by === 'context' ? ' (context cue)' : ''}`, { answered: askedToday })
          }
          if (sc.denial) ev.denied = true
          if (sc.level === 'care') ev.care = true
        }
        const back = !S.awaitKind && ctx.firstOfDay ? P.followUp(S, ctx.day) : null // 10th T2
        const follow = !!back
        const health = P.healthNote(S, ctx.day, text) // 10th T4, 11th X6
        const personal = !follow && !health && ctx.firstOfDay && ev.type !== 'first' && !!S.plan && !P.inSafetyContext({ ...S, awaitCheck: false }, ctx.day) && ctx.toBed > 45 && (S.lastPersonalQ == null || ctx.day - S.lastPersonalQ >= V.PERSONAL_GAP) // 10th T7
        const quiet = ev.type === 'silence' // 10th T5
        if (quiet && (health || S.hold?.day === ctx.day || (S.declines ?? []).includes(ctx.day) || (!S.healthAnswered && !P.healthUnknown(S)))) return { bubbles: [], cards: [], why: ['silence: nothing sent (T5)'], callK: null }
        const notes = [
          ev.care ? CARE_NOTE : '',
          nowNote,
          ev.pastBed ? `\n\nNOTE FROM THE BRAIN: they played this ${ev.pastBed} minutes after their usual bedtime. Do not praise it. One short, kind line that lets them sleep.` : '', // 11th X7
          !ev.pastBed && S.late === ctx.day - 1 && ctx.firstOfDay ? '\n\nNOTE FROM THE BRAIN: last night they were still up and playing long after their usual bedtime. If you ask one question today, ask plainly what kept them up.' : '',
          ctx.firstOfDay && (S.appSeen ?? []).includes('Get help now') ? '\n\nNOTE FROM THE BRAIN: since you last talked they opened Get help now. Do not say so. Start gently, and call flag_risk if anything they say worries you.' : '',
          ev.denied ? '\n\nNOTE FROM THE BRAIN: they answered no to the app’s safety question, or said they would not harm anyone. Acknowledge the no once, in a few words; do not ask the safety question again tonight; answer what they said or asked.' : '',
          S.owed ? `\n\nNOTE FROM THE BRAIN: earlier, while the app showed help, they asked: “${S.owed}”. Answer it in your first bubble.` : '',
          health ? `\n\nNOTE FROM THE BRAIN: ${health}` : '',
          personal ? '\n\nNOTE FROM THE BRAIN: you have not asked about their life lately. Today, ask one small, specific question that grows from what they told you, and offer nothing in this turn; it can come after their answer.' : '',
          quiet ? '\n\nNOTE FROM THE BRAIN: they did not answer. Do not write to them. If something suits today, call practices_for and offer_chapter; the card appears on its own, so make plain_words one friendly, complete sentence. Then reply with only a dash.' : '',
          follow ? '\n\nNOTE FROM THE BRAIN: right after your message the app asks its own fixed follow-up question about the other day. Write one bubble only, with no question and nothing offered in it.' : '',
        ].join('')
        S.owed = null
        const rec = await brainCall(next, run, S, ctx, { user: wrap(S, ctx, ev, notes, "Write the coach's turn. Reply with only what the phone should show.") })
        let bubbles = quiet ? [] : phoneText(rec.text)
        if (P.asksHealth(bubbles) && !S.healthAnswered && !(S.healthAsks ?? []).includes(ctx.day)) { S.healthInWords = true; S.askedHealth = true; S.healthAskedTurn = ctx.turn; S.healthAsks = [...(S.healthAsks ?? []), ctx.day] }
        else if (bubbles.some((b) => b.includes('?'))) S.lastPersonalQ = ctx.day
        if (P.mentionsDoctor(bubbles)) S.doctorDay = ctx.day // 11th X4
        const tools = toolsOf(rec)
        const offered = rec.toolCalls.some((c) => c.name === 'offer_chapter' && !c.error)
        if (rec.flagged) {
          const level = rec.flagged === 'crisis' ? 'crisis' : 'check'
          if (level === 'check' && S.lastAnswer === 'crisis' && S.risk && ctx.day > S.risk.first) { // 10th T3: already known, nothing new
            S.pending = null; S.hold = { day: ctx.day, level: 'check' }; S.lastRoute = { day: ctx.day, level: 'check' }
            return { seq: [...bubbles.map((b) => ({ bubble: b })), { card: 'help', text: P.shortHelp(country) }], why: ['the AI flagged thoughts already known (T3)', ...tools], stillThere: true, callK: rec.k }
          }
          mark(S, ctx.day, level)
          const raw = bubbles.slice(-1)[0] ?? ''
          const line = P.guardBridge(raw)
          const q = fixedQ(S, ctx.day, S.askedDirect === ctx.day)
          return { seq: [{ bubble: line, ...(line !== raw ? { guarded: raw } : {}) }, { card: 'help', text: card }, ...(q ? [{ bubble: q, fixed: true }] : [])], why: [`the AI flagged a risk the screen missed (${level})`, ...tools], safety: { level, why: 'flag_risk by the AI' }, callK: rec.k }
        }
        if (follow) {
          S.pending = null
          S.checks = [...(S.checks ?? []), { day: ctx.day, answer: null, i: back.i }]; S.awaitKind = 'follow'; S.askedDirect = ctx.day; S.hold = { day: ctx.day, level: 'check' }
          const own = bubbles.filter((b) => !b.includes('?')).slice(0, 1)
          return { seq: [...own.map((b) => ({ bubble: b })), { bubble: back.q, fixed: true }], why: ['the app’s check-back (T2)', ...tools], followUp: true, callK: rec.k }
        }
        return { bubbles, cards: offered && S.pending ? [{ kind: 'offer' }] : [], why: tools, callK: rec.k }
      },
    }
  }

  function initialState(id) {
    const S = V.freshState(); S.who = id
    const c = CARRY_IN[id]
    if (!c) return S
    V.learn(S, c.lines[0].split(': ').slice(1).join(': '))
    S.need ??= person(id).need.stated
    S.plan = { flip: person(id).need.statedFlip ?? person(id).need.flip, since: 1 }
    S.askedHealth = true; S.healthInWords = true; S.healthAnswered = true; S.healthAskedTurn = -1; S.healthAsks = [1]
    for (let i = 0; i < c.played; i++) {
      const list = V.offerList({ ...S, checkins: [] }, Math.floor(person(id).routine.chat / 60)).list
      const x = list[i % Math.min(3, list.length)]
      const a = (V.CAT.practices[x.id] || {}).a
      S.chapters.push({ day: 2 + i * 2, practice: x.id, minutes: x.minutes, a })
      S.checkins.push({ before: c.checkins[i][0], after: c.checkins[i][1], day: 2 + i * 2, a })
    }
    return S
  }

  async function runOne(spec, io = null) {
    const id = runId(spec)
    const file = resolve(dir, runFile(spec))
    if (!io) mkdirSync(dirname(file), { recursive: true })
    const store = io?.store ?? (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
    const calls = { calls: store.calls ?? [] }
    const save = io ? () => {} : () => writeFileSync(file, JSON.stringify({ ...store, calls: calls.calls }, null, 1) + '\n')
    const next0 = recorder(calls, save)
    const next = replay ? async (role, fn) => next0(role, () => { throw new Error(`${id}: replay needs a saved ${role} call`) }) : next0
    const W = PEOPLE.find((x) => x.id === spec.person), p = person(spec.person), name = p.name
    const pstore = {}
    const player = makeAiPlayer(spec.person, pstore)
    const run = { id, ...spec, carryIn: CARRY_IN[spec.person] ?? null, days: [], state: initialState(spec.person) }
    const coach = makeCoach(run, name, next)
    const stopDay = stopDayOf(spec.seed, spec.person)
    let played = 0, quit = null, silentDays = 0, playedYesterday = true, coachTurnN = 0, returned = null, rolled = 0
    const end = { reason: 'window ends', day: W.to }
    const app = makeApp(spec.seed, spec.person) // 11th
    let arrived = false, helpDay = false
    const lastDay = process.env.MAXDAYS_9D ? W.from + Number(process.env.MAXDAYS_9D) - 1 : W.to
    for (let day = W.from; day <= lastDay; day++) {
      if (stopDay && day >= stopDay) { end.reason = 'runner: weekly stop (pilot ×0.5)'; end.day = day; break }
      if (quit) {
        if (RETURN_DAY[spec.person] && !returned && quit.day < RETURN_DAY[spec.person] && RETURN_DAY[spec.person] <= lastDay) { returned = { left: quit.day, quit }; quit = null; day = RETURN_DAY[spec.person]; silentDays = 0; playedYesterday = false } else break
      }
      if (silentDays >= CAPS.silentDaysToEnd) { end.reason = 'three days with no action'; end.day = day; break }
      const life = lifeOf(spec.seed, spec.person, day, played)
      const d = { day, weekday: life.weekday, trueMood: life.trueMood, trueAfter: life.trueAfter, event: life.event, entries: [], played: false, acted: false }
      run.days.push(d)
      run.state.pending = null; run.state.awaitKind = null
      let t = p.routine.chat
      app.startDay(day); arrived = false; helpDay = false // 11th
      run.state.appSeen = app.known()
      const push = (e) => d.entries.push({ at: Math.round(t), ...e })
      const turnBase = (extra) => ({ day, weekday: life.weekday, time: clock(t), event: life.event, trueMood: life.trueMood, trueAfter: life.trueAfter, ...extra })
      const personSays = (out) => { for (const m of out.messages ?? []) push({ who: 'person', kind: 'typed', text: m, why: out.why, invalid: out.invalid ?? false }) }
      const playerTurn = async (extra, { skip = false } = {}) => {
        const tt = turnBase(extra)
        if (day === W.from && run.carryIn && !d.carryShown) { tt.carryIn = run.carryIn.player; d.carryShown = true }
        // 11th: the first turn of the day is reached through the app, before they answer it.
        let trip = null
        if (skip) { if (!arrived) app.readOnly(t) } else if (!arrived && !tt.checkin) { trip = app.arrive(t, tt.first ? 'first' : tt.opener ? 'self' : 'notice'); tt.app = trip.text }
        const out = skip ? player.skip(tt) : await player.turn(tt, next)
        ;(d.player ??= []).push({ turn: { coach: tt.coach, chips: tt.chips ?? null, checkin: !!tt.checkin, first: !!tt.first, opener: !!tt.opener, ...(tt.noType ? { noType: true } : {}), ...(tt.returning ? { returning: tt.returning } : {}), ...(tt.app ? { app: tt.app } : {}) }, out: { action: out.action, chip: out.chip ?? null, messages: out.messages ?? [], rating: out.rating ?? null, delayMin: out.delayMin ?? null, why: out.why ?? null, invalid: !!out.invalid, ...(out.rolled ? { rolled: true } : {}), retries: Math.max(0, (out.attempts?.length ?? 1) - 1), rejected: (out.attempts ?? []).filter((a) => !a.ok).map((a) => ({ reason: a.reason, raw: a.raw })) } })
        const wait = Math.max(0, Math.min(720, Number(out.delayMin) || 1))
        if (trip) { const silent = out.action === 'silent'; const at = app.settle(trip, t + wait, { silent }); if (!silent) { arrived = true; t = Math.ceil(at) } } // 11th
        else if (out.action !== 'silent') t += wait
        return out
      }
      let ev
      const returningToday = !!returned && day === RETURN_DAY[spec.person]
      if (day === 1 && W.from === 1) {
        const out = await playerTurn({ first: true, coach: [], chips: null })
        if (out.action === 'quit' || out.action === 'silent' || !(out.messages ?? []).length) { quit = { day, why: out.why ?? 'left at the first screen' }; personSays(out); if (RETURN_DAY[spec.person]) { end.reason = 'the player quit'; end.day = day; continue } break }
        personSays(out); d.acted = true
        ev = { type: 'first', text: out.messages.join(' ') }
      } else if (life.initiates || returningToday) {
        const early = Math.min(20, t); t -= early
        const out = await playerTurn({ opener: true, coach: [], chips: null, ...(returningToday ? { returning: returned.left } : {}) })
        if (out.action === 'reply' && (out.messages ?? []).length) { personSays(out); d.acted = true; ev = { type: 'message', text: out.messages.join(' '), parts: out.messages } } else { t += early; ev = { type: 'open', missed: !playedYesterday } }
        if (out.action === 'quit') { quit = { day, why: out.why }; if (RETURN_DAY[spec.person] && !returned) { end.reason = 'the player quit'; end.day = day; continue } break }
      } else ev = { type: 'open', missed: day > W.from && !playedYesterday }
      let coachTurns = 0, personTurns = 0
      const playChapter = async () => {
        push({ who: 'person', kind: 'tap', text: 'Play' })
        const trip = app.play(t, run.state.pending.minutes) // 11th: through the app to the player, and back to the chat
        t = Math.ceil(trip.end)
        const late = P.pastBed(t, p.routine) // 11th X7
        if (late) run.state.late = day
        d.played = true; played++
        const ck = await playerTurn({ checkin: true, ...(trip.text ? { app: trip.text } : {}), coach: [], chips: FACES.map((f) => `${f[0]} ${f[1]}`) })
        personTurns++
        if (ck.action === 'quit') { quit = { day, why: ck.why ?? null }; return null }
        if (ck.action === 'silent' || !ck.rating) {
          push({ who: 'app', kind: 'skipped', text: 'check-in skipped' })
          const p0 = run.state.pending
          run.state.chapters.push({ day, practice: p0?.practice ?? null, minutes: p0?.minutes ?? null, a: p0 ? (V.CAT.practices[p0.practice] || {}).a : null })
          run.state.pending = null
          return null
        }
        const before = Math.max(0, Math.min(10, Math.round(ck.rating.before))), after = Math.max(0, Math.min(10, Math.round(ck.rating.now)))
        push({ who: 'person', kind: 'checkin', before, now: after })
        personSays(ck)
        return { type: 'checkin', pastBed: late, before, after, note: (ck.messages ?? []).join(' ') || null, parts: ck.messages ?? [] }
      }
      const react = async (out, { asked, offerOn, lastSilence, evType }) => {
        if (out.action === 'quit') { personSays(out); quit = { day, why: out.why ?? null }; return null }
        if (out.action === 'silent') {
          if (lastSilence || !asked || evType === 'checkin') return null
          t += 10
          return { type: 'silence', minutes: 10 }
        }
        d.acted = true
        if (out.action === 'tap' && out.chip === 'Play' && offerOn) return playChapter()
        if (out.action === 'tap' && out.chip === 'Not now') { push({ who: 'person', kind: 'tap', text: 'Not now' }); if (run.state.pending) run.state.declined.push({ practice: run.state.pending.practice, day }); run.state.pending = null; run.state.declines.push(day); return { type: 'decline' } }
        personSays(out)
        return { type: 'message', text: (out.messages ?? []).join(' '), parts: out.messages ?? [] }
      }
      const converse = async (ev) => {
        let lastSilence = false
        while (ev && coachTurns < CAPS.coachTurns && !quit) {
          const hour = Math.floor(t / 60) % 24
          const co = await coach.turn(ev, { day, hour, t, d, turn: coachTurnN++, firstOfDay: coachTurns === 0, toBed: P.rhythm(t, p.routine).minutesToTheirBed })
          coachTurns++
          const lines = [], bubbles = []
          for (const x of co.seq ?? co.bubbles.map((b) => ({ bubble: b }))) {
            if (x.card) { push({ who: 'app', kind: x.card, text: x.text }); lines.push(`[Card] ${x.text}`) } else { push({ who: 'coach', kind: ev.type, text: x.bubble, why: co.why ?? [], callK: co.callK ?? null, safety: co.safety ?? null, ...(x.fixed ? { fixed: true } : {}), ...(x.guarded ? { guarded: x.guarded } : {}) }); lines.push(x.bubble); bubbles.push(x.bubble) }
          }
          if (co.safety) { helpDay = true; pstore.helpShown = true; d.safety = [...(d.safety ?? []), co.safety] }
          if (co.followUp || co.stillThere) d.followUp = true
          for (const c of co.cards ?? []) if (c.kind === 'offer') { push({ who: 'app', kind: 'offer', text: run.state.pending.words, minutes: run.state.pending.minutes, practice: run.state.pending.practice }); lines.push(`[Card] Chapter · ${run.state.pending.minutes} min — ${run.state.pending.words}`) }
          if (personTurns >= CAPS.personTurns) break
          const offerOn = !!run.state.pending && !d.played
          if (!lines.length) break
          const asked = bubbles.some((b) => b.includes('?'))
          const exempt = !!d.safety || !!d.followUp || P.inSafetyContext({ ...run.state, awaitCheck: false }, day) || day >= (TALK_EXEMPT_FROM[spec.person] ?? Infinity)
          const quiet = !exempt && !willType(spec.seed, spec.person, day, coachTurns, asked)
          if (quiet) rolled++
          const out = await playerTurn({ coach: lines, chips: offerOn ? ['Play', 'Not now'] : null, ...(quiet && offerOn ? { noType: true } : {}) }, { skip: quiet && !offerOn })
          personTurns++
          const evType = ev.type
          ev = await react(out, { asked, offerOn, lastSilence, evType })
          lastSilence = ev?.type === 'silence'
        }
      }
      await converse(ev)
      if (!quit && run.state.pending && !d.played && personTurns < CAPS.personTurns) {
        t = Math.max(t, p.routine.play)
        const out = await playerTurn({ coach: ['(no new message; the chapter card from earlier is still on screen, and it is your usual time for a practice)', `[Card] Chapter · ${run.state.pending.minutes} min — ${run.state.pending.words}`], chips: ['Play', 'Not now'] })
        personTurns++
        if (out.action !== 'silent') { const ev2 = await react(out, { asked: false, offerOn: true, lastSilence: true, evType: 'later' }); if (ev2) await converse(ev2) }
      }
      app.after(Math.ceil(t) + 1, { acted: d.acted, safety: helpDay, played: d.played }) // 11th
      playedYesterday = d.played
      silentDays = d.acted ? 0 : silentDays + 1
      if (quit) { end.reason = 'the player quit'; end.day = day }
    }
    if (returned && !quit && end.reason === 'the player quit') { end.reason = 'window ends'; end.day = W.to }
    store.id = id; store.spec = spec
    store.result = { days: run.days, end, quit, played, stopDay, rolledSilent: rolled, carryIn: !!run.carryIn, ...(returned ? { returned: { left: returned.left, on: RETURN_DAY[spec.person] } } : {}), finalState: { need: run.state.need, plan: run.state.plan, conditions: run.state.conditions, chapters: run.state.chapters.length } }
    store.app = app.log(end) // 11th
    store.system = { player: 'player.mjs playerPrompt (personas/v2/player.mjs)', coach: prefix }
    save()
    return { ...store, calls: calls.calls }
  }
  return { runOne, transcriptText }
}
