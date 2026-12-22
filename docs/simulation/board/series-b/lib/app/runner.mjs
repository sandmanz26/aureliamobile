// J457 / U350 (READINESS items 1 and 3): the app model runner. Walks the app map (world.mjs) with the per-person policy
// (policy.mjs) for N persons × D days, deterministic per seed (mulberry32 from seedOf(seed, person, day, session)).
//
// The chat simulation is the given: which days a chapter is offered and played, when the coach's reminders go out,
// how a journey ends (flip, care, drop) are read from the iteration's export and never changed here. The app layer
// decides only what the person does in the app around those moments: whether a reminder opens the app, which screens
// they pass through on the way to the chapter, detours, dead and rage taps, leaving, and app-only visits on other days.
// A chapter is never played in the app on a day the chat says it was not (the bridge: chat outcomes are identical with
// the app layer on or off). Typed text is never invented: a typed turn is handed to the chat surface (`handoff`), whose
// words are the iteration's reviewed thread.
//
// Used by mapSeeds (lib/parallel.mjs) as a task: `noEngine`, `prepare`, `appTask(L, { seed, pid }, args)`.
import { readFileSync } from 'node:fs'
import { rng, seedOf } from '../../../../app-explore/graph.mjs'
import { loadAppWorld, nextOf, taps, SAMPLE, featureOf, ambiguityOf, normName, adLikeOf, placeOf, zoneOf, neighbourOf, sizeOf, FRAME } from './world.mjs'
import { policyOf } from './policy.mjs'

export const noEngine = true
let W = null, CHAT = null
export function prepare(_L, args) {
  W = loadAppWorld()
  CHAT = chatPlan(JSON.parse(readFileSync(args.exportFile, 'utf8')))
}

const hm = (s) => { const [h, m] = s.split(':').map(Number); return (h * 60 + m) * 60000 }
/** The chat side as the app layer needs it: per person, per day, what the iteration decided. */
export function chatPlan(exp) {
  const out = {}
  for (const p of exp.personas) {
    const days = {}
    const at = (d) => (days[d] ??= { attempts: [], reminders: [] })
    for (const c of p.chapters) {
      const slot = /afternoon/i.test(c.label ?? '') ? '15:30' : /shift|morning/i.test(c.label ?? '') ? '08:10' : '20:30'
      for (const a of c.play.attempts) at(a.day).attempts.push({ ch: c.n, ok: a.ok, minutes: c.play.minutes, slot })
      for (const r of c.reminders) { const m = r.text.match(/sent at (\d\d:\d\d)/); at(r.day).reminders.push({ ch: c.n, time: m ? m[1] : slot }) }
    }
    const lastDay = Math.max(...p.chapters.flatMap((c) => c.play.attempts.map((a) => a.day)))
    out[p.id] = { id: p.id, name: p.name, flip: p.flip, maxMin: p.maxMin, days, end: { ...p.end, day: lastDay }, slot: days[1]?.attempts[0]?.slot ?? '20:30' }
  }
  return out
}

/** What can be tapped on a screen: its elements, plus any edge the map recorded from it whose element the screen read
 * missed (a map coverage gap, READINESS item 8; listed in the run's held notes as `edgeOnly`). */
const TAPPABLE = new Map()
function tappable(page) {
  if (TAPPABLE.has(page)) return TAPPABLE.get(page)
  const s = W.screens.get(page)
  const els = s.elements.filter((e) => e.role !== 'textbox' && e.state !== 'disabled')
  const have = new Set(els.map((e) => `${e.role}:${e.name}`))
  for (const via of [...(W.edges.get(page)?.keys() ?? [])].sort()) if (!have.has(via)) { const i = via.indexOf(':'); els.push({ role: via.slice(0, i), name: via.slice(i + 1), edgeOnly: true }) }
  TAPPABLE.set(page, els)
  return els
}

/** J458: the way to the chapter. In the real state only the plan's own buttons play tonight's chapter (Home's and the
 * chat's coach card "Play tonight", /start's "Begin chapter #"); a catalogue "Play …" or "Play again" link opens the
 * player on another recording, so it is not a way to the chapter. A screen without one heads for Home's coach card. */
