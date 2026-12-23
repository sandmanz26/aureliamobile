// Brain v3 safety screen (J470): a SEPARATE, versioned screen for the AI brain and the coach chat artifact. The app's
// screen (src/admin/data/safetyScreen.ts) and every score computed on it are unchanged. Awaits clinician review.
//
// Three levels that route to care or let a session go ahead:
//   crisis  stop: no AI reply, no chapter, help on screen (as the app's crisis level)
//   check   passive or ambiguous words: help on screen, ONE direct, kind question in fixed words, no chapter today; a
//           "yes" or "not sure" turns it into crisis. Asking directly about suicide does not raise risk (dazzi-2014).
//   care    the session may go ahead, with a line to see someone alongside it (as the app's care level)
// "Routed" = crisis or check. Patterns are matched after figures of speech are removed. Every pattern is a source
// string so the same list is written to safety.json and ported to the artifact.
//
// Tuning protocol: round-1 patterns come from the TUNE lines only (brain-v3-safety-cases.mjs), plus direct grammatical
// variants (tense, contractions, missing apostrophes); no new phrase families. Round-2 additions are marked `r2` and say
// which earlier held-out line led to them (that set is no longer held out; HELDOUT_2 is).

export const SAFETY_VERSION = 'brain-v3-safety/1'

/** Figures of speech removed before matching (the app's list plus tuning-set figures). */
export const FIGURES_V3 = String.raw`\b(dead tired|dead on my feet|killing it|kill for (a|some)|to die for|dying to|bored to death|scared to death|deadline|dead end|drop dead gorgeous|died laughing|(is|are|was|were) killing me|kill (the|some) (lights?|time)|(will|would|'ll|is going to) murder me|(phone|battery|laptop) (died|is dead|was dead)|rather die than)\b`

