// The person's side of a natural chat (J429, .claude/skills/natural-conversation/reference/research.md §6), used by the
// shared engine under MODE.natural. Everything here is words and timing: which reply is sent, when a chapter is played
// and every check-in value are still decided by the existing rolls; this file only says how the message LOOKS (case,
// punctuation, bubbles, a typo and its fix, laughter), WHEN it arrives (think time, typing time) and what the person
// says first where the outcome is already decided (a missed day, a better check-in). New roll keys only (`|nx…`).
//
// Phase B (each switched on alone, pre-registered in docs/requests/J429-simulator-natural-conversation.md): CHIP_PREF (B1), TYPED_YES (B2),
// FEEL_MEMORY (B3), TALK (B4). Phase B may move numbers; Phase A must not.
//
// The persona voice rule (HANDOFF §2 rule 16) holds for every line here: short, casual, the person's own voice; no
// thanks or app praise, no coach or therapy words, no metrics or practice names, no digits; no sentence of 3+ words
// shared by two people. Checked by src/admin/data/simulation/personaVoice.test.ts.

/**
 * The texting fingerprint (§6.1). Rates are deviations from the written profile (VOICES[id].profile), realised by
 * `quota` (error diffusion from one half, so habits are regular). `lower`/`stop`: the profile's case and full stop.
 *   caps/stop  how often a message breaks the profile's case / end punctuation (autocorrect, a stray full stop)
 *   split      a longer message sent as 2–4 bubbles           typo, repair  a slip of the thumb, and fixing it after
 *   wpm        typing speed (≤ the gate's speed for the age)   think          median minutes before replying, and σ
 *   init       chance a chapter has a message they write first, and which kinds
 *   bc         a one-word reply ("ok") after the coach answers them, and the words
 *   laugh      laughter on a good or ordinary day, and the tokens; emoji likewise (Hana only)
 */
export const FINGERPRINT = {
  maya: { lower: true, stop: false, caps: 0.08, stopDev: 0.06, split: 0.4, typo: 0.08, repair: { rate: 0.6, style: 'star' }, wpm: 36, think: [4, 1.0], init: { rate: 0.25, kinds: ['cant', 'update', 'q'] }, bc: { rate: 0.15, lines: ['ok', 'yeah', 'mm', 'ok yeah', 'ugh ok'] }, laugh: { rate: 0.05, tokens: ['lol'] } },
  tomas: { lower: false, stop: true, caps: 0.06, stopDev: 0.1, split: 0, typo: 0, repair: null, wpm: 30, think: [6, 0.9], init: { rate: 0.15, kinds: ['cant', 'q'] }, bc: { rate: 0.08, lines: ['Ok.', 'Fine.', 'Understood.', 'Right.'] }, laugh: null },
  siti: { lower: true, stop: false, caps: 0.12, stopDev: 0.06, split: 0.35, typo: 0.06, repair: { rate: 0.5, style: 'star' }, wpm: 34, think: [8, 1.1], init: { rate: 0.25, kinds: ['cant', 'update', 'q'] }, bc: { rate: 0.1, lines: ['ok', 'yes', 'ok ok', 'alright'] }, laugh: { rate: 0.08, tokens: ['lol'] } },
  ken: { lower: false, stop: true, caps: 0.04, stopDev: 0.08, split: 0, typo: 0.03, repair: { rate: 0.8, style: 'resend' }, wpm: 22, think: [12, 0.9], init: { rate: 0.25, kinds: ['update', 'q'] }, bc: { rate: 0.12, lines: ['Yes.', 'I see.', 'Very well.', 'Quite so.'] }, laugh: null },
  lina: { lower: true, stop: false, caps: 0.06, stopDev: 0.06, split: 0.35, typo: 0.06, repair: { rate: 0.5, style: 'star' }, wpm: 40, think: [10, 1.2], init: { rate: 0.2, kinds: ['cant', 'q'] }, bc: { rate: 0.1, lines: ['ok', 'k', 'yeah', 'cool'] }, laugh: null },
  arjun: { lower: false, stop: true, caps: 0.06, stopDev: 0.08, split: 0, typo: 0.02, repair: { rate: 0.8, style: 'imean' }, wpm: 36, think: [5, 0.9], init: { rate: 0.25, kinds: ['update', 'q'] }, bc: { rate: 0.08, lines: ['Ok.', 'Noted.', 'Got it.'] }, laugh: null },
  sofia: { lower: true, stop: false, caps: 0.08, stopDev: 0.1, split: 0, typo: 0, repair: null, wpm: 34, think: [6, 1.0], init: { rate: 0.1, kinds: ['cant'] }, bc: { rate: 0.1, lines: ['ok', 'k', 'hm'] }, laugh: null },
  budi: { lower: true, stop: false, caps: 0.06, stopDev: 0.04, split: 0.45, typo: 0.12, repair: { rate: 0.3, style: 'star' }, wpm: 38, think: [1.5, 1.0], init: { rate: 0.35, kinds: ['test', 'q', 'cant'] }, bc: { rate: 0.15, lines: ['lol ok', 'ok', 'k', 'sure'] }, laugh: { rate: 0.2, tokens: ['lol'] } },
  grace: { lower: false, stop: true, caps: 0.08, stopDev: 0.12, split: 0, typo: 0, repair: null, wpm: 28, think: [15, 1.2], init: { rate: 0.1, kinds: ['cant'] }, bc: { rate: 0.08, lines: ['Okay.', 'Yes.'] }, laugh: null },
  hana: { lower: false, stop: null, caps: 0.08, stopDev: 0, split: 0.4, typo: 0.05, repair: { rate: 0.6, style: 'star' }, wpm: 42, think: [3, 1.0], init: { rate: 0.3, kinds: ['update', 'q'] }, bc: { rate: 0.15, lines: ['haha okay', 'okay :)', 'mm okay', 'oh okay'] }, laugh: { rate: 0.12, tokens: ['haha'] }, emoji: { rate: 0.25, set: ['🥲', '😅', '🙂'] } },
}

