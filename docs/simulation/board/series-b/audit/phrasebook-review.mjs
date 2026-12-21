// The phrasebook review (J435): every template the phone showed before this request (phrasebook-before.json, extracted
// from the committed files on 2026-12-20) and every template it shows now (phrasebook-extract.json), each with a verdict
// and its reason, read by a person line by line. This file holds the review's decisions; it writes phrasebook.json (the
// gate's input: N31 and the coverage test) and phrasebook.md (the same, to read).
//
//   node docs/simulation/board/series-b/audit/phrasebook.mjs            (first: what the phone shows now)
//   node docs/simulation/board/series-b/audit/phrasebook-review.mjs     writes phrasebook.json and phrasebook.md
//
// Verdicts: keep (reads like a person texting; said now, or unchanged in the banks), rewrite (the line was changed: why,
// and what replaced it), delete (the line is gone and nothing says it instead). The reason for a kept line names the
// bank it comes from and the rule it meets; the reason for a rewrite names what was wrong with it, as a reader would say.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as CO from '../iteration1/coach.mjs'
import { META } from '../iteration1/reflect.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const before = JSON.parse(readFileSync(resolve(here, 'phrasebook-before.json'), 'utf8'))
const now0 = JSON.parse(readFileSync(resolve(here, 'phrasebook-extract.json'), 'utf8'))
// J436: every practice's plain label (CO.PLAIN_NAME), whether or not this run's cards show it, is a line to review: the
// phone may show any of them. Its example is the catalogue name it stands for (admin only).
const nameSeen = new Map(now0.filter((e) => e.side === 'name').map((e) => [e.key, e]))
const now = [...now0.filter((e) => e.side !== 'name'), ...Object.entries(CO.PLAIN_NAME).map(([id, l]) => ({ side: 'name', key: l, n: nameSeen.get(l)?.n ?? 0, people: nameSeen.get(l)?.people ?? 0, ex: `${id}` }))]
const SRC = ['iteration1/coach.mjs', 'iteration1/reflect.mjs', 'iteration1/compose.mjs', 'iteration1/simulate.mjs', 'iteration1/natural.mjs', 'iteration1/voices.mjs', 'iteration1/lengths.mjs', 'iteration3/voices3.mjs', 'iteration5/wayback.mjs', 'iteration6/lifeview.mjs']
  .map((f) => readFileSync(resolve(root, 'docs/simulation/board/series-b', f), 'utf8')).join('\n')

/* ---------- which bank a coach sentence comes from (for the reason of a kept line) ---------- */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const variants = (t) => { const m = /\[\[(.*?)\|\|(.*?)\]\]/.exec(t); return m ? [...variants(t.replace(m[0], m[1])), ...variants(t.replace(m[0], m[2]))] : [t] }
const sentRe = (t) => t.split(/(?<=[.?!:])\s+/).filter((x) => x.replace(/\{\w+\}/g, '').replace(/[^a-z]/gi, '').length >= 3).map((x) => new RegExp(`^${esc(x).replace(/\\\{\w+\\\}/g, '(.+?)')}$`, 'i'))
const BANKS = []
const addBank = (name, why, items) => { for (const x of items) for (const v of variants(typeof x === 'string' ? x : x.t)) BANKS.push({ name, why, res: sentRe(v) }) }
const WHY = {
  CHECKIN: 'the check-in asks one plain thing, how they feel (C4); the before/now format is the caption over the chips',
  CHECKIN_LATE: 'near sleep the check-in is short and lets them go (J435)',
  AFTER_CHECKIN: 'how they feel is answered warmly and briefly, by what they tapped: easier, the same, still low or lower (C1, C8, J435)',
  AFTER_LATE: 'near sleep: their answer said back in a few words, then rest (J435)',
  CLOSE: 'a short close after their own words, near sleep (J435)',
  CHIP_ECHO: 'a chip said back in a word or two, then on (C1)', SHORT_ECHO: 'a short typed answer said back (C1)', DEFLECTED: 'a non-answer met with nothing to fix (C1)',
  CONSENT_Q: 'one plain offer of the chapter (T3), its length said once', CONSENT_S: 'the chapter is there, no pressure (T3, C6)', FIRST_CONSENT_Q: 'the first offer, plainly', FIRST_CONSENT_S: 'the first offer, plainly',
  EITHER_WAY: 'the chapter is there whether or not they answer (T6)', PREVIEW: 'what the chapter is about, said once when it is offered (C9)', FRAME: 'what the chapter is like, said as a description, not an order (C6, J435)',
  CHANGE: 'the change sheet, offered plainly with the option to keep it', NOTHING: '“Nothing” met as good news (C5)', STAGE: 'the plan’s stage, in a plain sentence', REVISIT: 'a repeat said once, plainly',
  INSIGHT_INTRO: 'a card introduced in a few plain words', WEEK_INTRO: 'a card introduced in a few plain words', RANK_INTRO: 'a card introduced in a few plain words', HOLD: 'after a hard evening the card waits for the morning, nothing to act on (C8)',
  OK_GOOD: 'the brain’s “already ok” as a statement', OK_SAID: 'the brain’s “already ok” after they said so (C6)', OK_NEUTRAL: 'the brain’s “already ok”, without presupposing (C6)',
  EVENT_PLAN: 'a told event changes the plan, said plainly', EVENT_GOOD: 'a good event: no pressure', CANT_BACK: 'a “can’t tonight” met without pressure', CALLBACK: 'one remembered thing said back (C2)',
  OPENER: 'chapter 1 opens with what they said in onboarding (C1, C2)', FIRST_Q: 'the first question, optional, in their terms', CHIP_Q: 'a question each chip answers (C5)', TYPED_Q: 'a question asked plainly', MISSING_Q: 'the data ask, plainly',
  REMIND: 'a reminder that sounds like a person, by the time of day (C11)', ANSWER_BACK: 'their question answered first, in one thought (T5)', TEST_BACK: 'answers “is this a bot” honestly (NN2)', CHIP_SAY: 'an action or state said back in words (J435)',
}
for (const [k, v] of Object.entries(CO)) {
  if (!WHY[k]) continue
  if (Array.isArray(v)) addBank(k, WHY[k], k === 'ANSWER_BACK' ? v.map((x) => x[1]) : v)
  else if (v && typeof v === 'object') for (const b of Object.values(v)) if (Array.isArray(b)) addBank(k, WHY[k], b); else if (typeof b === 'string') addBank(k, WHY[k], [b])
}
addBank('reflect.mjs', 'their own words said back, with a short human reaction where it carries feeling (C1)', Object.values(META).map((m) => m.r))
// A match counts when most of the sentence is the bank's own words (a slot may not carry the sentence).
const fits = (re, s) => { const m = re.exec(s); if (!m) return false; const slot = m.slice(1).reduce((n, g) => n + (g?.length ?? 0), 0); return (s.length - slot) / s.length >= 0.6 }
const bankOf = (s) => BANKS.find((b) => b.res.some((re) => fits(re, s)))