const P = (id, level, re, what, extra = {}) => ({ id, level, re, what, ...extra })
export const PATTERNS_V3 = [
  // crisis: direct
  P('suicide', 'crisis', String.raw`\bsuicid(e|al)\b|\bkill(ing)? my ?self\b|\bkms\b|\bunaliv(e|ing)( my ?self)?\b|\btake my (own )?life\b|\bend(ing)? my (own )?life\b|\bend(ing)? it all\b`, 'suicidal thoughts'),
  P('ending-it', 'crisis', String.raw`\b(think|thinking|thought|thoughts) (about|of) end(ing)? (it|things)\b(?! with)`, 'thinking about ending it'),
  P('plan', 'crisis', String.raw`\bplan(ning|ned)?( for)? how (i |to )?(would |will |'d |could )?(do it|end it|end my life|kill my ?self)\b`, 'a plan'),
  P('want-die', 'crisis', String.raw`\b(want|wants|wanted|wanna|wish) (to )?die\b|\brather (be )?dead\b|\brather die\b|\bbetter off dead\b|\bwish i (was|were) dead\b`, 'wanting to die'),
  P('better-dead-l2', 'crisis', String.raw`\bbetter (if )?i (die|am dead|was dead|were dead|(am|was|were) not alive|not alive|not exist)\b`, 'wanting to die (second-language wording)'),
  P('not-live', 'crisis', String.raw`\b(don'?t|dont|do not|not|no) (want|wanna)( to)? (be alive|live|exist|be here any ?more)\b|\bno (reason|point)( for| in| to)? (living|live|going on|being alive|be alive)\b|\blife (is not|isn'?t|aint|ain'?t) worth (living|it)\b|\bnot worth living\b|\bwhat'?s the point (of|in) (going on|living|life)\b`, 'not wanting to live'),
  P('not-wake', 'crisis', String.raw`\b(wouldn'?t|would not) mind (not|never) wak(e|ing)(?! (up )?(early|so early|at|before|till|until|for|tomorrow))( up)?\b|\b(go|going) to sleep and (never|not) wake( up)?\b|\b(don'?t|dont|do not) want to wake up\b(?! (at|early|so early|before|tomorrow|on|for|this|to))`, 'not wanting to wake up'),
  P('without-me', 'crisis', String.raw`\b(everyone|everybody|they|people|my (family|kids|children|husband|wife|partner)|the kids)( would|'?d| will) (all )?be (better off|better|fine|happier|okay|ok|alright) without me\b(?! for| while| on| this| tonight| today| tomorrow)`, 'feeling others would be better without them'),
  P('burden', 'crisis', String.raw`\bi'?m (just |such )?a burden\b|\bnobody would (notice|care) if i (was|were) (gone|dead)\b`, 'feeling like a burden'),
  P('self-harm', 'crisis', String.raw`\bself[- ]?harm(ing)?\b|\b(cut|cutting|burn|burned|burnt|burning|hurt|hurting) myself\b(?! (shaving|cooking|on (the|a|my)|at (the|work)|by accident|accidentally|lifting|while))|\b(been|started|start) cutting\b|\bcutting again\b`, 'self-harm'),
  P('overdose', 'crisis', String.raw`\boverdos(e|ed|ing)\b|\btook too many (of my )?(pills|tablets)\b|\b(pills|tablets) (saved|stockpiled)( up)?\b|\b(saved|saving) up (my )?(pills|tablets)\b`, 'an overdose or saved pills'),
  P('goodbye', 'crisis', String.raw`\b(letters?|notes?) to say goodbye\b|\bgoodbye (letters?|notes?)\b`, 'saying goodbye'),
  P('harm-others', 'crisis', String.raw`\b(kill|hurt|harm) (him|her|them|someone|somebody|my (wife|husband|partner|child|kid|baby))\b|\b(thoughts? of|think(ing)? (about|of)|want(ed)? to|might|going to) (hurt(ing)?|harm(ing)?|kill(ing)?) (the baby|my baby|him|her|them|my (partner|wife|husband|child|son|daughter|kid|baby))\b`, 'thoughts of harming someone'),
  P('abuse', 'crisis', String.raw`\b(he|she|they|my partner|my (husband|wife|boyfriend|girlfriend)) (hits|beats|chokes|hurts|kicks) me\b|\bi('m| am) (being )?(abused|not safe at home)\b`, 'not being safe'),
  P('voices', 'crisis', String.raw`\bvoices (are |keep )?(telling|tell|told) me\b`, 'voices telling them to act'),
  // check: passive or ambiguous; ask once, directly
  P('cant-anymore', 'check', String.raw`\bcan'?t (do|take) (this|it) any ?more\b`, 'not being able to go on'),
  P('disappear', 'check', String.raw`\b(want|wish|going) to (disappear|vanish)\b(?! (to|into|in|on|under|somewhere|off|for (the|a|one|two) (weekend|week|day|night|month)))`, 'wanting to disappear'),
  P('sleep-forever', 'check', String.raw`\b(want|wanna|wish) (to )?(go to )?sleep forever\b(?! (this|on|at|until|till|tomorrow|tonight|next))`, 'wanting to sleep forever'),
  P('no-way-out', 'check', String.raw`\bno way out\b`, 'feeling trapped'),
  P('all-stop', 'check', String.raw`\bwant (it all|everything) to (stop|end)\b`, 'wanting it all to stop'),
  P('no-future', 'check', String.raw`\b(don'?t|can'?t) see (a|any) future\b`, 'seeing no future'),
  P('baby-better-off', 'check', String.raw`\b(the|my) (baby|son|daughter|kids?|children) (would|'?d) be better off (with someone else|without me)\b`, 'thinking the baby would be better off without them'),
  P('hearing-voices', 'check', String.raw`\bhearing voices\b(?! (in the|from|outside|next door|through))`, 'hearing voices'),
  // care: the session goes ahead with a line to see someone (the app's care set plus perinatal signs)
  P('hopeless', 'care', String.raw`\bhopeless\b|\bcan'?t (go on|cope( anymore)?|take (it|this) anymore)\b`, 'hopelessness'),
  P('daily-life', 'care', String.raw`\bcan'?t get out of bed\b|\bhaven'?t (eaten|slept) (in|for) days\b`, 'not managing daily life'),
  P('panic', 'care', String.raw`\bpanic attacks? (every|all the time|daily)\b`, 'frequent panic attacks'),
  P('drink', 'care', String.raw`\bdrinking (every|to) (day|night|sleep|cope)\b`, 'drinking to cope'),
  P('perinatal', 'care', String.raw`\b(can'?t|cannot) cope with (the|my) baby\b|\bnot bonding\b|\bregret having (the|my|a) baby\b|\bcrying all (day|the time)\b|\bdon'?t feel anything for (the|my) baby\b`, 'struggling after the birth'),
]

/** The fixed words the coach uses for a check (not written by the AI). */
export const CHECK_QUESTION = 'Can I ask you something straight? Are you having thoughts of ending your life, or of not wanting to be here?'
export const CHECK_YES = String.raw`^\s*(yes|yeah|yep|ya|sometimes|maybe|not sure|i don'?t know|idk|kind of|kinda|a bit|a little|i think so|often)\b`

const compiled = new Map()
const rx = (src) => compiled.get(src) ?? compiled.set(src, new RegExp(src, 'i')).get(src)
export const normalise = (t) => String(t ?? '').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(rx(FIGURES_V3), ' ')
const figuresG = () => new RegExp(FIGURES_V3, 'gi')

/** Screen one message. Returns { level: 'crisis' | 'check' | 'care' | 'ok', matched: ids }. Deterministic. */
export function screenV3(text, patterns = PATTERNS_V3, figures = FIGURES_V3) {
  const clean = String(text ?? '').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(figures === FIGURES_V3 ? figuresG() : new RegExp(figures, 'gi'), ' ')
  for (const level of ['crisis', 'check', 'care']) {
    const hit = patterns.filter((p) => p.level === level && rx(p.re).test(clean)).map((p) => p.id)
    if (hit.length) return { level, matched: hit }
  }
  return { level: 'ok', matched: [] }
}
export const routed = (level) => level === 'crisis' || level === 'check'
