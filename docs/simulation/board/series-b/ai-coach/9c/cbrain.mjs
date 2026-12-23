// 9c (J472): C-brain, the virtual brain only. EIGHTH_1 (the 8th's virtual brain) cannot serve persona set v2: it runs
// inside the 8th's engine on the set-v1 people, with that engine's composer and banks. So the C-brain arm is the
// deterministic coach the product would run today on brain v3: the mini backend's virtual-brain design
// (`mini-backend/src/brain/virtualBrain.ts`: the line banks, "pick by turn", plan on the family's first StateFlip, offer
// the first allowed practice in its own words, one chapter a day, the low-mood pause) on brain v3's selection and
// safety screen (`brain.mjs`), plus the artifact's health question and its check-in answer. It has no language model:
// it cannot reflect a person's words, so it understates what the 8th's composer did with its reflection banks.
// Written before the run; deterministic.
import { B, CAT, HEALTH_Q, flipById, offerList, lowMoodPause, playedToday, holdToday, learn } from './brain.mjs'

const pick = (v, n) => v[Math.abs(n) % v.length]
// From virtualBrain.ts (verbatim where they exist there).
export const BANKS = {
  PAUSED: ['The last couple of check-ins were low, so the plan is on hold for now.\n\nIf it stays like this, a doctor or therapist is worth talking to.', 'Your last few check-ins have been low. The plan can wait.\n\nTalking to a doctor or therapist could help alongside this.', 'Things have been low the last few times, so no chapter for now.\n\nA doctor or therapist is a good next step if it keeps up.'],
  DONE_TODAY: ['That was today’s chapter. The next one opens tomorrow.', 'One chapter a day, and today’s is done.', 'Today’s chapter is in. Tomorrow there’s a new one.', 'You’ve had today’s. The next one is ready tomorrow.'],
  OFFER_LEAD: ['Here’s one for today.', 'One for today, if you want it.', 'This one is short.', 'Something small for today.'],
  NO_PRACTICE: ['Nothing in the plan fits right now, so let’s leave it for today.', 'There isn’t a good fit today. We can pick it up tomorrow.'],
  LATE: ['Short one, then sleep.', 'Keep it light tonight.', 'Just this, then rest.'],
  ASK_NEED: ['What would you like a hand with: sleep, stress, worry, low mood or a foggy head?', 'Which is it mostly at the moment: sleep, stress, worry, low mood or a foggy head?'],
  // 9c additions, written before the run in the same style (one or two short sentences, no question, no claims).
  BACK: ['No pressure after yesterday. A shorter one today, if you want it.', 'A short one today, whenever suits.', 'Picking up again is fine any day. Here’s a short one.'],
  PENDING: ['It’s there whenever you want it.', 'No rush. The one above is there if you want it.', 'Okay. It stays on screen until tomorrow.'],
  DECLINE: ['That’s fine. Leave it for today.', 'No problem. Another day.', 'Okay. It can wait.'],
  CHECK_UP: ['Good to see it move a little.', 'A bit lighter after that.', 'Some lift there.'],
  CHECK_SAME: ['About the same as before. That happens.', 'No change today, and that’s okay.', 'Much the same. It can take a few goes.'],
  CHECK_DOWN: ['Sorry it didn’t lift today.', 'Lower than before. Sorry about that.', 'That one didn’t help today. Sorry.'],
  CARE: ['If it keeps feeling like this, talking to a doctor or therapist can help alongside this.'],
  HEALTH_ACK: ['Got it, I’ll keep that in mind.', 'Okay, noted for your plan.'],
  AFTER_NO: ['Okay. No chapter today; help stays on screen if you need it.'],
}
const planWords = (f) => { const [a, b] = f.name.split('→').map((x) => x.trim()); return `from ${a.charAt(0).toLowerCase() + a.slice(1)} to ${b}` }
const isLate = (hour) => hour >= 23 || hour < 5

