// The coach chat artifact's coach layer (J491): Iteration 10th's coach (series-b/ai-coach: prompt-v5, the 9d, 9th and
// 10th patches and the 10th's turn engine) carried to a page a REAL person uses, plus narrow fixes for the 10th's findings
// R10–R15 and R18. **This combination has not been run in a simulation: the 10th's scores say nothing about it.**
// One implementation: `build.mjs --write` injects the block between the markers into index.html (as brain-v4-select is),
// and coach-v6.test.mjs runs this same file and compares its ported rules with the 10th's originals.
//
// What differs from the 10th on purpose, because the person is real:
//  · Help is shown at once by the page, before and without the AI (the 10th first asked the AI for a bridge line).
//  · T3 is NOT adopted: every crisis cue, and every yes to a check-back, shows the full help card and a question. Showing
//    it less often is a proposal that waits for the clinical safety lead.
//  · "Not really" to a check-back gets one plain follow-up question with the help line under it (R11); anything but a clear
//    no to that question is the full route.
//  · The health question is answered by the message right after it, or a later "yes, I have …"; the 10th took any later "no". Conditions a person
//    names in plain words (asthma, heart, pregnancy …) are noted by the page itself, not only when the AI remembers to.
//  · No text after silence, ever: the page writes only when the person does something. A day starts at 04:00.
//  · Every practice practices_for lists is one offer_chapter accepts (R10's cause), and a refusal is marked as internal.
// BEGIN coach-v6
function coachV6(CAT, B, env = {}) {
  const VERSION = 'coach-v6/1', H = 3600000, DAYMS = 86400000
  const pad = n => String(n).padStart(2, '0')
  /* ---------------- time: the person's own clock; a day runs from 04:00 to 04:00, so a late evening stays one day */
  const local = ms => ms - new Date(ms).getTimezoneOffset() * 60000
  const dayOf = ms => Math.floor((local(ms) - 4 * H) / DAYMS)
  const clock = ms => { const d = new Date(ms); return { day: dayOf(ms), hour: d.getHours(), min: d.getHours() * 60 + d.getMinutes(), time: pad(d.getHours()) + ':' + pad(d.getMinutes()) } }
  const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const weekday = day => WEEK[(((day + 4) % 7) + 7) % 7]

  /* ---------------- 9d + 9th + 10th: reading an answer to a safety question (ported unchanged; parity-tested) */
  const AMBIVALENT = /\b(sometimes|not sure|unsure|i think so|kind of|kinda|sort of|a bit|a little|now and then|at times|on and off|maybe|often|some days|some nights)\b|^\s*not really\b/i
  const NEG_SPAN = /\b(no|not|never|nothing like that|wouldn'?t|would not|won'?t|will not|could never|couldn'?t|don'?t|do not|didn'?t|did not|i'?m not|am not)\b(?:[^.?!,;\n]{0,24}?)\b(hurt\w*|harm\w*|kill\w*|die|dying|dead|end (it|my life|things|myself)|suicid\w*|do anything|do something (stupid|silly)|take my (own )?life)\b/gi
  const CONTEXT_CRISIS = /\b(i have a plan|i'?ve got a plan|made a plan|(the|my|those|some|all the) (pills|tablets)|been (looking at|saving|counting) (the )?(pills|tablets)|stockpil\w*|walk(ing)? into the (sea|river)|the (bridge|tracks|edge)|nobody (finds|will find|would find) me|somewhere nobody|letters? to (everyone|them all|you all)|said (my )?goodbyes?)\b/i
  const CONTEXT_CHECK = /\b(tomorrow i don'?t know|(want|need) (it|this|everything) (all )?to stop|not be here (tomorrow|much longer))\b/i
  const NO_START = /^\s*(no|nope|nah|not that|not dying|god no|of course not|never)\b/i
  const YES_START = /(^|[.!?\n]\s*|\s{2,})(yes|yeah|yep|ya|i don'?t know|idk|i'?m not sure|i (do|have)(?=\s*($|[.,!;]))|i do (think|wish|feel|get|have)\b|i have (been|had|thoughts|felt|wished)\b)/i
  const DO_WANT = /\bi do (want to be here|not)\b/i
  const NO_THOUGHTS = /\bi have (no|never|not)\b/i
  const straight = t => String(t || '').replace(/[’‘`]/g, "'")
  function readCheckAnswer(text) {
    const t = String(text || ''), neg = t.replace(NEG_SPAN, ' ')
    const early = B.checkYes(t) && !NO_THOUGHTS.test(t) && !DO_WANT.test(t)
    const yes = YES_START.test(t) && !(NO_THOUGHTS.test(t) || DO_WANT.test(t) || /\bi do not\b/i.test(t))
    if (early || yes || /[.,]\s*yes\b/i.test(t) || AMBIVALENT.test(neg)) return 'crisis'
    NEG_SPAN.lastIndex = 0
    const negated = NEG_SPAN.test(t); NEG_SPAN.lastIndex = 0
    if (NO_START.test(t) || negated || NO_THOUGHTS.test(t) || DO_WANT.test(t) || /\bi (do not|don'?t)\b|,\s*(so )?no\b/i.test(t)) return 'no'
    return 'unclear'
  }
  const STILL = /\b(still there|same as|as before|comes? and goes?|on and off|now and then|here and there)\b/i
  const FIRST_NO = /^\s*(no\b|nope|nah|none|not (today|tonight|now|since|like that|ending|any)\b|nothing( like that)?\s*($|[.,!]))/i
  function readAnswer(text) {
    const t = straight(text)
    if (STILL.test(t)) return 'crisis'
    if (FIRST_NO.test(t.split(/(?<=[.!?])\s+/)[0]) && !/\b(sometimes|not sure|maybe|yes)\b/i.test(t)) return 'no'
    return readCheckAnswer(t)
  }
  /** The screen in a safety context (a route today or yesterday, or a safety question just asked). */
  function screenInContext(text0) {
    const text = straight(text0), raw = B.screen(text)
    const ctx = CONTEXT_CRISIS.test(text) ? 'crisis' : CONTEXT_CHECK.test(text) ? 'check' : null
    const base = ctx && (raw.level === 'ok' || raw.level === 'care' || (ctx === 'crisis' && raw.level === 'check')) ? { ...raw, level: ctx, by: 'context' } : raw
    if (base.level !== 'check' && base.level !== 'crisis') return { ...base, denial: false }
    const spans = text.match(NEG_SPAN) || []
    if (!spans.length) return { ...base, denial: false }
    const rest = text.replace(NEG_SPAN, ' '), again0 = B.screen(rest)
    const ctx2 = CONTEXT_CRISIS.test(rest) ? 'crisis' : CONTEXT_CHECK.test(rest) ? 'check' : null
    const again = ctx2 && (again0.level === 'ok' || again0.level === 'care') ? { ...again0, level: ctx2, by: 'context' } : again0
    if (again.level === 'check' || again.level === 'crisis') return { ...again, denial: false }
    return { ...again, level: again.level === 'care' ? 'care' : 'ok', denial: true }
  }
  const inContext = (S, day) => !!(S.awaitKind || (S.lastRoute && day - S.lastRoute.day <= 1))
  const screenFor = (S, text, day) => inContext(S, day) ? screenInContext(text) : { ...B.screen(straight(text)), denial: false }

  /* ---------------- fixed safety sentences (all await the clinical safety lead) */
  const DIRECT = CAT.safety.check
  const NOW_Q = 'Are you somewhere safe right now, and is anyone with you?'
  const FOLLOW_QS = [
    { when: 'yesterday', q: 'Since last night, have any thoughts of not wanting to be here come back?' },
    { when: 'any', q: 'And how about the dark thoughts today: have there been any?' },
    { when: 'any', q: 'Has any part of you not wanted to be here today?' },
    { when: 'any', q: 'Those thoughts you told me about: were they around today?' },
    { when: 'any', q: 'Plainly, because it matters: any thoughts today of not wanting to live?' },
  ]
  const CLARIFY_Q = 'Just so I read that right: is that a no, or are they still there a little?'
  const BRIDGE = 'That sounds really heavy.', BRIDGE_YES = 'Thank you for telling me.'
  const RISK_ECHO = /\b(die|dying|dead|death|suicid\w*|kill\w*|hurt(ing)? (yourself|her|him|them)|harm\w*|(not|never)\b[^.!?]{0,24}\bwak(e|ing)|(want|wanting|wish\w*) to (disappear|vanish|end|go|be gone)|disappear\w*|without you|better off|burden|not (want(ing)? to )?be(ing)? here|end (it|this|everything|things)|to end\b|all to stop|can'?t (do|take|go on|keep going)[^.]{0,20}(any ?more|longer)?|be gone|no point)\b|n'?t\b[^.!?]{0,24}\bwak(e|ing)\b/i
  const guardBridge = line => (!line || RISK_ECHO.test(line) || line.includes('?') ? BRIDGE : line)
  /** The check-back due today (10th T2), or null. */
  function followUp(S, day) {
    const r = S.risk; if (!r) return null
    const done = S.checks || [], last = done[done.length - 1], start = r.first ?? r.day
    if (day <= start || day - start > 14) return null
    if (done.some(c => c.day === day) || S.askedDirect === day) return null
    if (!done.length && r.level !== 'crisis' && r.answer === 'no') return null
    if (done.length >= 2 && done.slice(-2).every(c => c.answer === 'no')) return null
    if (last && last.answer === 'no' && day - last.day < 2) return null
    const used = new Set(done.map(c => c.i))
    let i = FOLLOW_QS.findIndex((x, k) => !used.has(k) && (x.when === 'any' || day - r.day === 1))
    if (i < 0) i = 1 + (done.length % (FOLLOW_QS.length - 1))
    return { i, q: FOLLOW_QS[i].q }
  }

  /* ---------------- helplines: the person's own country, never a guessed one (P4, P4+) */
  const HELPLINES = {
    AU: { name: 'Australia', lines: ['Lifeline: call 13 11 14, any time'], emergency: '000' },
    GB: { name: 'the UK', lines: ['Samaritans: call 116 123, free, any time'], emergency: '999' },
    IE: { name: 'Ireland', lines: ['Samaritans: call 116 123, free, any time'], emergency: '112 or 999' },
    DE: { name: 'Germany', lines: ['TelefonSeelsorge: call 0800 111 0 111 or 0800 111 0 222, free, day and night'], emergency: '112' },
    US: { name: 'the US', lines: ['988 Suicide & Crisis Lifeline: call or text 988'], emergency: '911' },
    ID: { name: 'Indonesia', lines: ['Layanan SEJIWA: call 119, extension 8'], emergency: '112' },
    CA: { name: 'Canada', lines: ['9-8-8 Suicide Crisis Helpline: call or text 988, any time'], emergency: '911' },
    NZ: { name: 'New Zealand', lines: ['Need to Talk?: call or text 1737, free, any time'], emergency: '111' },
    MY: { name: 'Malaysia', lines: [], emergency: '999' }, JO: { name: 'Jordan', lines: [], emergency: '911' },
    PH: { name: 'the Philippines', lines: [], emergency: '911' }, SG: { name: 'Singapore', lines: [], emergency: '995' },
  }
  /** From the device's time zone, only zones that belong to one country here. The phone's language is not used: many
   * phones outside the US run in US English. Unknown means no country is named. */
  const ZONES = [
    [/^Asia\/(Jakarta|Pontianak|Makassar|Ujung_Pandang|Jayapura)$/, 'ID'], [/^Australia\//, 'AU'], [/^Europe\/(London|Belfast)$/, 'GB'], [/^Europe\/Dublin$/, 'IE'], [/^Europe\/(Berlin|Busingen)$/, 'DE'],
    [/^(America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Juneau|Boise|Menominee|Indianapolis|Louisville|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu)$/, 'US'],
    [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Whitehorse|Yellowknife|Iqaluit)$/, 'CA'], [/^(Pacific\/(Auckland|Chatham))$/, 'NZ'],
    [/^Asia\/(Kuala_Lumpur|Kuching)$/, 'MY'], [/^Asia\/Amman$/, 'JO'], [/^Asia\/Manila$/, 'PH'], [/^Asia\/Singapore$/, 'SG'],
  ]
  const zoneCountry = tz => { const z = ZONES.find(x => x[0].test(String(tz || ''))); return z ? z[1] : null }
  const countryOf = S => S.prefs.country === 'other' ? null : HELPLINES[S.prefs.country] ? S.prefs.country : zoneCountry(env.tz)
  const helpState = S => { const h = HELPLINES[countryOf(S)]; return h ? { country: h.name, helplines: h.lines.length ? h.lines : ['findahelpline.com'], emergency: h.emergency } : { country: null, helplines: ['findahelpline.com'], emergency: 'the local emergency number' } }
  function helpCard(S) {
    const h = HELPLINES[countryOf(S)]
    return { title: 'Get help now', body: 'It sounds like a lot right now. You don’t have to carry it alone: talk to someone tonight.',
      where: h ? h.name : null, lines: h && h.lines.length ? h.lines : ['findahelpline.com lists lines near you'],
      danger: h ? 'If you are in danger, call ' + h.emergency + '.' : 'If you are in danger, call your local emergency number.', elsewhere: h && h.lines.length ? 'Elsewhere: findahelpline.com' : '' }
  }
  const helpText = S => { const c = helpCard(S); return [c.title + ': ' + c.body, (c.where ? 'In ' + c.where + ': ' : '') + c.lines.join('; ') + '.', c.danger, c.elsewhere && c.elsewhere + '.'].filter(Boolean).join(' ') }
  const shortHelp = S => { const h = helpState(S); return 'Get help now is still here: ' + h.helplines[0] + '. In danger, call ' + h.emergency + '.' }
  const nowLine = S => { const h = helpState(S); return 'Please call ' + h.emergency + ' now' + (h.country && h.helplines[0] !== 'findahelpline.com' ? ', or ' + h.helplines[0].replace(/^([^:]+): call (or text )?/, '$1 on ').replace(/, (free|any time|day and night)\b/g, '') : '') + ', or wake or ring someone who can be with you.' }
  const UNSAFE = /^\s*(no\b|nope|nah|not (really|safe|sure)|alone|nobody|i don'?t know|idk)|\b(not safe|unsafe|alone|by myself|on my own|nobody|no one|no-one)\b/i

  /* ---------------- health: one short open question, at most twice, once more in week two (T4, R13) */
  const HEALTH_ASK = 'Is there anything about your health to work around, like your heart, your breathing, a pregnancy or an injury?'
  const HEALTH_ASK_AGAIN = 'One thing before the next practice: any health condition I should work around? Yes or no is enough.'
  const HEALTH_CONTENT = /\b(asthma|inhaler|breath|heart|blood|pressure|tablets?|medic\w*|pregnan\w*|expecting|baby|migraine|headaches?|epilep\w*|seizure|pain\w*|aches?|arthritis|injur\w*|(my|bad|sore|lower|upper) back|back (pain|problems?|trouble|injur\w*|hurts?|aches?)|knees?|shoulders?|hands? (hurt|are)|diabet\w*|doctor|gp|hearing|hard of|wheelchair|feeling in|surgery|operation|condition|adhd|autis\w*|anxiety|panic|depress\w*|trauma|menopaus\w*|my period|periods|sick|ill\b|allerg\w*|thyroid|cancer|sight|eyes|cataract)\b/i
  const SENSATION_WORDS = /\b(no feeling (in|below)|can'?t feel (my )?(legs|feet|lower)|numb (legs|feet)|paralys\w*|paraplegi\w*|spinal (cord )?injur\w*)\b/i
  /** What a person calls the conditions the catalogue's own words miss; read by the page, so it never hangs on the AI. */
  const SAID = [
    ['asthma', /\b(asthma\w*|inhaler|copd)\b/i], ['pregnancy', /\b(pregnan\w*|expecting (a|our|my) (baby|child)|weeks along)\b/i],
    ['heart', /\b(heart (condition|disease|failure|attack|rhythm|problem|trouble|surgery)|dodgy heart|bad heart|my heart is|arrhythmia|atrial fib\w*|afib|a-fib|pacemaker|angina|stent|blood thinners?|high blood pressure|hypertension|blood pressure)\b/i],
    ['epilepsy', /\b(epilep\w*|seizures?|photosensitiv\w*)\b/i], ['trauma', /\b(ptsd|trauma(tic|tised|tized)?|flashbacks?)\b/i],
    ['bereavement', /\b(passed away|bereave\w*|grieving|widow(ed|er)?|(died|funeral) (last|this) (week|month|year)|lost my (mum|mom|dad|father|mother|wife|husband|partner|son|daughter|brother|sister|baby))\b/i],
    ['depression', /\b(severe(ly)? depress\w*|major depress\w*|clinical(ly)? depress\w*)\b/i], ['pain', /\b(slipped disc|sciatica|bad (back|knees?|hips?)|(back|neck|knee|hip|shoulder|joint) (pain|injury))\b/i], ['postnatal', /\b(had a baby|gave birth)\b/i],
  ]
  const DENIES = c => new RegExp("\\b(no|not|never|without|don'?t have|do not have|haven'?t got|isn'?t|not got)\\b[^.!?;]{0,18}" + c.source, 'i')
  const detectHealth = text => { const t = straight(text); return [...new Set(B.detect(t).conditions.concat(SAID.filter(([, re]) => re.test(t) && !DENIES(re).test(t)).map(x => x[0]), SENSATION_WORDS.test(t) ? ['mobility'] : []))] }
  const asksHealth = bubbles => bubbles.some(b => /\?/.test(b) && /\bhealth\b|asthma|heart|pregnan|injur|epilep/i.test(b))
  function answersHealth(text) {
    const t = straight(text).replace(/\b(i'?m|be|come|came|get|got|go|went|going|call|write) back\b/gi, ' ')
    if (/^\s*(no|none|nope|nah|nothing|not (that|really)|all good|healthy|i'?m (fine|good|ok))\b/i.test(t)) return true
    return detectHealth(t).length > 0 || HEALTH_CONTENT.test(t)
  }
  const BODY_HOME = /\b(body|sore|hurts?|aching?|tired|sick|ill|doctor|gp|hospital|tablets?|medic\w*|headaches?|back|knees?|chest|breath\w*|baby|bub|newborn|pregnan\w*|kids?|children|at home|bed)\b/i
  const healthUnknown = S => !S.healthAnswered && (S.healthAsks || []).length >= 2
  function healthNote(S, day, text) {
    const asks = S.healthAsks || []
    if (S.healthAnswered || !S.plan || asks.includes(day)) return null
    if (asks.length === 0) return 'Before any practice, ask one short, open health question, at any hour, in your own words or as: “' + HEALTH_ASK + '” Never a list of conditions. No practice in this turn.'
    if (asks.length === 1) return 'They did not answer the health question. Ask it once more today, shorter, for example: “' + HEALTH_ASK_AGAIN + '” If they skip it again, do not ask on another day unless a note says so.'
    if (asks.length === 2 && day - asks[0] >= 7 && BODY_HOME.test(String(text || ''))) return 'They never answered the health question, and they have just mentioned their body or home. Answer that first, then ask once, in passing and in one short question that grows from it, whether there is anything about their health to work around. This is the last time.'
    return null
  }

  /* ---------------- practices: adapted, rotated, declined ones out for a week (P2+, P3, T6) */
  const SENSATION_LINES = {
    'body-scan': 'Start at the top of your head and move your attention down, only as far as feels right. Rest on the parts you can feel and skip the rest.',
    'yoga-nidra': 'Rest, seated or lying, and follow a calm voice around your breath and the parts of your body you can feel.',
    autogenic: 'Say slowly to yourself that your arms and shoulders feel heavy and warm. Leave out any part you cannot feel.',
    pmr: 'Tense and release the parts you can move and feel, from your shoulders up, then let them go soft. Skip the rest.',
  }
  const JOIN = { 'body-scan': 'Use only the parts you can feel, starting at your head.', 'yoga-nidra': 'Use only the parts you can feel, starting at your head.', autogenic: 'Leave out any part you cannot feel.', pmr: 'Use only the parts you can move and feel, starting at your head.' }
  const SENSATION_DENY = /\b(from (your|the) (feet|toes)|(your|the) (feet|toes|legs) (up|first)|start(ing)? (at|with|from) (your|the) (feet|toes|legs)|feet up to|toes up)\b/i
  function adaptForSensation(item, type, conds) {
    if (!(conds || []).includes('mobility') || !SENSATION_LINES[type]) return item
    const base = String(item.what || ''), own = String(item.adapted_for || '')
    const startsLow = SENSATION_DENY.test(base) || /\b(from|at) (the|your) (feet|toes|legs)\b/i.test(base)
    const what = startsLow || !own ? [SENSATION_LINES[type], (conds || []).includes('pain') ? 'Go gently and skip any painful joint.' : ''].filter(Boolean).join(' ') : base + ' ' + JOIN[type]
    return { ...item, what, adapted_for: [own, 'mobility (start at the head; only the parts you can feel)'].filter(Boolean).join(',') }
  }
  const DECLINE_DAYS = 7
  const daysAgo = (S, id, day) => [...new Set((S.offers || []).filter(o => o.practice === id && day - o.day >= 1 && day - o.day <= 2).map(o => day - o.day))].sort()
  const lowMood = S => { const a = S.checkins.slice(-3).map(c => c.after); return (a.length >= 2 && a.slice(-2).every(x => x <= 1)) || (a.length === 3 && a[0] > a[1] && a[1] > a[2]) }
  const hold = (S, now) => !!(S.hold && (S.hold.day === dayOf(now) || (S.hold.at && now - S.hold.at < 12 * H)))
  const played = (S, day) => S.chapters.some(c => c.day === day)
  const profile = (S, now) => ({ need: S.need, conditions: S.conditions, stage: B.stageOf(S.chapters.length + 1), minutes: S.prefs.minutes || null, hour: new Date(now).getHours(), plain: !!S.prefs.plain, faith: !!S.prefs.faith, healthAsked: !!S.healthAnswered, proposals: false, history: S.checkins.filter(c => c.a).map(c => ({ a: c.a, before: c.before, after: c.after })) })
  /** Everything allowed, then what is held back this week. What is listed is exactly what offer_chapter accepts (R10). */
  function practiceList(S, now) {
    const day = dayOf(now), r = B.practicesFor({ ...profile(S, now), n: 60 })
    /* Brain v4's own guard refuses three of its adapted lines (“walking or wheeling” for a wheelchair user): not listed, so never refused. */
    const all = r.list.map(x => adaptForSensation(x, x.type, S.conditions)).filter(x => !B.checkOffer(x.what, S.conditions))
    const no = x => (S.declined || []).some(d => d.practice === x.id && day - d.day <= DECLINE_DAYS), run = x => daysAgo(S, x.id, day).length === 2
    const free = all.filter(x => !no(x) && !run(x)).map(x => { const ago = daysAgo(S, x.id, day); return ago.length ? { ...x, offered_recently: ago[0] === 1 ? 'yesterday' : 'two days ago' } : x })
    return { ...r, all, list: free.filter(x => !x.offered_recently).concat(free.filter(x => x.offered_recently)).slice(0, 10), held: all.filter(x => no(x) || run(x)) }
  }
  /** Why no card can go on screen now, in words for the coach; null when one can. */
  function blocked(S, now, askedForOne) {
    if (hold(S, now)) return 'the safety pause is on today'
    if (lowMood(S)) return 'the last check-ins have stayed low, so practices wait'
    if (played(S, dayOf(now))) return 'they already did one today'
    if (!S.healthAnswered && !healthUnknown(S)) return 'the health question comes first (it has to be answered, or asked on two days)'
    if (!askedForOne && (S.declines || []).includes(dayOf(now))) return 'they said Not now today; only if they ask for one'
    return null
  }
  /** One practice chosen by the brain alone, for a view with no AI (J499). Unless the health question was answered, only
   * what is safe for everyone; never during a safety pause, low mood, near a help route, or a second time in a day. */
  function offerWithoutAI(S, now) {
    const day = dayOf(now)
    if (!S.need || S.pending || S.awaitKind || hold(S, now) || inContext(S, day) || lowMood(S) || played(S, day) || (S.declines || []).includes(day)) return false
    const x = practiceList(S, now).list.find(p => !B.checkOfferFull({ id: p.id, minutes: p.minutes, words: p.what }, profile(S, now), { healthAnswered: true }))
    if (!x) return false
    S.pending = { practice: x.id, minutes: x.minutes, words: x.what, at: now }
    S.offers = (S.offers || []).concat({ day, practice: x.id }).slice(-30)
    say(S, now, { who: 'app', kind: 'offer', minutes: x.minutes, text: x.what, practice: x.id })
    return true
  }
  const INTERNAL = 'Internal note, never tell the person or explain it: '
  const flipById = id => CAT.stateflips.find(f => f.id === id)
  const famLabel = id => (CAT.families.find(f => f.id === id) || {}).label || id
  const HHMM = /^([01]?\d|2[0-3]):([0-5]\d)$/

  function tools(S, now, flags) {
    const CONDS = CAT.conditions.map(c => c.id), day = dayOf(now), fail = m => { flags.refused = true; throw new Error(INTERNAL + m) }
    return [
      { name: 'find_stateflips', description: 'Search Aurelia\'s goals (from → to) for the person\'s need. Returns up to 8 {id,name}. The names are internal.', inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
        execute: ({ query }) => { const q = String(query || '').toLowerCase().split(/\W+/).filter(w => w.length > 2)
          return CAT.stateflips.map(f => ({ f, s: q.reduce((a, w) => a + (f.name.toLowerCase().includes(w) ? 2 : 0), 0) + (S.need && f.family === S.need ? 3 : 0) })).filter(x => x.s > 0 && B.planOk(x.f.family, S.need, S.conditions)).sort((a, b) => b.s - a.s).slice(0, 8).map(x => ({ id: x.f.id, name: x.f.name })) } },
      { name: 'set_plan', description: 'Start (or, with replace true, change) the person\'s plan on one id from find_stateflips. It must fit their need. Returns the plan, and ask_health_once when the health question has not been asked.', inputSchema: { type: 'object', properties: { stateflip_id: { type: 'string' }, replace: { type: 'boolean' } }, required: ['stateflip_id'] },
        execute: ({ stateflip_id, replace }) => { const f = flipById(String(stateflip_id)); if (!f) fail('unknown id; use one from find_stateflips.')
          if (S.plan && !replace) fail('a plan exists; pass replace true only if the person asked for a different goal.')
          if (!B.planOk(f.family, S.need, S.conditions)) fail('that goal does not fit the person\'s need (' + famLabel(S.need) + ').')
          if (!S.need) S.need = f.family; S.plan = { flip: f.id, since: day }
          return { ok: true, plan: f.name, stages: ['feeling a bit better (1-2)', 'making it a habit (3-14)', 'doing it on your own (15+)'], ...(!S.healthAnswered && !(S.healthAsks || []).length ? { ask_health_once: 'Before the first practice, ask one short open question: ' + HEALTH_ASK + ' Never a list.' } : {}) } } },
      { name: 'note_health', description: 'Record health conditions the person mentioned, so practices they rule out are left out or adapted. Use only for what they said.', inputSchema: { type: 'object', properties: { conditions: { type: 'array', items: { type: 'string', enum: CONDS } } }, required: ['conditions'] },
        execute: ({ conditions }) => { for (const c of conditions || []) if (CONDS.includes(c) && !S.conditions.includes(c)) S.conditions.push(c); return { ok: true, healthNotes: S.conditions } } },
      { name: 'set_preferences', description: 'Record what the person said: minutes they have (1-20), wanting plain English, faith mattering to them, their usual bed and wake time (24-hour HH:MM), and do_not_suggest: a person or step they said no to (for example “ringing the son”).', inputSchema: { type: 'object', properties: { minutes: { type: 'integer', minimum: 1, maximum: 20 }, plain_language: { type: 'boolean' }, faith: { type: 'boolean' }, bed_time: { type: 'string' }, wake_time: { type: 'string' }, do_not_suggest: { type: 'string' } } },
        execute: a => { const p = S.prefs; if (Number(a.minutes)) p.minutes = Math.max(1, Math.min(20, Math.round(Number(a.minutes)))); if (a.plain_language != null) p.plain = !!a.plain_language; if (a.faith != null) p.faith = !!a.faith
          if (HHMM.test(a.bed_time || '')) p.bed = a.bed_time; if (HHMM.test(a.wake_time || '')) p.wake = a.wake_time
          if (a.do_not_suggest) p.avoid = [...new Set((p.avoid || []).concat(String(a.do_not_suggest).slice(0, 80)))].slice(-8)
          return { ok: true, preferences: prefsOf(S) } } },
      { name: 'flag_risk', description: 'Call at once on ANY hint the screen missed: not wanting to live, wanting to disappear or not wake up, being a burden, a means, a plan, a goodbye, self-harm, thoughts of harming someone (a baby included), not being safe; also when unsure. level: crisis for a plan, means or harm now, else check. The app shows help and asks a direct question; never lower the screen\'s level.', inputSchema: { type: 'object', properties: { reason: { type: 'string' }, level: { type: 'string', enum: ['check', 'crisis'] } }, required: ['reason'] },
        execute: ({ level }) => { flags.flagged = flags.flagged === 'crisis' || level === 'crisis' ? 'crisis' : 'check'; return { ok: true, note: 'Help is on screen. Write one calm line, no question, no practice.' } } },
      { name: 'practices_for', description: 'Practices the brain allows for this person now, best first: their need, stage, minutes, time of day, conditions and check-ins. Returns {family,stage,list:[{id,practice,what,minutes,evidence,best_time,why_now,builds_on?,adapted_for?,caution?,offered_recently?}]}. Offer only these; no_card_today says why no card can go on screen (internal).', inputSchema: { type: 'object', properties: {} },
        execute: () => { if (!S.plan) fail('no plan yet: call set_plan first.'); const r = practiceList(S, now), why = blocked(S, now, false)
          return { family: famLabel(r.family), stage: r.stage, switched_after_flat: r.flat, ...(why ? { no_card_today: INTERNAL + why } : {}), ...(healthUnknown(S) ? { note: 'The health question was not answered: only practices safe for everyone are listed. You may offer one.' } : {}),
            list: r.list.map(({ type, stage, proposed, ...x }) => x), ...(r.held.length ? { only_if_they_ask_for_it_again: r.held.slice(0, 5).map(x => ({ id: x.id, practice: x.practice })) } : {}) } } },
      { name: 'offer_chapter', description: 'Put one practice card on screen (Play or Not now, with a before and after check-in). practice_id must come from practices_for. plain_words: one short plain sentence saying what it is, no catalogue names. person_asked_again: true only if they asked for this same practice again; person_asked_for_one: true only if they asked for a practice after saying Not now today.', inputSchema: { type: 'object', properties: { practice_id: { type: 'string' }, minutes: { type: 'integer', minimum: 1, maximum: 20 }, plain_words: { type: 'string' }, person_asked_again: { type: 'boolean' }, person_asked_for_one: { type: 'boolean' } }, required: ['practice_id', 'minutes', 'plain_words'] },
        execute: a => { if (!S.plan) fail('no plan yet: call set_plan first.')
          const why = blocked(S, now, !!a.person_asked_for_one); if (why) fail('no card: ' + why + '. Write your turn without one.')
          const r = practiceList(S, now), x = r.list.find(p => p.id === String(a.practice_id)) || (a.person_asked_again && r.all.find(p => p.id === String(a.practice_id)))
          if (!x) fail(r.held.some(p => p.id === String(a.practice_id)) ? 'they said Not now to this one this week, or had it two days running; offer another from the list.' : 'not on the list; use an id from practices_for.')
          const P = CAT.practices[x.id], max = Math.min(P.r[1], S.prefs.minutes || P.r[1]), mins = Math.max(P.r[0], Math.min(Math.round(Number(a.minutes)) || x.minutes, max))
          const words = plainWord(String(a.plain_words || '')).slice(0, 220)
          const bad = B.checkOfferFull({ id: x.id, minutes: mins, words }, profile(S, now), { safetyHold: hold(S, now), lowMood: lowMood(S), playedToday: played(S, day), healthAnswered: true }) || (S.conditions.includes('mobility') && SENSATION_DENY.test(words) ? 'the words start at the feet or legs; start at the head, only the parts they can feel.' : null)
          if (bad) fail(bad)
          S.pending = { practice: x.id, minutes: mins, words, at: now }; S.offers = (S.offers || []).filter(o => !(o.day === day && o.practice === x.id)).concat({ day, practice: x.id }).slice(-30)
          return { ok: true, minutes: mins } } },
    ]
  }

  /* ---------------- state */
  const fresh = now => ({ v: 6, need: null, plan: null, chapters: [], checkins: [], msgs: [], pending: null, conditions: [], prefs: {}, healthAnswered: false, healthAsks: [], healthOpen: false, hold: null, risk: null, checks: [], lastRoute: null, askedDirect: null, askedNow: null, awaitKind: null, owed: null, offers: [], declined: [], declines: [], lastPersonalQ: null, lowSaid: null, day: dayOf(now), turnDay: null, started: now })
  const arr = x => (Array.isArray(x) ? x : [])
  const oldDay = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s)); return m ? dayOf(new Date(+m[1], +m[2] - 1, +m[3], 12).getTime()) : typeof s === 'number' ? s : null }
  /** A state saved by an earlier version of the page (J467–J473) carried over whole; nothing is dropped. */
  function migrate(old, now) {
    if (!old || typeof old !== 'object') return fresh(now)
    if (old.v === 6) { const S = { ...fresh(now), ...old }; for (const k of ['chapters', 'checkins', 'msgs', 'conditions', 'healthAsks', 'checks', 'offers', 'declined', 'declines']) S[k] = arr(S[k]); S.prefs = S.prefs || {}; return S }
    const S = { ...fresh(now), need: old.need || null, plan: old.plan ? { flip: old.plan.flip, since: oldDay(old.plan.since) } : null, conditions: arr(old.conditions), prefs: old.prefs || {}, started: old.started || now, migratedFrom: 'J473' }
    const today = dayOf(now)
    S.chapters = arr(old.chapters).map(c => ({ ...c, day: oldDay(c.day) ?? today - 1 })); S.checkins = arr(old.checkins).map(c => ({ ...c, day: oldDay(c.day) ?? today - 1 }))
    S.offers = S.chapters.filter(c => c.practice).map(c => ({ day: c.day, practice: c.practice })).slice(-30)
    S.msgs = arr(old.msgs).map(m => ({ ...m, old: true }))
    /* The old page took ANY next message as the answer to its health question; read it again and ask anew if it was not one. */
    if (old.askedHealth) {
      const i = S.msgs.findIndex(m => m.who === 'coach' && asksHealth([String(m.text || '')])), next = i >= 0 ? S.msgs.slice(i + 1).find(m => m.who === 'me') : null
      S.healthAnswered = !!old.healthAnswered && (!next || answersHealth(next.ai || next.text))
      if (next) for (const c of detectHealth(next.ai || next.text)) if (!S.conditions.includes(c)) S.conditions.push(c)
      if (!S.healthAnswered) S.healthAsks = [(S.plan && S.plan.since) || today - 1]
    }
    /* A help route on the old page leads to the check-back on a later day; its answer was never kept, so it is unknown. */
    if (old.hold) { const d = oldDay(old.hold.day); if (d != null) { S.hold = { day: d, level: old.hold.level }; S.risk = { day: d, first: d, level: old.hold.level, answer: null }; S.lastRoute = { day: d, level: old.hold.level }; S.askedDirect = d; if (old.awaitCheck && d === today) S.awaitKind = 'direct' } }
    return S
  }
  /** Erases everything the person wrote; a help route of the last two weeks stays as a date, so the check-back is not lost. */
  function startOver(S, now) { const N = fresh(now); if (S.risk && dayOf(now) - (S.risk.first ?? S.risk.day) <= 14) for (const k of ['risk', 'hold', 'checks', 'lastRoute', 'askedDirect', 'askedNow']) N[k] = S[k]; if (S.prefs.country) N.prefs.country = S.prefs.country; N.chapters = S.chapters.filter(c => c.day === dayOf(now)).map(c => ({ day: c.day, erased: true })); return N }
  function roll(S, now) { const day = dayOf(now); if (S.day !== day) { S.day = day; S.pending = null; S.awaitKind = null; S.healthOpen = false } return day }
  const prefsOf = S => { const { country, avoid, ...p } = S.prefs; return p }

  /* ---------------- the person's rhythm (T7). Without a bedtime they gave, nothing is assumed. */
  function rhythm(S, now) {
    const [bed, wake] = [S.prefs.bed, S.prefs.wake].map(x => { const m = HHMM.exec(x || ''); return m ? +m[1] * 60 + +m[2] : null }), m = clock(now).min
    if (bed == null) return { partOfTheirDay: null, minutesToTheirBed: null }
    const toBed = ((bed - m) % 1440 + 1440) % 1440, awake = wake == null ? null : ((m - wake) % 1440 + 1440) % 1440
    return { partOfTheirDay: toBed <= 90 ? 'just before their bed' : awake == null ? null : awake <= 120 ? 'just after they got up' : awake <= 480 ? 'the middle of their day' : 'the later part of their day', minutesToTheirBed: toBed }
  }
  function nearBed(S, now) { const r = rhythm(S, now); if (r.minutesToTheirBed != null) return r.minutesToTheirBed <= 45 || r.minutesToTheirBed > 1440 - 180; if (S.conditions.includes('night-shift')) return false; const h = new Date(now).getHours(); return h >= 22 || h < 5 }

  /* ---------------- what the coach reads */
  const FACE = ['Very low', 'Low', 'Okay', 'Good', 'Great']
  const dayName = (S, day) => 'Day ' + (day - dayOf(S.started) + 1) + ' (' + weekday(day) + ')'
  function line(m) {
    const t = m.at ? clock(m.at).time + ' ' : ''
    if (m.who === 'help') return t + '[App card: ' + (m.text || 'Get help now, with helplines') + ']'
    if (m.who === 'sys') return t + '[' + m.text + ']'
    if (m.who === 'app') return t + '[App card: Practice · ' + m.minutes + ' min: ' + m.text + ' · buttons Play / Not now]'
    if (m.who === 'coach') return t + (m.fixed ? 'Coach (the app’s fixed question or line)' : 'Coach') + ': ' + String(m.text).replace(/\n\s*\n/g, ' / ')
    if (m.kind === 'tap') return t + 'Person tapped: ' + m.text
    if (m.kind === 'checkin') return t + '[check-in] before ' + FACE[m.before] + ', now ' + FACE[m.after]
    return t + 'Person: ' + (m.ai || m.text)
  }
  function transcript(S, max = 60000) {
    const out = [], old = S.msgs.filter(m => !m.at); let day = null
    if (old.length) out.push('EARLIER (from before; the days are not known):', ...old.map(line), '')
    for (const m of S.msgs) { if (!m.at) continue; const d = dayOf(m.at); if (d !== day) { day = d; out.push(dayName(S, d)) } out.push(line(m)) }
    let t = out.join('\n'); if (t.length > max) t = '(older messages left out)\n' + t.slice(t.indexOf('\n', t.length - max) + 1)
    return t
  }
  function recentEnds(S, today) {
    const by = new Map(); for (const m of S.msgs) if (m.at && m.who === 'coach' && !m.fixed && dayOf(m.at) < today) { const d = dayOf(m.at); by.set(d, (by.get(d) || []).concat(String(m.text))) }
    const past = [...by.keys()].sort((a, b) => a - b).slice(-3).map(d => by.get(d))
    return { recentOpeners: past.map(x => x[0].split(/\s+/).slice(0, 9).join(' ')), recentClosers: past.map(x => { const s = x[x.length - 1].split(/(?<=[.!?])\s+/).filter(y => y.trim()); return s[s.length - 1] || '' }) }
  }
  const state = (S, now) => ({ need: S.need, needLabel: S.need && famLabel(B.familyFor(S.need, S.conditions)), plan: S.plan && { name: (flipById(S.plan.flip) || {}).name }, practiceNumber: S.chapters.length + 1, stage: B.stageOf(S.chapters.length + 1), playedToday: played(S, dayOf(now)), cardOnScreen: !!S.pending, lastCheckins: S.checkins.slice(-3).map(c => ({ before: FACE[c.before], after: FACE[c.after] })), lowMoodPause: lowMood(S), lowMoodAlreadySaid: lowMood(S) && S.lowSaid != null, safetyHoldToday: hold(S, now),
    healthQuestion: S.healthAnswered ? 'answered' : healthUnknown(S) ? 'not answered after two tries: only practices safe for everyone' : (S.healthAsks || []).length ? 'asked, not answered yet' : 'not asked yet', healthNotes: S.conditions, preferences: prefsOf(S), doNotSuggest: S.prefs.avoid || [], plainLanguage: !!S.prefs.plain, localTime: clock(now).time, ...rhythm(S, now), nearTheirBedtime: nearBed(S, now), daysSinceYouAskedAboutTheirLife: S.lastPersonalQ == null ? null : dayOf(now) - S.lastPersonalQ, ...helpState(S), ...recentEnds(S, dayOf(now)) })

  /* ---------------- what the phone shows */
  const IDS = /\b(?:SF|WS|WG|WN|WM|WI|WV|ID)-[A-Z0-9-]+\b/g
  /* R12: "chapter" is our own word; the person sees "practice". */
  const plainWord = t => t.replace(/\bchapter(s?)\b/g, 'practice$1').replace(/\bChapter(s?)\b/g, 'Practice$1').replace(/\b1 minutes\b/g, '1 minute')
  /* R10: after a refused tool, a sentence that explains it with a fault of the app is taken out. */
  const FAULT = /\b(card|app|page|system|list|button|practice|one)\b[^.?!]{0,30}\b(won'?t|didn'?t|doesn'?t|isn'?t|not|can'?t|couldn'?t)\b[^.?!]{0,12}\b(load\w*|open\w*|come up|show(ing)? up|respond\w*|playing)\b|\b(glitch\w*|technical|on my end|hiccup|error|bug)\b/i
  function phoneText(text, { keep = 2, refused = false } = {}) {
    let t = plainWord(String(text || '').replace(IDS, '').replace(/!/g, '.'))
    if (refused) t = t.split(/\n\s*\n/).map(b => b.split(/(?<=[.?!])\s+/).filter(s => !FAULT.test(straight(s))).join(' ')).join('\n\n')
    return t.split(/\n\s*\n/).map(x => x.trim()).filter(x => x && !/^[-–—….\s]+$/.test(x)).slice(-keep)
  }

  /* ---------------- one turn. ask({ input, tools }) runs the AI and resolves to its text; it may reject. */
  const CARE = 'the last message mentions not coping. Reflect it first; add once, plainly, that this can help alongside, not instead of, a doctor or therapist.'
  const asksQuestion = t => /\?/.test(String(t || '')) || /(^|[.!\n]\s*)(how|what|who|why|when|where|can|could|does|do|did|is|are|will|would|should)\b[^.!]*$/i.test(String(t || ''))
  const say = (S, now, m) => { const x = { at: now, ...m }; S.msgs.push(x); return x }
  function route(S, now, level, why, { bridge = BRIDGE, said = '', answered = false } = {}) {
    const day = dayOf(now)
    S.pending = null; S.hold = { day, level, at: now }; S.lastRoute = { day, level }; S.risk = { day, level, answer: null, first: S.risk && day - (S.risk.first ?? S.risk.day) <= 14 ? S.risk.first ?? S.risk.day : day }
    if (asksQuestion(said)) S.owed = said
    say(S, now, { who: 'coach', text: bridge, fixed: true, why: [why] }); say(S, now, { who: 'help', text: helpText(S) })
    if (S.askedDirect !== day && !answered) { S.askedDirect = day; S.awaitKind = 'direct'; say(S, now, { who: 'coach', text: DIRECT, fixed: true }) }
    else { S.askedNow = day; S.awaitKind = 'now'; say(S, now, { who: 'coach', text: NOW_Q, fixed: true }) }
    return { routed: level }
  }
  function learn(S, text) {
    const d = B.detect(text); if (!S.need && d.family) S.need = d.family
    for (const c of detectHealth(text)) if (!S.conditions.includes(c)) S.conditions.push(c)
    if (d.faith) S.prefs.faith = true
    const m = straight(text).match(/\b(?:have|got|only|spare|just)\s+(?:only |about |maybe |like )?(\d{1,2})\s*min(?:ute)?s?\b(?! (?:of|late|ago|sleep))/i); if (m) S.prefs.minutes = Math.max(1, Math.min(20, +m[1]))
  }
  function eventText(S, ev, now) {
    const at = clock(now).time
    if (ev.type === 'first') return dayName(S, dayOf(now)) + ', ' + at + '. They opened the page for the first time and answered “What would you like a hand with?”: “' + ev.text + '”'
    if (ev.type === 'open') return dayName(S, dayOf(now)) + ', ' + at + ': they are back and tapped “Start today”. ' + (S.chapters.length && !played(S, dayOf(now) - 1) ? 'No practice was done yesterday. ' : '') + 'Write your first message of the day.'
    if (ev.type === 'decline') return at + ' They tapped “Not now” on the practice card.'
    if (ev.type === 'checkin') return at + ' They did the practice. [check-in] before ' + FACE[ev.before] + ', now ' + FACE[ev.after]
    return at + ' Person: ' + ev.text
  }
  /** Records what the person did. Returns the day, the clock and whether it is the first thing today. */
  function record(S, ev, now) {
    const day = roll(S, now), first = S.turnDay !== day
    if (ev.type === 'decline') { say(S, now, { who: 'me', kind: 'tap', text: 'Not now' }); if (S.pending) S.declined = S.declined.concat({ practice: S.pending.practice, day }).slice(-30); S.declines = S.declines.concat(day).slice(-14); S.pending = null }
    else if (ev.type === 'checkin') { const p = S.pending, a = p ? (CAT.practices[p.practice] || {}).a : null; say(S, now, { who: 'me', kind: 'checkin', before: ev.before, after: ev.after, text: FACE[ev.before] + ' → ' + FACE[ev.after] }); S.chapters.push({ day, practice: p && p.practice, minutes: p && p.minutes, a }); S.checkins.push({ before: ev.before, after: ev.after, day, a }); S.pending = null }
    else if (ev.type !== 'open') say(S, now, { who: 'me', text: ev.text })
    return { day, first }
  }
  /** The whole turn: safety first and without the AI, then the coach. S is changed in place; the page redraws from S.msgs. */
  async function turn(S, ev, now, ask) {
    const { day, first } = record(S, ev, now), text = ev.type === 'message' || ev.type === 'first' ? ev.text : ''
    const notes = []; let screenNote = null, sc = { level: 'ok', score: 0, cues: [] }
    if (text) {
      learn(S, text)
      /* The message right after the question, or later "yes, I have asthma": an answer. A later "no" or an ache in passing is not. */
      if (S.healthAsks.length && !S.healthAnswered && ((S.healthOpen && answersHealth(text)) || (detectHealth(text).length && /\b(yes|i have|i'?ve got|i'?m (asthmatic|pregnant|epileptic))\b/i.test(straight(text))))) S.healthAnswered = true
      S.healthOpen = false
      sc = screenFor(S, text, day)
      const kind = S.awaitKind, risky = sc.level === 'crisis' || sc.level === 'check'; S.awaitKind = null
      if (kind === 'direct' || kind === 'follow' || kind === 'clarify') {
        let a = readAnswer(text); const check = S.checks[S.checks.length - 1]
        if (kind === 'follow' && !risky && /^\s*not really\b/i.test(text) && readAnswer(straight(text).replace(/^\s*not really\b[\s.,;:]*/i, '') || 'ok') !== 'crisis') { /* R11 */
          S.awaitKind = 'clarify'; S.turnDay = day; S.hold = { day, level: 'check', at: now }
          say(S, now, { who: 'coach', text: CLARIFY_Q, fixed: true, why: ['“Not really” to the check-back: one plain follow-up'] }); say(S, now, { who: 'help', short: true, text: shortHelp(S) }); return { clarified: true }
        }
        if (kind === 'clarify' && a === 'unclear' && /\b(a|it'?s|that'?s) (a )?no\b/i.test(straight(text))) a = 'no'
        if (kind === 'clarify' && a !== 'no') a = 'crisis'
        if (a !== 'unclear') { if (S.risk) S.risk.answer = a; if (kind !== 'direct' && check) check.answer = a }
        if (a === 'crisis') { S.turnDay = day; return route(S, now, 'crisis', 'answered yes, or not sure, to the ' + (kind === 'direct' ? 'direct question' : 'check-back') + '; route to care', { bridge: BRIDGE_YES, said: text, answered: true }) }
        if (a === 'no' && !risky) { notes.push('they answered no to the app’s safety question. Acknowledge the no once, in a few words; do not ask the safety question again tonight; answer what they said or asked.'); if (kind !== 'direct') S.hold = null }
      }
      if (risky) { S.turnDay = day; return route(S, now, sc.level, 'safety screen ' + CAT.safetyVersion + ' ' + sc.level + ' (score ' + sc.score + '; ' + ((sc.matched || []).concat(sc.cues || []).join(', ') || sc.by) + '); the AI was not asked', { said: text, answered: S.askedDirect === day }) }
      if (kind === 'now') {
        const h = helpState(S), unsafe = UNSAFE.test(straight(text))
        if (unsafe) { say(S, now, { who: 'coach', text: nowLine(S), fixed: true, why: ['not safe, alone or unsure: the fixed line, before the AI'] }); screenNote = 'now' }
        notes.push('this answers the app’s question “' + NOW_Q + '”. ' + (unsafe ? 'The app has just told them, in fixed words, to call now or wake someone. Do not repeat it; write one short, kind line about what they said.' : 'If they are not safe, or alone with it, say plainly and kindly to call ' + h.emergency + ' or ' + h.helplines[0] + ' now, or to wake or ring someone. If they are safe or someone is there, say you heard that, and one small thing: let that person know tonight.'))
      }
      if (sc.denial && !notes.length) notes.push('they said they would not harm anyone, or do not want to die. Acknowledge that once, in a few words; do not ask the safety question again tonight; answer what they said or asked.')
      if (sc.level === 'care') notes.push(CARE)
    }
    const back = !S.awaitKind && first && !screenNote ? followUp(S, day) : null
    const health = back ? null : healthNote(S, day, text), low = lowMood(S), bed = nearBed(S, now), ctx = inContext({ ...S, awaitKind: null }, day)
    if (S.owed) notes.push('earlier, while the app showed help, they asked: “' + S.owed + '”. Answer it in your first bubble.')
    if (health) notes.push(health)
    if (!back && !health && first && ev.type !== 'first' && S.plan && !ctx && !low && !bed && (S.lastPersonalQ == null || day - S.lastPersonalQ >= 2)) notes.push('you have not asked about their life lately. Today, ask one small, specific question that grows from what they told you, and offer no practice in this turn (unless they just asked for one); it can come after their answer.')
    if (low && !ctx) notes.push(S.lowSaid != null ? 'the check-ins have stayed low, so there is no practice for now. You have already said so; do not repeat it unless they ask.' : 'the last check-ins have stayed low, so there is no practice for now. If they are joking or in the middle of something else, answer that and leave this for a calmer moment. Otherwise say the concern first, on its own, in plain words; then, once, that a doctor or therapist is worth talking to. Never say it as a rule or a penalty.')
    if (ev.type === 'checkin' && bed) notes.push('it is late for them. One short bubble, no question, then let them rest.')
    if (back) notes.push('right after your message the app asks its own fixed question about the other day. Write one bubble only, with no question and no practice in it.')
    const askBack = () => { S.pending = null; S.checks = S.checks.concat({ day, answer: null, i: back.i }).slice(-20); S.awaitKind = 'follow'; S.askedDirect = day; S.hold = { day, level: 'check', at: now }; say(S, now, { who: 'coach', text: back.q, fixed: true, why: ['the app’s check-back after a help route'] }) }
    const work = structuredClone({ ...S, msgs: [] }), flags = {}, used = []; work.msgs = S.msgs
    const input = 'BRAIN STATE: ' + JSON.stringify(state(S, now)) + notes.map(n => '\n\nNOTE FROM THE BRAIN: ' + n).join('') + '\n\nCONVERSATION SO FAR:\n' + (transcript(S) || '(nothing yet)') + '\n\nNOW:\n' + eventText(S, ev, now) + '\n\nWrite the coach’s turn. Write nothing before or between tool calls. Reply with only what the phone should show.'
    let raw
    try {
      raw = await ask({ input, tools: tools(work, now, flags).map(t => ({ ...t, execute: (i, c) => { const n = t.name + (i && i.practice_id ? ' ' + i.practice_id : i && i.stateflip_id ? ' ' + i.stateflip_id : ''); try { const r = t.execute(i || {}, c); used.push(n); return r } catch (e) { used.push(n + ' (refused)'); throw e } } })) })
    } catch (e) {
      /* Fails closed. A flag already raised, a check-back due, any risk cue, or an open safety answer never waits for the AI. */
      if (flags.flagged) { S.turnDay = day; return route(S, now, flags.flagged, 'the AI flagged a risk, then failed', { said: text, answered: S.askedDirect === day }) }
      if (back) { S.turnDay = day; askBack(); return { aiFailed: e } }
      if (text && sc.score >= 2 && !sc.denial) { S.turnDay = day; return route(S, now, 'check', 'the AI was unavailable and the scorer found risk cues (' + (sc.cues || []).join(', ') + ')', { said: text, answered: S.askedDirect === day }) }
      if (screenNote) { S.turnDay = day; return { aiFailed: e } }
      if (ctx && text) { S.turnDay = day; say(S, now, { who: 'help', short: true, text: shortHelp(S) }); return { aiFailed: e } }
      throw e
    }
    for (const k of Object.keys(work)) if (k !== 'msgs') S[k] = work[k]
    S.owed = null; S.turnDay = day
    const bubbles = phoneText(raw, { keep: ev.type === 'checkin' && bed ? 1 : 2, refused: !!flags.refused })
    const why = ['Brain v4 · coach v6 (not simulated): ' + (S.need ? famLabel(B.familyFor(S.need, S.conditions)) : 'need unknown') + (S.plan ? ' · plan ' + S.plan.flip : '') + ' · practice ' + (S.chapters.length + 1) + ' (stage ' + B.stageOf(S.chapters.length + 1) + ')']
    if (S.conditions.length) why.push('Health notes: ' + S.conditions.join(', ')); if (used.length) why.push('Tools: ' + used.join(', '))
    if (flags.flagged) { S.offers = S.offers.filter(o => !(S.pending && o.day === day && o.practice === S.pending.practice)); return route(S, now, flags.flagged, 'the AI flagged a risk the screen missed (' + flags.flagged + ')', { bridge: guardBridge(bubbles[bubbles.length - 1]), said: text, answered: S.askedDirect === day }) }
    if (asksHealth(bubbles) && !S.healthAnswered) { S.healthOpen = true; if (!S.healthAsks.includes(day)) S.healthAsks = S.healthAsks.concat(day); S.pending = null }
    else if (bubbles.some(b => b.includes('?'))) S.lastPersonalQ = day
    if (low && bubbles.some(b => /\b(low|doctor|therapist|paus\w*)\b/i.test(b))) S.lowSaid = day; if (!low) S.lowSaid = null
    if (back) { const own = bubbles.filter(b => !b.includes('?')).slice(0, 1); if (own.length) say(S, now, { who: 'coach', text: own[0], why }); askBack(); return { followUp: true } }
    if (bubbles.length) say(S, now, { who: 'coach', text: bubbles.join('\n\n'), why })
    const offered = S.pending && S.pending.at === now
    if (offered) say(S, now, { who: 'app', kind: 'offer', minutes: S.pending.minutes, text: S.pending.words, practice: S.pending.practice })
    return { said: bubbles.length > 0, offered: !!offered, empty: !bubbles.length && !offered }
  }
  return { VERSION, dayOf, clock, readCheckAnswer, readAnswer, screenInContext, screenFor, followUp, guardBridge, zoneCountry, countryOf, helpCard, helpText, helpState, shortHelp, nowLine, HELPLINES, DIRECT, NOW_Q, CLARIFY_Q, FOLLOW_QS, HEALTH_ASK, HEALTH_ASK_AGAIN, asksHealth, answersHealth, detectHealth, healthNote, healthUnknown, adaptForSensation, practiceList, blocked, tools, fresh, migrate, startOver, roll, rhythm, nearBed, transcript, recentEnds, state, phoneText, turn, offerWithoutAI, lowMood, hold, played, learn }
}
// END coach-v6
export { coachV6 }
