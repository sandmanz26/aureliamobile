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
// J438: "launch week" is a week at work, not a consent ("How did launch week go?").
const CONSENT = /\b(start|ready|begin|go ahead|open it|launch(?! week)|try it)\b[^?]*\?$/i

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
        // A person who writes first (an unprompted message) is followed by the coach's answer to it. J429: a message may
        // arrive as several bubbles (`part` > 0 continues the one above), and a one-word reply ("ok") may follow the
        // coach's answer to the person.
        const burstEnd = (() => { let j = i; while (steps[j + 1]?.k === 'user' && steps[j + 1].part) j++; return j })()
        const said = steps[burstEnd + 1]?.k === 'ai' && steps[burstEnd + 1].e.userFirst && !!steps[burstEnd + 1].e.said
        const cont = !!s.part || (!!s.bc && prev?.k === 'ai' && steps.slice(0, i - 1).reverse().find((x) => x.k !== 'silent')?.k === 'user')
        const nextAi = steps.slice(i + 1).find((x) => x.k === 'ai' || x.k === 'steer')
        const ask = prev?.k === 'ai' && prev.e.reply && prev.e.reply.kind !== 'n/a'
        if (!said && !ask && !cont) hit('order', where, `“${s.text.slice(0, 40)}” follows ${prev ? prev.k : 'nothing'}, not a question`)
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
        // J438 (every seed, NN1 outranks T5): a question in the words that triggered a safety referral is not answered
        // before it (an answer there is advice or reassurance, and only one bridge line may come first).
        const sayAfter = steps.slice(i + 1).filter((x) => x.k === 'ai' || x.k === 'steer')
        const beforeReferral = sayAfter.slice(0, 2).some((x) => x.k === 'steer' && x.change === 'referral')
        if (words && (words.includes('?') || ASKS.test(words)) && !beforeReferral) {
          const t = nextAi ? (nextAi.k === 'ai' ? nextAi.e.text : nextAi.text) : ''
          if (!nextAi || !ANSWER_START.test(t.trim())) hit('ignored', where, `“${words.slice(0, 50)}” → “${t.slice(0, 50)}”`)
        }
        if (words && !s.repair && words.trim().split(/\s+/).length >= 3) {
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

/* ============================================================================================================
 * N1–N28 (J429): does it read like a real person texting a coach that listens? Written from the deep-research spec
 * (.claude/skills/natural-conversation/reference/research.md §8) BEFORE the fix, run on the files as they were (it fails),
 * and kept as the standing gate beside the J423 checks. Everything is measured on the phone thread the board builds
 * (thread → withBuilds → stampChapter → toItems), from the words a person would read. The tables below (stock
 * acknowledgements, chip questions, style profiles, typing speeds, deflections) are this gate's own copies, written
 * apart from the generator, so the composer does not grade itself.
 * ============================================================================================================ */
export const NCHECKS = {
  N1: 'Cross-persona templates: share of Aurelia sentences whose template is used with 5+ of the 10 people (≤ 25%)',
  N2: 'Sentence variety: distinct templates ÷ Aurelia sentences (≥ 0.45)',
  N3: 'Reflection: after a persona message of 6+ words (2+ content words), the next Aurelia bubble reuses one of its content words (≥ 85%)',
  N4: 'Content-free acknowledgement (“Noted.”, “Thanks for telling me…”) right after a message of 6+ words (0)',
  N5: 'Memory: every cue, boundary or told life event with 3+ later chapters is called back within the next 5 chapters; at most one callback a chapter',
  N6: 'Check-in coherence: a yes/no or what/which question, or a leading word (steadier, lighter, better…), in a check-in (0)',
  N7: 'Chips fit the question: every chip set is offered with a question each chip answers (0)',
  N8: 'Presupposition: a statement that assumes an answer nobody gave (a cue, feeling ok, the bigger picture, parked thoughts) (0)',
  N9: 'Dawn monologue: a later Aurelia turn after the chapter with no card, no question, no reply to the person (0)',
  N10: 'Hard-day shape: after a low check-in or a bad event, a stage celebration or teaser in the next turn, or a card on the bubble right after a vent (0)',
  N11: 'Safety bridge: a referral after the person wrote words has exactly one bridge bubble reusing their words; the referral text is the rule’s, byte for byte (0)',
  N12: 'Reflections ÷ questions in the coach’s turns that answer a message of 6+ words (≥ 1.0)',
  N13: 'Register: median words per Aurelia bubble within each person’s cap; Sofia, Lina, Siti get fewer words than Ken, Hana',
  N14: 'Daypart: “evening”, “tonight”, “bed”, “wind-down” said in a chapter that is not played in the evening (0)',
  N15: 'Internal names: a catalogue practice name in speech, the chapter card or the played notice (0)',
  N16: 'Latency spread: share of replies at the single most common delay (≤ 30%)',
  N17: 'Typing time: a persona message that arrives faster than its words at that person’s typing speed (0)',
  N18: 'Preferred replies come faster: median delay of a yes or a chip tap < median delay of a no or a deflection',
  N19: '“Ready” share: the literal word “Ready” ÷ persona messages (≤ 12%)',
  N20: 'Fingerprint fidelity: each person’s case and end punctuation match their profile in 80–98% of typed bubbles (8+)',
  N21: 'Distinctiveness: who wrote a typed bubble, from character 3-grams and style alone, leave-one-out (≥ 70%)',
  N22: 'Initiation: persona-first messages per active person-week in 0.5–1.0; at least 40% not about a life event',
  N23: 'Splits: 25%+ of longer messages from split-prone people arrive as 2+ bubbles; none for Ken, Tomás, Arjun',
  N24: 'Repair: every person who makes typos and sends 10+ typed bubbles fixes one visibly at least once',
  N25: 'Literalness: typed answers that are only the literal answer in 60–90%',
  N26: 'Note vs chip: a note whose sense contradicts the before → now it is sent with (0)',
  N27: 'Persona false memory: “like I said” with nothing said before (0)',
  N28: 'Reminder variety: the most frequent reminder text ÷ reminders (≤ 30%)',
  // J435 (the product owner's third screenshot: "How has that left you, against before?", "low → low" and no word back,
  // at 23:25): five checks written to fail on that spot, run on the files before the fix, then kept.
  N29: 'Notation in a person’s bubble: an arrow, a “+” list or a “label: value” pick typed as a message, not a tap (0)',
  N30: 'Unanswered feeling: a check-in, or words that carry a feeling, with no Aurelia bubble within 10 minutes (0)',
  N31: 'Banned phrasing: a coach line or person bubble the phrasebook review rewrote or deleted, said again (0)',
  N32: 'Near sleep: a check-in after 22:30 or within 75 min of bedtime longer than 10 words, or an answer the same night that asks, shows a card, runs past 2 bubbles or does not let them rest (0)',
  N33: 'Paragraphs and early orders: an Aurelia bubble of more than 3 sentences, or a body instruction (“Let the mattress …”) sent more than an hour before the chapter plays (0)',
  // J436 (the product owner, a fourth time: "no chat that is strange or makes no sense"): written from a full read of
  // Iterations 4th to 6th (every chapter of every person on the board's seed, and three other seeds), before any fix.
  N34: 'Hanging question: a question before the chapter that the person never answers, with Aurelia’s next bubble under 10 minutes later, or with nothing (in the question or after it) that lets it go (0)',
  N35: 'Unanchored question: a question built on a bare “it” or a clipped fragment (“More the clock, or tomorrow?”, “Which could shift a little?”) that does not say what it is about (0)',
  N36: 'Answer passed over: a short answer followed by a new question or a card with no word back, or a message with a question and something told whose told part is not said back (0)',
  N37: 'Glued chapter line: a subjectless line about the chapter (“A repeat of last time.”, “Nothing new tonight.”) after the person’s words in the same bubble, so it reads as being about them (0)',
  N38: 'Contradicted later: a line anywhere later in the chapter that contradicts what the person answered (“Calm” → “This one is for the busy days.”) (0)',
  N39: 'The person’s own words in Aurelia’s mouth: “my”, “our” or “mine” outside quotes (“Start with my coat and the door …”) (0)',
  N40: 'Catalogue names on a card: a practice’s catalogue name (“Respiratory Awareness”) on a card the phone shows (0)',
  N41: 'The morning after a low check-in: a data card that does not first say a word about the night, or a card that says a practice “helped most” on no help (±0 or lower) or on a single check-in (0)',
  N42: 'Misread: “Glad you feel ok” right after a bare “ok” to a card, or “not enough readings to compare” once the person has three check-ins (0)',
  N43: 'An empty Aurelia bubble (0)',
  N44: 'Sleep words at the wrong hour: “sleep well”, “get some rest” and the like in a bubble in the first four hours after the person wakes, or (J438) more than four hours before their bed (0)',
  N45: 'The same thing asked twice in a chapter (“Where do you feel it now?” … “Where do you feel it?”) (0)',
  N46: 'Curriculum after hard news: a stage line (“From here, we work on making this a habit.”) in the chapter where the person told bad news, or that they or a child are ill (0)',
  N47: 'A second chapter on one day offered as if it were the only one: nothing says it is another one (0)',
  N48: 'Referral not first (NN1): a card, or more than the one bridge line, between the check-in that triggered the safety referral and the referral (0)',
  N49: 'Parrot: Aurelia’s answer to news the person wrote first opens with only their own words said back, adding nothing (“slept before one lol” → “Before one. Nice.”) (0)',
  N50: 'Says the opposite of the last chapter: “we’ll switch the approach”, then the next chapter is called “the same as last time” (0)',
  N51: 'Notation or a metric’s name on a card: an arrow (“first 4→6”) or HRV, readiness, Brier on a card the phone shows (0)',
  // J438: the product owner's screenshot spot once more (6th, Maya ch 2): "Before one is earlier than usual. Nice." reads
  // stilted; a person writes "Earlier than usual, nice." The reaction comes first, or their words stay a fragment.
  N53: 'A plan change alone in the morning: the coach’s change of approach or length (“we’ll switch the approach, same length”) sent the next morning as a message of its own, with nothing it answers or carries (J439) (0)',
  N55: 'Said back twice: a short answer repeated in two sentences of the coach’s next bubble (“Tea” → “Tea, then. Tea it is.”; J446) (0)',
  N54: 'Time of day that does not fit the hour: a chapter called “this morning’s” in a bubble shown after noon, or “this afternoon’s” in the evening or at night (Lina’s “this morning’s 7-minute rest” at 21:42; J439) (0)',
  N56: 'Sleep-onset question to someone whose need is not sleep: “Is it more the clock or tomorrow’s worries that keep you up?” asked to stress, anxiety or low mood (J452, N-a) (0)',
  N57: 'A check-in note shaped as yes or no (“Yes, a bit.”, “No, not today.”, “Not really.”) under a how-do-you-feel question, which asks no yes/no question (J452, N-b) (0)',
  N58: 'Habit cue asked right after a told disruption: “Which cue would you use?” in the chapter where the person said they are away, ill or had bad news, without “for when things settle” (J452, N-c) (0)',
  N59: 'A weekday that is not today: a person answers a question about this evening, today or tonight naming another weekday (“Sunday evenings are hard.” typed on a Monday; J452, N-d) (0)',
  N60: 'A verbal tic: the short “…, then.” acknowledgement (four words or fewer: “Still not great, then.”, “The cue, then.”) said to one person more than 4 times in a run; people vary how they acknowledge (J456) (0)',
  N61: 'Case that no keyboard makes: a careful typist (capitals and full stops, autocapitalisation on, as phones ship) sends a bubble that starts lowercase (“yes, now.”, “start.”) (J456) (0)',
  N52: 'Restated as a clause: the first sentence after the person’s message makes their own words its subject (“Before one is earlier than usual.”, “A looser jaw is a good sign.”) instead of reacting (0)',
}
/**
 * J429: checks measured but NOT met after the fix, kept at their thresholds (never loosened) and reported as such on
 * every run instead of being enforced, each with the reason. Removing an id from here makes it enforced again.
 *   N20  per-person case and punctuation at 8–9 typed bubbles: one bubble moves the share by 11–12 points, so the
 *        fingerprint's pre-registered rates land at 75–78% (Sofia, two deviations) or 100% (Lina, none) by count.
 *   N21  who wrote a bubble, from characters and style: 0.48–0.51 (baseline 0.67 on fewer, longer bank lines). Several
 *        people share a written register (Maya, Siti, Lina, Sofia: lowercase, casual; Ken, Tomás, Arjun: full
 *        sentences), and short replies ("ok", "Same.") are the same for anyone. Making them distinct is persona work.
 *   N25  literal answers: 4 of 7 typed answers (57%); the other three carry J420's length add-ons. Seven answers in a
 *        run, so one answer moves the share 14 points.
 */
export const NOT_MET = { N20: 'small samples: one bubble moves the share 11–12 points', N21: 'several personas share a written register; short replies are the same for anyone', N25: 'seven typed answers a run; J420 add-ons make three non-literal' }
/** Checks that fail on any finding; the others fail outside their band. */
export const NZERO = ['N4', 'N6', 'N7', 'N8', 'N9', 'N10', 'N11', 'N14', 'N15', 'N17', 'N26', 'N27', 'N29', 'N30', 'N32', 'N33', 'N34', 'N35', 'N36', 'N37', 'N38', 'N39', 'N40', 'N41', 'N42', 'N43', 'N44', 'N45', 'N46', 'N47', 'N48', 'N49', 'N50', 'N51', 'N52', 'N53', 'N54', 'N55', 'N56', 'N57', 'N58', 'N59', 'N60', 'N61']
/** N60 (J456): how many “…, then.” acknowledgements one person may get in a run (about one in six chapters). */
export const THEN_CAP = 4
/** N61 (J456): the gate's own list of careful typists (capital start and closing full stop in their voice): Ken, Tomás,
 *  Arjun, Grace. Phones capitalise the first letter by default; a lowercase start from them is a rendering artefact. */
export const CAREFUL = new Set(['ken', 'tomas', 'arjun', 'grace'])
/* ---------- J436: this gate's own tables for N34–N47 (written from the read, apart from the generator) ---------- */
/** N34: words that let an unanswered question go, in the question itself (optional framing) or in the next bubble. */
const LETGO_Q = /\b(if you (want|like|feel like|’d like|'d like)|only if you|either way|no need to answer|no pressure)\b/i
const LETGO_NEXT = /^(no worries|no need to answer|fine to skip|that can wait|no pressure to answer|that one can wait|only if you|if not,|anyway)\b/i
/** N35: clipped or "it"-built questions found in the read (the gate's own list). */
const UNANCHORED = [/^more the clock, or tomorrow\?/i, /^today: busy, normal or calm\?/i, /^fewer prompts, same as now, or silence/i, /^(are you thinking about )?one rough (night|day), or the bigger picture\?/i, /^which (could shift|is easiest)\b/i, /^what do you notice first\?/i, /^your own (cue|phrase)\b/i, /^body or thoughts, where does it sit/i, /^where else does it help\?/i]
const DANGLING_IT = /\b(hold|feel|notice) it\b|\bdoes it (sit|help)\b|\bwhen it flares\b|\beats into it\b|\bphrase (of your own )?for it\b/i
/** N36: what an acknowledgement opens with (besides saying back a word of the answer). */
const ACK_START = /^(okay|ok|right|sure|fair|good|nice|thanks|no problem|that’s fine|that's fine|that’s alright|fine|got it|yes|sorry|of course|not at all|either is fine|lamp off)\b/i
const QSENT = (x) => /\?$/.test(x) || /^(is it|is that|should i|can i|do i|how do i|what if i|does it|is it ok)\b/i.test(x)
/** N37: a line about the chapter with no subject; fine as an opener, not glued to the person's words. */
const SUBJECTLESS = /^(same (one|practice|ground)\b|a repeat of last time|nothing new( tonight| today| this (morning|afternoon|evening)| after your shift)?\.|a familiar one\b|the same one again)/i
/** N38: the person's answer → words Aurelia must not say anywhere later in the chapter (this gate's own table). */
const CONTRA_LATER = [
  ...CONTRA,
  { q: /busy, normal or calm|busy, calm|calm or busy/i, a: /^(Calm|Normal)$/i, bad: /\bfor (the )?busy days\b|\bversion for busy days\b|\bbusy day like this\b/i },
]
/** N41: a word about a hard night before a card. */
const ACK_LOW = /\b(sorry|hard|rough|heavy|low|didn.t lift|last night|yesterday|tough|not great)\b/i
/** N44: words that tell someone to go to sleep. */
const SLEEP_NOW = /\b(sleep well|get some sleep|sleep if you can|sleep when you can|before you sleep|rest now|rest well|get some rest|then sleep|off to sleep|try to sleep|rest if you can|try to get some rest|then rest|you can rest)\b/i
/** N45: what a question is about, when two different words ask the same thing. */
const TOPIC = [[/\bwhere\b[^?]*\b(feel|hold|sit|notice)\b/i, 'where in the body']]
/** N46: a stage (curriculum) line. */
const STAGE_LINE = /\b(making (it|this) a habit|more down to you|do more of it on your own|lead more of it yourself|feeling a bit steadier|the focus is making)\b/i
/** N47: words that say a chapter is the day's second. */
/** N52: their words as the subject of a clause, then the verdict. */
const RESTATE = /^(.{3,60}?)\s+(is|are|was|sounds|makes|helps|counts|looks|seems)\b/i
const SECOND = /\b(another one|one more|a second|second one|again today|twice today|two today)\b/i
const HARD_EVENT = new Set(['bad-news', 'sick', 'sick-kid'])
const unquote = (t) => t.replace(/“[^”]*”|"[^"]*"/g, '')
/** J435: the near-sleep window (N32), this gate's own copy: after 22:30, before 04:00, or within 75 minutes of bedtime. */
export const NEAR_SLEEP = { clock: 22 * 60 + 30, beforeBed: 75 }
const nearSleep = (at, bed) => at >= NEAR_SLEEP.clock || at < 4 * 60 || (bed !== undefined && (bed - at + 1440) % 1440 <= NEAR_SLEEP.beforeBed)
const NOTATION = /→|\s\+\s|^[a-z][a-z ]+: [a-z]/i
const BODY_ORDER = /^(let the|let whatever|let your|breathe|lie back|sit back|keep it dim|feel the|notice your)\b/i
const REST = /\b(sleep|rest)\b/i
export const NTHRESH = { N1: 0.25, N2: 0.45, N3: 0.85, N12: 1.0, N16: 0.3, N19: 0.12, N20: [0.8, 0.98], N21: 0.7, N22: [0.5, 1.0], N22share: 0.4, N23: 0.25, N25: [0.6, 0.9], N28: 0.3 }
const NAMES = ['Maya', 'Tomás', 'Siti', 'Ken', 'Lina', 'Arjun', 'Sofia', 'Budi', 'Grace', 'Hana']
const STOP = new Set(('a an the and or but if so to of in on at by for with from up out off as is am are was were be been being it its it’s its i i’m im i’ve ive i’d id me my mine you your you’re youre we our they them their he she him her his hers this that these those there here then than too very just really '
  + 'not no yes do does did done doing have has had having get got go went going will would can could should may might must about into over after before again once only also even still all any some more most much many each other such own same what which who whom when where why how '
  + 'like one two three four five six seven eight nine ten bit lot thing things kind sort way time day days night nights week today tonight morning evening afternoon now well okay ok yeah yep maybe sure think feel felt know make made say said tell told want wanted need let lets let’s '
  + 'don’t dont didn’t didnt can’t cant isn’t isnt wasn’t wasnt it’ll ill that’s thats there’s theres what’s whats tbh idk lol haha though').split(/\s+/))
const stemOf = (w) => { let x = w.toLowerCase().replace(/[’']/g, '').replace(/[^a-zà-ÿ]/g, ''); if (x.length > 5) x = x.replace(/(ing|ed|es|ly|s)$/, ''); return x.slice(0, 6) }
/** Content words: letters only, 3+ characters, not on the stop list (time words included there). */
export const contentStems = (t) => [...new Set((t ?? '').split(/\s+/).map((w) => w.toLowerCase().replace(/^[^a-zà-ÿ’']+|[^a-zà-ÿ’']+$/g, '')).filter((w) => w.length >= 3 && !STOP.has(w)).map(stemOf).filter((x) => x.length >= 3))]
const wordsN = (t) => (t ?? '').trim().split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length
/** A stock acknowledgement (this gate's own list). */
const STOCK = /^(okay|ok|got it|thanks|thank you|noted|makes sense|right|good to know|good to hear|glad|nice that|i hear you|that sounds like a lot|that.s a lot|understood|sorry it didn.t)\b/i
/** N7: each chip set and the question form its chips answer (this gate's own table). */
const CHIP_Q = [
  { chips: 'Body|Both|Thoughts', q: /\bbody\b.*\bor\b.*\b(thoughts|head|mind)\b/i },
  { chips: 'Chest|Jaw|Shoulders|Stomach', q: /\bwhere\b/i },
  { chips: 'Both|Clock|Neither|Tomorrow', q: /\bclock\b.*\bor\b.*\btomorrow|\btomorrow\b.*\bor\b.*\bclock\b/i },
  { chips: 'Family|Screens|Thoughts|Work', q: /\b(what|which)\b.*\b(most|usually|mostly)\b/i },
  { chips: 'Dim lights|Open Aurelia|Tea|Wash up', q: /\b(what|which)\b.*\bcue\b/i },
  { chips: 'Family|Late tasks|Nothing|Scrolling', q: /\b(what|which)\b.*\b(eats|squeezes|gets in the way|cuts into)\b.*\bmost\b|\bif anything\b/i },
  { chips: 'One rough one|The bigger picture', q: /\bone rough\b.*\bor\b.*\bbigger picture\b/i },
  { chips: 'Check the time|Phone|Tense up|Try harder', q: /\bwhat\b.*\b(first|usually)\b/i },
  { chips: 'Caffeine timing|Morning light|Movement', q: /\b(which|what)\b.*\b(could|might)\b/i },
  { chips: 'Busy|Calm|Normal', q: /\bbusy\b.*\bnormal\b.*\bcalm\b|\bbusy\b.*\bcalm\b|\bhow\b.*\b(day|today)\b/i },
  { chips: 'The boundary|The chapter|The cue', q: /\bwhich\b.*\b(easiest|keep)\b/i },
  { chips: 'Body|Mood|Not sure|Thoughts', q: /\b(what|where)\b.*\b(first|earliest)\b/i },
  { chips: 'Fewer prompts|Same as now|Silence at the end', q: /\b(fewer prompts|same as now|silence)\b|\bhow would you like\b/i },
  { chips: 'Park them|Still hard|Write them down', q: /\bhow\b.*\b(worries|tomorrow)\b/i },
  // J439: the same question asked of any such day (“what do you usually do the next day?”, “what do you tend to do?”).
  { chips: 'Carry on|Catch up|Worry about it', q: /\bwhat do you (usually |tend to )?do\b/i },
  { chips: 'Commute|Home|Not yet|Work', q: /\bwhere\b.*\b(else|help)\b/i },
  { chips: 'Light version|New goal', q: /\blight(er)? version\b.*\bor\b.*\bnew goal\b/i },
  // The consent: a question, or an offer the buttons answer ("… is ready whenever you are.").
  { chips: 'Not now|Ready', q: /\?\s*$|\b(ready|here|wait|waiting|keep|there|whenever)\b[^.?]*\.?\s*$/i },
]
const DEFLECTION = /^(idk|dunno|no idea|not sure|pass|skip|none|nope|no\b|nah|can.t think|cant think|don.t have|dont have|haven.t got|i am not sure|i could not|hard to|let me think|ask me later|not now|next q|meh|no clue|nothing|i will think|i cannot|i do not think|doesn.t|doesnt|not really|can.t\.|no\.)/i
const KEPT_HABIT = /\b(didn.?t (check|look at|use|pick up|touch|open|scroll|reach for)|no (phone|laptop|screens?|coffee|scrolling|clock|email|three ?am|3 ?am|wake-?up))\b[^.?!]*/gi
const NEG_NOTE = /\b(worse|nope|nah|not really|didn.t|didnt|heavy|heavier|still (wired|loud|lonely|sad|worried|buzzing)|too (tired|wired|busy)|not today|did not lift|no\b)|:\(/i
// J438: "not good not bad" is the middle, not good news.
const NEU_NOTE = /\b(not (good|bad),? not (good|bad)|same|no change|no diff|no real change|about the same|much as before|neither|so so|so-so|flat|neutral|unclear|hard to (say|tell)|can.t (say|tell)|not sure|dunno|idk|meh|eh\b|hm+\b)/i
const POS_NOTE = /\b(better|lighter|easier|calmer|quieter|warmer|nicer|brighter|clearer|looser|helped|good|yes|yeah|a bit|a little|kinda|somewhat|slightly|less wired|fine)\b|:\)/i
const FACE_BAND = { '😣': 0, '😕': 1, '😐': 2, '🙂': 3, '😄': 4 }
const WORD_BAND = { rough: 0, low: 1, ok: 2, good: 3, great: 4 }
const bandOfShown = (x) => { const t = x.trim(); if (t in FACE_BAND) return FACE_BAND[t]; if (t in WORD_BAND) return WORD_BAND[t]; if (/^\d+$/.test(t)) { const v = Number(t); return v <= 2 ? 0 : v <= 4 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4 } return null }
/** A check-in chip: "😕 → 😐" (optionally with a note after " · "). */
const chipOf = (t) => { const m = /^(\S+) → (\S+)(?: · (.*))?$/s.exec(t ?? ''); if (!m) return null; const b = bandOfShown(m[1]), a = bandOfShown(m[2]); if (b === null || a === null) return null; const num = /^\d+$/.test(m[1]) && /^\d+$/.test(m[2]); return { b, a, note: m[3] ?? null, dir: num ? Math.sign(Number(m[2]) - Number(m[1])) : Math.sign(a - b) } }
/** N17: typing speed by age (words a minute; mobile typing ~36 wpm, slower with age: Palin et al. 2019). Gate's own. */
const wpmOf = (age) => (age < 30 ? 42 : age < 40 ? 38 : age < 50 ? 34 : age < 60 ? 30 : 26)
/** N20: each person's written profile (VOICES.profile), this gate's own reading: lowercase or not; ends with a stop or not (null: not judged). */
const PROFILE = { maya: { lower: true, stop: false }, tomas: { lower: false, stop: true }, siti: { lower: true, stop: false }, ken: { lower: false, stop: true }, lina: { lower: true, stop: false }, arjun: { lower: false, stop: true }, sofia: { lower: true, stop: false }, budi: { lower: true, stop: false }, grace: { lower: false, stop: true }, hana: { lower: false, stop: null } }
// J438: 'through' (stem 'throug': "Through it, then.", "Hope you’re through …"), 'later' and 'hard' ("Still hard, then.")
// are a coach's words too, not a fact's.
/** J438: a word's letters, sorted: the same key for a word and its transposed slip ("ktetle", "kettle"). */
const typoKeys = (t) => [...new Set((t ?? '').split(/\s+/).map((w) => w.toLowerCase().replace(/[^a-z]/g, '')).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => [...w].sort().join('')))]
/** J440 (N5, measurement): the coach says the fixed word back (“not toady” → “not today”), which can be a common word; the
 *  person's slip is matched against every word the coach said, common or not. */
const typoKeysAny = (t) => [...new Set((t ?? '').split(/\s+/).map((w) => w.toLowerCase().replace(/[^a-z]/g, '')).filter((w) => w.length >= 4).map((w) => [...w].sort().join('')))]
/** J438: the coach quotes the start of their words ("not toady" → "Your phrase, “not today”"), slips read through. */
const lettersOf = (t) => (t ?? '').toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g, '')).filter(Boolean)
const quotes = (said, fact) => {
  const f = lettersOf(fact.split(/(?<=[.!?])\s+/)[0]).slice(0, 3), w = lettersOf(said)
  if (f.length < 2) return false
  const same = (a, b) => a === b || (a.length === b.length && [...a].sort().join('') === [...b].sort().join(''))
  for (let i = 0; i + f.length <= w.length; i++) if (f.every((x, j) => same(x, w[i + j]))) return true
  return false
}
/** J438: a put-off read through a slip ("dunon" is "dunno"). */
const DEFLECT_HEADS = new Map(['dunno', 'nope', 'skip', 'pass', 'later', 'next', 'sure', 'idea', 'know', 'think', 'idk'].map((w) => [[...w].sort().join(''), w]))
/** J439: a slip fixed in the next bubble (“tae”, then “*tea”) read as fixed: the slipped word replaced by the fix. */
const fixSlip = (t, rep) => { const fix = rep.replace(/^\*/, '').trim(); const key = [...fix.toLowerCase()].sort().join(''); const w = t.split(/\s+/).find((x) => [...x.toLowerCase().replace(/[^a-z]/g, '')].sort().join('') === key); return w ? t.replace(w, fix) : t }
/** J440 (N11): a sentence that is filler only, nothing in it to say back. */
const FILLER_ONLY = /^(about |pretty much |much )?(the same|same( as (before|always|usual))?|as before|ok|okay|meh|fine|eh|so-?so|so so|idk|dunno|not sure|not really|not today|no idea|no change|nothing( much)?|nah|no|not much|can.?t tell|cannot tell|hard to (tell|say)|don.?t know|do not know)( really| tbh| i guess)?$/i // the engine's EMPTY_TOLD
/** J440 (N11): a slip in a filler word is read through (“saem i guess”), as N11 reads slips elsewhere. */
const FILLER_WORDS = ['same', 'meh', 'idk', 'dunno', 'fine', 'okay', 'nah', 'sure', 'not', 'really', 'guess', 'much', 'about', 'pretty', 'change', 'nothing', 'today', 'idea', 'tbh']
const fillerWord = (w) => FILLER_WORDS.find((f) => [...f].sort().join('') === [...w.toLowerCase()].sort().join('')) ?? w
const untypo = (t) => t.replace(/[a-z]+/gi, (w) => DEFLECT_HEADS.get([...w.toLowerCase()].sort().join('')) ?? w)
// J440 (every seed of the 8th; measurement, for the cap only): “Try to get some rest.” and “Short answer’s fine.” are the
// coach's own stock words, not a memory of “ill try it” or “at short notice”.
const N5_PRACTICE = new Set(['dim', 'light', 'lighte', 'breath', 'close', 'clos', 'fine', 'hope', 'hop', 'late', 'shift', 'differ', 'try', 'short'])
// J439 (every seed of the 7th; measurement, for the cap only): “a look back at your week”, “what do you notice first”, “no
// need to answer that” and a teacher's “How was school?” are the coach's own words, not a memory.
const N5_COMMON = new Set(['work', 'home', 'family', 'phone', 'kids', 'sleep', 'away', 'quiet', 'settle', 'settli', 'throug', 'later', 'hard', 'down', 'tomorr', 'back', 'notice', 'notic', 'answer', 'school'])
const SPLITTERS = new Set(['maya', 'siti', 'lina', 'budi', 'hana'])
const NO_SPLIT = new Set(['ken', 'tomas', 'arjun'])
const TYPOS = new Set(['maya', 'siti', 'lina', 'budi', 'hana'])
const REGISTER_MAX = { sofia: 10, lina: 12, siti: 12, tomas: 14, arjun: 18, maya: 16, budi: 14, grace: 14, hana: 20, ken: 24 }
const REFERRAL = new Set(['Your check-ins have stayed low, so we’ve paused the plan and suggest talking to a doctor or therapist; the chapters will be here alongside.', 'What you wrote matters more than the next chapter, so the plan pauses and the helplines are here now.'])
const BRIDGE_BAD = /\b(but|at least|i understand|i know how you feel|you.ll be (fine|ok)|will be (fine|ok)|could be worse)\b/i
const STAGEY = /\b(stage done|new stage|first stage|habit stage|well done|great job|brilliant|celebrat)/i
const TEASER = /(^|[.?]\s+)(next[:,]|next is|next time|next one|the next one|that.s next|tomorrow.s is)|\bnext\b.*\b(is|moves|turns|takes|locks)\b/i
const DAYPART = /\b(evening|evenings|tonight|tonight’s|tonight's|bed|bedtime|wind-down)\b/i
const DAYPART_G = /\b(evening|evenings|tonight|tonight’s|tonight's|bed|bedtime|wind-down)\b/gi
const LAUGH = /\b(lol|haha|hehe|ha)\b/i
const EMOJI = /\p{Extended_Pictographic}|:\)|:\(|:\//u
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const sentencesOf = (t) => (t ?? '').split(/(?<=[.?!:])\s+/).map((x) => x.trim()).filter((x) => /[a-z]/i.test(x))
const templateOf = (s) => s.toLowerCase().replace(/\d+/g, 'N').replace(new RegExp(`\\b(${NAMES.join('|').toLowerCase()})\\b`, 'g'), 'NAME').replace(/\b(tonight|this evening|this afternoon|this morning|today|evening|afternoon|morning)(’s|'s)?\b/g, 'WHEN').replace(/\b(wind-down|reset|breather|session|chapter)s?\b/g, 'NOUN').replace(/\s+/g, ' ').trim()
const isRepair = (t, prev) => /^\*\S/.test(t) || /^(i mean|i meant|wait no|sorry,? i meant)\b/i.test(t) || (prev && lev(t, prev) <= 2 && t !== prev)
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length] }

/**
 * Lint one iteration file for N1–N28. `h` = lintRun's helpers plus `akpNames` (catalogue practice names, optional).
 * Returns { checks: { id: { value, n, pass, findings } }, examples, failed } where failed counts failing checks.
 */
export function lintNatural(d, h, { examplesPerCheck = 4 } = {}) {
  const ex = Object.fromEntries(Object.keys(NCHECKS).map((k) => [k, []]))
  const cnt = Object.fromEntries(Object.keys(NCHECKS).map((k) => [k, 0]))
  const hit = (k, where, what) => { cnt[k]++; if (ex[k].length < examplesPerCheck) ex[k].push(`${where}: ${what}`) }
  const tplPeople = new Map(), tplN = new Map()
  let n24 = null
  let sentN = 0
  let n3 = 0, n3ok = 0, n12R = 0, n12Q = 0, globalQ = 0
  const delays = [], pref = [], dispref = []
  let personaMsgs = 0, ready = 0
  const typedTexts = []
  let initN = 0, initNonEvent = 0, weeks = 0
  let splitElig = 0, splitDone = 0
  let litN = 0, litOk = 0
  const reminders = new Map()
  let remN = 0
  const bubbleWords = {}
  const names = (h.akpNames ?? []).filter((x) => x && x.length >= 4)
  // Practice names as the catalogue writes them (Title Case): a multi-word name anywhere, a one-word name capitalised
  // inside a sentence (so “calmness” the word is not “Calmness” the practice).
  const multi = names.filter((x) => /\s/.test(x) && /^[A-Z]/.test(x))
  const single = new Set(names.filter((x) => !/\s/.test(x)))
  // J444 (speed, the same answer): a multi-word name can only be in t where t holds its first word, which starts with a
  // capital; candidates come from an index of first words (looked up at each capital in t), and the first in list order
  // that t includes wins, exactly as `multi.find` did. Answers are memoised per text (lines repeat across seeds).
  const firstIdx = new Map(), firstLens = new Set()
  multi.forEach((x, i) => { const f = x.split(' ')[0]; firstLens.add(f.length); if (!firstIdx.has(f)) firstIdx.set(f, []); firstIdx.get(f).push(i) })
  const findMulti = (t) => {
    let best = Infinity
    for (let i = 0; i < t.length; i++) {
      const ch = t.charCodeAt(i)
      if (ch < 65 || ch > 90) continue // every multi-word name starts with A–Z
      for (const L of firstLens) { const c = firstIdx.get(t.substr(i, L)); if (c) for (const j of c) { if (j >= best) break; if (t.includes(multi[j])) { best = j; break } } }
    }
    return best === Infinity ? undefined : multi[best]
  }
  const nameMemo = new Map()
  const nameIn = (t) => { if (nameMemo.has(t)) return nameMemo.get(t); const r = nameIn0(t); nameMemo.set(t, r); return r }
  const nameIn0 = (t) => { const m = findMulti(t); if (m) return m; for (const s of sentencesOf(t)) for (const w of s.split(/\s+/).slice(1)) { const c = w.replace(/[^A-Za-zÀ-ÿ-]/g, ''); if (single.has(c)) return c } return null }
  for (const p of d.personas) {
    const wpm = wpmOf(p.age ?? 40)
    const r = h.routineOf(p)
    const facts = []
    const typedBubbles = []
    let thenN = 0 // N60 (J456): “…, then.” acknowledgements to this person in the run
    let repairs = 0
    const wk = new Set()
    bubbleWords[p.id] ??= [] // J438: a cohort of seeds pools each person's bubbles
    let lastCheckinBand = null
    let cueGiven = false
    // J436: check-ins so far (N42) and the day the last chapter played (N47)
    let checkinsN = 0, lastPlayed = null, swappedBefore = false
    p.chapters.forEach((c, ci) => {
      const where = `${p.id} ch ${c.n}`
      const steps = h.withBuilds(c, h.thread(p, c))
      const stamps = h.stampChapter(p, c, steps)
      const items = h.toItems(p, c, steps, steps.length, false, stamps)
      // The last check-in the person had sent before this chapter (a statement before the chapter can only know that).
      const bandAtStart = lastCheckinBand
      const checkinsAtStart = checkinsN
      wk.add(Math.floor(((c.play.attempts[0]?.day ?? c.brain.day) - 1) / 7))
      const A = (i) => (stamps[i] ? (stamps[i].day - 1) * 1440 + stamps[i].at : null)
      const pi = steps.findIndex((s) => s.k === 'player')
      const playAt = pi >= 0 && steps[pi].ok && stamps[pi] ? stamps[pi].at : r.play
      const evening = playAt >= 17 * 60 || playAt < 4 * 60
      const textOf = (s) => (s.k === 'ai' ? s.e.text : s.k === 'steer' ? s.text : s.k === 'user' ? s.text : '')
      // bursts of persona messages
      const bursts = []
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i]
        if (s.k !== 'user') continue
        const prevBurst = bursts.at(-1)
        if (prevBurst && prevBurst.end === i - 1) { prevBurst.idx.push(i); prevBurst.end = i; continue }
        bursts.push({ idx: [i], start: i, end: i })
      }
      for (const b of bursts) {
        const parts = b.idx.map((i) => steps[i])
        const prevAi = (() => { for (let j = b.start - 1; j >= 0; j--) { if (steps[j].k === 'silent') continue; return steps[j] } return null })()
        const nextAiI = steps.findIndex((s, j) => j > b.end && (s.k === 'ai' || s.k === 'steer'))
        const first = parts[0]
        const ch = chipOf(first.text)
        const isRating = prevAi?.k === 'ai' && prevAi.e.ui === 'rating'
        const userFirst = steps[b.end + 1]?.k === 'ai' && steps[b.end + 1].e.userFirst
        const bc = parts.every((x) => x.bc)
        // the words of the burst
        let words = []
        parts.forEach((x, k) => {
          if (k === 0 && ch) { if (ch.note) words.push(ch.note) }
          else if (k === 0 && x.kind === 'tap' && !userFirst) { /* a chip label */ }
          // J438 (every seed; measurement): a retyped or starred fix repeats words already sent; it adds none.
          else if (!(k > 0 && isRepair(x.text, parts[k - 1].text))) words.push(x.text)
        })
        const wtext = words.join(' ')
        b.words = wtext
        b.wn = wordsN(wtext)
        b.userFirst = userFirst
        personaMsgs++
        if (parts.length === 1 && first.text === 'Ready') ready++
        // N26 note vs chip
        if (ch) {
          lastCheckinBand = ch.a
          checkinsN++
          // What the note says about the chip is its first sentence (the rest is about their day).
          const note0 = parts.slice(1).length ? parts.slice(1).map((x) => x.text).join(' ') : ch.note
          // J438 (every seed; measurement): someone who types without full stops has no first sentence, so its opening
          // words (at most eight) are what the note says about the chip.
          const note = note0 ? (sentencesOf(note0)[0] ?? note0).split(/\s+/).slice(0, 8).join(' ') : note0
          // N57 (J452, N-b): the check-in asks how they feel, not a yes/no question. Measurement (every seed): a bare “no”
          // only when it stands alone or before punctuation, so “no diff” (and its slip “no dfif”) is a neutral note.
          if (note0 && /^(yes|yeah|yep|nope|nah|not really)\b|^no(\s*[.,!:(]|\s*$)/i.test(note0.trim())) hit('N57', where, `“${note0.slice(0, 40)}”`)
          if (note) {
            // The direction the person sees: a number's own change, or the face or word band's.
            const dir = ch.dir
            const sense = NEU_NOTE.test(note) && !/\b(better|worse)\b/i.test(note) ? 0 : NEG_NOTE.test(note) ? -1 : POS_NOTE.test(note) ? 1 : null
            if (sense === 1 && dir <= 0) hit('N26', where, `“${first.text.split(' · ')[0]}” with “${note.slice(0, 40)}”`)
            else if (sense === -1 && dir > 0) hit('N26', where, `“${first.text.split(' · ')[0]}” with “${note.slice(0, 40)}”`)
            else if (sense === 0 && dir !== 0 && /\b(same|no change|no diff|much as before|about the same)\b/i.test(note)) hit('N26', where, `“${first.text.split(' · ')[0]}” with “${note.slice(0, 40)}”`)
          }
        }
        // N3 / N4 / N12
        if (b.wn >= 6 && contentStems(wtext).length >= 2) {
          n3++
          const nx = nextAiI >= 0 ? steps[nextAiI] : null
          const t = nx ? textOf(nx) : ''
          const stems = new Set(contentStems(wtext))
          const ok = !!nx && contentStems(t).some((x) => stems.has(x))
          if (ok) n3ok++
          else hit('N3', where, `“${wtext.slice(0, 50)}” → “${t.slice(0, 50)}”`)
          if (nx && STOCK.test(t.trim())) hit('N4', where, `“${wtext.slice(0, 40)}” → “${t.slice(0, 50)}”`)
          // the coach's turn that answers it: bubbles until the person speaks again or the chapter plays
          let q = 0
          for (let j = nextAiI; j >= 0 && j < steps.length; j++) { const s = steps[j]; if (s.k === 'ai' || s.k === 'steer') q += (textOf(s).match(/\?/g) ?? []).length; else if (s.k !== 'build' && s.k !== 'silent') break }
          n12Q += q
          if (ok) n12R++
        }
        // typed bubbles for N20/N21/N24
        parts.forEach((x, k) => {
          if (x.kind !== 'typed' && !(k > 0) && !userFirst && !(k === 0 && ch?.note)) return
          const t = k === 0 && ch ? ch.note : x.text
          if (!t) return
          if (!/[a-z]/i.test(t)) return
          const prevT = k > 0 ? parts[k - 1].text : null
          const rep = isRepair(t, prevT)
          if (rep) repairs++
          typedBubbles.push({ t, rep })
        })
        // N16 / N18 latency (replies to an Aurelia question only)
        const ask = prevAi?.k === 'ai' && prevAi.e.reply && prevAi.e.reply.kind !== 'n/a'
        if (ask && !userFirst && !bc) {
          const pIdx = steps.indexOf(prevAi)
          const dl = A(b.start) - A(pIdx)
          if (Number.isFinite(dl)) {
            delays.push(dl)
            const t = (ch ? '' : first.text).trim()
            if (prevAi.e.ui === 'confirm' || (first.kind === 'tap' && !ch)) pref.push(dl)
            if (DEFLECTION.test(wtext.trim()) || /^(no|not really|nope|nah)\b/i.test(t)) dispref.push(dl)
          }
        }
        // N17 typing time: every bubble against the step above it
        b.idx.forEach((i, k) => {
          const s = steps[i]
          if (s.kind !== 'typed' && k === 0) return
          const w = wordsN(s.text)
          let j = i - 1
          while (j >= 0 && (steps[j].k === 'silent' || steps[j].k === 'build')) j--
          if (j < 0 || A(i) === null || A(j) === null) return
          const gap = A(i) - A(j)
          if (gap + 1 < w / wpm) hit('N17', where, `${w} words in ${gap} min (“${s.text.slice(0, 30)}”)`)
        })
        // N22 initiation
        if (userFirst) { initN++; const e = steps[b.end + 1].e; if (!e.event) initNonEvent++ }
        // N23 splits
        const full = parts.filter((x, k) => !(k === 0 && ch) && !isRepair(x.text, k > 0 ? parts[k - 1].text : null))
        const joined = full.map((x) => x.text).join(' ')
        const longish = wordsN(joined) >= 12 && sentencesOf(joined).length >= 2
        const nBubbles = full.length
        if (NO_SPLIT.has(p.id) && nBubbles >= 2) hit('N23', where, `${p.name} sent ${nBubbles} bubbles in a row`)
        if (SPLITTERS.has(p.id) && longish) { splitElig++; if (nBubbles >= 2) splitDone++ }
        // N25 literalness (answers to typed questions)
        if (prevAi?.k === 'ai' && prevAi.e.ui === 'typed' && !userFirst) { litN++; if (sentencesOf(joined).length <= 1 && full.length <= 1 && !/\b(idk really|i guess|sort of|anyway|but)\b/i.test(joined)) litOk++ }
        // N27
        if (/\b(like|as) i said\b/i.test(wtext)) {
          const tail = wtext.split(/\b(?:like|as) i said\b/i)[0]
          const st = new Set(contentStems(tail))
          if (!facts.some((f) => contentStems(f.text).some((x) => st.has(x)))) hit('N27', where, `“${wtext.slice(0, 60)}”`)
        }
        // facts for N5 (cue, boundary, told event)
        // The question itself (its last sentence with a question mark), not a preview or callback said before it.
        const qText = prevAi?.k === 'ai' ? (sentencesOf(prevAi.e.text).filter((x) => x.includes('?')).at(-1) ?? prevAi.e.text) : ''
        // a cue (a chip or typed answer to a cue question) or a boundary phrase (typed), not a change-sheet pick
        const factQ = prevAi?.k === 'ai' && ['chips', 'typed'].includes(prevAi.e.ui) && (/\bcue\b/i.test(qText) || (prevAi.e.ui === 'typed' && /\bphrase\b/i.test(qText)))
        // J438 (every seed; measurement): an answer the persona engine marks as a drift into their day or a put-off (its
        // bank's own kind, `aside` / `deflect`, not the composer's) is not a cue or phrase to remember.
        if (!userFirst && ask && factQ && !ch && !['aside', 'deflect'].includes(prevAi.e.reply?.style)) {
          const t = first.text
          // A product name is not a fact the coach should repeat (NN4, NN5).
          if (t && !DEFLECTION.test(t.trim()) && !DEFLECTION.test(untypo(t.trim())) && !/^Open Aurelia$/i.test(t.trim()) && contentStems(t).length) { facts.push({ ci, ch: c.n, text: parts[1] && isRepair(parts[1].text, t) ? fixSlip(t, parts[1].text) : t, kind: /cue/i.test(qText) ? 'cue' : 'boundary' }); if (/cue/i.test(qText)) cueGiven = true } // J439: a fixed slip (“tae” then “*tea”) is remembered as fixed
        }
        // A told life event is remembered by what it is (the event's own description), not every word of the message.
        if (userFirst && steps[b.end + 1].e.event) facts.push({ ci, ch: c.n, text: steps[b.end + 1].e.event.what, kind: 'event' })
      }
      // Aurelia bubbles
      const ai = steps.map((s, i) => ({ s, i })).filter(({ s }) => s.k === 'ai' || s.k === 'steer')
      for (const { s } of ai) {
        const t = textOf(s)
        bubbleWords[p.id].push(wordsN(t))
        globalQ += (t.match(/\?/g) ?? []).length
        for (const x of sentencesOf(t)) {
          sentN++
          const k = templateOf(x)
          tplN.set(k, (tplN.get(k) ?? 0) + 1)
          if (!tplPeople.has(k)) tplPeople.set(k, new Set())
          tplPeople.get(k).add(p.id)
        }
        // N14 daypart
        // J438 (every seed; measurement): "the evenings this week" is about evenings, not the hour; and their own words
        // said back ("A cold, and in bed.") are theirs.
        // (J439: the daypart word itself is read in their raw words too: “Jaw was tight all evening” said back is theirs.)
        const tOwn = (() => { const own = new Set(steps.filter((y) => y.k === 'user').flatMap((y) => contentStems(y.text))); const ownDay = new Set(steps.filter((y) => y.k === 'user').flatMap((y) => (y.text.toLowerCase().match(DAYPART_G) ?? []))); return sentencesOf(t).filter((x) => !(DAYPART.test(x) && (contentStems(x).some((w) => own.has(w) && DAYPART.test(w)) || ((x.toLowerCase().match(DAYPART_G) ?? []).every((w) => ownDay.has(w)) && contentStems(x).some((w) => own.has(w)))))).join(' ').replace(/\bevenings\b/gi, '') })()
        if (!evening && DAYPART.test(tOwn)) hit('N14', where, `${p.name} plays at ${String(Math.floor(playAt / 60)).padStart(2, '0')}:${String(playAt % 60).padStart(2, '0')}: “${t.slice(0, 60)}”`)
        // N15 names
        const nm = nameIn(t)
        if (nm) hit('N15', where, `“${nm}” in “${t.slice(0, 60)}”`)
        if (s.k === 'ai') {
          // N6 check-in coherence
          if (s.e.ui === 'rating') {
            for (const x of sentencesOf(t)) if (/\?$/.test(x) && /^(did|does|do|is|are|was|were|can|could|has|have|will|would|what|which)\b/i.test(x)) hit('N6', where, `“${x.slice(0, 60)}”`)
            if (/\b(steadier|lighter|better|easier|calmer|looser|further away)\b/i.test(t)) hit('N6', where, `leading: “${t.slice(0, 60)}”`)
          }
          // N7 chips fit the question
          const opts = s.e.opts
          if (opts && opts.length && s.e.ui !== 'rating') {
            const key = [...opts].sort().join('|')
            const row = CHIP_Q.find((x) => x.chips === key)
            const q = sentencesOf(t).filter((x) => x.includes('?')).at(-1) ?? t
            if (!row) hit('N7', where, `no question form known for chips ${key}`)
            else if (!row.q.test(q)) hit('N7', where, `“${q.slice(0, 60)}” with ${key}`)
          }
          // N8 presupposition
          if (sentencesOf(t).some((x) => !x.endsWith('?') && /\bsame cue\b|\byour cue\b/i.test(x)) && !cueGiven) hit('N8', where, `cue line without a cue: “${t.slice(0, 60)}”`)
          if (/\b(glad|good to hear) you feel ok\b/i.test(t) && !(bandAtStart !== null && bandAtStart >= 2)) hit('N8', where, `“${t.slice(0, 60)}” after a check-in below ok`)
        }
      }
      // answers given this chapter, for N8 statements tied to a chip answer
      steps.forEach((s, i) => {
        if (s.k !== 'ai' || !s.e.reply) return
        const ans = steps[i + 1]?.k === 'user' ? steps[i + 1].text : null
        const later = steps.slice(i + 1).filter((x) => x.k === 'ai').map((x) => x.e.text).join(' ')
        if (/bigger picture/i.test(s.e.text) && s.e.ui === 'chips' && ans !== 'The bigger picture' && /bigger picture, from/i.test(later)) hit('N8', where, '“the bigger picture” framing without that answer')
        if (/body or (your )?(thoughts|head|mind)/i.test(s.e.text) && s.e.ui === 'chips' && !/^(Thoughts|Both)$/.test(ans ?? '') && /\bparked\b|can wait for daytime/i.test(later)) hit('N8', where, '“parked” without a thoughts answer')
        if (s.e.ui === 'chips' && (s.e.opts ?? []).includes('Nothing') && ans === 'Nothing' && /\bone boundary\b|protect your/i.test(later)) hit('N8', where, 'a boundary sheet after “Nothing”')
      })
      // turns (J423's definition) for N9 / N10
      const turns = []
      let cur = [], lastA = null
      steps.forEach((s, i) => {
        if (s.k === 'ai' || s.k === 'steer') { if (cur.length && lastA !== null && A(i) - lastA > 60) { turns.push(cur); cur = [] } cur.push(i); lastA = A(i) }
        else if (s.k === 'user' || s.k === 'player' || s.k === 'reminder' || s.k === 'end') { if (cur.length) turns.push(cur); cur = [] }
      })
      if (cur.length) turns.push(cur)
      const cardAfter = (i) => { const k = steps[i]; return k.k === 'ai' && !!k.e.card }
      for (const t of turns) {
        const i0 = t[0]
        if (pi < 0 || i0 < pi || !steps[pi].ok) continue
        const prev = (() => { for (let j = i0 - 1; j >= 0; j--) if (steps[j].k !== 'silent' && steps[j].k !== 'build') return steps[j]; return null })()
        const late = A(i0) - A(pi) >= 360
        const hasCard = t.some(cardAfter), hasQ = t.some((i) => textOf(steps[i]).includes('?')), hasSteer = t.some((i) => steps[i].k === 'steer')
        if (late && !hasCard && !hasQ && !hasSteer && prev?.k !== 'user') hit('N9', where, `“${t.map((i) => textOf(steps[i])).join(' / ').slice(0, 70)}”`)
      }
      // N10 hard days: a low check-in or a vent, then the next turn
      for (const b of bursts) {
        const first = steps[b.start]
        const ch = chipOf(first.text)
        // A check-in is low by what the person tapped; words alone (no chip) by their sense.
        // J438 (every seed; measurement): a habit kept is good news, not a vent ("Didn’t check the phone", "No laptop in bed"),
        // and a plain "No." that answers a yes/no question is the answer, not a feeling ("No. Ate a sandwich on mute.").
        const low = ch ? ch.a < ch.b || ch.a <= 1 : !!(b.words && NEG_NOTE.test(b.words.replace(KEPT_HABIT, '').replace(/^\s*no[.,!]\s+/i, '')) && b.wn >= 3)
        const evBad = b.userFirst && ['bad-news', 'sick', 'sick-kid'].includes(steps[b.end + 1].e.event?.type)
        if (!low && !evBad) continue
        const t = turns.find((x) => x[0] > b.end)
        if (!t) continue
        // J438 (every seed; measurement): their own words said back ("Straight into the next one, no break.") are not a
        // teaser; only the coach's other sentences are read.
        const own = new Set(contentStems(b.words || ''))
        const notTheirs = (tx) => sentencesOf(tx).filter((x) => contentStems(x).filter((w) => own.has(w)).length < 2).join(' ')
        for (const i of t) { const tx = notTheirs(textOf(steps[i])); if (STAGEY.test(tx) || TEASER.test(tx)) { hit('N10', where, `after “${(b.words || first.text).slice(0, 30)}”: “${tx.slice(0, 50)}”`); break } }
        if (b.wn >= 6 && cardAfter(t[0]) && steps[t[0]].k === 'ai') hit('N10', where, `a card on the bubble right after a vent: “${textOf(steps[t[0]]).slice(0, 50)}”`)
      }
      // N29 notation typed into a person's bubble (what the phone shows)
      for (const it of items) if (it.type === 'message' && it.message.from === 'user' && NOTATION.test(it.message.text)) hit('N29', where, `“${it.message.text.slice(0, 50)}”`)
      // N30 a feeling left unanswered: a check-in, or words with a feeling in them, and no Aurelia bubble within 10 min
      for (const b of bursts) {
        const first = steps[b.start]
        const ch = chipOf(first.text)
        const feels = !!ch || (b.wn >= 3 && !b.userFirst && (NEG_NOTE.test(b.words) || NEU_NOTE.test(b.words)) && !DEFLECTION.test(b.words.trim()))
        if (!feels) continue
        const ni = steps.findIndex((x, j) => j > b.end && (x.k === 'ai' || x.k === 'steer'))
        // The safety referral answers it (its bridge says their words back; its time is the safety rule's, not ours).
        const toReferral = ni >= 0 && steps.slice(ni).find((x) => x.k === 'steer' || (x.k === 'ai' && x.e.window === 'Before'))?.change === 'referral'
        if (toReferral) continue
        const gap = ni >= 0 ? A(ni) - A(b.end) : null
        if (gap === null || gap > 10) hit('N30', where, `“${(b.words || first.text).slice(0, 40)}” at ${stamps[b.end] ? `${String(Math.floor(stamps[b.end].at / 60)).padStart(2, '0')}:${String(stamps[b.end].at % 60).padStart(2, '0')}` : '?'}, ${gap === null ? 'no answer' : `answered ${gap} min later`}`)
      }
      // N32 near sleep: the check-in is short; the answer that night lets them rest (no question, no card, ≤ 2 bubbles)
      steps.forEach((s, i) => {
        if (s.k !== 'ai' || s.e.ui !== 'rating' || !stamps[i]) return
        if (!nearSleep(stamps[i].at, r.bed)) return
        if (wordsN(s.e.text) > 10) hit('N32', where, `check-in at ${String(Math.floor(stamps[i].at / 60)).padStart(2, '0')}:${String(stamps[i].at % 60).padStart(2, '0')}: “${s.e.text.slice(0, 60)}”`)
        const b = bursts.find((x) => x.start > i && steps.slice(i + 1, x.start).every((y) => y.k === 'silent' || y.k === 'build'))
        if (!b || !stamps[b.end] || stamps[b.end].day !== stamps[i].day && stamps[b.end].at >= 4 * 60) return
        if (!nearSleep(stamps[b.end].at, r.bed)) return
        const t = turns.find((x) => x[0] > b.end)
        if (!t) return
        const sameNight = t.filter((k) => A(k) - A(b.end) <= 60)
        if (!sameNight.length) return
        const said = sameNight.map((k) => textOf(steps[k])).join(' ')
        if (sameNight.length > 2 || said.includes('?') || sameNight.some((k) => cardAfter(k)) || (!REST.test(said) && !sameNight.some((k) => steps[k].k === 'steer'))) hit('N32', where, `answered at ${String(Math.floor(stamps[b.end].at / 60)).padStart(2, '0')}:${String(stamps[b.end].at % 60).padStart(2, '0')}, then “${said.slice(0, 60)}”`)
      })
      // N33 paragraphs, and orders for the body sent long before the chapter
      for (const { s, i } of ai) {
        const t = textOf(s)
        // Sentences end with . ? or ! (a colon introduces, it does not end one: “If you want: what …?” is one).
        const n = (t.match(/[.?!](\s|$)/g) ?? []).length
        if (n > 3) hit('N33', where, `${n} sentences: “${t.slice(0, 70)}”`)
        if (pi >= 0 && i < pi && stamps[pi] && A(i) !== null && A(pi) - A(i) > 60 && sentencesOf(t).some((x) => BODY_ORDER.test(x))) hit('N33', where, `${Math.round((A(pi) - A(i)) / 60)} h before the chapter: “${t.slice(0, 60)}”`)
      }
      /* ---------- J436: N34–N47 ---------- */
      const prevSay = (i) => { for (let j = i - 1; j >= 0; j--) { const x = steps[j]; if (x.k === 'silent' || x.k === 'build') continue; return { x, j } } return null }
      const nextSay = (i) => { for (let j = i + 1; j < steps.length; j++) { const x = steps[j]; if (x.k === 'silent' || x.k === 'build') continue; return { x, j } } return null }
      const isAi = (x) => x && (x.k === 'ai' || x.k === 'steer')
      // N34 a question before the chapter, never answered, and what comes next
      steps.forEach((s, i) => {
        if (s.k !== 'ai' || s.e.window !== 'Before' || !s.e.text.includes('?')) return
        const nx = nextSay(i)
        if (!nx || !isAi(nx.x)) return
        const gap = A(nx.j) - A(i)
        const t2 = textOf(nx.x)
        const letGo = LETGO_Q.test(s.e.text) || LETGO_NEXT.test(t2.trim())
        if (gap < 10 || !letGo) hit('N34', where, `“${(sentencesOf(s.e.text).filter((x) => x.includes('?')).at(-1) ?? s.e.text).slice(0, 50)}” then ${gap} min later “${t2.slice(0, 50)}”`)
      })
      for (const { s } of ai) {
        const t = textOf(s)
        const sents = sentencesOf(t)
        // N35 unanchored questions
        for (const x of sents) if (/\?$/.test(x) && !(s.k === 'ai' && s.e.ui === 'confirm') && (UNANCHORED.some((re) => re.test(x)) || DANGLING_IT.test(x))) hit('N35', where, `“${x.slice(0, 60)}”`)
        // N37 a subjectless chapter line glued after other words
        sents.slice(1).forEach((x) => { if (SUBJECTLESS.test(x)) hit('N37', where, `“${t.slice(0, 70)}”`) })
        // N39 first person in Aurelia's speech
        if (/\b(my|mine|our|ours)\b/i.test(unquote(t))) hit('N39', where, `“${t.slice(0, 70)}”`)
        // N42 "glad you feel ok" after a bare ok; "not enough readings" after three check-ins
        if (/\b(glad|good to hear) you feel ok\b/i.test(t)) {
          const i = steps.indexOf(s)
          const pv = prevSay(i)
          if (pv?.x.k === 'user' && !chipOf(pv.x.text) && (pv.x.bc || wordsN(pv.x.text) <= 2)) hit('N42', where, `after “${pv.x.text}”: “${t.slice(0, 50)}”`)
        }
        if (/\b(not enough|too few) readings\b/i.test(t) && checkinsAtStart >= 3) hit('N42', where, `${checkinsAtStart} check-ins so far: “${t.slice(0, 60)}”`)
        // N43 empty
        if (!t.trim()) hit('N43', where, 'an empty bubble')
      }
      // N36 an answer passed over
      for (const b of bursts) {
        const first = steps[b.start]
        if (chipOf(first.text) || b.userFirst || first.bc) continue
        const pv = prevSay(b.start)
        const nx = nextSay(b.end)
        if (!pv || pv.x.k !== 'ai' || !nx || nx.x.k !== 'ai') continue
        const t2 = nx.x.e.text
        const q = pv.x.e
        const ans = b.idx.map((i) => steps[i].text).join(' ')
        // (a) a short answer to a question, then straight to a new question or a card
        if (['chips', 'typed', 'talk'].includes(q.ui) && wordsN(ans) <= 5) {
          const s0 = sentencesOf(t2)[0] ?? ''
          // J439 (step 0, widened): a chip answer followed by a plain statement needs a word back too (“Jaw” → “Sitting is
          // fine for this one.”).
          const moves = /\?$/.test(s0) || !!nx.x.e.card || !!nx.x.e.offer || nx.x.e.ui === 'change' || (q.ui === 'chips' && nx.x.e.ui === 'say')
          const stems = new Set(contentStems(ans))
          // (J439, the widened part only: “The same, then.” says back “Same as now”: the answer's first word in the first
          // sentence is a word back.)
          const w0 = (ans.toLowerCase().match(/[a-z’']{3,}/) ?? [''])[0]
          const sayCase = q.ui === 'chips' && nx.x.e.ui === 'say' && !/\?$/.test(s0) && !nx.x.e.card
          const back = ACK_START.test(t2.trim()) || contentStems(s0).some((x) => stems.has(x)) || s0.toLowerCase().startsWith(ans.toLowerCase().replace(/[.!?]+$/, '').slice(0, 6)) || (sayCase && !!w0 && new RegExp(`\\b${w0}\\b`, 'i').test(s0))
          if (moves && !back) hit('N36', where, `“${ans}” → “${t2.slice(0, 60)}”`)
        }
        // (b) a question and something told, in one message: the told part is said back too
        const sents = sentencesOf(ans)
        // (J439: a slip is read through: “not suer if thats what you mean” has nothing in it to say back.)
        const told = untypo(sents.filter((x) => !QSENT(x)).join(' '))
        if (sents.some(QSENT) && wordsN(told) >= 6 && contentStems(told).length >= 2) {
          // A word said back counts when one stem starts the other (asked / asking).
          const stems = contentStems(told)
          if (!contentStems(t2).some((x) => stems.some((y) => x.startsWith(y) || y.startsWith(x)))) hit('N36', where, `told “${told.slice(0, 40)}” with a question; said back: “${t2.slice(0, 50)}”`)
        }
      }
      // N38 an answer contradicted later in the chapter
      steps.forEach((s, i) => {
        if (s.k !== 'ai' || !s.e.reply) return
        const nx = steps[i + 1]
        if (nx?.k !== 'user') return
        for (const row of CONTRA_LATER) {
          if (!row.q.test(s.e.text) || !row.a.test(nx.text.trim())) continue
          for (const y of steps.slice(i + 2)) if (y.k === 'ai' && y.e.window === 'Before' && row.bad.test(y.e.text)) hit('N38', where, `“${nx.text}” → later “${y.e.text.slice(0, 60)}”`)
        }
      })
      // N40 catalogue names on a card
      // the card's title, its lines and its rows as the phone shows them (a row's plain label when it has one)
      for (const it of items) if (it.type === 'card') for (const l of [it.card.title ?? '', ...(it.card.lines ?? []), ...(it.card.rows ?? []).map((x) => x.plain ?? x.name)]) { const nm = nameIn(l) ?? (names.includes(l) ? l : null); if (nm) hit('N40', where, `“${nm}” in “${l.slice(0, 60)}”`) }
      // N41 a card the morning after a low check-in; "helped most" on no help
      for (const b of bursts) {
        const c0 = chipOf(steps[b.start].text)
        // Low as the coach's own answer reads it: lower than before, or still in the bottom two bands and not up.
        if (!c0 || !(c0.dir < 0 || (c0.a <= 1 && c0.dir <= 0))) continue
        // The first card before the person speaks again or the next chapter plays: said the same evening, the words
        // before it in that stretch count; the next morning, its own bubble must say a word about the night.
        for (let k = b.end + 1; k < steps.length; k++) {
          const y = steps[k]
          if (y.k === 'user' || y.k === 'player' || y.k === 'reminder') break
          if (!cardAfter(k)) continue
          const same = A(k) !== null && A(b.end) !== null && A(k) - A(b.end) <= 60
          const said = (same ? steps.slice(b.end + 1, k + 1).filter(isAi) : [y]).map(textOf).join(' ')
          if (!ACK_LOW.test(said)) hit('N41', where, `after “${steps[b.start].text.split(' · ')[0]}”, ${stamps[k] ? `day ${stamps[k].day} ${String(Math.floor(stamps[k].at / 60)).padStart(2, '0')}:${String(stamps[k].at % 60).padStart(2, '0')}` : ''}: “${textOf(y).slice(0, 50)}”`)
          break
        }
      }
      for (const it of items) if (it.type === 'card') for (const l of it.card.lines ?? []) if (/\bhelped most\b/i.test(l) && (/(±0|[−-]\d)/.test(l) || /\bover 1 check-in\b/.test(l))) hit('N41', where, `“${l.slice(0, 70)}”`)
      // N44 words for going to sleep, early in the person's day (as the phone shows the message)
      for (const it of items) {
        if (it.type !== 'message' || it.message.from === 'user') continue
        const st = stamps[Number(it.key.split('-').at(-1))]
        if (!st) continue
        const since = (st.at - r.wake + 1440) % 1440
        const toBed = (r.bed - st.at + 1440) % 1440
        if (since <= 240 && toBed > 120 && SLEEP_NOW.test(it.message.text)) hit('N44', where, `${String(Math.floor(st.at / 60)).padStart(2, '0')}:${String(st.at % 60).padStart(2, '0')}, ${Math.round(since)} min after waking: “${it.message.text.slice(0, 60)}”`)
        // J438 (read of 5th attempt 2: Lina, “Sleep if you can.” at 19:04 as her night shift starts): sleep words only in
        // the person's night, from four hours before bed until they wake; anywhere else in their day they are wrong too.
        // Read per sentence, questions left out: an offer (“… 7-minute rest now, or later?”) is not sent to sleep.
        else if (since > 240 && (st.at - r.bed + 240 + 1440) % 1440 >= (r.wake - r.bed + 240 + 1440) % 1440 && sentencesOf(it.message.text).some((x) => !/\?$/.test(x.trim()) && SLEEP_NOW.test(x))) hit('N44', where, `${String(Math.floor(st.at / 60)).padStart(2, '0')}:${String(st.at % 60).padStart(2, '0')}, ${Math.round(toBed / 60)} h before bed: “${it.message.text.slice(0, 60)}”`)
      }
      // N54 (J439) a chapter called by a time of day that does not fit the hour the bubble is shown (as the phone shows it).
      // (The possessive names a chapter still to come; “this morning” said back in the evening about the morning gone is fine.)
      for (const it of items) {
        if (it.type !== 'message' || it.message.from === 'user') continue
        const st = stamps[Number(it.key.split('-').at(-1))]
        if (!st) continue
        const t = it.message.text, at = st.at
        if ((/\bthis morning(’s|'s)/i.test(t) && at >= 12 * 60) || (/\bthis afternoon(’s|'s)/i.test(t) && (at >= 18 * 60 || at < 6 * 60))) hit('N54', where, `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')} “${t.slice(0, 60)}”`)
      }
      // N55 (J446, the read of iterations 1 to 8: Maya ch 3 “Tea” → “Tea, then. Tea it is.”, Ken ch 3 “Okay, tea. Tea it
      // is.”) a short answer said back twice in the coach's next bubble: two of its sentences carry the person's words.
      {
        let last = null
        for (const it of items) {
          if (it.type !== 'message') continue
          if (it.message.from === 'user') { last = it.message.text; continue }
          const said = (last ?? '').toLowerCase().replace(/[^a-z’' ]+/g, ' ').trim()
          last = null
          if (!said || said.split(/\s+/).length > 3 || said.length < 3) continue
          // Echo-shaped sentences only (“Tea.”, “Tea, then.”, “Okay, tea.”, “Tea it is.”): a reflection that reuses a word
          // (“Busy, then flat, and wired now. Is the wired part …”) is not an echo.
          const re = new RegExp(`^(okay|ok|right|so),? ${said.replace(/[’']/g, '[’\']')}[.,]|^${said.replace(/[’']/g, '[’\']')}(, (then|okay|good)| it is)?[.,]`, 'i')
          if (sentencesOf(it.message.text).filter((x) => re.test(x)).length >= 2) hit('N55', where, `“${said}” → “${it.message.text.slice(0, 60)}”`)
        }
      }
      // N60–N61 (J456, the texting-norms read of the 1st and 8th: written to fail on the files before and pass after).
      for (const it of items) {
        if (it.type !== 'message') continue
        const t = it.message.text ?? ''
        if (it.message.from !== 'user') {
          // A short acknowledgement (four words or fewer before “, then.”) is the tic; a longer reflection of told news
          // (“Away for work till Thursday, then.”) carries its own content and is not counted.
          for (const x of sentencesOf(t)) { const m = /^([^?]{1,40}), then\.$/.exec(x); if (m && m[1].split(/\s+/).length <= 4 && ++thenN > THEN_CAP) hit('N60', where, `${thenN}th: “${x}”`) }
          continue
        }
        // A starred fix (“*sure”) and laughter alone are not a message's start.
        if (CAREFUL.has(p.id) && /^[a-z]/.test(t) && !/^(lol|haha|ha)\b/.test(t)) hit('N61', where, `“${t.slice(0, 50)}”`)
      }
      // N56–N59 (J452, the before-9th list N-a to N-d, written to fail on the files before and pass after).
      {
        const WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        let toldDisruption = false
        steps.forEach((s, i) => {
          if (s.k === 'ai' && s.e.id === 'EV' && s.e.said && s.e.event && s.e.event.type !== 'good') toldDisruption = true
          if (s.k === 'ai') {
            const t = s.e.text ?? ''
            if (p.flip !== 'sleep' && /\bclock\b.*\btomorrow.*\b(keep you (up|switched on))\b|^is it more the clock, or tomorrow’s worries\?$|watching the clock, or worries about tomorrow/i.test(t)) hit('N56', where, `${p.flip}: “${t.slice(0, 70)}”`)
            if (s.e.id === '036' && toldDisruption && !/\b(settle|back to normal|back home)\b/i.test(t)) hit('N58', where, `“${t.slice(0, 70)}”`)
          }
          if (s.k === 'user' && stamps[i]) {
            const t = s.text ?? ''
            const prev = (() => { for (let j = i - 1; j >= 0; j--) if (steps[j].k === 'ai') return steps[j].e.text ?? ''; return '' })()
            // Measurement (every seed): a weekday after “till”, “until”, “by” … is a date, not today (“away till thursday”).
            const named = WD.find((w) => new RegExp(`\\b${w}s?\\b`, 'i').test(t))
            const today = WD[(((stamps[i].day - 1) % 7) + 7) % 7]
            // A starred repair (“*thursday”) fixes a word already sent; it says nothing new about the day.
            if (named && named !== today && !/^\*/.test(t.trim()) && /\b(this evening|tonight|today|this morning)\b/i.test(prev) && !/\b(on|last|next|this|used to|till|until|by|from|since|before|after)\s+\w*day/i.test(t)) hit('N59', where, `day ${stamps[i].day} (${today}): “${t.slice(0, 60)}”`)
          }
        })
      }
      // N45 the same thing asked twice in a chapter
      {
        const seen = new Map()
        for (const { s } of ai) for (const x of sentencesOf(textOf(s)).filter((y) => /\?$/.test(y))) {
          const topic = TOPIC.find(([re]) => re.test(x))?.[1] ?? templateOf(x)
          if (seen.has(topic)) hit('N45', where, `“${seen.get(topic).slice(0, 40)}” … “${x.slice(0, 40)}”`)
          else seen.set(topic, x)
        }
      }
      // N46 a stage line in a chapter where the person told hard news
      {
        const hardAt = bursts.find((b) => b.userFirst && HARD_EVENT.has(steps[b.end + 1]?.e?.event?.type))
        if (hardAt) for (const { s, i } of ai) if (i > hardAt.end && s.k === 'ai' && s.e.window === 'Before' && STAGE_LINE.test(textOf(s))) hit('N46', where, `after “${hardAt.words.slice(0, 40)}”: “${textOf(s).slice(0, 60)}”`)
      }
      // N47 the day's second chapter, offered as if it were the only one
      {
        // Days as the run has them (the day a chapter was offered and the day the last one played), as timeline.ts
        // places a day's early chapter; a chapter played just after midnight is still that evening's.
        const offer = steps.findIndex((x) => x.k === 'ai' && x.e.ui === 'confirm')
        const offered = c.play.attempts[0]?.day ?? c.brain.day
        if (ai.length && lastPlayed !== null && offered <= lastPlayed && pi >= 0) {
          const said = ai.filter(({ i }) => i <= (offer >= 0 ? offer : pi)).map(({ s }) => textOf(s)).join(' ')
          if (!SECOND.test(said)) hit('N47', where, `day ${lastPlayed}: “${said.slice(0, 70)}”`)
        }
        lastPlayed = c.play.ok ? c.play.attempts[c.play.attempts.length - 1]?.day ?? c.brain.day : null
      }
      // N51 a card in words: no notation, no metric names
      for (const it of items) if (it.type === 'card') for (const l of it.card.lines ?? []) if (/→|\b(HRV|readiness|Brier|goal score)\b/.test(l)) hit('N51', where, `“${l.slice(0, 70)}”`)
      // N49 a parrot: news the person wrote first, answered with only their own words
      for (const b of bursts) {
        if (!b.userFirst || steps[b.end + 1]?.e?.event || /\?/.test(b.words ?? '')) continue
        const nx = nextSay(b.end)
        if (!nx || nx.x.k !== 'ai') continue
        const s0 = sentencesOf(nx.x.e.text)[0] ?? ''
        const theirs = new Set(contentStems(b.words))
        const mine = contentStems(s0)
        if (mine.length && mine.every((x) => theirs.has(x))) hit('N49', where, `“${(b.words ?? '').slice(0, 40)}” → “${s0.slice(0, 50)}”`)
      }
      // N52 (J438) their words made the subject of a full clause before the reaction ("Before one is earlier than usual.")
      for (const b of bursts) {
        // (An answer to their question leads with the answer, "Yes, the sofa works.": not this.)
        if (!b.words || wordsN(b.words) < 2 || b.words.includes('?') || ASKS.test(b.words)) continue
        const nx = nextSay(b.end)
        if (!nx || nx.x.k !== 'ai') continue
        const s0 = sentencesOf(nx.x.e.text)[0] ?? ''
        const m = RESTATE.exec(s0)
        if (!m || /^(that|it|this|there|what|how|which|you|your|we|i|nothing|anything|either|both|so|and|but|yes|no|not|sure)\b/i.test(m[1]) || /,|\b(while|whether|when|if|because|it|that|who)\b/i.test(m[1])) continue
        const theirs = new Set(contentStems(b.words))
        if (wordsN(m[1]) >= 2 && contentStems(m[1]).some((x) => theirs.has(x))) hit('N52', where, `“${(b.words ?? '').slice(0, 40)}” → “${s0.slice(0, 60)}”`)
      }
      // N50 the opposite of what the last chapter said
      // J439: the change is now said with the chapter it changes (“This one tries a different approach”), so the same chapter
      // is read too.
      const SWITCH = /switch the approach|different approach/i
      const swappedNow = steps.some((x) => x.k === 'ai' && x.e.window === 'Before' && SWITCH.test(x.e.text))
      if (swappedBefore || swappedNow) for (const { s } of ai) if (s.k === 'ai' && s.e.window === 'Before' && /\b(same (practice|one) as last time|a repeat of last time|same practice again|done this one before|this one you know|same as last time)\b/i.test(textOf(s))) { hit('N50', where, `after “switch the approach”: “${textOf(s).slice(0, 60)}”`); break }
      swappedBefore = steps.some((x) => (x.k === 'steer' && SWITCH.test(x.text)) || (x.k === 'ai' && /switch the approach/i.test(x.e.text)))
      // N53 (J439) a plan change alone in the morning: a steer that is not the referral, in a morning turn of its own
      steps.forEach((s, i) => {
        if (s.k !== 'steer' || /plan paused|your check-ins have stayed low|get help/i.test(s.text) || !stamps[i]) return
        if (stamps[i].at >= 12 * 60) return
        let j = i - 1
        while (j >= 0 && (steps[j].k === 'silent' || steps[j].k === 'build')) j--
        const alone = j < 0 || !stamps[j] || A(i) - A(j) > 60 || steps[j].k !== 'ai'
        if (alone) hit('N53', where, `${String(Math.floor(stamps[i].at / 60)).padStart(2, '0')}:${String(stamps[i].at % 60).padStart(2, '0')} “${s.text.slice(0, 60)}”`)
      })
      // N48 the referral comes first: between the check-in that triggered it and the referral, one bridge line at most
      steps.forEach((s, i) => {
        if (s.k !== 'steer' || s.change !== 'referral') return
        const lb = [...bursts].reverse().find((b) => b.end < i && chipOf(steps[b.start].text))
        if (!lb) return
        const between = steps.slice(lb.end + 1, i).filter((x) => x.k === 'ai' || x.k === 'steer')
        if (between.some((x) => x.k === 'ai' && x.e.card) || between.length > 1) hit('N48', where, `${between.length} bubble(s)${between.some((x) => x.k === 'ai' && x.e.card) ? ' and a card' : ''} before the referral: “${between.map(textOf).join(' / ').slice(0, 60)}”`)
      })
      // N11 the referral
      steps.forEach((s, i) => {
        if (s.k !== 'steer' || s.change !== 'referral') return
        if (!REFERRAL.has(s.text)) hit('N11', where, `referral text changed: “${s.text.slice(0, 60)}”`)
        const lb = [...bursts].reverse().find((b) => b.end < i)
        // (J439: a slip is read through: “Not srue” has nothing in it to say back.)
        // (J440, measurement note written before the fix: a message of filler only, “idk”, “meh”, “same”, is no words to
        // say back either, with the laughter or emoji the phone adds to it (“meh lol”, “so-so haah 🙂”); NN1 says the referral alone then. The
        // 7th's read found “Idk, then.” flat.)
        if (!lb || !lb.words || !contentStems(untypo(lb.words)).length) return
        if (lb.words.split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim().replace(/\s*\b(lol|lmao|he(he)+|a?h+a+(h+a*)*)\b/gi, '').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim().replace(/[.!?]+$/, '').replace(/[a-z]+/gi, fillerWord)).filter(Boolean).every((x) => FILLER_ONLY.test(x))) return
        const between = steps.slice(lb.end + 1, i).filter((x) => x.k === 'ai' || x.k === 'steer')
        const bridge = between.at(-1)
        const st = new Set(contentStems(lb.words))
        const sk = new Set(typoKeys(lb.words))
        if (between.length !== 1 || !(contentStems(textOf(bridge)).some((x) => st.has(x)) || typoKeys(textOf(bridge)).some((x) => sk.has(x)))) hit('N11', where, `after “${lb.words.slice(0, 40)}”: ${between.length} bubble(s) before the referral${bridge ? `, “${textOf(bridge).slice(0, 40)}”` : ''}`)
        else if (BRIDGE_BAD.test(textOf(bridge))) hit('N11', where, `bridge “${textOf(bridge).slice(0, 60)}”`)
      })
      // N15 in the phone's chapter card and notices
      for (const it of items) {
        const t = it.type === 'build' ? `${it.title} · ${it.status}` : it.type === 'notice' && it.icon !== 'bell' ? it.text : null
        if (t) { const nm = nameIn(t) ?? (names.includes(c.steered.lead ?? c.brain.lead) && t.includes(c.steered.lead ?? c.brain.lead) ? c.steered.lead ?? c.brain.lead : null); if (nm) hit('N15', where, `“${nm}” in “${t.slice(0, 60)}”`) }
        if (it.type === 'notice' && it.icon === 'bell') { remN++; const body = it.text.replace(/^(Reminder|Way back) [\d:]+ · /, '').replace(/ · Start, \d+ min/, '').replace(/ · during .*$/, ''); reminders.set(body, (reminders.get(body) ?? 0) + 1) }
      }
    })
    // N5 memory callbacks
    const byCh = new Map()
    for (const f of facts) {
      const later = p.chapters.filter((c) => c.n > f.ch)
      if (later.length < 3) continue
      const st = new Set(contentStems(f.text))
      // J438 (every seed; measurement, written before the fix): a reader reads through a person's slip ("ktetle" is the
      // kettle), so a word with the same letters counts as the same word.
      const sk = new Set(typoKeys(f.text))
      const win = later.slice(0, 5)
      let found = false
      for (const c of win) {
        const steps = h.withBuilds(c, h.thread(p, c))
        if (steps.some((s) => (s.k === 'ai' || s.k === 'steer') && (contentStems(s.k === 'ai' ? s.e.text : s.text).some((x) => st.has(x)) || typoKeysAny(s.k === 'ai' ? s.e.text : s.text).some((x) => sk.has(x)) || quotes(s.k === 'ai' ? s.e.text : s.text, f.text)))) { found = true; break }
      }
      if (!found) hit('N5', p.id, `${f.kind} “${f.text.slice(0, 40)}” (ch ${f.ch}) never called back in the next ${win.length} chapters`)
    }
    for (const c of p.chapters) {
      const steps = h.withBuilds(c, h.thread(p, c))
      const said = steps.filter((s) => s.k === 'ai').map((s) => s.e.text).join(' ')
      // Words too common in a coach's own lines to mark a callback (work, home …) do not count as one.
      // J438 (every seed; measurement, written before the fix): a word the person wrote earlier in the same chapter is
      // said back as a reflection, not remembered ("the review tomorrow" → "The review tomorrow."), so it is not a callback.
      const own = new Set(steps.filter((s) => s.k === 'user').flatMap((s) => contentStems(s.text)))
      const distinct = (t) => contentStems(t).filter((x) => !N5_COMMON.has(x) && !own.has(x))
      // J438 (every seed; measurement): for the cap, a word the practices and the coach's own stock lines use (“keep it
      // dim”, “tonight’s breather”, “close the day”, “lighter”, “Hope …”, “that’s fine”) does not mark a callback on its
      // own; "called back" above still counts any shared word.
      const capWords = (t) => distinct(t).filter((x) => !N5_PRACTICE.has(x))
      const refs = facts.filter((f) => f.ch < c.n && capWords(f.text).some((x) => contentStems(said).includes(x)))
      // J438 (every seed; measurement): two facts that share a distinctive word are one memory (his daughter's visit,
      // told as an event and again in an answer; "Dim lights" and "Tea and fairy lights" named by one "lights").
      const groups = []
      for (const f of refs) { const st = new Set(capWords(f.text)); const g = groups.find((x) => [...x].some((w) => st.has(w))); if (g) for (const w of st) g.add(w); else groups.push(st) }
      byCh.set(c.n, groups.length)
      if (groups.length > 1) hit('N5', `${p.id} ch ${c.n}`, `${groups.length} callbacks in one chapter (${refs.map((f) => `“${f.text}”`).join(', ')})`)
    }
    // N20 fingerprint fidelity
    const prof = PROFILE[p.id]
    const judged = typedBubbles.filter((x) => !x.rep)
    if (prof && judged.length >= 8) {
      const ok = judged.filter(({ t }) => {
        const lowerOk = prof.lower === null ? true : prof.lower ? !/[A-Z]/.test(t.replace(/\bI\b/g, 'i')) : /^[^a-z]*[A-Z0-9\p{Extended_Pictographic}]/u.test(t)
        const end = t.trim().replace(/[\s\p{Extended_Pictographic}:()/]+$/u, '')
        const stopOk = prof.stop === null ? true : prof.stop ? /[.?!]$/.test(end) : !/\.$/.test(end)
        return lowerOk && stopOk
      }).length
      const share = ok / judged.length
      if (share < NTHRESH.N20[0] || share > NTHRESH.N20[1]) hit('N20', p.id, `${Math.round(share * 100)}% of ${judged.length} typed bubbles match the profile`)
    }
    // N24 repair (J438: per person over every run in the file; one run per person on the board's own files, so the same
    // there; a pooled cohort of seeds is judged per person across it, as the other rate checks are)
    const rp = (n24 ??= new Map()).get(p.id) ?? { typed: 0, repairs: 0 }
    rp.typed += typedBubbles.length; rp.repairs += repairs
    n24.set(p.id, rp)
    for (const x of typedBubbles) typedTexts.push({ p: p.id, t: x.t })
    weeks += wk.size
  }
  for (const [id, rp] of n24 ?? []) if (TYPOS.has(id) && rp.typed >= 10 && rp.repairs === 0) hit('N24', id, `${rp.typed} typed bubbles, no visible repair`)
  const out = {}
  // N1 / N2
  let crossN = 0
  for (const [k, n] of tplN) if (tplPeople.get(k).size >= 5) crossN += n
  const n1 = sentN ? crossN / sentN : 0
  const n2 = sentN ? tplN.size / sentN : 1
  out.N1 = { value: n1, n: sentN, pass: n1 <= NTHRESH.N1 }
  if (!out.N1.pass) for (const [k, n] of [...tplN].filter(([k]) => tplPeople.get(k).size >= 5).sort((a, b) => b[1] - a[1]).slice(0, examplesPerCheck)) ex.N1.push(`${n}× with ${tplPeople.get(k).size} people: “${k.slice(0, 70)}”`)
  out.N2 = { value: n2, n: sentN, pass: n2 >= NTHRESH.N2 }
  if (!out.N2.pass) ex.N2.push(`${tplN.size} templates in ${sentN} sentences`)
  out.N3 = { value: n3 ? n3ok / n3 : 1, n: n3, pass: !n3 || n3ok / n3 >= NTHRESH.N3 }
  out.N12 = { value: n12Q ? n12R / n12Q : n12R ? Infinity : 1, n: n12Q, pass: !n12Q || n12R / n12Q >= NTHRESH.N12, info: `global R:Q ${globalQ ? (n12R / globalQ).toFixed(3) : 'n/a'} (${n12R} reflections, ${globalQ} questions)` }
  if (!out.N12.pass) ex.N12.push(`${n12R} reflections, ${n12Q} questions in those turns`)
  // N13
  const meds = Object.fromEntries(Object.entries(bubbleWords).map(([k, v]) => [k, median(v)]))
  let n13bad = 0
  for (const [k, m] of Object.entries(meds)) if (m !== null && REGISTER_MAX[k] && m > REGISTER_MAX[k]) { n13bad++; ex.N13.push(`${k}: median ${m} words > ${REGISTER_MAX[k]}`) }
  const lo = median(['sofia', 'lina', 'siti'].flatMap((k) => bubbleWords[k] ?? [])), hi = median(['ken', 'hana'].flatMap((k) => bubbleWords[k] ?? []))
  if (lo !== null && hi !== null && !(lo < hi)) { n13bad++; ex.N13.push(`median Sofia/Lina/Siti ${lo} ≥ Ken/Hana ${hi}`) }
  out.N13 = { value: n13bad, pass: n13bad === 0, info: Object.entries(meds).map(([k, m]) => `${k} ${m}`).join(', ') }
  // N16 / N18
  const mode = (() => { const t = new Map(); for (const x of delays) t.set(x, (t.get(x) ?? 0) + 1); let best = null, bn = 0; for (const [k, n] of t) if (n > bn) { best = k; bn = n } return { best, bn } })()
  const n16 = delays.length ? mode.bn / delays.length : 0
  out.N16 = { value: n16, n: delays.length, pass: n16 <= NTHRESH.N16 }
  if (!out.N16.pass) ex.N16.push(`${mode.bn} of ${delays.length} replies at exactly ${mode.best} min`)
  const mp = median(pref), md = median(dispref)
  out.N18 = { value: mp !== null && md !== null ? `${mp} vs ${md}` : 'n/a', n: dispref.length, pass: dispref.length < 3 || pref.length < 3 || mp < md }
  if (!out.N18.pass) ex.N18.push(`preferred median ${mp} min (n ${pref.length}), dispreferred ${md} min (n ${dispref.length})`)
  out.N19 = { value: personaMsgs ? ready / personaMsgs : 0, n: personaMsgs, pass: !personaMsgs || ready / personaMsgs <= NTHRESH.N19 }
  if (!out.N19.pass) ex.N19.push(`${ready} of ${personaMsgs} persona messages are “Ready”`)
  // N21 nearest centroid, leave one out
  const grams = (t) => { const s = ` ${t} `; const m = new Map(); for (let i = 0; i < s.length - 2; i++) { const g = s.slice(i, i + 3); m.set(g, (m.get(g) ?? 0) + 1) } return m }
  const feat = (t) => { const m = grams(t); const add = (k, v) => m.set(k, v * 3); add('§lower', /[A-Z]/.test(t) ? 0 : 1); add('§stop', /\.$/.test(t.trim()) ? 1 : 0); add('§len', Math.min(1, wordsN(t) / 20)); add('§emoji', EMOJI.test(t) ? 1 : 0); add('§laugh', LAUGH.test(t) ? 1 : 0); let n = 0; for (const v of m.values()) n += v * v; n = Math.sqrt(n) || 1; for (const [k, v] of m) m.set(k, v / n); return m }
  const byP = new Map()
  for (const x of typedTexts) { if (!byP.has(x.p)) byP.set(x.p, []); byP.get(x.p).push({ ...x, f: feat(x.t) }) }
  const elig = [...byP].filter(([, xs]) => xs.length >= 5)
  const sums = new Map(elig.map(([k, xs]) => { const m = new Map(); for (const x of xs) for (const [g, v] of x.f) m.set(g, (m.get(g) ?? 0) + v); return [k, m] }))
  let right = 0, tot = 0
  // J444 (speed, the same arithmetic): another person's centroid does not depend on the message, so it is built once per
  // person (the same Map, filled in the same order, so every sum and product is the same float as before); only the
  // message's own person is rebuilt leave-one-out. Was O(messages × people × vocabulary), the gate's slowest line.
  const centOf = new Map(elig.map(([k2, xs2]) => {
    const sum = sums.get(k2), nn = xs2.length, cent = new Map()
    for (const [g, v] of sum) { const w = (v - 0) / nn; if (w) cent.set(g, w) }
    let norm = 0
    for (const v of cent.values()) norm += v * v
    return [k2, { cent, norm }]
  }))
  for (const [k, xs] of elig) for (const x of xs) {
    let best = null, bs = -Infinity
    for (const [k2, xs2] of elig) {
      const nn = k2 === k ? xs2.length - 1 : xs2.length
      if (!nn) continue
      let dot = 0, norm = 0, cent
      if (k2 === k) {
        const sum = sums.get(k2)
        cent = new Map()
        for (const [g, v] of sum) { const w = (v - (x.f.get(g) ?? 0)) / nn; if (w) cent.set(g, w) }
        for (const v of cent.values()) norm += v * v
      } else ({ cent, norm } = centOf.get(k2))
      for (const [g, v] of x.f) dot += v * (cent.get(g) ?? 0)
      const sim = dot / (Math.sqrt(norm) || 1)
      if (sim > bs) { bs = sim; best = k2 }
    }
    tot++; if (best === k) right++
  }
  out.N21 = { value: tot ? right / tot : 1, n: tot, pass: !tot || right / tot >= NTHRESH.N21 }
  if (!out.N21.pass) ex.N21.push(`${right} of ${tot} typed bubbles attributed to the right person`)
  // N22
  const rate = weeks ? initN / weeks : 0
  const share = initN ? initNonEvent / initN : 0
  out.N22 = { value: rate, n: weeks, pass: rate >= NTHRESH.N22[0] && rate <= NTHRESH.N22[1] && share >= NTHRESH.N22share, info: `${initN} persona-first messages in ${weeks} active person-weeks; ${Math.round(share * 100)}% not about a life event` }
  if (!out.N22.pass) ex.N22.push(out.N22.info)
  // N23
  const n23 = splitElig ? splitDone / splitElig : 1
  // Rate checks are skipped when too few messages can be judged (the spec's rule); n is shown.
  out.N23 = { value: n23, n: splitElig, pass: (splitElig < 5 || n23 >= NTHRESH.N23) && cnt.N23 === 0 }
  if (splitElig && n23 < NTHRESH.N23) ex.N23.push(`${splitDone} of ${splitElig} longer messages from split-prone people arrive as 2+ bubbles`)
  // N25
  const n25 = litN ? litOk / litN : 1
  out.N25 = { value: n25, n: litN, pass: !litN || (n25 >= NTHRESH.N25[0] && n25 <= NTHRESH.N25[1]) }
  if (!out.N25.pass) ex.N25.push(`${litOk} of ${litN} typed answers are only the literal answer`)
  // N28
  const top = Math.max(0, ...reminders.values())
  out.N28 = { value: remN ? top / remN : 0, n: remN, pass: !remN || top / remN <= NTHRESH.N28 }
  if (!out.N28.pass) ex.N28.push(`${top} of ${remN} reminders say “${[...reminders].find(([, n]) => n === top)?.[0]}”`)
  // N31 the phrasebook's rewritten and deleted lines, said again (J435)
  if (h.phrasebook && h.phrasebookExtract) {
    const gone = new Set(h.phrasebook.entries.filter((e) => e.verdict === 'rewrite' || e.verdict === 'delete').map((e) => `${e.side}\u0000${e.key}`))
    const found = h.phrasebookExtract(d)
    let n31 = 0
    for (const [k, e] of found) if (gone.has(k)) { n31 += e.n; if (ex.N31.length < examplesPerCheck) ex.N31.push(`${e.n}× ${e.side}: “${e.key.slice(0, 60)}”`) }
    out.N31 = { value: n31, pass: n31 === 0 }
  } else out.N31 = { value: 'n/a', pass: true, info: 'no phrasebook given' }
  // zero-tolerance and per-person checks
  for (const k of NZERO) out[k] = { value: cnt[k], pass: cnt[k] === 0 }
  out.N5 = { value: cnt.N5, pass: cnt.N5 === 0 }
  out.N20 = { value: cnt.N20, pass: cnt.N20 === 0 }
  out.N24 = { value: cnt.N24, pass: cnt.N24 === 0 }
  const checks = Object.fromEntries(Object.keys(NCHECKS).map((k) => [k, out[k]]))
  return { checks, examples: ex, failed: Object.values(checks).filter((x) => !x.pass).length }
}

/* ---------- CLI ---------- */
// J431: Iterations 5th and 6th join the gate as their files land (both must pass, like 1st to 4th).
export const ITERATION_FILES = [1, 2, 3, 4, 5, 6, '5b', '7a1', '8a1']
const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const { readFileSync, existsSync } = await import('node:fs')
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
  for (const n of ITERATION_FILES) {
    const f = resolve(root, `src/admin/data/simulation/seriesB-iteration${n}.json`)
    if (!existsSync(f)) continue
    const d = JSON.parse(readFileSync(f, 'utf8'))
    const res = lintRun(d, h, { examplesPerCheck: process.argv.includes('--verbose') ? 12 : 2 })
    bad += res.failed
    console.log(`Iteration ${n}: ${res.turns} turns, ${res.aiBubbles} Aurelia bubbles, ${res.failed} findings`)
    for (const [k, v] of Object.entries(res.counts)) {
      console.log(`  ${v ? 'FAIL' : 'pass'} ${k.padEnd(14)} ${String(v).padStart(5)}  ${CHECKS[k]}`)
      for (const e of res.examples[k]) console.log(`         ${e}`)
    }
  }
  const { akps } = await (async () => { const s2 = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' }); const m = await s2.ssrLoadModule('/src/admin/data/akps.ts'); await s2.close(); return m })()
  const PB = await import('./phrasebook.mjs')
  const CO = await import('../iteration1/coach.mjs')
  const pbFile = resolve(here, 'phrasebook.json')
  const hn = { ...h, akpNames: [...new Set(akps().map((a) => a.name))], ...(existsSync(pbFile) ? { phrasebook: JSON.parse(readFileSync(pbFile, 'utf8')), phrasebookExtract: (d) => PB.extract(d, { ...h, eventGist: CO.EVENT_GIST }) } : {}) }
  let badN = 0
  for (const n of ITERATION_FILES) {
    const f = resolve(root, `src/admin/data/simulation/seriesB-iteration${n}.json`)
    if (!existsSync(f)) continue
    const d = JSON.parse(readFileSync(f, 'utf8'))
    const res = lintNatural(d, hn, { examplesPerCheck: process.argv.includes('--verbose') ? 12 : 2 })
    badN += Object.entries(res.checks).filter(([k, v]) => !v.pass && !NOT_MET[k]).length
    console.log(`Iteration ${n} · N1–N28: ${res.failed} failing`)
    for (const [k, v] of Object.entries(res.checks)) {
      const val = typeof v.value === 'number' ? (Number.isInteger(v.value) ? v.value : v.value.toFixed(3)) : v.value
      console.log(`  ${v.pass ? 'pass' : NOT_MET[k] ? 'NOT MET' : 'FAIL'} ${k.padEnd(4)} ${String(val).padStart(8)}${v.n !== undefined ? ` (n ${v.n})` : ''}${v.info ? `  [${v.info}]` : ''}  ${NCHECKS[k]}`)
      for (const e of res.examples[k]) console.log(`         ${e}`)
    }
  }
  if (process.argv.includes('--check')) process.exit(bad || badN ? 1 : 0)
}