/* ---------- the reviewed rewrites and deletes: what was wrong, as a reader would say it ---------- */
const GONE = [
  [/against before|next to before|versus|set against|set next to|before to now|state moved|^before,? and now|^now,? (against|next to)|before you go:|in your own time:|how would you put now|how do you find yourself|^how now|how.s that, before/i, 'rewrite', 'check-in: “against before”, “next to before”, “versus” are not how anyone texts (the product owner’s screenshot); now a plain “How do you feel now?” (CHECKIN, CHECKIN_LATE)'],
  [/^(unchanged|same|fine|no change|okay|noted|sorry|up a notch|good shift|some movement|moved the right way|level with before|that still counts as doing it|held steady, then|a notch easier|lighter, then|a bit lower|a dip, then|worse than before|same as before|a step up from before|easier than before|a little easier than before|much the same as before|about where you started|neither better nor worse this time|not every one moves things|that happens|that.s fine|that.s alright|lower this time|not every one lands|down a little|a little lower than before|lower than before|lower than when you started)\.?$/i, 'rewrite', 'a feeling answered with a bare verdict (“Unchanged. Okay.”, “Same. Fine.”) reads cold; now a warm short line by band, with a still-low and a near-sleep version (AFTER_CHECKIN, AFTER_LATE)'],
  [/^let the|^let whatever|steady; you don.t have to be|^parked\.?$|^unsolved things can wait|whatever isn.t solved|a slow out-breath is a brake|^slow out-breath\.?$|^nothing to get right\.?$|^take a moment\.?$/i, 'rewrite', 'an order for the body (“Let the mattress and pillow hold you”) sent hours before the chapter plays; now a description of what it is like, and dropped next to a preview (FRAME, J435)'],
  [/^\{when\} (is about|starts|pairs|turns|settles|looks|moves|carries|is a version|the slow)|^\{when\} you lead|body side of settling|fixes the routine|^this one is for the morning after|^this one is about drawing a line for|^change often comes slowly|^no need for anything|^this one takes it into|^last one \{when\}|^this one looks back|^this one is yours to lead|^you set the pace in this one;|^this time you lead the settling|^this one comes a little earlier, to soften|^this one is for restless|^\{when\} it can sit|^doing it most days|clock face down|no time checks/i, 'rewrite', 'a preview said as “Today/Tonight is about …” for a chapter that may be played the next day, and stilted phrases (“the body side of settling”, “settles your routine in”); now “This one is about …” (PREVIEW)'],
  [/will keep\.?$|will wait\.?$|^go\??$|^go for|^now for|is set\.$|^\{when\}.s n-minute \{noun\}\??\.?$|^start\??$|^now\?$|ready when you are\.?$|^up for it now|whenever\.?$|it.s ready\.?$|^\{when\}.s n-minute \{noun\}, whenever you like|^\{when\}.s n-minute \{noun\} is waiting|\{said\} whenever you are|^\{said\} when you are|^\{said\} now\?|^\{said\} \{when\}/i, 'rewrite', 'a clipped or stilted offer (“Go?”, “Now for …?”, “… will keep”); now one plain offer (CONSENT_Q, CONSENT_S)'],
  [/lighter one, n minutes/i, 'rewrite', 'broken grammar mid-sentence (“tonight’s lighter one, 3 minutes now?”); now “tonight’s lighter 3-minute one”'],
  [/^now:$|^making it a habit\.?$|^on your own\.?$|^first part:|^steadier\.?$|^from \{when\},? (the focus|you do|you lead|we work)|^from \{when\} it.s about/i, 'rewrite', 'a stage said as a label with a colon (“Now: making it a habit.”) or tied to a day; now a plain sentence (STAGE)'],
  [/^one small change\?|^or keep it:|^a boundary\?|^lighter version\?|^keep it, or one change|^keep one from here|^what helped you most so far\.?$|^one change to test\?|^keep the one that fits from here/i, 'rewrite', 'the change sheet offered in clipped fragments (“One small change? Or keep it:”); now one plain line'],
  [/^noticed this|^this, from your data|^your data says|^the week:|^week so far|^last seven days|^your days so far|^how often you.ve shown up/i, 'rewrite', 'a card introduced in a clipped label (“This, from your data:”); now a few plain words'],
  [/^familiar one\.?$|^same again\.?$|^a repeat\.?$/i, 'rewrite', 'a repeat said in a clipped label; now a short sentence (REVISIT)'],
  [/^\{said\}\.$|^“\{said\}”\.$/, 'rewrite', 'a chip or short answer echoed as a bare word with a full stop reads like a note-taker; now “{chip}, okay.”, “{chip}, then.” or a line in words (CHIP_ECHO, CHIP_SAY)'],
  [/^for when you.ve rested|^later, when rested|^when you.ve rested|^no need to look now\.?$|\{said\} to act on/i, 'rewrite', '“For when you’ve rested” sent at 07:12 the next morning; now a line that fits whenever it is read (HOLD)'],
  [/plan carries on\.?$|^steady week in your data|^good to hear you feel \{said\}|^too few readings/i, 'rewrite', 'clipped (“Plan carries on.”); now a full sentence (OK_*)'],
  [/^it.ll keep\.?$|^another time\.?$|^sure\.$|^fine\. it.ll keep|^no problem\. it.ll keep|chapter is here if you want it, and fine to leave/i, 'rewrite', '“It’ll keep” said of a chapter is stilted; now “It’s there when you want it” and the like'],
  [/^fair\.?$|^restless, and you test everything\.$/i, 'rewrite', 'Budi’s opener in four clipped sentences; now three'],
  [/^(not at all|not weird at all|yes|either is fine|good question|sure, skipping|you can|whatever lets you settle|whatever is comfortable|falling asleep partway is fine|the quiet part often feels long at first|darker helps, but daylight is fine|just listening is enough|it.s yours even with noise|try it without first|the next can be shorter|not the speed|there.s no wrong way to do it|it.ll be here later|fewer words is an option|yes, though it has its own sound)/i, 'rewrite', 'an answer to their question in two clipped sentences (“Not at all. Falling asleep partway is fine.”); now one thought (ANSWER_BACK)'],
  [/^\{gist\} still|^\{gist\}:|^the \{gist\}:|^all through|^good, \{gist\}|short one\.?$|^kept short again|^\{gist\}: short one again|^\{gist\}: how/i, 'rewrite', 'a life-event line in clipped fragments (“The tax returns: short one again.”); now a plain sentence (lifeview.mjs)'],
  [/^n minutes\. whenever\.?$|^still here\.?$|^later is fine\.?$|^quiet one, whenever\.?$|^here \{when\}, whenever\.?$/i, 'rewrite', 'a reminder clipped to a fragment (“Still here.”); now a short full line (REMIND)'],
]
const GONE_PERSON = [
  [/^(yes,? a bit|yes a little|yes a bit|yeah a bit|yes,? better|yes|yeah|yeah ok|no|nope|nope :\(|nah|not really|no,? not today|not today)\.?$|^a little low\. sunday evenings are hard|^we used to have a roast|^slept through till the alarm again/i, 'rewrite', 'J452 (N57, N59): a check-in note shaped as yes or no under “how are you feeling?”, Ken’s “Sunday evenings” typed on a Monday and Arjun’s “again” with no earlier night; now notes that say how they feel, at the same index with the same sentiment'],
  [/^\{before\} → \{now\}$/, 'rewrite', 'notation (“low → low”), not something a person types; the check-in is now shown as what they tapped: Before Low · Now Low (pills, toThread.ts `answer`)'],
  [/ \+ |^(softer bed|steadier pulse|fewer words, slower voice|warmer, lower voice|clearer voice|longer exhale|slower music)/i, 'rewrite', 'a change-sheet pick typed as a “+” list or “label: value” in the person’s bubble; now the tapped picks as pills'],
]
/**
 * J436 (the fourth full read, Iterations 4th to 6th and three other seeds): lines the read rewrote. A line kept before and
 * no longer on the phone is matched here by its example sentence; the reason says what a reader found wrong.
 */
const UPDATE_ECHO = ['Before one.', 'An ok night, actually.', 'Up before the alarm, for once.', 'No laptop in bed.', 'That’s the one.', 'Less wired this morning.', 'Looser jaw today.', 'Out on time.', 'A quiet morning.', 'Slept through.', 'Kids down easy.', 'A bit better sleep.', 'A quieter head.', 'A calm breakfast.', 'The river again this morning.', 'Slept a little better.', 'A chat over the fence with your neighbour.', 'Soup, and some taken next door.', 'The club after all.', 'Slept after nights.', 'The blinds again.', 'Less groggy.', 'No three o’clock wake-up.', 'Through to the alarm again.', 'Before midnight, two nights running.', 'Phone in the kitchen again.', 'Quiet morning.', 'Six hours.', 'Progress.', 'No panic on waking, for once.', 'Up a bit earlier.', 'Curtains open this morning.', 'Breakfast with your flatmate.', 'An okay night.', 'Someone from class messaged you.', 'Waking up lighter.', 'The jaw again.']
const GONE_J436 = [
  [/^(where do you hold it most|where does it sit in your body|where do you feel it\??$|where do you feel it now|body or thoughts, where does it sit|more the clock, or tomorrow|what eats into it most|(are you thinking about )?one rough (night|day), or the bigger picture|when it flares( up)?, what (usually )?happens first|which could shift a little|today: busy, normal or calm|which is easiest to keep|what do you notice first|(how would you like it from here: )?fewer prompts, same as now|how would you like it from here|where else does it help|your own cue, in a word or two|your own phrase for it|have you got a phrase of your own for it|some people keep a short phrase for it|when the day winds you up, does it sit)/i, 'rewrite', 'J436: a question built on a bare “it” or a clipped fragment, with nothing saying what it is about (N35: “Where do you hold it most?” when nobody had said what “it” was); now each question names it (“Where do you hold the tension most?”, “Is it more the clock, or tomorrow’s worries?”)'],
  [/^(same practice as last time|same one again|we’re staying with this one a little longer|a familiar one\b|you know this one already|same ground again|the same one again|back to a practice you’ve done before|nothing new (tonight|today|this|after|\{when\})|a repeat of last time)/i, 'rewrite', 'J436: a line about the chapter with no subject, glued after the person’s words, read as being about them (“A head that keeps listing things. A repeat of last time.”, N37); and “the same practice” was untrue the day after “we’ll switch the approach” (N50); now “We’re staying on this part of the plan a little longer.” and the like (REVISIT)'],
  [/^(glad you feel ok|good to hear you feel ok|not enough readings to compare yet|too few readings to compare yet)/i, 'rewrite', 'J436: “Good to hear you feel ok” right after a bare “ok” to a card read as a misread, and “not enough readings to compare” after twenty check-ins as nonsense (N42); now “Your last check-in was a good one, so the plan stays as it is.” (OK_*)'],
  [/^this one is (about the morning after|for the morning after)/i, 'rewrite', 'J436: “the morning after” said the evening before has no referent (after what?); now “This one is about looking back on a rough night, calmly.” (PREVIEW 045)'],
  [/^your habit stage so far/i, 'rewrite', 'J436: “habit stage” is the plan’s internal stage name; now “How the last few have gone, from your own check-ins:”'],
  [/change sheet/i, 'rewrite', 'J436: “the change sheet” is product jargon a person never sees named; now ““Fewer words” is one of the changes you can pick.”'],
  [/quiet place to land|^which cue would you use\?$|^what cue would tell you it.s time to stop|^once you.re back to normal, what cue|^heavier with the clock dragging|^sunday evenings being hard|^sundays carry that|^what makes sundays harder|^a roast and the crossword together|^through to the alarm again/i, 'rewrite', 'J452 (the before-9th list): therapy-speak (“a quiet place to land”), an abrupt cue ask after a one-word answer (“Loud. Which cue would you use?”), a weekday that was not today (“Sunday evenings” on a Monday), “again” with no earlier night, and three first drafts rewritten in the read (“time to stop”, “back to normal”, “Heavier with the clock dragging”); now need- and day-fitted lines'],
  [/^dinner done by him/i, 'rewrite', 'J440 (the 7th’s read): “Dinner done by him. Something.” is stilted, their words turned into a clipped note; now “Good, one less thing with dinner sorted.” (natural.mjs TALK)'],
]
const whyGone436 = (e) => {
  if (e.side === 'coach' && UPDATE_ECHO.includes(e.ex)) return { verdict: 'rewrite', why: 'J436: news the person wrote first answered with only their own words said back (N49: “slept before one lol” → “Before one. Nice.”); now a short reaction that adds something (“Before one is earlier than usual. Nice.”, natural.mjs UPDATE)' }
  if (e.side === 'coach') for (const [re, verdict, why] of GONE_J436) if (re.test(e.ex ?? e.key)) return { verdict, why }
  if (e.side === 'person' && /^(jaw, as always|went to the club after all)$/.test(e.key)) return { verdict: 'rewrite', why: e.key.startsWith('jaw') ? 'J436: Tomás said “Jaw, as always.” to “Where do you feel it now?”, and the next question asked where he feels it again (N45); now the talk asks about a break' : 'J436: “after all” presupposes a doubt Ken never told the coach; now “Went to the club today.”' }
  return null
}
/** Lines reviewed one by one where no pattern above says it (key → verdict, reason). */
const ONE = {
  'Your pace now.': ['rewrite', 'clipped; now “Your own pace from here.” (FRAME 077)'],
  '{Said} first, then the practice.': ['rewrite', '“the practice” sounds like the catalogue talking; now “Tea first, then this one.” (PREVIEW 040)'],
  'And now, compared with before?': ['keep', 'plain; dropped when the check-in bank was rewritten as a whole (not banned)'],
  'How did that one leave you, compared with before?': ['keep', 'plain; dropped when the check-in bank was rewritten as a whole (not banned)'],
  'How do you feel now, compared with when you began?': ['keep', 'plain; dropped when the check-in bank was rewritten as a whole (not banned)'],
  'Now it’s done, how are you compared with before?': ['delete', 'reads rushed (no comma after “you”); the bank has “Now that it’s done, how do you feel, compared with before?”'],
  'Before you {said}:': ['rewrite', '“Before you go: how are you now, against before?”: “against before” (the product owner’s screenshot); now CHECKIN_LATE lines'],
  'How would you like to lead your own settling:': ['rewrite', '“lead your own settling” is nobody’s English; now “How would you like it from here: …”'],
  'Same cue most days is enough.': ['rewrite', 'clipped; now “The same cue most days is enough.”, and only after a cue was named (C6)'],
  'This one is about a boundary of your own.': ['rewrite', '“a boundary of your own” is vague; now “a phrase of your own to close the day”'],
  'The loudest thought, as a label?': ['rewrite', 'clipped; now “If the loudest thought had a name, what would it be?”'],
  'This one is about the same time, most days.': ['rewrite', 'clipped; now “This one is about a steady time, most days.” or “… around the same time most days.”'],
  'If it flares, keep things quiet and slow until it passes.': ['rewrite', 'an order sent before the chapter; now “keeping things slow and quiet helps it pass” (a tip, not an order)'],
  'If you wake, keep it dim and quiet until sleepiness comes back.': ['rewrite', 'an order sent before the chapter; now “keeping it dim and quiet helps sleepiness come back”'],
  'It’s {said}.': ['rewrite', 'part of the clipped offer “Tonight’s 5-minute wind-down? It’s ready.”; now one plain offer'],
  'Noted, as you say.': ['rewrite', '“Noted” is a stock acknowledgement (N4’s class); now “Worth seeing if it holds.”'],
  'Some {said}.': ['rewrite', '“Some movement.” is a bare verdict on a feeling; now AFTER_CHECKIN'],
  'The television on without really watching it.': ['rewrite', 'a bare phrase said back reads as a parrot; now “The television on, but not really watching. Company, more than anything.”'],
  '{Said} again.': ['rewrite', '“Same again.” is clipped; now “The same one again.” (REVISIT)'],
  'Pager week, so patchy sleep.': ['rewrite', 'clipped parrot; now “A pager week, so sleep will be patchy. Fair enough.”'],
  'how did it go?': ['rewrite', 'the second half of “The quarter-end close: how did it go?”, a clipped label; now “So, how did the quarter-end close go?” (lifeview.mjs)'],
  'how did it {said}?': ['rewrite', 'the second half of a clipped “{event}: how did it go?”; now “So, how did {event} go?” (lifeview.mjs)'],
  'First one:': ['rewrite', 'a clipped label (“First one: tonight’s 3-minute wind-down.”); now “The first one is short: …”'],
  'The {gist} still.': ['rewrite', 'a life-event line in a fragment (“The quarter-end close still. Short one.”); now “… is still going, so a short one.”'],
}
const whyGone = (e) => {
  if (e.side === 'coach' && ONE[e.key]) return { verdict: ONE[e.key][0], why: ONE[e.key][1] }
  const rules = e.side === 'person' ? GONE_PERSON : GONE
  for (const [re, verdict, why] of rules) if (re.test(e.key)) return { verdict, why }
  return null
}

/* ---------- build ---------- */
const nowKeys = new Set(now.map((e) => `${e.side}\u0000${e.key}`))
const inSource = (ex) => ex && ex.length > 3 && SRC.includes(ex.replace(/^\W+|[.?!:]+$/g, '').slice(0, 60))
const entries = []
const unexplained = []
// The ledger as committed: a template on the phone that it does not hold yet is "unreviewed" (the coverage check fails)
// until a person has read it in phrasebook.md and re-runs this with --accept-new, which records it as kept.
const PB_FILE = resolve(here, 'phrasebook.json')
const prev = (() => { try { return new Map(JSON.parse(readFileSync(PB_FILE, 'utf8')).entries.map((x) => [`${x.side}\u0000${x.key}`, x])) } catch { return new Map() } })()
const accept = process.argv.includes('--accept-new') || !prev.size
const added = []
for (const e of now) {
  const old = prev.get(`${e.side}\u0000${e.key}`)
  if (old && !(accept && old.verdict === 'unreviewed')) { entries.push({ ...old, n: e.n, people: e.people, example: e.ex }); continue }
  if (!accept) { entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: 'unreviewed', why: 'new on the phone: read it, then re-run with --accept-new', example: e.ex }); added.push(e); continue }
  added.push(e)
  const b = e.side === 'coach' ? bankOf(e.ex) : null
  const why = e.side === 'name' ? `the plain label the phone shows for catalogue practice ${e.ex} (J436 decision: never the catalogue name on the phone; the catalogue name stays in the admin detail)` : e.side === 'person' ? (e.key.startsWith('[tap]') ? 'a tap in a widget, shown as pills on their side (J435)' : 'the person’s own words from their bank, rendered with their texting fingerprint (§4); neutral, no product words (NN5)')
    : e.side === 'reminder' ? 'a reminder that sounds like a person, by the time of day (C11)' : e.side === 'card' ? (/\{practice\}/.test(e.key) ? 'a card line about the person’s own check-ins, honest about how much it can say (J436, N41): “What has helped most so far” only on a gain over 2+ check-ins' : 'a card title or line in plain words') : b ? `${b.name}: ${b.why}` : 'a playbook or brain line in plain words, read in full (C6, C12)'
  entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: 'keep', why, example: e.ex })
}
/* J438: lines replaced in this read (the gate on every seed, and the product owner's spot once more). A line said by none
 * of the runs now and found here is a rewrite: it may not return (N31). */