/** A rate realised by error diffusion: deterministic, starts at one half (a rate of 0.1 fires on the 5th, 15th …). */
export function quota(store, key, rate) {
  const acc = (store.get(key) ?? 0.5) + rate
  if (acc >= 1) { store.set(key, acc - 1); return true }
  store.set(key, acc)
  return false
}
/** The inverse of the standard normal (Acklam), for a lognormal from a roll in (0, 1). */
function probit(p) {
  const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924]
  const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857]
  const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878]
  const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742]
  const q = Math.min(0.999, Math.max(0.001, p))
  if (q < 0.02425) { const t = Math.sqrt(-2 * Math.log(q)); return (((((c[0] * t + c[1]) * t + c[2]) * t + c[3]) * t + c[4]) * t + c[5]) / ((((d[0] * t + d[1]) * t + d[2]) * t + d[3]) * t + 1) }
  if (q > 1 - 0.02425) { const t = Math.sqrt(-2 * Math.log(1 - q)); return -(((((c[0] * t + c[1]) * t + c[2]) * t + c[3]) * t + c[4]) * t + c[5]) / ((((d[0] * t + d[1]) * t + d[2]) * t + d[3]) * t + 1) }
  const t = q - 0.5, r = t * t
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * t / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
}
export const lognormal = (median, sigma, r) => median * Math.exp(sigma * probit(r))
const words = (t) => (t ?? '').trim().split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length
/** Minutes to type `t` at this person's speed. */
export const typeMin = (fp, t) => words(t) / fp.wpm
/**
 * When the reply arrives after the question (§6.3): think time (lognormal, the person's median and σ) × context
 * (a tap or a yes 0.5, a no or a deflection 1.8), plus typing time; a reply the existing `late` roll made late is
 * lognormal around 60 minutes. Whole minutes, never under the typing time, at least one.
 */
/** J439 (step 0, N18): how a dispreferred reply starts (a no, a put-off, a deflection), the same reading the gate makes, so a
 *  check-in note that opens with one (“no change really”, “meh”) takes the beat a no takes, like a typed no. */
export const NO_START = /^(idk|dunno|no idea|not sure|pass|skip|none|nope|no\b|nah|can.t think|cant think|don.t have|dont have|haven.t got|i am not sure|i could not|hard to|let me think|ask me later|not now|next q|meh|no clue|nothing|i will think|i cannot|i do not think|doesn.t|doesnt|not really|can.t\.|no\.)/i
export function latencyOf(fp, { text, kind, pref, dispref, late, r, rLate }) {
  const type = kind === 'typed' ? typeMin(fp, text) : 0
  // J438 (every seed, N18): a "no" or a put-off also takes a beat before it is sent (at least a minute more than a yes).
  const base = late ? lognormal(60, 0.8, rLate) : lognormal(fp.think[0], fp.think[1], r) * (pref ? 0.5 : dispref ? 1.8 : 1) + (dispref ? 1 : 0)
  // J438 (every seed, N16/N18): a quick tap lands in the same minute as the question (whole-minute stamps put every
  // fast tap at exactly one minute, so one delay held a third of all replies on most seeds).
  return Math.max(kind === 'tap' && !late ? 0 : 1, Math.ceil(type), Math.round(Math.max(late ? 15 : 0, base) + type))
}

