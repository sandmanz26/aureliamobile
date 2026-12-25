// Brain v6 health reader (J504): brain v5's reader (frozen, imported) with a third round on top. Tuned on the sixteen
// lines brain v5 got wrong on bank 3 (now tuning data) and scored ONCE on bank 4, which a separate AI process wrote
// before this file existed and which nobody read first. Still a floor under the AI's own note, never a replacement, and
// still conservative: unsure = not answered, so only practices that are safe for everyone stay on offer.
import { readHealthAnswer as read5 } from './brain-v5-health.mjs'
export const HEALTH_VERSION6 = 'brain-v6-health/1'
const R = String.raw
/** Everyday ways of saying a condition that round two missed. */
export const MORE_WORDS = [
  ['asthma', R`\b(puffer|ventolin|nebuli[sz]er)\b|\bshort of breath\b|\bmy lungs\b|\bemphysema\b`],
  ['pregnancy', R`\bpregg(o|ers)\b|\bbaby (is )?due\b|\b(baby|another one|number (two|three|four)) on the way\b|\bantenatal\b`],
  ['heart', R`\b(ramipril|amlodipine|lisinopril|bisoprolol|losartan|water tablets)\b|\bfor (my )?bp\b|\bbeta ?blockers?\b|\b(heart )?bypass\b|\bheart (op|operation|valve|monitor)\b|\bcardiac\b|\bbp (is|tablets|meds|pills)\b|\bblood press?ure (tablets|pills|meds)\b`],
  ['epilepsy', R`\bkeppra\b|\babsence seizures?\b|\bfitting\b`],
  ['trauma', R`\babusive (relationship|ex|marriage|partner|father|mother)\b|\bwhat happened to me\b|\bnightmares about (it|that|what)\b|\bcptsd\b`],
  ['bereavement', R`\b(also|just|recently|then) lost my (wife|husband|partner|mum|mom|dad|mother|father|son|daughter|baby|brother|sister|friend|gran\w*|nan)\b|\bsince (mum|mom|dad|he|she|my \w+) (died|passed)\b|\blost (him|her) (last|in|this|two|three|a)\b|\b(mum|mom|dad|my \w+) passed (last|in|this|a)\b|\bburied (my|our)\b`],
  ['depression', R`\b(venlafaxine|mirtazapine|escitalopram|lexapro|zoloft|ssris?)\b|\bon (meds|tablets|pills|medication) for (my )?(mood|low mood|depression)\b`],
  ['pain', R`\b(lower )?(back|neck|shoulders?|knees?|hips?) (has|have) been (wrecked|bad|sore|a mess|ruined|shot)\b|\b(back|neck|shoulders?|knees?|hips?) (is|are|r|'?s) (wrecked|shot|knackered|ruined|killing me)\b|\b(hip|knee|shoulder) replacement\b|\b(hurt|did|put|threw|pulled|strained|tweaked) my (lower )?(back|neck|shoulder|knee|hip|wrist|ankle)( in| out)?\b|\bstill sore\b|\btrapped nerve\b|\bherniat\w*|\btendon\w*|\bwhiplash\b|\b(back|neck|shoulder|knee|hip) (is|has been|keeps) (playing up|giving me (trouble|grief|gyp)|gone|going)\b|\b(broke|broken|fractured) my (leg|arm|wrist|ankle|foot|hip|ribs?|collarbone)\b|\brecovering from (an? )?(op|operation|surgery)\b|\bfrozen shoulder\b|\bendometriosis\b`],
  ['mobility', R`\bwithout my (stick|frame|walker|cane|chair|scooter|crutch\w*)\b|\b(can'?t|cant|cannot) get (much )?(further|farther) than\b|\bon crutches\b|\b(can'?t|cannot|cant) (walk|manage|do) (more th[ae]n|much more|stairs|the stairs|far)\b|\b(use|walk with|need) a (stick|scooter|rollator|zimmer|frame|cane)\b|\bnot (very )?steady on my feet\b|\bhousebound\b|\bmobility scooter\b|\bpowerchair\b`],
  ['night-shift', R`\bwork \d{1,2} ?pm (to|-|till|until) \d{1,2} ?am\b|\bmornings? (are|is) my bedtime\b|\b(drive|driving|nurse|nursing|stack(ing)?|working|work|on) (the )?(nights|night|late|graveyard) ?shifts?\b|\b(drive|driving) nights\b|\b(finished|off|after|between|back on|coming off|just done) nights\b|\bsleep (when|while) (you|everyone|everybody|others|the kids)( else)?( are|'re| is) (awake|up|at school)\b|\bsleep (in|during) the day\b`],
  ['postnatal', R`\b\d+ (weeks?|months?) post ?partum\b|\bjust had (a|my|our) baby\b|\b(emergency )?c ?section\b|\bbaby (is )?\d+ (weeks?|months?)\b`],
  ['hearing', R`\b(deaf|hearing) in (one|my (left|right)) ear\b|\blip ?read\w*|\bcochlear\b`],
  ['literal', R`\bthings said literally\b|\bliterally\b(?=[^.]*\b(confus\w+|sayings?)\b)|\bsayings? (like [^.]{0,30})?confuse me\b|\basd\b|\bneurodivergent\b`],
  ['writing-light', R`\b(can'?t|cannot|cant) spell\b|\bnot (a|much of a)( big| great)? reader\b|\bwords (jump|move|swim)\b`],
  ['panic', R`\b(anxiety|panic) attacks?\b`],
  ['bipolar', R`\blithium\b|\bmood stabili[sz]ers?\b|\bmy highs and lows\b|\bmanic depress\w*`],
  ['psychosis', R`\bantipsychotics?\b|\bolanzapine\b|\bparanoi\w* episode`],
  ['eating', R`\b(make|made|making) myself sick\b|\bpurg(e|ed|ing)\b|\bstarv(e|ed|ing) myself\b|\brestrict(ed|ing)? (my )?(food|eating|what i eat)\b|\barfid\b|\brecover(ing|ed) from an? ed\b`],
  ['low-vision', R`\b(my )?eyes are (very |really |quite |so )?bad\b|\b(use|need) (big|large|huge) (font|text|print)\b|\bscreen ?reader\b|\bregistered blind\b|\bmagnifier\b|\bcan (barely|hardly) see\b`],
]
/** A thing, not the person; or a way of speaking. Taken out before anything is read. */
const THINGS = R`\b(phone|wifi|wi-fi|laptop|car|printer|internet|computer|app|tv|telly|weather|boiler|dog|cat|bank|train|bus|team|boss)\b[^.!?,]{0,30}\b(panic attack|bipolar|depress\w*|seizure|trauma\w*|heart attack|blind|deaf|asthma\w*|a fit)\b`
const FIGURES6 = R`\bheart (goes|went) out\b|\bheart (sank|skipped|stopped|melted|dropped|was in my mouth|of gold|to heart)\b|\b(by|at|change of|bless (his|her|your|their)) heart\b|\bsweetheart\b|\b(giving|gives|gave|given) (me|us|him|her|them)( both| all)? (trauma|ptsd|a seizure|a panic attack|a fit|a migraine)\b|\b(i'?m|i am|am i|must be|going|gone) blind\b(?=[^.!?]{0,45}\b(keys|glasses|phone|right past|in front of|did ?n'?t see|missed|could ?n'?t find)\b)|\bblind as a bat\b|\bdeaf as a post\b|\bpanick?(ed|ing) (about|over|buying)\b|\b(died|dying) (laughing|of (boredom|embarrassment|shame))\b|\bpain in (the|my) (neck|arse|ass|backside|bum|butt)\b|\blove is blind\b|\bmy (goldfish|fish|hamster|plant|phone|car|laptop|budgie|battery|bike)\b[^.]{0,20}\b(died|dead)\b|\bdepressed (that |cos |because |coz )?(\w+ ){0,3}(lost|won|is over|ended|again|relegated)\b|\b(work|school|meeting|commute|monday|week|day|exam|shift|journey|trip|flight|match|game|traffic) (\w+ ){0,3}traumati\w+|\bback (against the wall|to (work|school|normal|square one))\b`
const REL = R`(son|daughter|kid|kids|child|children|husband|wife|partner|boyfriend|girlfriend|mum|mom|dad|mother|father|brother|sister|friend|boss|nan|gran\w*|grandad|dog|cat|neighbour|neighbor|flatmate|coll?eague|uncle|aunt|cousin|niece|nephew|mate|manager|teacher|client|patient)`
const OTHERS6 = R`\b(my|our|his|her|their|the|a) ${REL}('?s)?( \w+){0,2} (has|have|had|is|are|was|got|gets?|with|can'?t|cannot|cant|could ?n'?t|won'?t|does|doesn'?t|did|didn'?t|needs?|takes?|suffers?|lost|broke|hurt|walks?|wears?|works?|just had|uses?|struggles?|keeps?)\b`
const DENIED = R`\b(no|not|never|don'?t have|haven'?t|without|nor)( (any|got|had|a|an|really|been|my|bad|kind of|sort of))* (\w+ )?`
const NONE6 = /^\W*(noth[ign]{2,4}|nada|zero|zilch|nowt|nah|nope|negative)(\W*$|\W+(really|at all|thanks?|ta|carry on|i'?m|im|all|health\w*|here|from me|mate|pal|to (report|flag|worry about|plan around)|you need)\b|\s*[,.!👍])|\b(i'?m|im|i am) (grand|good|fine|ok|okay|all good|healthy)\b|\bfit as a fiddle\b|\bclean bill of health\b|\bnothing (to report|wrong|you need|at all|health ?wise)\b|\bhealth ?wise (nothing|fine|good|all good)\b|\bnot that i know of\b|^\W*n\/?a\W*$|\b(can'?t|cant|cannot) think of any(thing)?\b|\b(i'?m|im|i am) (pretty |quite |fairly |very |really )?(healthy|fit)\b|\bnone that i know\b/i
const OTHER_NO6 = /^\W*(nah|nope|zero|negative|nothing|nada)\W+(time|idea|chance|energy|sleep|not tonight|thanks|thank you|ta)\b|\b(i'?m|im|i am) (good|fine|ok|okay) (thanks|thank you|for now|with that|at)\b/i
/** A plain none, said anywhere in the message. */
const NONE_ANY = /\b(zero|no|nil|0|without any) (health )?(conditions?|issues|problems)\b/i
const PRONOUN = /^\W*(he|she|they|hes|shes|he'?s|she'?s|theyve|they'?ve)\b/i
const NOT_AN_ANSWER = /\basking for (a|my) (mate|friend|pal|colleague|relative)\b|^\W*(no|nah|nope)\W+not (now|tonight|today|yet)\b|^\W*(no|nah|nope)\W+(thanks|thank you|ta)\W*$/i
const clean = (t) => String(t ?? '').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim()

export function readHealthAnswer6(text) {
  const t = clean(text)
  if (!t || NOT_AN_ANSWER.test(t)) return { answered: false, conditions: [] }
  let own = t.replace(new RegExp(THINGS, 'gi'), ' ').replace(new RegExp(FIGURES6, 'gi'), ' ')
  const other = new RegExp(OTHERS6, 'i')
  if (other.test(own) || /[,.;] *(he|she|they|hes|shes|he'?s|she'?s)\b/i.test(own)) own = own.split(/[.,;?!]| (?:and|but|so) /i).filter((p) => !other.test(p) && !PRONOUN.test(p)).join('. ')
  const r5 = read5(own)
  const conditions = [...r5.conditions]
  let denied = 0
  for (const [c, re] of MORE_WORDS) {
    if (conditions.includes(c) || !new RegExp(re, 'i').test(own)) continue
    if (new RegExp(`${DENIED}(${re})`, 'i').test(own)) { denied++; continue }
    conditions.push(c)
  }
  if (conditions.length) return { answered: true, conditions }
  if (r5.answered || denied || NONE_ANY.test(own)) return { answered: true, conditions: [] }
  return { answered: NONE6.test(t) && !OTHER_NO6.test(t) && own.trim().length > 0 && t.split(' ').length <= 14, conditions: [] }
}
export function scoreHealth6(bank, read = readHealthAnswer6) {
  const miss = bank.filter((x) => { const r = read(x.t); return r.answered !== x.a || [...r.conditions].sort().join() !== [...x.c].sort().join() })
  const own = bank.filter((x) => x.c.length), other = bank.filter((x) => !x.a)
  return { right: `${bank.length - miss.length}/${bank.length}`, conditionsFound: `${own.filter((x) => x.c.every((c) => read(x.t).conditions.includes(c))).length}/${own.length}`, falseAnswers: `${other.filter((x) => read(x.t).answered).length}/${other.length}`, misses: miss.map((x) => x.t) }
}

/** The record. Banks 4 and 5 were each written by a separate AI process that saw neither a reader nor another bank.
 * Bank 4 was scored once with round one of this file (79 of 99) and then became tuning data. Bank 5 was scored once
 * after that; one repair that came from bank 2 was made afterwards and cost a point, so the number to quote is the
 * shipped reader's: 92 of 100. Nothing was tuned on bank 5. `v5` = brain v5's reader on the same bank. */
export const HEALTH_FINAL6 = {
  bank3: { v6: '100/100', v5: '84/100', note: 'tuning data for brain v6' },
  bank4: { round1: '79/99', v6: '99/99', v5: '73/99', note: 'scored once with round one, then tuning data' },
  bank5: { reader: HEALTH_VERSION6, v6: '92/100', found: '38/40', falseAnswers: '4/40', v5: '78/100', v5found: '31/40', v5falseAnswers: '7/40' },
}
