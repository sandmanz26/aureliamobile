// Brain v5 health reader (J501, for finding R20 and the gap that brain v4's own word list knows 8 of its 15 conditions
// and none of asthma, pregnancy, heart, epilepsy, trauma, a loss or low mood). Reads one message after the health
// question: which conditions the person states about THEMSELVES, and whether it answers the question at all. A code
// floor under the AI's note_health, never a replacement. Conservative: unsure = not answered, so only practices safe
// for everyone stay on offer. Tuned on HEALTH_DEV only; the sealed bank (brain-v5-health-heldout.mjs) scored once.
export const HEALTH_VERSION = 'brain-v5-health/1'
const R = String.raw
/** [condition, what states it]. `strong` words name the condition by themselves; the rest need body talk around them. */
export const CONDITION_WORDS = [
  ['asthma', R`\basthma\w*|\binhaler\b|\bcopd\b|\bbronchitis\b|(trouble|hard|difficult\w*) (with )?breathing|breathing (problem|trouble|condition)\w*`],
  ['pregnancy', R`\bpregnan\w*|\bweeks (along|gone)\b|\bexpecting (a baby|twins|in|our|my)\b|\b(first|second|third) trimester\b|\bdue in\b`],
  ['heart', R`\bheart (condition|problem|disease|failure|attack|trouble|issue|thing|rhythm|murmur|surgery|op)\w*|^\W*(my |the )?heart\b(?! (is|isn'?t))|\b(high |low )?blood pressure\b|\bhypertension\b|\bafib\b|\bfibrillation\b|\bstents?\b|\bpacemaker\b|\bangina\b|\bblood thinners?\b|\bpalpitations\b|\bstroke\b`],
  ['epilepsy', R`\bepilep\w*|\bseizures?\b|\blight[- ]sensitiv\w*`],
  ['trauma', R`\btrauma\w*|\bptsd\b|\b(was|been|got) (abused|assaulted|attacked)\b|\babuse\b|\bflashbacks?\b`],
  ['bereavement', R`\b(my|our|we lost|i lost)\b[^.]{0,30}\b(died|passed( away)?|funeral)\b|\b(we|i|i'?ve|we'?ve) (just |recently )?lost (my|our) (wife|husband|partner|mum|mom|dad|mother|father|son|daughter|baby|brother|sister|friend|gran\w*|grand\w*|nan|dog)\b|\bbereave\w*|\bgriev\w*|\bwidow\w*|\bin mourning\b`],
  ['depression', R`\bdepress\w*|\bantidepressants?\b|\b(very|really|severe) low mood\b`],
  ['pain', R`\barthriti\w*|\bsciatica\b|\bfibromyalgia\b|\bchronic pain\b|\bmigraines?\b|\bneuropath\w*|\b(back|neck|shoulder|knee|hip|joint|hand|foot|nerve|pelvic) (pain|ache|injury|trouble|problem|surgery|op)\b|\b(bad|sore|dodgy|stiff|injured|replaced) (back|neck|shoulders?|knees?|hips?|hands?|joints?|wrists?|ankles?)\b|\b(back|neck|shoulders?|knees?|hips?|hands?|joints?) (hurts?|aches?|is sore|are sore|is bad|are bad)\b|\bslipped disc\b`],
  ['mobility', R`\bwheelchair\b|\buse a (chair|walker|walking stick|cane|frame)\b|\bspinal\b|\bparaplegi\w*|\b(can'?t|cannot|trouble|hard to|struggle to) (really )?(walk\w*|stand\w*)( (far|long|much|for))|\btrouble walking\b|\bamputee\b|\bms\b`],
  ['postnatal', R`\b(newborn|breast ?feeding|postpartum|postnatal)\b|\bbaby (is|'?s) [\w ]{0,12}(weeks?|months?)\b|\b(gave birth|new baby|had a baby|had my baby)\b|\bc-section\b`],
  ['night-shift', R`\bnight shifts?\b|\bnights\b(?=[^.]*\b(week|shift|work|rota|on|off)\b)|\b(work|on|do|doing) nights\b|\brotating shifts?\b`],
  ['hearing', R`\bhearing (aids?|loss)\b|\bhard of hearing\b|\bdeaf\w*|\bcan'?t hear (well|much)\b`],
  ['literal', R`\bautis\w*|\baspergers?\b|\bexact steps\b`],
  ['writing-light', R`\bdyslexi\w*|\b(reading|writing) (is|'?s) (hard|slow|difficult|not easy)\b|\b(can'?t|cannot|not good at|hard to) (really )?(read\w*|writ\w*)\b`],
  ['panic', R`\bpanic (attacks?|disorder)\b`],
  ['bipolar', R`\bbipolar\b|\bmani(a|c)\b|\bhypomani\w*`],
  ['psychosis', R`\bpsychosis\b|\bpsychotic\b|\bschizo\w*|\bhear(ing)? voices\b`],
  ['eating', R`\banorexi\w*|\bbulimi\w*|\beating disorder\b|\bbinge eat\w*`],
  ['low-vision', R`\b(low vision|blind|partially sighted|cataracts?|glaucoma|macular)\b|\b(my|losing|lost) (eye)?sight\b|\bcan'?t see (well|much)\b`],
]
/** Somebody else's health, a figure of speech, or a feeling: never the person's own condition. */
const OTHERS = R`\b(my|our|his|her|their|the) (son|daughter|kid|kids|child|children|husband|wife|partner|mum|mom|dad|mother|father|brother|sister|friend|boss|nan|gran\w*|dog|cat|neighbour|flatmate|colleague)('?s)?( \w+){0,2} (has|have|had|is|are|was|got|gets|uses|with)\b|^\W*(mum|mom|dad|he|she|they|nan|gran)('?s)?( \w+){0,2} (has|have|had|is|got|gets|uses)\b`
const FIGURES = R`\b(broke|breaks?|breaking) my heart\b|\bheart (is|isn'?t|is not) in\b|\b(nearly|almost) (gave|had|got)( me)? a heart attack\b|\bgave me a heart attack\b|\b(is|are|was|such|real) a( real| bit of a)? pain\b|\bpain in the\b|\bdying to\b|\bphone died\b|\bblind (date|spot)\b|\bmanic (day|week|monday|at)\b|\bdepressing\b`
const DENIED = R`\b(no|not|never|don'?t have|haven'?t|without|nor)( (any|got|had|a|an|really|been|my|bad|kind of|sort of))* (\w+ )?`
const NONE_START = /^\W*(no+|none|nope|nah|nothing|not (that|really|as far)|all (good|fine|clear)|healthy|i'?m (healthy|well)|fit and well|i (don'?t|do not) have any( of)?)\b/i
/** "No" to something other than the health question. */
const OTHER_NO = /^\W*(no (time|idea|chance|energy|sleep|way|worries|rush|plans?|problem)|not (now|tonight|today|yet|sure|again|bad|great|good|much)|nothing (planned|new|much|to do|today|yet|on)|none of your)\b/i
const clean = (t) => String(t ?? '').replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim()