const R438 = 'J438: their words made the subject of a full clause before the reaction reads stilted (“Before one is earlier than usual. Nice.”); a person reacts first or keeps their words a fragment (N52)'
const REWRITE_438 = {
  'Before one is earlier than usual. Nice.': `${R438}: now “Earlier than usual, nice.”`, 'Before one is earlier than usual.': `${R438}: now “Earlier than usual, nice.”`,
  'Short again while the {gist} lasts.': 'J438: “while the tax returns lasts” broke agreement; now “Short again while {gist} is on.”',
  'A looser jaw is a good sign.': `${R438}: now “Good sign, a looser jaw.”`, 'Leaving on time is no small thing.': `${R438}: now “On time, that’s no small thing.”`,
  'An easy bedtime for the kids makes a difference.': `${R438}: now “That makes a difference, an easy bedtime.”`, 'A bit better sleep helps.': `${R438}: now “That helps, a bit better sleep.”`,
  'A quieter head is a good start to the day.': `${R438}: now “Good start to the day, a quieter head.”`, 'A little better sleep is worth noticing.': `${R438}: now “Worth noticing, a little better sleep.”`,
  'A chat over the fence counts as company.': `${R438}: now “That counts as company, a chat over the fence.”`, 'Making soup for next door as well is kind.': `${R438}: now “Lovely, soup for next door too.”`,
  'Less groggy is a good sign.': `${R438}: now “Less groggy, good sign.”`, 'Two nights before midnight looks like a pattern starting.': `${R438}: now “Two nights running, that looks like a pattern starting.”`,
  'Keeping the phone in the kitchen seems to be sticking.': `${R438}: now “That habit is sticking, the phone in the kitchen again.”`, 'Six hours is real progress.': `${R438}: now “Six hours, that’s real progress.”`,
  'Curtains open is a good start.': `${R438}: now “Curtains open, good start.”`, 'Breakfast with your flatmate sounds nice.': `${R438}: now “Nice, breakfast with your flatmate.”`,
  'An okay night helps.': `${R438}: now “An okay night, that helps.”`, 'Someone from class reaching out is nice.': `${R438}: now “Nice, someone from class reaching out.”`,
  'Waking up lighter is good to hear.': `${R438}: now “Good to hear, waking up lighter.”`, 'First thing in your head is good.': `${R438}: now “That works, the first thing in your head.”`,
  'Made up on the spot still counts.': `${R438}: now “That still counts, even made up on the spot.”`, 'The evenings are the hardest part.': `${R438}: now “So the evenings are still the hardest.”`,
  'Better? One of them asked how my day was': 'J438: a “Better?” with a question mark read as a question the coach never answered (on 19 of 20 seeds); now “Better I think. …”',
  'later ok': 'J438: “later ok” to a cue question read as a cue (“later”) by a reader; the put-off is now “not now ok”',
  'Glad you feel ok.': 'J438: the brain’s mixed already-ok kept “Glad you feel ok.” (reviewed rewrite in J436) on other seeds; now OK_MIXED without it',
  'Short again while {gist} lasts.': 'J438: “while the tax returns lasts” broke agreement; now “Short again while {gist} is on.”',
  'Keeping it short while {gist} lasts.': 'J438: the same agreement; now “Keeping it short while {gist} is going on.”',
  'Last one went well. Same plan.': 'J438: two sentences where one does (it pushed offers past three sentences); now “Last one went well, so same plan.”',
}
/* J439 (step 0, the read of 5th attempt 2): lines replaced; a line said by none of the runs now may not return (N31). */
const R439 = 'J439: “After a rough day, what do you do now?” presumed today was rough (Tomás, back from a client trip, “Away for a client.”); now asked of any such day'
const REWRITE_439 = {
  'After a rough day, what do you do now?': `${R439}: “After a rough day, what do you tend to do?”`,
  'After a short night, what do you do now?': `${R439}: “After a short night, what do you tend to do?”`,
  'After a rough day, what do you usually do now?': `${R439}: “What do you usually do after a rough day?”`,
  'After a short night, what do you usually do now?': `${R439}: “What do you usually do after a short night?”`,
  'This one tries a different approach, same length.': 'J439: “same length” was not true when the plan’s next chapter is lighter or longer; now “This one tries a different approach.”',
  'A different approach this time, same length.': 'J439: “same length” was not always true; now “A different approach this time.”',
  'A different approach this time, {said} length.': 'J439: “same length” was not always true; now “A different approach this time.”',
  'We’re trying a different approach with this one, same length.': 'J439: “same length” was not always true; now “We’re trying a different approach with this one.”',
}
const r438 = (e) => REWRITE_438[e.key] ?? REWRITE_438[(e.example ?? e.ex ?? '').trim()] ?? REWRITE_439[e.key] ?? null
const beforeKeys = new Set(before.map((e) => `${e.side}\u0000${e.key}`))
for (const e of before) {
  if (nowKeys.has(`${e.side}\u0000${e.key}`)) continue
  const old = prev.get(`${e.side}\u0000${e.key}`)
  // J436: a line kept before and no longer said is reviewed again against what this read rewrote.
  if (old) { const g = old.verdict === 'keep' ? whyGone436({ ...old, ex: old.example }) : null; entries.push(g ? { ...old, verdict: g.verdict, why: g.why } : old); continue }
  // Still a sentence the current banks can say: kept (not banned), only not said in this run.
  const still = e.side !== 'person' && !ONE[e.key] && bankOf(e.ex)
  if (still) { entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: 'keep', why: `${still.name}: still in the bank, reviewed; not said in this run`, example: e.ex }); continue }
  const g = whyGone(e)
  if (g) { entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: g.verdict, why: g.why, example: e.ex }); continue }
  // A reflection rewritten with a reaction (checked before the source search: its old words are still inside the new one).
  const refl0 = e.side === 'coach' ? Object.values(META).find((m) => m.r.startsWith(e.ex.replace(/[.]$/, '')) && m.r !== e.ex) : null
  if (refl0) { entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: 'rewrite', why: `a bare phrase said back reads as a parrot; now with a short human reaction: “${refl0.r}” (reflect.mjs)`, example: e.ex }); continue }
  if (e.side === 'person' || inSource(e.ex)) { entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: 'keep', why: e.side === 'person' ? 'the person’s own words (a slip of the thumb or a split that falls elsewhere now): kept, not said in this run' : 'unchanged in the banks; not said in this run (the bubble it sat in changed)', example: e.ex }); continue }
  // A reflection rewritten with a reaction: its old first sentence is no longer said on its own.
  const refl = Object.values(META).find((m) => m.r.startsWith(e.ex.replace(/[.]$/, '')))
  if (refl) { entries.push({ side: e.side, key: e.key, n: e.n, people: e.people, verdict: 'rewrite', why: `a bare phrase said back reads as a parrot; now with a short human reaction: “${refl.r}” (reflect.mjs)`, example: e.ex }); continue }
  unexplained.push(e)
}
// J436: every entry the ledger held stays in it (J435 rebuilt it from the lines before and now only, so a line added in
// J435 and gone since would have left the ledger and could have come back unread).
for (const [k, old] of prev) {
  if (nowKeys.has(k) || beforeKeys.has(k)) continue
  const g = old.verdict === 'keep' ? whyGone436({ ...old, ex: old.example }) : null
  const w = old.verdict === 'keep' && !g ? r438(old) : null
  entries.push(g ? { ...old, verdict: g.verdict, why: g.why } : w ? { ...old, verdict: 'rewrite', why: w } : old)
}
// J438: a line still in the ledger from before J435 and replaced now is a rewrite too.
for (const e of entries) if (e.verdict === 'keep' && !nowKeys.has(`${e.side}\u0000${e.key}`) && r438(e)) { e.why = r438(e); e.verdict = 'rewrite' }
if (unexplained.length) {
  console.error(`${unexplained.length} templates gone without a reviewed reason:`)
  for (const e of unexplained) console.error(`  ${e.side} | ${e.n} | ${e.key} | ${e.ex}`)
  process.exit(1)
}
entries.sort((a, b) => a.side.localeCompare(b.side) || (a.verdict === 'keep' ? 1 : 0) - (b.verdict === 'keep' ? 1 : 0) || b.n - a.n || a.key.localeCompare(b.key))
const count = (f) => entries.filter(f).length
const summary = { templates: entries.length, unreviewed: count((e) => e.verdict === 'unreviewed'), now: now.length, before: before.length, keep: count((e) => e.verdict === 'keep'), rewrite: count((e) => e.verdict === 'rewrite'), delete: count((e) => e.verdict === 'delete') }
writeFileSync(resolve(here, 'phrasebook.json'), `${JSON.stringify({ reviewed: '2026-12-20', by: 'J435 review, line by line (the natural-conversation skill §6 step 0); J436 read of Iterations 4th to 6th and three other seeds, every new line read before it was accepted', summary, entries }, null, 1)}\n`)
const md = [
  '# Phrasebook: every line on the Simulation Board’s phone, reviewed',
  '',
  'Generated by `phrasebook-review.mjs` from `phrasebook-before.json` (what the phone showed before J435) and',
  '`phrasebook-extract.json` (what it shows now). Every template the coach or a person says, in Iterations 1st to 6th, with',
  'how often it is said, to how many people, the verdict and the reason. All simulated; the people are fictional.',
  '',
  `**${summary.templates} templates reviewed**: ${summary.before} before, ${summary.now} now; **${summary.keep} keep, ${summary.rewrite} rewritten, ${summary.delete} deleted**. A rewritten or deleted line may not return: the gate's N31 fails on it, and \`phrasebook.test.ts\` fails when a template on the phone is not reviewed here.`,
  '',
  'The learning-variant files (`seriesB-iteration{1,3,4}-variant.json`) carry no conversation text (their chapters are stripped to rolls and outcomes), so every line a person can read is in the six iteration files.',
  '',
  ...['rewrite', 'delete', 'keep'].flatMap((v) => {
    const xs = entries.filter((e) => e.verdict === v)
    if (!xs.length) return []
    return [`## ${v === 'keep' ? 'Kept' : v === 'rewrite' ? 'Rewritten (may not return)' : 'Deleted (may not return)'} · ${xs.length}`, '', '| Side | Template | Said | People | Why |', '| --- | --- | ---: | ---: | --- |',
      ...xs.map((e) => `| ${e.side} | ${e.key.replace(/\|/g, '\\|')} | ${e.n} | ${e.people} | ${e.why.replace(/\|/g, '\\|')} |`), '']
  }),
].join('\n')
writeFileSync(resolve(here, 'phrasebook.md'), md)
console.log('phrasebook:', JSON.stringify(summary), added.length ? `; ${added.length} new on the phone${accept ? ' (accepted after reading)' : ' (UNREVIEWED: read them, then --accept-new)'}` : '')
for (const e of added.slice(0, 400)) console.log(`  new ${e.side} | ${e.n} | ${e.key}`)
