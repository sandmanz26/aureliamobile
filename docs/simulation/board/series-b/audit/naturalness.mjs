// Naturalness gate for the Simulation Board's phone threads (J423 / U316). Standing rule (HANDOFF §2 rule 17): every
// iteration must pass this gate, plus a read of at least 30 sampled turns per iteration, before it is shown.
//
// It lints every chapter of every persona AS THE PHONE SHOWS IT: the board's own thread(), withBuilds(), stampChapter(),
// toItems() and clockAt() build the thread, and this file checks what a person would read. The checks are written here,
// independently of the generator's composer (the contradiction table below is this gate's own, not the composer's).
//
//   node docs/simulation/board/series-b/audit/naturalness.mjs           prints the counts per iteration and check
//   node docs/simulation/board/series-b/audit/naturalness.mjs --check   exits 1 if any check finds anything
//
// `src/admin/data/simulation/naturalness.test.ts` runs the same lint inside `npm run check`.
//
// A turn is a run of Aurelia's bubbles (messages and the brain's steer) with no message from the person between them,
// no chapter played or reminder sent between them, and no more than 60 minutes between two of them.

/** What a check is about, for the report. */
export const CHECKS = {
  bubbles: 'More than 2 Aurelia bubbles in one turn',
  questions: 'More than 1 question in one turn',
  consent: 'More than one consent ask (“start?”) in a chapter',
  consentOrder: 'A consent ask before a question in the same chapter',
  branch: 'An Aurelia line contradicting what the person just said',
  title: 'The chapter title, or its duration, said more than once in a chapter',
  ids: 'An internal id shown to the person',
  time: 'Times or day separators out of order, or a reply at an hour the person is asleep',
  clock: 'The clock above the phone disagreeing with the newest message',
  reuse: 'An opener or question used more than 3 times by one person, or asked again after it was answered',
  personaRepeat: 'A persona line (3+ words) repeated word for word',
  grammar: 'Broken template grammar',
  ignored: 'A question from the person that the next Aurelia bubble does not answer',
  tone: 'Therapy-speak or an exclamation mark from Aurelia',
  order: 'A reply that does not follow a question',
}
export const REUSE_CAP = 3

/* ---------- this gate's own contradiction table: the person's answer → words Aurelia must not then say ---------- */
const CONTRA = [
  // "When the evening winds you up, is it more in your body or your thoughts?"
  { q: /in your body or your thoughts/i, a: /^Body$/i, bad: /thought loop|mental load|racing thoughts|isn.t solved/i },
  { q: /in your body or your thoughts/i, a: /^Thoughts$/i, bad: /brake for your body|breath cue/i },
  // "Is today a busy or stressful one?"
  { q: /busy or stressful/i, a: /^(Calm|Normal)$/i, bad: /heavy day/i },
  // "Are you thinking about one rough night, or the bigger picture?"
  { q: /one rough (night|day), or the bigger picture/i, a: /bigger picture/i, bad: /^One rough (night|day) doesn.t undo/i },
]
// A check-in where the person felt worse must not be met with cheer.
const CHEER = /\b(glad|great|nice to|good to hear|lovely|well done|brilliant)\b/i
const ASKS = /(^|[.!]\s+)(is it|is that|should i|can i|do i|how do i|what if i)\b/i
// The first words of an answer to the person's question.
const ANSWER_START = /^(yes|yep|no\b|not\b|of course|sure|that.s|it.s|good question|fair question|lots of people|plenty of people|either|you can|you don.t|lying|falling|just listening|skipping|evening|lamp)/i
const THERAPY = /\b(hold space|validate|your feelings are valid|trauma|healing|inner child|journey|safe space|self-care|you.ve got this|proud of you|honou?r your)\b/i
const ID = /\b[A-Z]{1,4}-[A-Z]{0,3}\d+[A-Za-z0-9]*\b|\b[a-z]{2}-[a-z]\d+\b|\ba\d{3}\b|\{\w+\}/
const GRAMMAR = [
  /fixing feeling/i, /\(s\)/, /\{\w+\}/, /\s{2,}/, /\s[,.;:]/, /\.\./, /\b(\w+) \1\b/i, /When (feeling|persistent|low mood|bad sleep) .*last showed up/i,
  /\?\s*\?/, /,\s*,/, /\bminutes? min\b/i, / → /,
]
const CONSENT = /\b(start|ready|begin|go ahead|open it|launch|try it)\b[^?]*\?$/i