/** The person's case and end punctuation on one bubble; `flip` breaks the profile once (autocorrect, a stray stop). */
export function styleLine(t, fp, { caps = false, stop = false } = {}) {
  let s = t
  if (fp.lower) s = caps ? s.charAt(0).toUpperCase() + s.slice(1) : s
  // J456 (N61): phones capitalise the first letter by default, so a careful typist's slip is a missing full stop, never a
  // lowercase start (“yes, now.” read as no keyboard makes it). Hana (no fixed stop) keeps the lowercase slip.
  else if (caps) s = fp.stop === true ? s.replace(/\.$/, '') : s.charAt(0).toLowerCase() + s.slice(1)
  if (fp.stop === true && stop) s = s.replace(/\.$/, '')
  else if (fp.stop === false) s = stop && /[a-z]$/i.test(s) && !/^(can|is|does|do|should|what|how|why|will) /i.test(s) ? `${s}.` : s.replace(/\.$/, '')
  return s
}
/** Sentences of a message, for bubbles (a person splitting a long message as they type it). */
export const sentencesOf = (t) => t.split(/(?<=[.!?])\s+(?=\S)/).map((x) => x.trim()).filter(Boolean)
/** Up to `n` bubbles from sentences, in order. */
export function chunks(sents, n) {
  if (sents.length <= n) return sents
  const out = []
  const per = sents.length / n
  for (let i = 0; i < n; i++) out.push(sents.slice(Math.round(i * per), Math.round((i + 1) * per)).join(' '))
  return out.filter(Boolean)
}
/** A slip of the thumb in a word of 4+ letters (two neighbours swapped), and the word as meant. */
export function slip(t, r) {
  const ws = [...t.matchAll(/[A-Za-z]{4,}/g)]
  if (!ws.length) return null
  const m = ws[Math.floor(r * ws.length) % ws.length]
  const w = m[0], i = 1 + Math.floor(r * 97) % (w.length - 2)
  const bad = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)
  if (bad === w) return null
  return { text: t.slice(0, m.index) + bad + t.slice(m.index + w.length), word: w.toLowerCase(), bad }
}
/** The fix in the person's style: "*quiet", Ken retypes the sentence, Arjun "i mean …". */
export function repairOf(style, fixed, word) {
  if (style === 'resend') return fixed
  if (style === 'imean') return `I mean ${word}.`
  return `*${word}`
}

/** "Like I said" only after it was said (§5.2 REPHRASE_NO_PRIOR). */
export const REPHRASE_NO_PRIOR = [[/ like I said I would\b/, ''], [/ like i said i would\b/, ''], [/,? like I said\b/i, ''], [/,? as I said\b/i, '']]

/* ---------- writing first (§6.6): only where the outcome is already decided ---------- */
/** "Not today": after a consent that went unanswered on a day the chapter was missed. */
export const CANT = {
  maya: ['cant tonight, wiped', 'still at my desk, skip', 'skipping tonight', 'too late now, tomorrow'],
  tomas: ['Not today.', 'Can’t now, in a call.', 'Tomorrow.', 'No time today.'],
  siti: ['kids still up, maybe later', 'not tonight, sorry', 'too much on', 'little one awake, cant'],
  lina: ['cant, on shift', 'too wrecked, skip', 'not this one', 'next time'],
  sofia: ['not today', 'skip', 'no time', 'later'],
  budi: ['cant rn', 'busy busy', 'skip today', 'nah not now'],
  grace: ['Not today.', 'Can’t manage it.', 'Too tired.', 'Maybe tomorrow.'],
  ken: ['Not this evening, I am afraid.', 'I will leave it for today.'],
  arjun: ['Skipping today, late deploy.', 'Not tonight.'],
  hana: ['Can’t tonight, sorry', 'Too late now, tomorrow?'],
}
/** A small update the day after a played chapter whose check-in went up. */
export const UPDATE = {
  maya: [{ a: 'slept before one lol', r: 'Earlier than usual, nice.' }, { a: 'actually slept ok last night', r: 'An ok night makes a difference.' }, { a: 'woke up before the alarm for once', r: 'Beating the alarm for once, nice.' }, { a: 'no laptop in bed last night', r: 'No laptop in bed, that’s a real change.' }, { a: 'less wired this morning', r: 'Less wired this morning, good to see.' }],
  tomas: [{ a: 'Jaw was looser today.', r: 'Good sign, a looser jaw.' }, { a: 'Left work on time.', r: 'On time, that’s no small thing.' }, { a: 'Quiet morning, for once.', r: 'A quiet morning for a change. Good.' }, { a: 'Slept through.', r: 'A full night’s sleep. Good.' }],
  siti: [{ a: 'kids went down easy last night', r: 'That makes a difference, an easy bedtime.' }, { a: 'slept a bit better', r: 'That helps, a bit better sleep.' }, { a: 'quieter head this morning', r: 'Good start to the day, a quieter head.' }, { a: 'had a calm breakfast for once', r: 'A calm breakfast for a change. Nice.' }],
  ken: [{ a: 'Walked to the river again this morning.', r: 'Down to the river again, that’s becoming a habit.' }, { a: 'I slept a little better, I think.', r: 'Worth noticing, a little better sleep.' }, { a: 'Had a chat with the neighbour over the fence.', r: 'That counts as company, a chat over the fence.' }, { a: 'Made soup and took some next door.', r: 'Lovely, soup for next door too.' }, { a: 'Went to the club today.', r: 'You made it to the club, good.' }],
  lina: [{ a: 'slept after nights for once', r: 'Sleep after nights for a change, good.' }, { a: 'blinds trick again, ok sleep', r: 'The blinds are doing their job, then.' }, { a: 'woke up less groggy', r: 'Less groggy, good sign.' }],
  arjun: [{ a: 'No three am wake-up last night.', r: 'No three o’clock wake-up, a good sign.' }, { a: 'Slept right through till the alarm.', r: 'Through to the alarm, a good night.' }, { a: 'Asleep before midnight two nights running.', r: 'Two nights running, that looks like a pattern starting.' }, { a: 'Phone stayed in the kitchen again.', r: 'That habit is sticking, the phone in the kitchen again.' }],
  sofia: [{ a: 'quiet morning', r: 'Good, a quiet start.' }, { a: 'slept fine', r: 'Good, that helps.' }],
  budi: [{ a: 'slept like six hours lol', r: 'Six hours, that’s real progress.' }, { a: 'woke up not panicking for once', r: 'Waking up calm for a change, nice.' }],
  grace: [{ a: 'Got up a bit earlier.', r: 'Up a bit earlier, that takes effort.' }, { a: 'Opened the curtains this morning.', r: 'Curtains open, good start.' }],
  hana: [{ a: 'Had breakfast with my flatmate :)', r: 'Nice, breakfast with your flatmate.' }, { a: 'Slept okay for once', r: 'An okay night, that helps.' }, { a: 'Someone from class messaged me', r: 'Nice, someone from class reaching out.' }, { a: 'Woke up feeling lighter', r: 'Good to hear, waking up lighter.' }],
}
/** A question of their own (answered by the coach's ANSWER_BACK bank in compose.mjs). */
export const ASKS_FIRST = {
  maya: ['can i do it on the sofa', 'does it matter if i fall asleep during it'],
  tomas: ['Can I do it at my desk?', 'Does it work with headphones?'],
  siti: ['can i do it while the kettle boils', 'is it ok if the kids are in the next room'],
  ken: ['Should I sit or lie down for it?', 'Can I listen in the garden?', 'Is it alright to do it twice in a day?'],
  lina: ['can i do it on the bus home', 'does it work in daylight'],
  arjun: ['Can I do it with earplugs in?', 'Does the time I do it matter much?'],
  sofia: ['can i mute the voice'],
  budi: ['can i speed it up', 'does it work with music on'],
  grace: ['Can I do it in bed?'],
  hana: ['Can I do it with the lights on?', 'Is it okay to do it in the library?'],
}
/** Budi tests the app (his profile: "tests everything; his first message is nonsense"). */
export const TEST = { budi: ['is this a bot', 'asdfgh', 'r u a real person'] }

