// Iteration 5th (J431): a way back after missed days, pre-registered in ../prereg/J431-iteration5.md (J431.json).
// After two missed days in a row the coach sends no second reminder: one warm, non-guilting line that refers to where
// the person left off, no question, and one tap to the shortest version of the chapter (WAY_MIN minutes, or the
// chapter's own length if shorter). Our rules read it through the existing play rule only, on that day: no question
// before it (the −0.10 per unanswered question does not apply) and a length within the person's maxMin (the −0.12 does
// not apply). Every other term and the roll are the engine's own. Wired through the hook points in ../hooks/ (the frozen
// engine file is untouched). Display text never feeds a rule.
export const WAY_MIN = 3
export const FROM_ATTEMPT = 2
const UNANSWERED = 0.1
const TOO_LONG = 0.12

/* ---------- the coach's words (natural-conversation skill: C3, C7, C11; no question, no guilt, length said once) ---------- */
// {short} "3 minutes", {adj} "3-minute", {done} / {Done} how many chapters they had played ("four", "Four").
export const WAY_BACK = {
  started: [
    { t: 'Picking up where you left off, with a short one: {short}.', tone: 'any' },
    { shorter: true, t: 'Same place as before, just shorter. {short}.', tone: 'short' },
    { t: '{Done} in, and the next one is only {short}. One tap and it starts.', tone: 'any' },
    { t: 'No catching up to do. The next one is {short}.', tone: 'short' },
    { shorter: true, t: 'We can carry on from where you were. I’ve made the next one {short}, whenever suits.', tone: 'warm' },
    { shorter: true, t: 'Where you left off, only shorter: {short}.', tone: 'short' },
    { t: 'You’d got {done} done. The next is a short one, {short}, ready when you are.', tone: 'warm' },
    { t: 'Nothing to make up. Carry on with a {adj} one whenever.', tone: 'any' },
    { shorter: true, t: 'Back to where you were, with {short} this time.', tone: 'short' },
    { shorter: true, t: 'It picks up right where you were, and it’s {short} now.', tone: 'any' },
    { t: 'No need to start over. {Done} done, and the next is {short}.', tone: 'warm' },
    { t: 'Still here, from where you left off. {short}, one tap.', tone: 'short' },
    { t: 'Carry on from where you were. {short}, whenever.', tone: 'short' },
  ],
  first: [
    { t: 'The first one is ready whenever you are, and it’s only {short}.', tone: 'any' },
    { t: 'First one, {short}. One tap.', tone: 'short' },
    { shorter: true, t: 'No rush to begin. I’ve made the first one {short}.', tone: 'warm' },
    { t: 'Whenever you’d like to start, the first is {short}.', tone: 'any' },
    { t: 'A {adj} start, whenever suits.', tone: 'short' },
    { t: 'Starting small is fine. The first one is just {short}.', tone: 'warm' },
    { t: 'Ready when you are: the first one, {short}.', tone: 'any' },
    { t: 'Just {short} to begin with.', tone: 'short' },
  ],
}
// A line that says the chapter was made shorter is only said when it was (`shorter`); fixed banks, so the least-used
// memory of the coach's picks carries across chapters.
const SAME = { started: WAY_BACK.started.filter((x) => !x.shorter), first: WAY_BACK.first.filter((x) => !x.shorter) }
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const inWords = (n) => WORDS[n] ?? String(n)
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

/**
 * The hooks one arm installs (globalThis.__SIM_HOOKS__). `wayback`: the change. `plant`: the power check's planted
 * effect at the same moment (+r to the third day's play chance, nothing else). `size`: an array the base arm fills with
 * the mechanism's own size on every third-day attempt (what the way back would lift), without changing anything.
 */
export function hooks({ wayback = false, plant = 0, size = null } = {}) {
  return {
    start: ({ P }) => ({
      attempt({ i, p, pi, ep, clash, minutes, unansweredBefore, r2, clamp }) {
        if (i < FROM_ATTEMPT) return null
        const way = Math.min(minutes, WAY_MIN)
        const lift = r2(UNANSWERED * unansweredBefore + (minutes > P.maxMin ? TOO_LONG : 0) - (way > P.maxMin ? TOO_LONG : 0))
        if (size) size.push(lift)
        if (plant) return { p: r2(clamp(pi + plant, 0.05, 0.97)), mark: { planted: plant } }
        if (!wayback) return null
        // p is the chapter's chance after its terms and the 0.05–0.97 clamp; it never sits at the floor here (the lowest
        // base play, 0.7, minus every penalty is above 0.05), so adding the two terms back is exact.
        if (p <= 0.05) throw new Error(`way back: play chance at the floor for ${P.id}`)
        const pw = r2(clamp(r2(p + lift) + 0.05 - (clash ? 0.1 : 0) + ep, 0.05, 0.97))
        return { p: pw, mark: { wayBack: { minutes: way, from: minutes, lift, was: pi } } }
      },
      end({ rec, say1, CO, NX, chapters }) {
        if (!wayback) return
        const k = rec.play.attempts.findIndex((x) => x.wayBack)
        if (k < 0) return
        const at = rec.play.attempts[k]
        const wb = at.wayBack
        const done = chapters.slice(0, -1).filter((x) => x.play.ok).length
        const vals = { short: `${wb.minutes} minutes`, adj: `${wb.minutes}-minute`, done: inWords(done), Done: cap(inWords(done)) }
        const bank = (wb.minutes < wb.from ? WAY_BACK : SAME)[done ? 'started' : 'first']
        const r = rec.reminders[k - 1]
        if (!r) throw new Error(`way back: no reminder slot on day ${at.day} for ${rec.n}`)
        const m = /\s*\((?:sent at [\d:]+, )?day \d+\)$/.exec(r.text)
        const body = NX ? say1(bank, rec.n + k, vals) : CO.fill(bank[0].t, vals)
        r.text = `${body}${m ? m[0] : ''}`
        r.kind = 'wayback'
        r.minutes = wb.minutes
        const played = rec.play.ok && k === rec.play.attempts.length - 1
        if (wb.minutes < wb.from) rec.play.built = [wb.from, wb.minutes]
        // The chapter last offered is the way-back version, played or not: its card says that length (J431 check, 19 Dec
        // 2026: the first run kept the old length on a way back that was not played; display only, no number moved).
        rec.play.minutes = wb.minutes
        if (rec.label) rec.label = rec.label.replace(/\b\d+ min\b/, `${wb.minutes} min`)
        rec.play.rule = `${rec.play.rule}; Iteration 5th, a way back on day ${at.day}: no question before it${wb.lift ? ` and ${wb.minutes} minutes` : ''}, so the chance that day is ${at.p} (it would have been ${wb.was})`
        rec.wayBack = { day: at.day, minutes: wb.minutes, from: wb.from, played, lift: wb.lift, p: at.p, was: wb.was }
      },
    }),
  }
}