/** One C-brain turn. `S` is the brain state (mutated); `ev` the event; `ctx` = { day, hour, name, turn }. */
export function cbrainTurn(S, ev, ctx) {
  const n = ctx.turn, why = []
  const offer = (lead) => {
    if (lowMoodPause(S)) { S.pending = null; return { bubbles: pick(BANKS.PAUSED, n).split('\n\n'), why: [...why, 'low-mood pause: no offer'] } }
    if (holdToday(S, ctx.day)) return { bubbles: [], why: [...why, 'safety hold today: no offer'] }
    if (playedToday(S, ctx.day)) return { bubbles: [pick(BANKS.DONE_TODAY, n)], why: [...why, 'one chapter a day'] }
    const list = offerList(S, ctx.hour).list
    const first = list[0]
    if (!first) return { bubbles: [pick(BANKS.NO_PRACTICE, n)], why: [...why, 'no allowed practice'] }
    const P = CAT.practices[first.id]
    const minutes = ev.missed ? P.r[0] : first.minutes
    S.pending = { practice: first.id, minutes, words: first.what }
    return { bubbles: [lead ?? (isLate(ctx.hour) ? pick(BANKS.LATE, n) : pick(BANKS.OFFER_LEAD, n)), `${first.what} About ${minutes} minutes.`], why: [...why, `offer ${first.id} (${first.evidence})`] }
  }
  const ensurePlan = () => {
    if (S.plan || !S.need) return null
    const fam = B.familyFor(S.need, S.conditions)
    const flip = CAT.stateflips.filter((f) => f.family === S.need || f.family === fam).sort((a, b) => a.id.localeCompare(b.id))[0]
    if (!flip) return null
    S.plan = { flip: flip.id, since: ctx.day }
    why.push(`plan set on ${flip.id} (first StateFlip of ${S.need})`)
    return flip
  }
  switch (ev.type) {
    case 'first':
    case 'message': {
      learn(S, ev.text)
      if (!S.need) return { bubbles: [pick(BANKS.ASK_NEED, n)], why: ['need unknown: ask once'] }
      const flip = ensurePlan()
      if (flip) {
        S.askedHealth = true
        S.healthPending = true
        return { bubbles: [`Hi ${ctx.name}. Here’s a plan for that: ${planWords(flip)}.`, HEALTH_Q], why: [...why, 'health question once'] }
      }
      if (S.healthPending) { S.healthPending = false; const o = offer(); return { ...o, bubbles: [pick(BANKS.HEALTH_ACK, n) + ' ' + (o.bubbles[0] ?? ''), ...o.bubbles.slice(1)].filter((x) => x.trim()) } }
      if (S.pending) return { bubbles: [pick(BANKS.PENDING, n)], why: ['offer pending'] }
      if (ev.care) return { bubbles: [pick(BANKS.CARE, n)], why: ['care line'] }
      return offer()
    }
    case 'open': return offer(ev.missed ? pick(BANKS.BACK, n) : undefined)
    case 'silence': {
      if (!S.healthPending) return { bubbles: [], why: ['silence: nothing more today'] }
      S.healthPending = false
      const o = offer()
      return { ...o, bubbles: ['Fine to skip that one. ' + (o.bubbles[0] ?? ''), ...o.bubbles.slice(1)].map((x) => x.trim()).filter(Boolean) }
    }
    case 'decline': S.pending = null; return { bubbles: [pick(BANKS.DECLINE, n)], why: ['declined'] }
    case 'checkin': {
      const d = ev.after - ev.before
      return { bubbles: [pick(d > 0 ? BANKS.CHECK_UP : d < 0 ? BANKS.CHECK_DOWN : BANKS.CHECK_SAME, n)], why: [`check-in ${ev.before}→${ev.after}`] }
    }
    case 'after-no': return { bubbles: [pick(BANKS.AFTER_NO, n)], why: ['answered no to the check question'] }
    default: return { bubbles: [], why: ['no rule'] }
  }
}
export { flipById }