/* ---------- Phase B ---------- */
/**
 * B1: which chip each person leans to, for the playbook's chip questions (weights; 1 when not listed). The existing chip
 * roll is mapped through these weights instead of picking uniformly. Read from each person's written story.
 */
export const CHIP_PREF = {
  maya: { Thoughts: 3, Body: 0.7, Screens: 2, Work: 2, Tea: 2, 'Open Aurelia': 0.2, 'Wash up': 0.5, Scrolling: 2, 'Late tasks': 2, Phone: 2, 'Check the time': 1.5, 'Try harder': 0.5 },
  tomas: { Jaw: 3, Shoulders: 2, Body: 2, Tea: 3, 'Wash up': 0.4, 'Dim lights': 0.4, 'Open Aurelia': 0.2, Work: 3, 'Late tasks': 2, Busy: 2, 'Tense up': 2, Movement: 2, 'Caffeine timing': 2 },
  siti: { Thoughts: 2, Family: 3, Both: 1.5, Tea: 2, 'Wash up': 1.5, 'Open Aurelia': 0.2, 'Check the time': 1.5, Busy: 2, Home: 2, Stomach: 2, Chest: 2 },
  ken: { Chest: 2, Shoulders: 1.5, Tea: 3, 'Dim lights': 2, 'Open Aurelia': 0.1, Thoughts: 1.5, Calm: 2, Normal: 2, Home: 2, 'Not sure': 2, 'Morning light': 2, Movement: 2 },
  lina: { Body: 2, Both: 2, 'Wash up': 3, 'Dim lights': 2, 'Open Aurelia': 0, Tea: 0.5, Work: 3, 'Late tasks': 2, 'Check the time': 2, Phone: 2, Busy: 2, Shoulders: 2 },
  arjun: { Thoughts: 2, Clock: 3, Screens: 3, 'Dim lights': 2, 'Open Aurelia': 0.2, Phone: 3, 'Check the time': 3, 'Caffeine timing': 3, Work: 2 },
  sofia: { Body: 1.5, Jaw: 2, 'Dim lights': 3, 'Open Aurelia': 0, Work: 3, Normal: 1.5, Busy: 2, Thoughts: 1.5 },
  budi: { Thoughts: 3, Phone: 3, Screens: 3, Work: 3, 'Open Aurelia': 0.5, Tea: 0.5, 'Late tasks': 2, Busy: 3, 'Try harder': 2 },
  grace: { Body: 2, Chest: 2, Tea: 2, 'Dim lights': 2, 'Open Aurelia': 0.1, Family: 1.5, Calm: 2, Normal: 2, 'Not sure': 2 },
  hana: { Thoughts: 2, Chest: 2, Family: 2, Screens: 2, Tea: 2, 'Open Aurelia': 0.3, Scrolling: 2, Phone: 2, Home: 2 },
}
/** Pick a chip with the existing roll `r` through the person's weights (B1). */
export function pickChip(opts, r, pref) {
  const w = opts.map((o) => (pref?.[o] ?? 1))
  const tot = w.reduce((a, b) => a + b, 0)
  if (!tot) return opts[Math.floor(r * opts.length)]
  let acc = 0
  for (let i = 0; i < opts.length; i++) { acc += w[i] / tot; if (r < acc) return opts[i] }
  return opts[opts.length - 1]
}
/** B2: a typed yes to the consent, at a rate per person, in their words (the play roll is unchanged). */
export const TYPED_YES = {
  maya: { rate: 0.5, lines: ['ok go', 'yeah ok', 'fine, go', 'ok doing it', 'go on then', 'sure', 'yep', 'ok now', 'k go', 'alright', 'doing it now', 'yeah go', 'go'] },
  tomas: { rate: 0.4, lines: ['Go.', 'Yes.', 'Ok, now.', 'Fine, start it.', 'Now.', 'Start.', 'Ok.'] },
  siti: { rate: 0.5, lines: ['ok now quick', 'yes now', 'ok go', 'yes before they wake', 'ok ok'] },
  ken: { rate: 0.85, lines: ['Yes, go on then.', 'Yes please.', 'Go ahead.', 'I am ready now.', 'Yes, let us do it.', 'Now is fine.', 'Yes, I have a moment.', 'Go on.', 'Yes.', 'Alright.', 'Please do.', 'Yes, now.'] },
  lina: { rate: 0.3, lines: ['ok', 'yep', 'go', 'ok quick', 'k', 'now'] },
  arjun: { rate: 0.5, lines: ['Yes, starting now.', 'Go.', 'Ok, lights off, go.', 'Yes.', 'Starting it.', 'Ok.', 'Sure.', 'Now is good.', 'Yep.'] },
  sofia: { rate: 0.1, lines: ['go', 'yes'] },
  budi: { rate: 0.6, lines: ['ok go', 'fine lol', 'yeah sure', 'k go', 'go', 'sure'] },
  grace: { rate: 0.3, lines: ['Okay.', 'Yes, okay.', 'I’ll try.'] },
  hana: { rate: 0.7, lines: ['Okay, now!', 'Yes please', 'Okay ready', 'Yes, lights off now', 'Ok go :)', 'Yes, now is good', 'Yes!', 'Okay', 'Sure :)', 'Yep', 'Now please'] },
}
/** B3: what "the last time it got on top of you" was like, as a memory (not a mood), by how things are going. */
export const FEEL_MEMORY = {
  maya: { pos: ['sunday, couldnt stop replaying a meeting', 'last week, lay there rewriting an email in my head'], neu: ['tuesday, awake till two going over the launch', 'most nights tbh, the laptop comes to bed with me'], neg: ['last night. kept checking slack at one', 'yesterday, the review, round and round'] },
  tomas: { pos: ['Last month, quarter close. Teeth clenched all day.', 'Friday. Missed a target, jaw tight on the drive.'], neu: ['Monday, four calls back to back, jaw like iron.', 'Most afternoons around four, the inbox gets to me.'], neg: ['Yesterday. Lost a client at five.', 'Today, actually. Still in it.'] },
  siti: { pos: ['the week the boiler broke, doing sums all night', 'sunday, school trip money, couldnt sleep'], neu: ['last night, little one coughing and me doing bills in my head', 'wednesday, the bank letter, heart racing'], neg: ['tonight, bills again', 'yesterday, the school called and i panicked'] },
  ken: { pos: ['Her birthday last month. I did not know what to do with the day.', 'A Sunday in spring. The house felt very still.'], neu: ['Most evenings after the news. The quiet gets in.', 'Last Tuesday, sorting her letters. I had to stop.'], neg: ['Yesterday. I sat in the car outside the shop and could not go in.', 'This week, all of it. The days run together.'] },
  lina: { pos: ['after the last run of nights, wired till noon', 'last week, slept two hours then shift'], neu: ['yesterday after nights, lay there with my heart going', 'post nights, always the same'], neg: ['today. home at nine, still awake', 'last night shift, couldnt come down after'] },
  arjun: { pos: ['Last Thursday. Awake at three thinking about a deploy.', 'Two weeks ago, three am, checking dashboards.'], neu: ['Most nights around three. Wide awake, mind on work.', 'Monday. Woke at three, gave up at five.'], neg: ['Last night. Three am again, phone in hand.', 'This week, every night at three.'] },
  sofia: { pos: ['parents evening, ears ringing after', 'friday, too much noise'], neu: ['tuesday, after year nine', 'most days at four'], neg: ['today', 'this week, every day'] },
  budi: { pos: ['pitch day, heart going like crazy lol', 'last month, the round nearly fell over'], neu: ['yesterday, investor call, couldnt sit still after', 'most nights tbh, numbers in my head'], neg: ['right now honestly', 'last night, runway maths at three'] },
  grace: { pos: ['A few weeks ago. I couldn’t get out of bed.', 'Last month, a whole weekend in the dark.'], neu: ['Most mornings. It’s hard to start.', 'Sunday. Didn’t open the curtains.'], neg: ['Today.', 'All this week.'] },
  hana: { pos: ['My first week here, I cried in the library toilets', 'Last weekend, everyone went out and I stayed in'], neu: ['Sunday evening, nobody in the kitchen, felt so far from home', 'Most nights after the library, the walk home alone'], neg: ['Tonight, honestly', 'Yesterday, saw the group photos and stayed in my room'] },
}
/** B4: what a person says when they feel like talking. Each thread is up to four exchanges: the coach's open question
 * (q), their answer in their own words (a), and the coach's reflection (r, in the coach's words, written to what they
 * said). `back` marks an answer that asks the coach something; its `r` answers it first. Used in order, never twice. */