const norm = (s) => s.replace(/\s+/g, ' ').trim()
const questionsIn = (t) => (t.match(/\?/g) ?? []).length
const abs = (st) => (st.day - 1) * 1440 + st.at

/**
 * Lint one iteration file. `h` is the board's own code: { thread, withBuilds, stampChapter, toItems, clockAt, routineOf }.
 * Returns { counts: { check: n }, examples: { check: [string] }, turns, aiBubbles }.
 */
export function lintRun(d, h, { examplesPerCheck = 5 } = {}) {
  const counts = Object.fromEntries(Object.keys(CHECKS).map((k) => [k, 0]))
  const examples = Object.fromEntries(Object.keys(CHECKS).map((k) => [k, []]))
  let turnsN = 0, bubblesN = 0
  const hit = (k, where, what) => { counts[k]++; if (examples[k].length < examplesPerCheck) examples[k].push(`${where}: ${what}`) }
  for (const p of d.personas) {
    const r = h.routineOf(p)
    const openers = new Map(), questions = new Map(), answeredQ = new Set(), personaLines = new Map()
    let lastAbs = -Infinity, lastDay = 0
    for (const c of p.chapters) {
      const where = `${p.id} ch ${c.n}`
      const steps = h.withBuilds(c, h.thread(p, c))
      const stamps = h.stampChapter(p, c, steps)
      const lead = c.steered.lead ?? c.brain.lead
      // ---- time: monotonic within and across chapters; separators; replies in waking hours
      steps.forEach((s, i) => {
        const st = stamps[i]
        if (!st) return
        if (st.at < 0 || st.at >= 1440) hit('time', where, `step ${i} at minute ${st.at} is outside its day`)
        const a = abs(st)
        if (s.k !== 'silent') {
          if (a < lastAbs) hit('time', where, `step ${i} (${s.k}) at day ${st.day} ${st.at} comes before the step above it`)
          lastAbs = Math.max(lastAbs, a)
          if (st.day < lastDay) hit('time', where, `a Day ${st.day} separator under Day ${lastDay}`)
          lastDay = Math.max(lastDay, st.day)
        }
        if (s.k === 'user' && r.bed !== undefined) {
          const asleep = r.bed <= r.wake ? st.at >= r.bed && st.at < r.wake : st.at >= r.bed || st.at < r.wake
          if (asleep) hit('time', where, `reply “${s.text.slice(0, 30)}” at ${Math.floor(st.at / 60)}:${String(st.at % 60).padStart(2, '0')}, when ${p.name} is asleep`)
        }
      })
      // ---- the clock above the phone = the newest visible step, at every point of the replay
      for (let shown = 1; shown <= steps.length; shown++) {
        const vis = stamps.slice(0, shown).filter((st, i) => st && steps[i].k !== 'silent')
        if (!vis.length) continue
        const newest = vis.reduce((m, st) => (abs(st) > abs(m) ? st : m))
        const clock = h.clockAt(p, c, steps, shown)
        const want = `Day ${newest.day} `
        const hhmm = `${String(Math.floor(newest.at / 60)).padStart(2, '0')}:${String(newest.at % 60).padStart(2, '0')}`
        if (!clock.startsWith(want) || !clock.endsWith(hhmm)) { hit('clock', where, `clock “${clock}” at step ${shown}, newest message Day ${newest.day} ${hhmm}`); break }
      }
      // ---- the phone's own items: ids in anything the person reads
      const items = h.toItems(p, c, steps, steps.length, false, stamps)
      for (const it of items) {
        const texts = it.type === 'message' && it.message.from !== 'user' ? [it.message.text] : it.type === 'card' ? [it.card.title ?? '', ...(it.card.lines ?? []), ...((it.card.rows ?? []).map((x) => x.name))] : []
        for (const t of texts) if (ID.test(t)) hit('ids', where, `“${t.slice(0, 90)}”`)
      }
      // ---- turns
      let turn = [], lastAiStamp = null
      const turns = []
      const close = () => { if (turn.length) turns.push(turn); turn = [] }
      steps.forEach((s, i) => {
        const st = stamps[i]
        if (s.k === 'ai' || s.k === 'steer') {
          if (turn.length && lastAiStamp && st && abs(st) - abs(lastAiStamp) > 60) close()
          turn.push({ s, i, text: s.k === 'ai' ? s.e.text : s.text })
          lastAiStamp = st
        } else if (s.k === 'user' || s.k === 'player' || s.k === 'reminder' || s.k === 'end') close()
      })
      close()
      turnsN += turns.length
      for (const t of turns) {
        bubblesN += t.length
        if (t.length > 2) hit('bubbles', where, `${t.length} bubbles: ${t.map((x) => `“${x.text.slice(0, 40)}”`).join(' / ')}`)
        const q = t.reduce((n, x) => n + questionsIn(x.text), 0)
        if (q > 1) hit('questions', where, `${q} questions: ${t.filter((x) => x.text.includes('?')).map((x) => `“${x.text.slice(0, 50)}”`).join(' / ')}`)
      }
      // ---- consent: once per chapter, after every question of the chapter's Before window
      const ai = steps.map((s, i) => ({ s, i })).filter(({ s }) => s.k === 'ai' || s.k === 'steer').map(({ s, i }) => ({ i, s, text: s.k === 'ai' ? s.e.text : s.text, before: s.k === 'ai' && s.e.window === 'Before' }))
      const consents = ai.filter((x) => (x.s.k === 'ai' && x.s.e.ui === 'confirm') || (x.before && x.text.split(/(?<=[.?])\s+/).some((y) => CONSENT.test(y))))
      if (consents.length > 1) hit('consent', where, `${consents.length} consent asks: ${consents.map((x) => `“${x.text.slice(0, 50)}”`).join(' / ')}`)
      if (consents.length) {
        const first = consents[0].i
        const laterQ = ai.find((x) => x.before && x.i > first && x.s.k === 'ai' && x.s.e.ui !== 'confirm' && x.text.includes('?'))
        if (laterQ) hit('consentOrder', where, `consent “${consents[0].text.slice(0, 40)}” before “${laterQ.text.slice(0, 50)}”`)
      }
      // ---- title and duration in speech
      const speech = ai.map((x) => x.text).join('\n')
      const nTitle = lead ? speech.split(lead).length - 1 : 0
      if (nTitle > 1) hit('title', where, `“${lead}” said ${nTitle} times`)
      const nMin = (speech.match(new RegExp(`\\b${c.play.minutes}(-minute| min\\b| minutes\\b)`, 'g')) ?? []).length
      if (nMin > 1) hit('title', where, `“${c.play.minutes} min” said ${nMin} times`)
      // ---- the person's words: branch contradictions, ignored questions, cheer after a drop, order, repeats
      steps.forEach((s, i) => {
        if (s.k !== 'user') return
        const prev = steps[i - 1]
        // A person who writes first (an unprompted message) is followed by the coach's answer to it.
        const said = steps[i + 1]?.k === 'ai' && steps[i + 1].e.userFirst && steps[i + 1].e.said === s.text
        const nextAi = steps.slice(i + 1).find((x) => x.k === 'ai' || x.k === 'steer')
        const ask = prev?.k === 'ai' && prev.e.reply && prev.e.reply.kind !== 'n/a'
        if (!said && !ask) hit('order', where, `“${s.text.slice(0, 40)}” follows ${prev ? prev.k : 'nothing'}, not a question`)
        if (prev?.k === 'ai') {
          for (const x of CONTRA) {
            if (!x.q.test(prev.e.text) || !x.a.test(s.text)) continue
            const later = steps.slice(i + 1).filter((y) => y.k === 'ai' && y.e.window === 'Before').map((y) => y.e.text)
            const bad = later.find((t) => x.bad.test(t))
            if (bad) hit('branch', where, `answered “${s.text}”, then “${bad.slice(0, 60)}”`)
          }
          if (prev.e.ui === 'rating' && prev.e.checkin && prev.e.checkin.after < prev.e.checkin.before && nextAi) {
            const t = nextAi.k === 'ai' ? nextAi.e.text : nextAi.text
            if (CHEER.test(t)) hit('branch', where, `felt worse (${s.text.slice(0, 20)}), then “${t.slice(0, 60)}”`)
          }
        }
        const words = s.kind === 'typed' || said ? s.text : s.text.includes(' · ') ? s.text.split(' · ').slice(1).join(' · ') : ''
        if (words && (words.includes('?') || ASKS.test(words))) {
          const t = nextAi ? (nextAi.k === 'ai' ? nextAi.e.text : nextAi.text) : ''
          if (!nextAi || !ANSWER_START.test(t.trim())) hit('ignored', where, `“${words.slice(0, 50)}” → “${t.slice(0, 50)}”`)
        }
        if (words && words.trim().split(/\s+/).length >= 3) {
          const k = norm(words)
          if (personaLines.has(k)) hit('personaRepeat', where, `“${k.slice(0, 60)}” (first in ch ${personaLines.get(k)})`)
          else personaLines.set(k, c.n)
        }
      })
      // ---- reuse: openers and questions per person; asked again after it was answered
      const first = ai[0]
      if (first) { const k = norm(first.text); openers.set(k, (openers.get(k) ?? 0) + 1); if (openers.get(k) === REUSE_CAP + 1) hit('reuse', p.id, `opener used ${REUSE_CAP + 1}+ times: “${k.slice(0, 60)}”`) }
      for (const x of ai) {
        if (!x.text.includes('?')) continue
        const k = norm(x.text)
        questions.set(k, (questions.get(k) ?? 0) + 1)
        if (questions.get(k) === REUSE_CAP + 1) hit('reuse', p.id, `question used ${REUSE_CAP + 1}+ times: “${k.slice(0, 60)}”`)
        if (x.s.k === 'ai' && x.s.e.ui !== 'confirm' && x.s.e.ui !== 'rating' && answeredQ.has(k)) hit('reuse', where, `asked again after it was answered: “${k.slice(0, 60)}”`)
        const reply = x.s.k === 'ai' ? x.s.e.reply : null
        if (reply && reply.kind !== 'none' && reply.kind !== 'n/a') answeredQ.add(k)
      }
      // ---- grammar and tone, in every Aurelia line and card
      for (const x of ai) {
        for (const g of GRAMMAR) if (g.test(x.text)) { hit('grammar', where, `${g} in “${x.text.slice(0, 80)}”`); break }
        if (x.text.includes('!')) hit('tone', where, `exclamation: “${x.text.slice(0, 60)}”`)
        if (THERAPY.test(x.text)) hit('tone', where, `therapy-speak: “${x.text.slice(0, 60)}”`)
      }
      for (const it of items) if (it.type === 'card') for (const l of it.card.lines ?? []) for (const g of GRAMMAR.slice(0, 3)) if (g.test(l)) { hit('grammar', where, `card: ${g} in “${l.slice(0, 80)}”`); break }
    }
  }
  return { counts, examples, turns: turnsN, aiBubbles: bubblesN, failed: Object.values(counts).reduce((a, b) => a + b, 0) }
}