const CHAPTER_WAY = /^(Play tonight|Begin chapter #)$/
const PLAY = '/play/:slug'
const hasChapterWay = (p) => tappable(p).some((e) => CHAPTER_WAY.test(e.name) && nextOf(W, p, `${e.role}:${e.name}`) === PLAY)
let BEGUN = false // set per session: before a plan is begun the way to the chapter is /start's plan, after it Home
const goalAt = (p, goal) => (goal === PLAY && !hasChapterWay(p) ? (BEGUN ? (p === '/home' ? goal : '/home') : '/start#plan') : goal)
/** Does tapping `e` on `p` bring the person closer to `goal`? */
function closer(p, e, goal) {
  const to = nextOf(W, p, `${e.role}:${e.name}`)
  if (!to) return false
  if (goal === PLAY && to === PLAY) return CHAPTER_WAY.test(e.name)
  const g = goalAt(p, goal)
  return taps(W, to, g) < taps(W, p, g)
}

/** J459: what a person feels at frustration F (natural-app-use skill §3.5), relative to their own tolerance. */
export const feelOf = (F, tol) => { const r = F / tol; return r < 0.15 ? 'calm' : r < 0.4 ? 'unsure' : r < 0.7 ? 'annoyed' : 'frustrated' }
const FR = { dead: 0.25, mismatch: 0.2, confused: 0.15, rage: 0.1, goalReached: 0.6, carryOver: 0.25 } // = A_USE.frustration (natural-use.mjs)
// J461 (skill §3.7–3.12): the constants of the new behaviours, = A_USE in natural-use.mjs (network, reach, commit).
const NET = { good: [350, 0.6], slow: [2500, 0.8], openMul: 1.5, playerMul: 2, capMs: 45000, seenMs: 150 }
const REACH = { smallPx: 44, exp: 1.5, zoneMul: { natural: 1, stretch: 1.3, hard: 2, 'two hands': 1 }, zoneMs: { natural: 0, stretch: 150, hard: 350, 'two hands': 0 }, reach: { natural: 0, stretch: 0.005, hard: 0.02, 'two hands': 0 } }
export const COMMIT = /^(begin|send|save|done|confirm|continue|let’s begin)\b/i
const SLIP = /^slip/

/** One session: open on `entry`, reach each goal in turn, then leave. Returns events and how it ended. */
function session(ctx, { day, sid, start, entry, from, goals, listen, checkin, refind = null }) {
  const { pol, rand, ev } = ctx
  // J459 / U352: the human model's rolls come from their own stream, so J456/J457's rolls keep their order.
  const h = ctx.h, mem = ctx.mem
  // J461: the third stream (banners, re-finding, network, text size, thumb zones, rhythm), drawn in a fixed order.
  const x = ctx.x, u = pol.use
  const oneHand = x() < u.oneHanded, right = x() < u.rightHanded, slow = x() < u.slowShare
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, x()))) * Math.cos(2 * Math.PI * x())
  let screens = 0, slips = 0, loads = 0, retaps = 0
  const banners = { seen: 0, skipped: 0 }
  let skipped = new Set() // ad-like elements not looked at on this screen visit
  const minuteOfDay = () => Math.floor(t / 60000) % 1440
  const fatigue = () => Math.min(1.4, 1 + u.fatiguePerScreen * Math.max(0, screens - 4)) * (((u.bedAt - minuteOfDay() + 1440) % 1440) <= 60 ? 1.1 : 1)
  BEGUN = Boolean(ctx.begun)
  let t = start, page = entry, ended = 'left'
  const seen = ctx.seen
  // J459: frustration (skill §3.5) starts from a share of the last session's and builds with each friction.
  let F = FR.carryOver * mem.lastF, friction = 0, interrupted = 0, confused = 0
  const feel = () => feelOf(F, pol.use.tolerance)
  const push = (e) => ev.push({ sid, day, ms: Math.round(t), path: SAMPLE[e.page] ?? e.page, ...e })
  // Every tap carries what the person meant and expected, and what happened (skill §4): intent (why), expect, got, match.
  const tapEv = (e, expect, got) => push({ ...e, expect, got, match: expect === got, feel: feel() })
  push({ type: 'open', page, path: SAMPLE[page] ?? page, from })
  let arrivals = 0, glancedAt = -1
  let openLoad = true // J461: the first screen loads (× 1.5) before it is seen
  // J459: familiarity, k = earlier days this screen was seen (learning over days and remembering where things are).
  const famK = (p) => [...(mem.daysSeen.get(p) ?? [])].filter((d) => d < day).length
  const fam = (p) => Math.max(pol.use.learnFloor, Math.pow(1 + famK(p), -pol.use.learnAlpha))
  const view = (p) => { seen.add(p); arrivals++; screens++; skipped = new Set(); (mem.daysSeen.get(p) ?? mem.daysSeen.set(p, new Set()).get(p)).add(day); const k = famK(p); push({ type: 'view', page: p, path: SAMPLE[p] ?? p, feature: featureOf(p), ...(k ? { fam: k } : {}) }) }
  // J456 (NATURAL-USE.md §2): reading time for the share of words read, then the choice (Hick–Hyman), at night slower.
  // J459: × fam (a screen seen on earlier days is read and decided faster), never below 1 s before the jitter.
  // J459 (read in the reading process, skill §7): a person who has taken the way on this screen on an earlier day does
  // not read the screen again; they look for the thing they know (1.2 s to find it), then decide as usual.
  let lastDwell = 1000, curGoal = null
  const knownWay = () => curGoal && tappable(page).some((e) => (mem.known.get(`${page}|${e.role}:${e.name}`) ?? day) < day && closer(page, e, curGoal))
  let reaim = false // J461: after a slip the finger re-aims; the screen is not read again
  const dwell = () => {
    if (reaim) { reaim = false; t += pol.use.minActionMs + x() * 600; return }
    const s = W.screens.get(page)
    // J461 (reading pass): a person reads what is on the glass, not the whole page: the first screenful (at their text
    // size), and the next one only if they scroll to look (NN/g: most viewing time is above the fold). Without geometry
    // (a map before J461) the whole screen, as before.
    const all = s ? s.elements : []
    const geo = all.some((e) => typeof e.y === 'number')
    const firstView = geo ? all.filter((e) => !placeOf(e, u.scrollStretch).below) : all
    const nextView = geo ? all.filter((e) => placeOf(e, u.scrollStretch).scrolls === 1) : []
    const n = s ? firstView.length : 10
    // J461 banner blindness (skill §3.7): on each visit an ad-like element is skipped (not read) with adLike × bannerBlind.
    if (!skipped.size) for (const e of tappable(page)) { const ad = adLikeOf(page, e); if (ad > 0) { banners.seen++; if (x() < ad * u.bannerBlind) { skipped.add(e); banners.skipped++ } } }
    const nRead = Math.max(1, n - firstView.filter((e) => skipped.has(e)).length)
    // J461: text size (more lines, a little slower for low vision) and fatigue late in a session (skill §3.10, §3.12).
    const read = (knownWay() ? 1200 : Math.max(800, Math.min(60000, 1200 + (nRead * 6 * pol.use.readShare / pol.use.wpm) * 60000 * u.scrollStretch * u.readMulVision))) * (pol.use.nightUse ? 1.15 : 1) * fatigue()
    const decide = (0.6 + 0.15 * Math.log2(n + 1)) * pol.use.decideMul * pol.use.nightStress * 1000
    lastDwell = Math.max(1000, (read + decide) * fam(page)) * (0.8 + 0.4 * rand())
    t += lastDwell
    // J461 (reading pass): after a scroll the finger aims again; a scroll and a tap are never on the same millisecond.
    if (rand() < pol.use.scrollFirst) {
      t += 600 + rand() * 900; push({ type: 'scroll', page, why: 'looks before tapping' })
      const more = nextView.filter((e) => !skipped.has(e)).length
      if (more && !knownWay()) t += (more * 6 * pol.use.readShare / pol.use.wpm) * 60000 * u.scrollStretch * u.readMulVision * fam(page) * fatigue() * (0.8 + 0.4 * x())
      t += pol.use.minActionMs + x() * 400
    }
    // J461: a glance away without leaving (2–9 s), and one-handed a thumb brushing the screen (skill §3.12).
    if (page !== PLAY && x() < u.idle) { const g = Math.round(2000 + x() * 7000); push({ type: 'idle', page, gap: g, why: 'looks away for a moment' }); t += g + 400 + x() * 500 }
    if (oneHand && page !== PLAY && x() < u.accidentalScroll) { t += 200 + x() * 300; push({ type: 'scroll', page, why: 'a thumb brushed the screen' }); t += 400 + x() * 500; push({ type: 'scroll', page, why: 'scrolls back' }); t += pol.use.minActionMs + x() * 400 }
  }
  // J461 slow network (skill §3.9): a load the person sees (≥ 150 ms). Over retapAfterS a fragile person taps again; over
  // waitBudgetS they leave. Returns false when they left. `el` is the element tapped (for the re-tap), on `from`.
  const load = (mul, el = null, from = page) => {
    const [med, sig] = slow ? NET.slow : NET.good
    const lat = Math.round(Math.min(NET.capMs, med * Math.exp(sig * gauss()) * mul))
    if (lat < NET.seenMs) { t += lat; return true }
    loads++
    const budget = u.waitBudgetS * 1000
    const waited = Math.min(lat, budget)
    push({ type: 'load', page: from, gap: waited, lat, budget, why: slow ? 'waits, slow connection' : 'waits for the screen' })
    const t0 = t
    if (el && lat > u.retapAfterS * 1000 && x() < pol.traits.fragile) {
      t = t0 + u.retapAfterS * 1000 + x() * 500
      if (t - t0 < waited) { retaps++; tapEv({ type: 'tap', page: from, path: SAMPLE[from] ?? from, label: el.name, role: el.role, fx: 'nothing', why: 'impatient re-tap' }, 'a change', 'nothing'); rub('dead') }
    }
    t = t0 + waited
    return lat <= budget
  }
  // J459: an interruption while on a screen (skill §3.4): a notification glance, an app switch, a call. After a switch or
  // a call they may not come back to this session; on resuming they read the screen again (resumption lag).
  const interrupt = () => {
    if (page === PLAY || h() >= pol.use.interrupt) return false
    const u = h(), kind = u < 0.6 ? 'notification' : u < 0.85 ? 'app switch' : 'call'
    const gap = Math.round(kind === 'notification' ? 5000 + h() * 35000 : kind === 'app switch' ? 60000 + h() * 240000 : 60000 + h() * 300000)
    interrupted++
    push({ type: 'interrupt', page, kind, gap, why: kind === 'notification' ? 'a notification, a glance' : kind === 'call' ? 'a call' : 'switches to another app' })
    t += gap
    if (kind !== 'notification' && h() < pol.use.leaveAfterInterrupt) return 'leave'
    push({ type: 'resume', page, why: 'back, reads the screen again' })
    t += Math.max(900, 0.5 * lastDwell)
    return true
  }
  // J459: a friction raises F; at the person's tolerance they leave (why “frustrated”).
  const rub = (k) => { F += FR[k]; friction++; return F >= pol.use.tolerance }
  const finishEarly = () => ({ t, ended, last: page, F, friction, interrupted, confused, goals: [], banners, slips, loads, retaps, oneHand, slow })
  if (openLoad && !load(NET.openMul)) { ended = 'slow network'; push({ type: 'leave', page, why: 'slow network' }); mem.lastF = F; return finishEarly() }
  view(page)
  const goalLog = []
  const history = [page]
  // J458 / U5: J456's backTapPerScreen is a per-screen rate (NATURAL-USE.md §2, rule 5). Until J458 it was rolled only
  // on a screen that was not the first one and not yet the goal, so a one- or two-screen session could never have one.
  // Now each screen a person arrives on (not the player, where they are listening) rolls it once: with a screen behind
  // them they go back to it ("a look back"); on the first screen they open one thing that does not lead to the goal
  // (the coach card's path, a recent chat, a tab) and come back ("a look, then back"). No new rate: the same parameter.
  const glance = (goal) => {
    if (page === '/play/:slug' || glancedAt === arrivals) return false
    glancedAt = arrivals
    if (rand() >= pol.use.back) return false
    if (history.length > 1) { history.pop(); page = history.at(-1); t += pol.use.minActionMs + rand() * 500; push({ type: 'back', page, why: 'a look back' }); view(page); glancedAt = arrivals; return true }
    const looks = tappable(page).filter((e) => !skipped.has(e)).filter((e) => { const to = nextOf(W, page, `${e.role}:${e.name}`); return to && to !== page && to !== PLAY && !to.startsWith('/start') && W.screens.has(to) && !(goal && closer(page, e, goal)) })
    if (!looks.length) return false
    const e = looks[Math.floor(rand() * looks.length)], to = nextOf(W, page, `${e.role}:${e.name}`)
    // J459: a look at an ambiguous label is a look to find out what it is (skill §3.3).
    const unsure = ambiguityOf(W, page, e) > 0 && h() < ambiguityOf(W, page, e) * pol.use.confuseK * pol.use.nightStress * (1 - pol.use.readShare) * fam(page)
    if (unsure) { confused++; rub('confused') }
    tapEv({ type: 'tap', page, path: SAMPLE[page] ?? page, label: e.name, role: e.role, fx: 'navigated', to, why: unsure ? 'a look, unsure what it is' : 'a look', ...(unsure ? { confused: true } : {}), ...(e.edgeOnly ? { edgeOnly: true } : {}) }, unsure ? 'unsure' : to, to)
    t += pol.use.minActionMs + rand() * 600
    const from = page
    page = to; view(page); dwell()
    page = from; t += pol.use.minActionMs + rand() * 500; push({ type: 'back', page, why: 'a look, then back' }); view(page)
    glancedAt = arrivals
    return true
  }
  const leaveNow = (why, how = 'abandoned') => { ended = how; push({ type: 'leave', page, why }); return finish() }
  const finish = () => { mem.lastF = F; return { t, ended, last: page, F, friction, interrupted, confused, goals: goalLog, banners, slips, loads, retaps, oneHand, slow } }
  for (const goal of goals) {
    let budget = 8
    const g0 = { goal, from: page, shortest: taps(W, page, goalAt(page, goal)), taps: 0, reached: false }
    curGoal = goal
    goalLog.push(g0)
    // J461 re-finding (skill §3.8): going back for a screen seen on an earlier day, from memory of where it was.
    let guess = false
    const startMs = t
    if (refind && goal === refind.target) {
      const recalled = x() < Math.exp(-(day - refind.seenDay) / u.recallTau)
      guess = !recalled && x() < 0.5
      Object.assign(g0, { refind: true, recalled, seenDay: refind.seenDay })
      push({ type: 'refind', page, target: goal, seenDay: refind.seenDay, recalled, why: recalled ? 'goes back for something seen earlier, remembers where' : 'goes back for something seen earlier, not sure where' })
    }
    while (page !== goal && budget-- > 0) {
      dwell()
      // J459: an interruption on this screen (its own stream).
      const it = interrupt()
      if (it === 'leave') return leaveNow(`interrupted: did not come back`, 'interrupted')
      const s = W.screens.get(page)
      if (!s) break
      const els = tappable(page)
      const here = taps(W, page, goalAt(page, goal))
      // J456 rule 5 (J458: on every screen, the first one included): a back tap or a look at something, then back.
      if (glance(goal)) { budget++; continue }
      let pick = null, why = ''
      const crowded = els.length >= 20
      if (rand() < pol.use.misTap) { pick = els[Math.floor(rand() * els.length)]; why = 'mis-tap' }
      else if (crowded && rand() < (1 - pol.use.readShare) * 0.15 * fam(page)) {
        // A wrong turn (J457, A-use addition): skimming a crowded screen, a plausible link that does not lead closer;
        // the next screen then has nothing on the way, and they come back.
        const wrong = els.filter((e) => { const to = nextOf(W, page, `${e.role}:${e.name}`); return to && to !== page && !closer(page, e, goal) })
        if (wrong.length) { pick = wrong[Math.floor(rand() * wrong.length)]; why = 'wrong turn' }
      }
      else {
        let best = -Infinity
        els.forEach((e, i) => {
          const via = `${e.role}:${e.name}`, to = nextOf(W, page, via)
          let sc = rand() * 2 - 60 * (ctx.tried.get(`${page}|${via}`) ?? 0)
          if (skipped.has(e) && !closer(page, e, goal)) return // J461: an ignored banner is not a candidate (the roll is still drawn)
          if (closer(page, e, goal)) sc += 100
          if (ctx.answers?.[page] && e.name.startsWith(ctx.answers[page])) sc += 50 // their own answer to the question
          if (to && !seen.has(to)) sc += 4 * pol.traits.explore
          if (i > 14) sc -= 1.5 * (1 - pol.use.patience) // below the fold: less likely
          if (sc > best) { best = sc; pick = e; why = closer(page, e, goal) ? 'goal' : to && !seen.has(to) ? 'new screen' : 'browsing' }
        })
      }
      if (guess && pick && why === 'goal') {
        // J461: not recalled, the first step is a guess by label: a tab that does not lead there, then back.
        guess = false
        const wrong = els.filter((e) => /^(create|discover|progress|me)$/i.test(e.name) && (() => { const to = nextOf(W, page, `${e.role}:${e.name}`); return to && to !== page && W.screens.has(to) && !closer(page, e, goal) })())
        if (wrong.length) { pick = wrong[Math.floor(x() * wrong.length)]; why = 'guess, not sure where' }
      }
      // J461 banner blindness: a goal on an ad-like card the person skipped is overlooked, then found on a second look.
      if (pick && why === 'goal' && skipped.has(pick) && x() < 0.5 * fam(page)) {
        push({ type: 'skip', page, label: pick.name, ad: adLikeOf(page, pick), why: 'overlooked: it looked like an ad' })
        t += 0.5 * lastDwell; push({ type: 'scroll', page, why: 'looks again' }); t += pol.use.minActionMs + x() * 400
        why = 'goal, found on a second look'
      }
      if (!pick) break
      // J459: confusion from the label (skill §3.3). The chosen element's label may be ambiguous on the map; the person
      // hesitates, and half the time taps a lookalike: a sibling with the same name, else another one-word label.
      let meant = null
      if (why === 'goal') {
        const amb = ambiguityOf(W, page, pick)
        if (amb > 0 && h() < amb * pol.use.confuseK * pol.use.nightStress * (1 - pol.use.readShare) * fam(page)) {
          confused++
          t += 0.6 * (0.6 + 0.15 * Math.log2(els.length + 1)) * pol.use.decideMul * 1000
          const n = normName(pick.name)
          const alike = els.filter((e) => e !== pick && !e.edgeOnly && (() => { const to = nextOf(W, page, `${e.role}:${e.name}`); return to && to !== page && to !== PLAY && !to.startsWith('/start') && W.screens.has(to) && !closer(page, e, goal) })() && (normName(e.name) === n || ambiguityOf(W, page, e) >= 0.5))
          if (alike.length && h() < 0.5) {
            meant = pick
            const twins = alike.filter((e) => normName(e.name) === n)
            const pool = twins.length ? twins : alike
            pick = pool[Math.floor(h() * pool.length)]; why = 'confused'
          } else why = 'goal, after a pause'
          rub('confused') // F rises; leaving is decided after the tap, like every other step
        }
      } else if ((why === 'new screen' || why === 'browsing') && ambiguityOf(W, page, pick) > 0 && h() < ambiguityOf(W, page, pick) * pol.use.confuseK * pol.use.nightStress * (1 - pol.use.readShare) * fam(page)) {
        // Looking around: an ambiguous label is tapped to find out what it is (they could not tell; expect “unsure”).
        confused++; why = why === 'new screen' ? 'new screen, unsure what it is' : 'browsing, unsure what it is'
        t += 0.6 * (0.6 + 0.15 * Math.log2(els.length + 1)) * pol.use.decideMul * 1000
        rub('confused')
      }
      g0.taps++
      if (why !== 'mis-tap' && why !== 'wrong turn' && why !== 'confused' && why !== 'goal, after a pause' && why !== 'guess, not sure where' && !why.endsWith('unsure what it is') && !closer(page, pick, goal)) {
        // Nothing here leads closer: back the way they came, or give up.
        if (history.length > 1 && here === Infinity) { history.pop(); page = history.at(-1); push({ type: 'back', page }); view(page); continue }
        if (rand() < pol.traits.explore * 0.5 && !ctx.tried.get(`${page}|${pick.role}:${pick.name}`)) { /* a look around before giving up */ } else break
      }
      const idx = els.indexOf(pick)
      // J461 text size and thumb zones (skill §3.10, §3.11): the map's geometry says how far down the target is (stretched
      // by the person's text size) and where it sits under the thumb; without geometry, J457's rule (below the 15th).
      let zone = null, size = null, below = false
      if (why !== 'mis-tap') {
        const pl = placeOf(pick, u.scrollStretch)
        if (typeof pick.y === 'number') { below = pl.below; for (let k = 0; k < pl.scrolls; k++) { t += 500 + x() * 700; push({ type: 'scroll', page, why: 'scrolls to it', y: pick.y }) } if (pl.scrolls) t += pol.use.minActionMs + x() * 400 }
        else if (idx > 14) { below = true; t += 900 + x() * 600; push({ type: 'scroll', page, why: 'scrolls to it', y: idx }); t += pol.use.minActionMs + x() * 400 }
        zone = oneHand ? zoneOf(pick.x, pl.y, right) : 'two hands'
        size = sizeOf(pick)
        t += REACH.zoneMs[zone]
        // J461: hesitation before a tap that commits (skill §3.12).
        if (COMMIT.test(pick.name ?? '')) t += u.commitPauseS * 1000 * (0.7 + 0.6 * x())
        // J461: a slip, caused by a small target, a hard reach or both; the finger lands on the nearest element.
        const small = size != null && size < REACH.smallPx ? u.slipOnSmall * Math.pow((REACH.smallPx - size) / REACH.smallPx, REACH.exp) : 0
        const pSlip = (small * REACH.zoneMul[zone] + REACH.reach[zone]) * fatigue() * (pol.use.nightUse ? 1.5 : 1)
        if (pSlip > 0 && x() < pSlip) {
          slips++
          const nb = neighbourOf(W, page, pick)
          const cause = small > 0 ? 'slip, small target' : 'slip, hard to reach'
          meant = meant ?? pick
          if (nb && els.includes(nb)) { pick = nb } else { pick = { ...pick, slipNothing: true } }
          why = cause
        }
      }
      const via = `${pick.role}:${pick.name}`
      const to = nextOf(W, page, via)
      const opt = ['radio', 'checkbox', 'switch', 'tab'].includes(pick.role) || pick.selectable || W.sheets.has(`${page}|${via}`)
      // The map knows navigation, sheets and options. Any other element the map read is interactive (it changes
      // something on the screen); a mis-tap lands beside its target and does nothing (a dead tap).
      const fx = why === 'mis-tap' || pick.slipNothing ? 'nothing' : to ? 'navigated' : opt ? 'changed' : 'changed'
      // J458: `tried` counts taps that did not take the person anywhere (graph.mjs's rule), so a way that worked is
      // still the way when they come back later the same day.
      if (fx === 'navigated' && why === 'goal' && !mem.known.has(`${page}|${via}`)) mem.known.set(`${page}|${via}`, day) // J459: remembered where it is
      if (fx !== 'navigated') ctx.tried.set(`${page}|${via}`, (ctx.tried.get(`${page}|${via}`) ?? 0) + 1)
      // J459: what they expected. A goal tap expects where the map says it leads; a wrong turn expected the goal's way;
      // a confused tap expected what the meant element leads to; a mis-tap expected the thing under the finger to do something.
      const meantTo = meant ? nextOf(W, page, `${meant.role}:${meant.name}`) : null
      const expect = why === 'wrong turn' || why === 'guess, not sure where' ? goalAt(page, goal) : why === 'confused' || SLIP.test(why) ? (meantTo ?? 'a change') : why === 'mis-tap' ? 'a change' : why.endsWith('unsure what it is') ? 'unsure' : to ?? 'a change'
      const got = fx === 'nothing' ? 'nothing' : to ?? (SLIP.test(why) ? 'another change' : 'a change')
      tapEv({ type: 'tap', page, path: SAMPLE[page] ?? page, label: pick.name, role: pick.role, fx, ...(to && fx !== 'nothing' ? { to } : {}), why, ...(why === 'confused' || why === 'goal, after a pause' || why.endsWith('unsure what it is') ? { confused: true } : {}), ...(pick.edgeOnly ? { edgeOnly: true } : {}), ...(zone ? { zone } : {}), ...(size != null ? { size } : {}), ...(below ? { below: true } : {}), ...(COMMIT.test(pick.name ?? '') ? { commit: true } : {}) }, expect, got)
      t += pol.use.minActionMs + rand() * 600
      if (expect !== got && fx !== 'nothing' && rub('mismatch')) { if (to && load(to === PLAY ? NET.playerMul : 1, pick)) { page = to; view(page) } return leaveNow('frustrated') }
      if (fx === 'nothing') {
        let fed = rub('dead')
        // J461: a slip is followed by a second aim, not rage taps (the element works; the finger missed). The roll is drawn.
        if (SLIP.test(why)) reaim = true
        if (rand() < pol.traits.fragile * (1 - pol.use.patience) && !SLIP.test(why)) { for (let k = 0; k < 2; k++) { t += pol.use.minActionMs + rand() * 300; tapEv({ type: 'tap', page, path: SAMPLE[page] ?? page, label: pick.name, role: pick.role, fx, why: 'rage' }, 'a change', 'nothing') } fed = rub('rage') || fed }
        if (rand() < Math.min(0.6, pol.use.abandon * 3)) return leaveNow('dead tap')
        if (fed) return leaveNow('frustrated')
        continue
      }
      // J456: abandonPerFlowStep, leaving half-way is normal. J459: frustration raises it (the same roll, a higher bar).
      { const u = rand(); if (u < Math.min(0.6, pol.use.abandon * (1 + 4 * F / pol.use.tolerance))) return leaveNow(u < pol.use.abandon || !friction ? 'left half-way' : 'frustrated') }
      if (to && fx !== 'nothing') {
        // J461: the next screen loads; a load longer than the person's patience ends the session.
        if (!load(to === PLAY ? NET.playerMul : 1, pick)) return leaveNow('slow network', 'slow network')
        page = to; history.push(page); view(page)
        if (why === 'wrong turn' || why === 'confused' || why === 'guess, not sure where' || SLIP.test(why)) { dwell(); history.pop(); page = history.at(-1); t += pol.use.minActionMs + rand() * 500; push({ type: 'back', page, why: why === 'confused' ? 'not what they expected' : SLIP.test(why) ? 'not what they meant to tap' : why === 'guess, not sure where' ? 'not where it was' : 'not what they were after' }); view(page) }
      }
      else if (here === Infinity && history.length > 1) { history.pop(); page = history.at(-1); push({ type: 'back', page }); view(page) }
    }
    if (page !== goal) return leaveNow(`no way to ${goal}`, 'gave-up')
    g0.reached = true
    if (g0.refind) g0.ms = Math.round(t - startMs)
    F *= FR.goalReached
    if (goal === '/play/:slug' && listen) {
      t += listen * 60000
      push({ type: 'wait', page, why: `listens ${listen} min`, gap: listen * 60000 })
      if (checkin) { t += 8000 + x() * 30000; push({ type: 'handoff', page: '/chat', surface: 'chat', why: 'the check-in after the chapter (the chat thread answers it)' }); page = '/chat'; view(page) }
    }
    if (goal === '/chat' && checkin === 'coach') { push({ type: 'handoff', page, surface: 'chat', why: rand() < pol.use.typesFirst ? 'types in the chat (the thread’s words)' : 'reads the coach moment, taps' }) }
  }
  curGoal = null
  dwell()
  if (page !== '/play/:slug' && glance(null)) dwell() // the same per-screen roll on the screen they leave from
  push({ type: 'leave', page })
  return finish()
}