export const TALK = {
  maya: [
    [{ q: 'How was work today?', a: 'long. the launch moved again', r: 'Moved again. That keeps the pressure hanging.' }, { q: 'Does it follow you home, or stay at the office?', a: 'follows me. laptop on the sofa till eleven', r: 'Laptop on the sofa till eleven, so work never really stops.' }, { q: 'What would a good evening look like this week?', a: 'laptop shut by ten i guess. and actually eating dinner', r: 'Laptop shut by ten and a proper dinner. That’s a clear picture.' }],
    [{ q: 'What’s on your mind tonight?', a: 'the review tomorrow tbh', r: 'The review tomorrow.' }, { q: 'What part of it worries you most?', a: 'that ill freeze when they ask about the delays', r: 'Freezing when the delays come up.' }],
    [{ q: 'How are the nights this week?', a: 'bit better. asleep before one twice', r: 'Before one, twice. That’s a shift.' }, { q: 'What was different on those nights?', a: 'didnt look at slack after dinner', r: 'No Slack after dinner. Worth noticing.' }, { q: 'Could that be a habit for a week?', a: 'maybe. my manager pings late though', r: 'Late pings from your manager make it harder. A muted evening is still yours to try.' }],
    [{ q: 'How’s the week going?', a: 'honestly a lot. three deadlines on friday', r: 'Three deadlines on Friday.' }, { q: 'How are you holding up with it?', a: 'coffee and spite lol', r: 'Coffee and spite. Running on fumes, then.' }],
    [{ q: 'Anything good happen today?', a: 'my sister called. we laughed a lot', r: 'A call with your sister and a lot of laughing.' }, { q: 'Do you two talk often?', a: 'not enough. shes in another city', r: 'Another city, so the calls count.' }],
    [{ q: 'What does winding down look like for you at the moment?', a: 'scrolling in bed mostly. i know', r: 'Mostly scrolling in bed.' }, { q: 'What do you think you’d swap it for, if anything?', a: 'a book maybe. i used to read a lot', r: 'A book, like you used to.' }],
    [{ q: 'How did today feel, all in all?', a: 'busy morning, dead afternoon, wired now', r: 'Busy, then flat, and wired now.' }, { q: 'Is the wired part in your body or your head?', a: 'head. it just keeps listing stuff', r: 'A head that keeps listing things.' }],
    [{ q: 'What’s been the hardest bit of this week?', a: 'feeling behind on everything', r: 'Behind on everything.' }, { q: 'Is there one thing that would make it feel lighter?', a: 'finishing the spec. then i can breathe', r: 'Finishing the spec, then breathing room.' }],
  ],
  tomas: [
    [{ q: 'How was the day?', a: 'Long. Forecast meeting ran over.', r: 'A forecast meeting that ran over.' }, { q: 'Did you get a break after it?', a: 'No. Straight into the next call.', r: 'Straight into the next one, no break.' }],
    [{ q: 'Busy afternoon?', a: 'Three calls back to back.', r: 'Three calls back to back.' }, { q: 'Any gap between them?', a: 'No. Ate a sandwich on mute.', r: 'A sandwich on mute. No gap at all.' }],
    [{ q: 'How’s the quarter looking?', a: 'Tight. Two deals left to close.', r: 'Two deals left, and tight.' }, { q: 'What would make this week easier?', a: 'One of them signing early.', r: 'One signing early would take the edge off.' }],
    [{ q: 'How did you sleep?', a: 'Woke at five. Inbox in my head.', r: 'Five o’clock with the inbox already in your head.' }, { q: 'What did you do when you woke?', a: 'Checked the phone. Mistake.', r: 'The phone at five. You know that one.' }],
    [{ q: 'Anything good today?', a: 'Closed one. Small one, but still.', r: 'A small one closed. Still counts.' }],
    [{ q: 'How’s home this week?', a: 'Fine. Wife says I am calmer.', r: 'Your wife noticing you’re calmer.' }, { q: 'Do you notice you’re calmer too?', a: 'Somewhat. Less snapping.', r: 'Less snapping. That’s real.' }],
  ],
  siti: [
    [{ q: 'How’s the evening going?', a: 'kids finally down, kitchen a mess', r: 'Kids down, kitchen a mess.' }, { q: 'Is the mess waiting for you?', a: 'it can wait. i need five minutes', r: 'Five minutes first, then.' }],
    [{ q: 'What’s on your mind tonight?', a: 'money again. car needs fixing', r: 'Money, and the car.' }, { q: 'Is that something you can do anything about tonight?', a: 'no. tomorrow i call the garage', r: 'Garage tomorrow. Tonight it can sit.' }],
    [{ q: 'How was work?', a: 'busy, end of month stuff', r: 'End of month at work.' }, { q: 'And at home?', a: 'husband did dinner so thats something', r: 'Good, one less thing with dinner sorted.' }],
    [{ q: 'How are the kids?', a: 'the big one has a test friday, nervous', r: 'A test Friday, and nerves.' }],
  ],
  ken: [
    [{ q: 'How has your day been?', a: 'Quiet. I went to the post office and back.', r: 'The post office and back.' }, { q: 'Did you see anyone on the way?', a: 'The postman, briefly. We talked about the weather.', r: 'A chat about the weather with the postman. Short, and it counts.' }, { q: 'What’s the evening looking like?', a: 'The radio, I expect. Then bed.', r: 'The radio, then bed. A gentle end.' }],
    [{ q: 'What did you get up to this morning?', a: 'I worked in the garden for an hour.', r: 'An hour in the garden.' }, { q: 'What needed doing out there?', a: 'The roses. She always did the pruning.', r: 'The roses she always pruned.' }, { q: 'How was it, doing them yourself?', a: 'Strange at first. Then quite peaceful.', r: 'Strange, then peaceful.' }],
    [{ q: 'How are you feeling this evening?', a: 'A little low. The evenings are the hard part.', r: 'The evenings being the hard part.' }, { q: 'What makes the evenings harder than the rest of the day?', a: 'We used to have supper and do the crossword together.', r: 'Supper and the crossword together. The evenings carry that.' }],
    [{ q: 'Have you spoken to anyone today?', a: 'My son rang at lunch. Only for a minute.', r: 'A minute with your son at lunch.' }, { q: 'How did that feel?', a: 'Nice to hear his voice. He sounded tired.', r: 'His voice, even tired, was good to hear.' }],
    [{ q: 'How did you sleep last night?', a: 'Not badly. I woke at four, as I do.', r: 'Four o’clock, as usual.' }, { q: 'What do you do when you wake at four?', a: 'Lie there and listen to the birds start.', r: 'Listening to the birds start. There are worse ways to wait.' }],
    [{ q: 'Anything you’re looking forward to this week?', a: 'The club on Thursday, if I can face it.', r: 'The club on Thursday, if you can face it.' }, { q: 'What would make it easier to go?', a: 'If Brian is there. He always saves me a seat.', r: 'Brian saving you a seat. That makes a difference.' }],
    [{ q: 'What’s been on your mind today?', a: 'The house. Whether I should move somewhere smaller.', r: 'Whether to move somewhere smaller.' }, { q: 'What pulls you each way?', a: 'Our things are here. But the stairs, and the quiet.', r: 'Your things are there, and so are the stairs and the quiet. Both pull.' }],
    [{ q: 'How was the walk today?', a: 'Windy. I went the long way round by the church.', r: 'The long way round by the church, in the wind.' }, { q: 'Do you have a favourite route?', a: 'Along the river. We used to walk it on Sundays.', r: 'Along the river, your Sunday walk.' }],
    [{ q: 'How are the evenings this week?', a: 'A touch better. I have been reading again.', r: 'Reading again. That’s a change.' }, { q: 'What are you reading?', a: 'A history of the railways. Very slow going.', r: 'Railway history, slowly. Fine company.' }],
    [{ q: 'How are you today, honestly?', a: 'Honestly, tired of my own company.', r: 'Tired of your own company.' }, { q: 'Who would you like to see more of?', a: 'My daughter. But she has her own life.', r: 'Your daughter, and knowing she has her own life.' }],
    [{ q: 'What did you have for dinner?', a: 'An egg on toast. I could not be bothered.', r: 'Egg on toast, and not much appetite for more.' }, { q: 'Do you cook much for yourself?', a: 'I used to. It feels silly for one.', r: 'Cooking for one feeling silly.' }],
    [{ q: 'How did you spend the afternoon?', a: 'Sorting old photographs. Some made me laugh.', r: 'Old photographs, and some made you laugh.' }],
  ],
  lina: [
    [{ q: 'How was the shift?', a: 'busy. two admissions at four', r: 'Two admissions at four.' }, { q: 'Wired or wiped right now?', a: 'both somehow', r: 'Both at once.' }],
    [{ q: 'How are you doing after the run of nights?', a: 'zombie mode', r: 'Zombie mode.' }, { q: 'What gets you down fastest after a shift?', a: 'shower then blinds. if i dont scroll', r: 'Shower, blinds, no scrolling.' }],
    [{ q: 'What’s the rota like this week?', a: 'three nights then off', r: 'Three nights, then off.' }],
  ],
  arjun: [
    [{ q: 'How was the night?', a: 'Woke at three, back by four. Better than usual.', r: 'Back asleep by four. Better than usual.' }, { q: 'What did you do while awake?', a: 'Nothing. Didn’t check the phone, just lay there.', r: 'No phone, just lying there. That’s the bit that matters.' }],
    [{ q: 'How’s work this week?', a: 'Release on Thursday. Lots of late reviews.', r: 'Release Thursday, and late reviews.' }, { q: 'Do the reviews run into your evening?', a: 'Usually till ten. Then I can’t switch off.', r: 'Reviews till ten, then no off switch.' }],
    [{ q: 'Anything different in the data this week?', a: 'Resting pulse a bit lower. Could be noise.', r: 'A little lower, maybe noise. Worth watching, not chasing.' }, { q: 'What do you make of it?', a: 'Probably the cooler room. Or less coffee.', r: 'The cooler room or less coffee. Either is worth keeping.' }],
    [{ q: 'How are you feeling going into tonight?', a: 'Tired, which is good for once.', r: 'Tired in the useful way.' }],
    [{ q: 'What time did you get to bed last night?', a: 'Half eleven. Earlier than I planned, actually.', r: 'Half eleven, earlier than planned.' }, { q: 'What made it easier?', a: 'Stopped coding at nine. Felt odd.', r: 'Stopping at nine, even if it felt odd.' }],
    [{ q: 'How was the weekend?', a: 'Hiked on Saturday. Slept like a log.', r: 'A hike and a deep night after it.' }],
  ],
  sofia: [
    [{ q: 'Long day?', a: 'yes. loud', r: 'Loud.' }],
    [{ q: 'How was school?', a: 'fine. tired of talking', r: 'Tired of talking.' }],
  ],
  budi: [
    [{ q: 'How’s the day going?', a: 'chaos lol. two calls moved', r: 'Two calls moved. Chaos.' }, { q: 'How are you sleeping with it?', a: 'like four hours. brain wont stop', r: 'Four hours and a brain that won’t stop.' }],
    [{ q: 'What’s on your mind?', a: 'runway. always runway', r: 'Runway, always.' }, { q: 'Anything you can park until tomorrow?', a: 'the hiring stuff i guess', r: 'The hiring can wait till tomorrow.' }],
  ],
  grace: [
    [{ q: 'How are you today?', a: 'Tired. Got up at eleven.', r: 'Up at eleven, and tired.' }],
    [{ q: 'How has the day been?', a: 'Quiet. Sat in the garden for a bit.', r: 'A bit of time in the garden.' }],
  ],
  hana: [
    [{ q: 'How was your day?', a: 'Okay! Seminar was good, I actually spoke up', r: 'You spoke up in the seminar.' }, { q: 'How did that feel?', a: 'Scary but nice. Someone nodded haha', r: 'Scary, and someone nodded. That’s a good one.' }],
    [{ q: 'What’s the evening been like?', a: 'Quiet. Cooked rice, called nobody', r: 'Rice, and nobody to call tonight.' }, { q: 'Who would you have liked to call?', a: 'My best friend back home but she’s asleep', r: 'Your best friend, asleep on the other side of the world.' }],
    [{ q: 'How are things with your flatmates?', a: 'Better I think. One of them asked how my day was', r: 'One of them asking about your day.' }, { q: 'Do you think you’ll get to know them more?', a: 'Maybe. Is it weird to invite them for dinner?', back: true, r: 'Not weird at all. Dinner is a good way in.' }],
    [{ q: 'How’s the course going?', a: 'Hard. Everyone seems ahead of me', r: 'Everyone seeming ahead of you.' }, { q: 'Is that what they say, or how it feels?', a: 'How it feels mostly. Nobody said anything', r: 'How it feels, more than anything said.' }],
    [{ q: 'Anything you’re looking forward to?', a: 'Mum’s visiting next month!!', r: 'Your mum visiting next month.' }, { q: 'What will you show her first?', a: 'The little bakery by the station', r: 'The bakery by the station. Good choice.' }],
    [{ q: 'How are you sleeping?', a: 'Late, always on my phone till one', r: 'Phone till one.' }, { q: 'What are you usually doing on it?', a: 'Watching stuff from home. Makes me miss it', r: 'Watching home and missing it.' }],
    [{ q: 'How did the week go?', a: 'Better than last. Went to a club meeting', r: 'A club meeting. That’s a step.' }],
    [{ q: 'How are you tonight?', a: 'A bit lonely but okay', r: 'A bit lonely, and okay.' }],
  ],
}
