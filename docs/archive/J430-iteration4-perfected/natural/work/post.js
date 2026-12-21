  /* ---------- J428: the natural layer's post-pass (MODE.natural; words and timing only) ----------
   * Runs after every roll of the chapter is spent and after the composer has packed its turns. It never adds or removes
   * an ask, a card or a play: it resolves what the coach says back (C1), carries the "next" line into the next chapter
   * (C9), calls back one remembered fact (C2), bridges to a referral (C10), rewrites reminders (C11) and steer lines
   * (C12), and gives every reply of the person its bubbles and timing (§6). Messages the person writes first are added
   * only where the outcome is already decided (a missed day, a better check-in), as statements nobody answers. */
  const visBand = (e, which) => { const k = e.checkin; if (!k) return null; const v = k.felt ? k.felt[which] : k[which]; return bandOf(v) }
  const visDir = (e) => { const k = e.checkin; if (!k) return 0; if (k.format === 'number' || !k.format) return Math.sign(k.after - k.before); return Math.sign(visBand(e, 'after') - visBand(e, 'before')) }
  const splitNote = (t) => { const i = t.indexOf(' · '); return i < 0 ? { chip: t, note: null } : { chip: t.slice(0, i), note: t.slice(i + 3) } }
  /** The bank line and its add-on inside a message (joinLine joined them), for the reflection sidecar. */
  const partsOfMsg = (t, core) => { if (!core || !t.startsWith(core.slice(0, Math.min(core.length, 6)))) return { head: t, add: null }; const rest = t.slice(core.length).replace(/^\.?\s+/, ''); return { head: core, add: rest || null } }
  const DEFLECT_RE = /^(idk|dunno|no idea|not sure|pass|skip|later|not now|next q|meh|no clue|ask me later|hmm i don.t know|can i skip|i am not sure|let me think|i could not tell|hard to (say|put)|unclear|no data|don.t know|can.t say|cant say)/i
  const cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1)
  const replyTo = (e) => {
    const r = e?.reply
    if (!r || r.kind === 'none' || r.t == null) return ''
    const salt = ch0 * 3 + (e.slot ?? 0)
    if (e.ui === 'rating') {
      const { note } = splitNote(r.t)
      const dir = visDir(e)
      if (note) {
        const ab = CO.answerBack(note)
        if (ab) return ab
        const head = note.split(/(?<=[.!?])\s+/)[0]
        const add = note.length > head.length ? note.slice(head.length).trim() : null
        const refl = CO.reflectionOf(add) ?? CO.reflectionOf(head) ?? CO.reflectionOf(note)
        if (refl) return refl
      }
      return say1(CO.AFTER_CHECKIN[dir > 0 ? 'up' : dir < 0 ? 'down' : 'same'], salt)
    }
    const t = r.base ?? r.t
    const ab = CO.answerBack(t)
    if (ab) return ab
    if (r.kind === 'tap') {
      if (t === 'Nothing') return say1(CO.NOTHING, salt)
      if (/^(Not sure|Neither|Same as now|Not yet|Keep as is)$/.test(t) || e.ui === 'change') return ''
      return say1(CO.CHIP_ECHO, salt, { chip: t })
    }
    if (r.style === 'deflect' || DEFLECT_RE.test(t.trim())) return say1(CO.DEFLECTED, salt)
    const { head, add } = partsOfMsg(t, r.core)
    const refl = CO.reflectionOf(add) ?? CO.reflectionOf(head)
    if (refl) return refl
    const said = head.replace(/[.!?]+$/, '').replace(/^\W+/, '')
    if (said.split(/\s+/).length <= 4 && /^[a-z’' ,]+$/i.test(said)) return say1(CO.SHORT_ECHO, salt, { said: cap1(said) })
    return ''
  }
  let ch0 = 0
  /** The person's bubbles for one message, styled to their fingerprint, maybe split, maybe with a slip and its fix. */
  const bubblesOf = (text, { mood = 'neu', typo0 = null } = {}) => {
    const fpSplit = FP.split * (mood === 'neg' ? 1.5 : 1)
    const sents = NAT.sentencesOf(text)
    let parts = [text]
    if (fpSplit > 0 && sents.length >= 2 && text.split(/\s+/).length >= 12 && NAT.quota(nx.q, 'split', Math.min(0.9, fpSplit))) parts = NAT.chunks(sents, Math.min(4, sents.length))
    const out = []
    parts.forEach((pt, i) => {
      let t = NAT.styleLine(pt, FP, { caps: NAT.quota(nx.q, 'caps', FP.caps), stop: NAT.quota(nx.q, 'stop', FP.stopDev ?? 0) })
      if (i === parts.length - 1 && mood !== 'neg') {
        if (FP.laugh && !/\b(lol|haha|hehe)\b/i.test(text) && NAT.quota(nx.q, 'laugh', FP.laugh.rate)) t = `${t} ${FP.laugh.tokens[0]}`
        if (FP.emoji && !/\p{Extended_Pictographic}|:\)/u.test(text) && NAT.quota(nx.q, 'emoji', FP.emoji.rate)) t = `${t} ${FP.emoji.set[nx.tok % FP.emoji.set.length]}`
      }
      let fix = null
      if (typo0 && t.includes(typo0.bad)) fix = typo0
      else if (!typo0 && FP.typo && NAT.quota(nx.q, 'typo', FP.typo)) { const sl = NAT.slip(t, roll(`${P.id}|${ch0}|nxtypo|${nx.tok++}`)); if (sl) { fix = { ...sl, fixed: t }; t = sl.text } }
      out.push({ t, gap: i === 0 ? 0 : Math.max(0, Math.ceil(NAT.typeMin(FP, t)) - 1) + (roll(`${P.id}|${ch0}|nxgap|${nx.tok++}`) < 0.5 ? 0 : 1) })
      if (fix && FP.repair && NAT.quota(nx.q, 'repair', FP.repair.rate)) {
        const rp = NAT.repairOf(FP.repair.style, fix.fixed ?? t, fix.word)
        out.push({ t: rp, gap: Math.max(0, Math.ceil(NAT.typeMin(FP, rp)) - 1), repair: true })
      }
    })
    return out
  }
  /** Timing and bubbles for one answered ask (or a message the person writes first). */
  const display = (key, { kind, text, chip = null, pref = false, dispref = false, late = false, mood = 'neu', typo0 = null }) => {
    const parts = chip ? [{ t: chip, gap: 0 }] : []
    if (text) parts.push(...bubblesOf(text, { mood, typo0 }).map((x, i) => (chip && i === 0 ? { ...x, gap: Math.max(1, Math.ceil(NAT.typeMin(FP, x.t))) } : x)))
    const firstTyped = !chip && kind === 'typed'
    const lat = NAT.latencyOf(FP, { text: firstTyped ? parts[0].t : '', kind: firstTyped ? 'typed' : 'tap', pref, dispref, late, r: roll(`${key}|nxlat`), rLate: roll(`${key}|nxlate`) })
    return { parts, lat }
  }
  const onceUsed = new Set()
  const pickOnce = (bank, key) => {
    // Lines of three words or more are used once each (a person does not send the same sentence twice); short ones cycle.
    const fresh = bank.filter((x) => !onceUsed.has(x) || x.split(/\s+/).length < 3)
    if (!fresh.length) return null
    const x = fresh[Math.floor(roll(key) * fresh.length) % fresh.length]
    onceUsed.add(x)
    return x
  }
  function naturalize({ ch, c, log, reminders, steerOut, pl, end, next, minutes }) {
    ch0 = ch
    const R = CO.chapterRef(P.id, P.flip, minutes, routine.play, c.kind)
    const vals = { ...R, flip: P.flip }
    const visible = (x) => x.window === 'Before' && !x.quiet && !(x.userFirst && x.said)
    // 1. the preview carried from the last chapter (C9) opens this one
    if (nx.teaser) {
      const first = log.find(visible)
      if (first) {
        const id = nx.teaser
        const bank = id === '040' && !nx.cue ? CO.PREVIEW['040n'] : CO.PREVIEW[id]
        if (bank) {
          const pv = CO.fill(bank[(ch + P.id.length) % bank.length], { ...vals, cue: nx.cue ? nx.cue.toLowerCase() : '' })
          first.text = `${pv} ${first.text}`
          ;(first.merged ??= []).push(id)
        }
      }
      nx.teaser = null
    }
    // 2. one callback to a fact the person told (C2), the oldest first
    const day = c.play.attempts[0]?.day ?? c.brain.day
    const f = nx.facts.filter((x) => !x.done && x.ch < ch).sort((a, b) => a.ch - b.ch).find((x) => x.kind !== 'event' || day > x.to || ch - x.ch >= 3) ?? null
    if (f) {
      const ce = log.find((x) => x.ui === 'confirm' && !x.quiet && x.text.trim().endsWith('?'))
      const said = f.said.replace(/[.!?]+$/, '')
      const v2 = { ...vals, said: f.kind === 'boundary' ? said : said.toLowerCase(), Said: cap1(said), gist: f.gist }
      if ((f.kind === 'cue' || f.kind === 'boundary') && ce) { ce.text = CO.fill(CO.CALLBACK[f.kind][(ch + f.ch) % CO.CALLBACK[f.kind].length], v2); f.done = ch }
      else {
        const first = log.find(visible)
        if (first) {
          const bank = f.kind === 'event' ? (f.good ? CO.CALLBACK.eventGood : CO.CALLBACK.event) : CO.CALLBACK[`${f.kind}S`]
          first.text = `${CO.fill(bank[(ch + f.ch) % bank.length], v2)} ${first.text}`
          f.done = ch
        }
      }
    }
    // 3. what the coach says back (tokens), and the "next" line leaves this chapter
    const lastRating = log.find((x) => x.ui === 'rating' && x.reply?.kind !== 'none' && x.reply?.t)
    const referral = steerOut?.change === 'referral'
    let teased = false
    for (let i = log.length - 1; i >= 0; i--) if (log[i].tease && log[i].text === '\u0001') { log.splice(i, 1); teased = true }
    for (const e of log) {
      if (e.text.includes('\u0001')) { e.text = e.text.replace(/\u0001\s?/g, '').trim(); teased = true }
      e.text = e.text.replace(/\u0002(\d+)\u0002\s?/g, (_, k) => { const x = replyTo(nx.toks.get(Number(k))); return x ? `${x} ` : '' }).trim()
    }
    if (teased && nx.teaseNow && next && !end) nx.teaser = nx.teaseNow
    nx.teaseNow = null
    for (let i = log.length - 1; i >= 0; i--) if (!log[i].text && !log[i].card && log[i].reply?.kind === 'n/a' && !log[i].userFirst) log.splice(i, 1)
    // 4. a check-in without words still gets a word back (C8: the same or lower is acknowledged, not skipped)
    if (lastRating && !lastRating.reply.t.includes(' · ') && !referral) {
      const dir = visDir(lastRating)
      const line = say1(CO.AFTER_CHECKIN[dir > 0 ? 'up' : dir < 0 ? 'down' : 'same'], ch + 1)
      const at = log.indexOf(lastRating)
      const morn = log.slice(at + 1).find((x) => x.window === 'After' && !x.quiet)
      if (morn) morn.text = `${line} ${morn.text}`
      else log.splice(at + 1, 0, { id: 'AI-answer', slot: 4, window: 'After', agent: AGENTS.FC, ui: 'say', text: line, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: a statement or card.' }, sys: 'says back how the check-in went (J428)' })
    }
    // 5. a hard day: the data card after a low check-in waits behind a hold line (C8)
    if (lastRating && (visDir(lastRating) < 0 || visBand(lastRating, 'after') <= 1)) {
      const cd = log.find((x) => x.window === 'After' && x.card?.brain && x.id === 'DS-insight')
      if (cd) cd.text = say1(CO.HOLD, ch)
    }
    // 6. the referral: one line that says back their words, then the rule's text, unchanged (C10)
    if (referral && lastRating) {
      const { note } = splitNote(lastRating.reply.t)
      const ans = log.find((x) => x.id === 'AI-answer')
      if (note) {
        const head = note.split(/(?<=[.!?])\s+/)[0]
        const add = note.length > head.length ? note.slice(head.length).trim() : null
        const bridge = CO.reflectionOf(add) ?? CO.reflectionOf(head) ?? `${cap1(note.replace(/[.!?]+$/, ''))}, then.`
        if (ans) log.splice(log.indexOf(ans), 1)
        const after = log.filter((x) => x.window === 'After' && log.indexOf(x) > log.indexOf(lastRating))
        if (after.length) { after[0].text = `${bridge} ${after[0].text}`; for (const x of after.slice(1)) if (!x.card) log.splice(log.indexOf(x), 1) }
        else log.push({ id: 'AI-bridge', slot: 5, window: 'After', agent: AGENTS.FC, ui: 'say', text: bridge, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: one line before the referral.' }, sys: 'bridge before the referral (J428, C10): their words, no advice' })
      }
    }
    // 7. the person's bubbles and timing for every reply
    let k = 0
    for (const e of log) {
      const r = e.reply
      if (!r || r.kind === 'none' || r.kind === 'n/a' || r.t == null) continue
      const key = `${P.id}|${ch}|${e.id}|${k++}`
      const typo0 = r.base ? (() => { const a = r.base.split(/\s+/), b = r.t.split(/\s+/); const i = a.findIndex((w, j) => w !== b[j]); return i < 0 ? null : { bad: b[i], word: a[i].replace(/[^A-Za-z’']/g, '').toLowerCase(), fixed: r.base.split(/(?<=[.!?])\s+/)[0] } })() : null
      if (e.ui === 'rating') {
        const { chip, note } = splitNote(r.t)
        const dir = visDir(e)
        const d = display(key, { kind: 'tap', chip, text: note, pref: true, mood: dir < 0 ? 'neg' : dir > 0 ? 'pos' : 'neu', typo0 })
        r.parts = d.parts; r.lat = d.lat
      } else if (r.kind === 'typed') {
        const deflect = r.style === 'deflect' || DEFLECT_RE.test(r.t.trim())
        let text = r.t
        for (const [re, to] of NAT.REPHRASE_NO_PRIOR) text = text.replace(re, to)
        const d = display(key, { kind: 'typed', text, pref: e.ui === 'confirm', dispref: deflect, late: !!r.late, typo0 })
        r.parts = d.parts; r.lat = d.lat
      } else {
        const d = display(key, { kind: 'tap', chip: r.t, pref: true, late: !!r.late })
        r.parts = d.parts; r.lat = d.lat
      }
    }
    for (const e of log) if (e.userFirst && e.said && !e.saidParts) { const d = display(`${P.id}|${ch}|${e.id}|said`, { kind: 'typed', text: e.said }); e.saidParts = d.parts; e.saidLat = 0 }
    // 8. writing first, where the outcome is already decided (§6.6): at most one a chapter
    if (FP.init && !log.some((x) => x.userFirst) && NAT.quota(nx.q, 'init', FP.init.rate)) {
      const missed = !pl.attempts[0].ok
      const can = FP.init.kinds.filter((kd) => (kd === 'cant' ? missed && !!NAT.CANT[P.id] : kd === 'update' ? !!nx.lastUp && !!NAT.UPDATE[P.id] : kd === 'q' ? !!NAT.ASKS_FIRST[P.id] : kd === 'test' ? !!NAT.TEST[P.id] && ch <= 3 : false))
      const kd = can.length ? can[Math.floor(roll(`${P.id}|${ch}|nxinit`) * can.length) % can.length] : null
      const bank = kd === 'cant' ? NAT.CANT[P.id] : kd === 'update' ? NAT.UPDATE[P.id].map((x) => x.a) : kd === 'q' ? NAT.ASKS_FIRST[P.id] : kd === 'test' ? NAT.TEST[P.id] : null
      const said = bank ? pickOnce(bank, `${P.id}|${ch}|nxinittxt`) : null
      if (said) {
        const answer = kd === 'cant' ? say1(CO.CANT_BACK, ch) : kd === 'update' ? NAT.UPDATE[P.id].find((x) => x.a === said).r : kd === 'q' ? CO.answerBack(`${said}?`) : CO.TEST_BACK[ch % CO.TEST_BACK.length]
        const d = display(`${P.id}|${ch}|nxinit`, { kind: 'typed', text: said, dispref: kd === 'cant' })
        const entry = { id: 'NX-init', slot: 1, window: 'Before', agent: AGENTS.FC, ui: 'say', text: answer, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: the coach answers what the person wrote first.' }, sys: `the person wrote first (J428: ${kd}${kd === 'cant' ? ', the chapter was already missed that day' : kd === 'update' ? ', after a better check-in' : ''})`, said, userFirst: true, saidParts: d.parts, saidLat: kd === 'cant' ? d.lat : 0, ...(kd === 'q' ? { answersBack: true } : {}) }
        if (kd === 'cant') { const ci = log.findIndex((x) => x.ui === 'confirm'); log.splice(ci >= 0 ? ci + 1 : log.filter((x) => x.window === 'Before').length, 0, entry) }
        else log.unshift(entry)
      }
    }
    // 9. a one-word reply after the coach answers them (ok, yeah), at the person's rate
    for (const e of log) {
      if (!(e.id === 'AI-answer' || e.id === 'NX-init') || e.text.includes('?') || e.card) continue
      if (FP.bc && NAT.quota(nx.q, 'bc', FP.bc.rate)) { const t = FP.bc.lines[(ch + e.text.length) % FP.bc.lines.length]; e.bc = { t, lat: NAT.latencyOf(FP, { text: t, kind: 'typed', pref: true, r: roll(`${P.id}|${ch}|${e.id}|nxbc`) }) } }
    }
    // 10. facts to remember (C2): a cue, a boundary phrase, a told life event
    for (const e of log) {
      const r = e.reply
      if (r && r.kind !== 'none' && r.t && (e.id === '036' || e.id === '072' || e.id === '082')) {
        const t = (r.core ?? r.base ?? r.t).trim()
        if (!DEFLECT_RE.test(t) && r.style !== 'deflect' && !/^(Open Aurelia|none|no|nope|nah|skip|nothing|doesn.t work.*|doesnt work.*|i do not think.*|i cannot.*|can.t|no idea.*)\.?$/i.test(t)) {
          const kind = e.id === '082' ? 'boundary' : 'cue'
          nx.facts.push({ kind, said: t.replace(/[.!?]+$/, ''), ch, gist: t })
          if (kind === 'cue') nx.cue = t.replace(/[.!?]+$/, '')
        }
      }
      if (e.id === 'EV' && e.said && e.event) nx.facts.push({ kind: 'event', said: e.said, ch, gist: CO.EVENT_GIST[P.id]?.[e.event.type] ?? e.event.what.toLowerCase(), to: e.event.to, good: e.event.type === 'good' })
    }
    // 11. reminders (C11) and the steer line (C12); the referral's own text never changes
    reminders.forEach((x, i) => {
      const m = /\s*\((?:sent at [\d:]+, )?day \d+\)$/.exec(x.text)
      const bank = /^No rush\. It’s here when you’re ready\./.test(x.text) ? CO.REMIND.morning : P.id === 'lina' ? CO.REMIND.shift : evening ? CO.REMIND.evening : CO.REMIND.day
      x.text = `${CO.pick(bank, P.id, nx.used, ch + i, (t) => CO.fill(t, vals))}${m ? m[0] : ''}`
    })
    if (steerOut) { const say = CO.steerSay(steerOut, steerOut.change === 'dose-down' ? st.nextMinutes : minutes); if (say) steerOut.say = say }
    // 12. what the next chapter needs to know, and the answer-back marks (featureNeeds reads them)
    nx.lastUp = !!lastRating && visDir(lastRating) > 0
    if (lastRating) nx.lastBand = visBand(lastRating, 'after')
    log.forEach((e, i) => {
      if (!e.reply || e.ui === 'confirm' || e.reply.kind === 'n/a' || e.reply.kind === 'none') return
      const ab = CO.answerBack(e.reply.t)
      const nxt = log[i + 1]
      if (ab && nxt && nxt.text.includes(ab)) nxt.answersBack = true
    })
    c.natural = true
    c.label = R.label
  }