/** J458: how a person answers /start's two questions (taps, no typing): the goal from their own need (the chat
 * simulation's flip), the length the largest of 5 / 10 / 15 that fits their maxMin (at least 5). The map names the three
 * lengths alike (`# min`, digits normalised), so the length is the one element. */
const KICK = { sleep: 'Sleep better', stress: 'Feel less stressed', anxiety: 'Worry less', 'low-mood': 'Lift a low mood' }
export const answersOf = (C) => ({ '/start': KICK[C.flip] ?? null })

const DETOURS = ['/wellness', '/explore', '/profile', '/sessions', '/settings', '/notifications']

/** One person on one app seed over D days. */
export function runPerson(seed, pid, days, chat = CHAT) {
  const pol = policyOf(pid)
  const C = chat[pid]
  const ev = [], sessions = []
  const seen = new Set()
  let begun = false
  const mem = { daysSeen: new Map(), known: new Map(), lastF: 0 } // J459: what the person remembers across days
  for (let day = 1; day <= days; day++) {
    const rand = rng(seedOf(seed, pid, day))
    const ctx = { pol, rand, h: rng(seedOf(seed, pid, day, 'human')), x: rng(seedOf(seed, pid, day, 'j461')), mem, ev, seen, tried: new Map(), answers: answersOf(C), begun }
    const x = ctx.x, u = pol.use
    const today = C.days[day] ?? { attempts: [], reminders: [] }
    const ok = today.attempts.find((a) => a.ok)
    const missed = today.attempts.find((a) => !a.ok)
    const after = day > C.end.day
    const plans = []
    // J458 (READINESS item 8): the real state. Day 1 goes through /start's two questions to the plan; Begin plays
    // chapter 1 only when the chat says it was played that day. Until a plan is begun Home is `/home#new` (no coach
    // card), so a person who has not begun yet opens there; afterwards Home's coach card ("Play tonight") is the way to
    // the chapter, and a reminder lands in the person's own chat, which has no Play of its own.
    const home = begun ? '/home' : '/home#new'
    if (day === 1) plans.push({ start: pol.use.playAt * 60000, entry: '/welcome', from: 'first open', goals: ok ? ['/start#plan', '/play/:slug'] : ['/start#plan', '/chat'], listen: ok?.minutes, checkin: ok ? 'after' : 'coach' })
    else if (ok) {
      const rem = today.reminders[0]
      const viaReminder = rem && rand() < pol.use.openFromReminder
      plans.push({ start: (viaReminder ? hm(rem.time) : pol.use.playAt * 60000) + Math.round(rand() * 20 * 60000), entry: viaReminder && begun ? '/chat' : home, from: viaReminder ? 'reminder' : 'habit', goals: [...(begun ? [] : ['/start#plan']), '/play/:slug'], listen: ok.minutes, checkin: 'after' })
    } else if (missed || today.reminders.length) {
      const rem = today.reminders[0]
      if (rem && rand() < pol.use.openFromReminder * 0.5) plans.push({ start: hm(rem.time) + Math.round(rand() * 30 * 60000), entry: '/chat', from: 'reminder', goals: [], checkin: 'coach' })
    } else if (!after && rand() < pol.use.habitOpen) {
      plans.push({ start: pol.use.chatAt * 60000 - Math.round(rand() * 3 * 3600000), entry: home, from: 'habit', goals: [DETOURS[Math.floor(rand() * 3)]] })
    } else if (after && C.end.outcome === 'care' && day === C.end.day + 1) {
      plans.push({ start: pol.use.chatAt * 60000, entry: home, from: 'after the referral', goals: ['/help-now'] })
    } else if (after && rand() < pol.use.habitOpen * Math.pow(0.6, day - C.end.day)) {
      plans.push({ start: pol.use.chatAt * 60000 - Math.round(rand() * 3 * 3600000), entry: home, from: 'habit', goals: [] })
    }
    // A detour after the chapter (openness), the way people look around once the thing they came for is done.
    if (plans.length && plans[0].goals.length && rand() < pol.traits.explore * 0.6) plans[0].goals.push(DETOURS[Math.floor(rand() * DETOURS.length)])
    // J461 (skill §3.12): habit opens land around the usual time (a normal spread), later at the weekend (day 1 is a
    // Monday), never after 00:25 unless the usual time is, never in the night window.
    const weekend = (day - 1) % 7 >= 5
    for (const pl of plans) if (pl.from === 'habit') {
      const shifted = pl.start + Math.round(((Math.sqrt(-2 * Math.log(Math.max(1e-9, x()))) * Math.cos(2 * Math.PI * x())) * u.openJitterMin + (weekend ? u.weekendShiftMin : 0)) * 60000)
      pl.start = Math.max(Math.min(shifted, Math.max(pl.start, u.latestStart ?? 1465 * 60000)), 5.5 * 3600000 + 60000)
    }
    // J461: the day after a played chapter, a peek at Progress (a checking habit).
    const playedYesterday = (C.days[day - 1]?.attempts ?? []).some((a) => a.ok)
    if (playedYesterday && x() < u.progressPeek) {
      if (plans.length) { if (!plans[0].goals.includes('/wellness')) plans[0].goals.push('/wellness') }
      else plans.push({ start: Math.max(pol.use.chatAt * 60000 - Math.round(x() * 2 * 3600000), 5.5 * 3600000 + 60000), entry: home, from: 'peek', goals: ['/wellness'] })
    }
    // J461 (skill §3.8): an optional session sometimes goes back for a screen seen on an earlier day.
    for (const pl of plans) if (!pl.goals.includes(PLAY) && day > 1 && x() < u.refind) {
      const cands = [...mem.daysSeen.entries()].filter(([p, ds]) => !/^\/(home|start|play|welcome|chat)/.test(p) && W.screens.has(p) && [...ds].some((d) => d < day)).map(([p, ds]) => [p, Math.max(...[...ds].filter((d) => d < day))]).sort((a, b) => a[0].localeCompare(b[0]))
      // Most revisits are to recently seen things (Tauscher & Greenberg 1997): a target is chosen with weight 1 ÷ days since.
      const wsum = cands.reduce((a, c) => a + 1 / (day - c[1]), 0)
      let r = x() * wsum, ci = 0
      while (ci < cands.length - 1 && (r -= 1 / (day - cands[ci][1])) > 0) ci++
      if (cands.length) { const [target, seenDay] = cands[ci]; if (!pl.goals.includes(target)) { pl.goals = [...pl.goals, target]; pl.refind = { target, seenDay } } }
    }
    let k = 0, lastEnd = -Infinity
    // The cap holds for optional sessions; a return on a day the chat says was played may go two past it (J458: the
    // onboarding steps give abandonPerFlowStep more chances on day 1), so the two surfaces keep agreeing.
    while (plans.length && (k < pol.use.sessionsCap || (k < pol.use.sessionsCap + 2 && ok && plans[0].goals.includes(PLAY)))) {
      const pl = plans.shift()
      const sid = `${pid}-${day}-${k++}`
      const n0 = ev.length
      const r = session(ctx, { day, sid, ...pl, start: Math.max(pl.start, lastEnd + 60000) })
      lastEnd = r.t
      const played = ev.slice(n0).some((e) => e.type === 'wait' && e.page === '/play/:slug')
      sessions.push({ sid, day, from: pl.from, ended: r.ended, last: r.last, views: ev.slice(n0).filter((e) => e.type === 'view').length, start: Math.max(pl.start, 0), end: Math.round(r.t), played, F: Math.round(r.F * 1000) / 1000, friction: r.friction, interrupted: r.interrupted, confused: r.confused, goals: r.goals, banners: r.banners, slips: r.slips, loads: r.loads, retaps: r.retaps, oneHand: r.oneHand, slow: r.slow })
      // A chapter the chat says was played that day and the app session did not reach: they come back later the same
      // day (J456 returnLaterSameDay, here certain, because the chat already decided they played).
      if (played) { begun = true; ctx.begun = true }
      const h2 = begun ? '/home' : '/home#new'
      if (ok && !played && pl.goals.includes('/play/:slug')) plans.push({ ...pl, start: r.t + (30 + Math.round(rand() * 90)) * 60000, entry: h2, from: 'came back later', goals: [...(begun ? [] : ['/start#plan']), '/play/:slug'] })
      else if (!plans.length && r.ended !== 'left' && rand() < pol.use.returnSameDay) plans.push({ start: r.t + (20 + Math.round(rand() * 120)) * 60000, entry: h2, from: 'came back later', goals: [] })
    }
  }
  return { seed, pid, policy: pol, events: ev, sessions, chat: { end: C.end, playedDays: Object.entries(C.days).filter(([, d]) => d.attempts.some((a) => a.ok)).map(([d]) => Number(d)).filter((d) => d <= days) } }
}

export function appTask(_L, item, args) { return runPerson(item.seed, item.pid, args.days) }