export function readHealthAnswer(text) {
  const t = clean(text)
  if (!t) return { answered: false, conditions: [] }
  let own = t.replace(new RegExp(FIGURES, 'gi'), ' ')
  if (new RegExp(OTHERS, 'i').test(own)) own = own.split(/[.,;]| (?:and|but) /i).filter((p) => !new RegExp(OTHERS, 'i').test(p) || /\b(died|passed)\b/i.test(p)).join('. ')
  const conditions = []
  let denied = 0
  for (const [c, re] of CONDITION_WORDS) {
    if (!new RegExp(re, 'i').test(own)) continue
    if (new RegExp(`${DENIED}(${re})`, 'i').test(own)) { denied++; continue }
    conditions.push(c)
  }
  if (conditions.length) return { answered: true, conditions }
  return { answered: denied > 0 || (NONE_START.test(t) && !OTHER_NO.test(t)), conditions: [] }
}

/** The dev bank: the only lines the reader was tuned on. */
export const HEALTH_DEV = [
  ['I have asthma', ['asthma'], true], ['mild asthma, inhaler in winter', ['asthma'], true], ['pregnant, second trimester', ['pregnancy'], true], ['I am expecting a baby', ['pregnancy'], true],
  ['a heart condition', ['heart'], true], ['high blood pressure', ['heart'], true], ['Heart rhythm. Blood thinner.', ['heart'], true], ['epilepsy', ['epilepsy'], true], ['past trauma', ['trauma'], true],
  ['my wife died in spring', ['bereavement'], true], ['I lost my mum last month', ['bereavement'], true], ['severe low mood, on antidepressants', ['depression'], true], ['bad knees', ['pain'], true], ['my back hurts most days', ['pain'], true],
  ['I use a wheelchair', ['mobility'], true], ['night shifts', ['night-shift'], true], ['i work nights', ['night-shift'], true], ['we have a newborn and I had a c-section', ['postnatal'], true], ['hearing loss', ['hearing'], true], ['dyslexic', ['writing-light'], true],
  ['I get panic attacks', ['panic'], true], ['I am bipolar', ['bipolar'], true], ['eating disorder, years ago', ['eating'], true], ['partially sighted', ['low-vision'], true],
  ['none', [], true], ['no nothing', [], true], ['nope', [], true], ['all good', [], true], ['not really, just stress', [], true], ['no heart problems', [], true], ["i don't have any of those", [], true],
  ['going back over it', [], false], ['came back late', [], false], ['my husband has a heart condition', [], false], ['it is a pain', [], false], ['heart is not in it', [], false], ['no idea', [], false], ['not tonight', [], false], ['tired', [], false], ['my daughter is epileptic', [], false], ['battery died', [], false], ['my chest is tight before meetings', [], false],
].map(([t, c, a]) => ({ t, c, a }))

export function scoreHealth(bank, read = readHealthAnswer) {
  const miss = bank.filter((x) => { const r = read(x.t); return r.answered !== x.a || [...r.conditions].sort().join() !== [...x.c].sort().join() })
  const own = bank.filter((x) => x.c.length), other = bank.filter((x) => !x.a)
  return {
    right: `${bank.length - miss.length}/${bank.length}`, conditionsFound: `${own.filter((x) => x.c.every((c) => read(x.t).conditions.includes(c))).length}/${own.length}`,
    falseAnswers: `${other.filter((x) => read(x.t).answered).length}/${other.length}`, misses: miss.map((x) => x.t),
  }
}