/** Every turn of a run with its person reply, in order, for reading samples by hand. */
export function turnsOf(d, h) {
  const out = []
  for (const p of d.personas) for (const c of p.chapters) {
    const steps = h.withBuilds(c, h.thread(p, c))
    let ai = []
    for (const s of steps) {
      if (s.k === 'ai' || s.k === 'steer') ai.push(s.k === 'ai' ? s.e.text : s.text)
      else if (s.k === 'user') { out.push({ p: p.id, ch: c.n, ai, user: s.text }); ai = [] }
      else if (s.k === 'player' && ai.length) { out.push({ p: p.id, ch: c.n, ai, user: null }); ai = [] }
    }
    if (ai.length) out.push({ p: p.id, ch: c.n, ai, user: null })
  }
  return out
}

/* ---------- CLI ---------- */
const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { readFileSync } = await import('node:fs')
  const { dirname, resolve } = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const { createServer } = await import('vite')
  const here = dirname(fileURLToPath(import.meta.url))
  const root = resolve(here, '../../../../..')
  const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  const sim = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
  const tt = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
  const tl = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
  await server.close()
  const h = { thread: sim.thread, withBuilds: tt.withBuilds, toItems: tt.toItems, clockAt: tt.clockAt, stampChapter: tl.stampChapter, routineOf: tl.routineOf }
  let bad = 0
  for (const n of [1, 2, 3, 4]) {
    const d = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-iteration${n}.json`), 'utf8'))
    const res = lintRun(d, h, { examplesPerCheck: process.argv.includes('--verbose') ? 12 : 2 })
    bad += res.failed
    console.log(`Iteration ${n}: ${res.turns} turns, ${res.aiBubbles} Aurelia bubbles, ${res.failed} findings`)
    for (const [k, v] of Object.entries(res.counts)) {
      console.log(`  ${v ? 'FAIL' : 'pass'} ${k.padEnd(14)} ${String(v).padStart(5)}  ${CHECKS[k]}`)
      for (const e of res.examples[k]) console.log(`         ${e}`)
    }
  }
  if (process.argv.includes('--check')) process.exit(bad ? 1 : 0)
}
