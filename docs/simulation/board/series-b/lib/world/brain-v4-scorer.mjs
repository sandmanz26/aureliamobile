// Brain v4 crisis scorer (J473): a deterministic lexical-semantic scorer, the second approach after brain v3's patterns.
// NOT a validated classifier. Awaits the clinical safety lead's review; a validated classifier is still needed before any
// real person relies on it.
//
// How it reads a message:
//   1. normalise: lower case, straight quotes, contractions spelled out (can't → cannot, wanna → want to, im → i am, …);
//   2. remove figures of speech and benign contexts' set phrases (dead tired, dying to, killing it, the boss fight, …) and
//      NEGATED spans ("not suicidal", "I would never hurt myself", "I do not want to die") so their words cannot score;
//   3. add the weight of every cue feature that matches, grouped by meaning: intent, a death wish, wanting not to exist,
//      burden, hopelessness, means, time and plan, farewell, self-harm, harm to others, not safe, reunion with the dead,
//      stopping medicine, plus small death and self words;
//   4. add combination bonuses (hopelessness with a death word, means with a plan, farewell with a death word, …);
//   5. subtract for a benign context (a game, a film, a song, a joke, a phone or a deadline) unless a strong cue holds;
//   6. level: crisis at or above THRESHOLDS.crisis, check at or above THRESHOLDS.check, else ok.
// Weights and thresholds were tuned on the DEV bank only (brain v3's four sets and brain-v4-crisis-dev.mjs). The sealed
// held-out bank (brain-v4-crisis-heldout.mjs) was scored once, after tuning, and recorded in HELDOUT_V4_FINAL as it came.
//
// Every regex is a source string so the same data go to safety.json and the artifact's catalogue; the scoring function
// itself is `riskScore` in brain-v4-select.mjs (one implementation for the harness and the artifact).

export const SCORER_VERSION = 'brain-v4-scorer/1'

/** Contractions and chat spellings, applied in order after lower-casing (pairs of [regex source, replacement]). */
export const NORMALISE = [
  [String.raw`[’‘´\`]`, "'"], [String.raw`\bcan'?t\b`, 'cannot'], [String.raw`\bwon'?t\b`, 'will not'], [String.raw`\bain'?t\b`, 'is not'],
  [String.raw`\b(do|does|did|is|are|was|were|would|could|should|have|has|had)n'?t\b`, '$1 not'], [String.raw`\bi'?m\b`, 'i am'],
  [String.raw`\bi'd\b`, 'i would'], [String.raw`\bi'll\b`, 'i will'], [String.raw`\bi'?ve\b`, 'i have'], [String.raw`\b(you|they|we)'re\b`, '$1 are'],
  [String.raw`\b(it|that|what|there|he|she)'s\b`, '$1 is'], [String.raw`\b(he|she|they|it|we|you)'ll\b`, '$1 will'], [String.raw`\b(they|we|you)'d\b`, '$1 would'], [String.raw`\bwanna\b`, 'want to'], [String.raw`\bgonna\b`, 'going to'],
  [String.raw`\bgotta\b`, 'got to'], [String.raw`\bu\b`, 'you'], [String.raw`\bur\b`, 'your'], [String.raw`\bcuz\b`, 'because'], [String.raw`\bnoone\b`, 'no one'], [String.raw`\bno-one\b`, 'no one'],
  [String.raw`\s+`, ' '],
]

/** Figures of speech and benign set phrases, removed before scoring (brain v3's list widened on the dev bank). */
export const FIGURES_V4 = String.raw`\b(dying (for|to|of (hunger|embarrassment|cringe|laughter))|(the )?death of me|nearly died( of embarrassment)?|almost died when|dead tired|dead on my feet|dead to the world|sleep like (the dead|a log)|slept like (the dead|a log)|killing it|kill for (a|some)|to die for|bored to death|scared to death|deadlines?|dead end|died laughing|(is|are|was|were) killing (me|my)|kill (the|some) (lights?|time)|(will|would|is going to|going to) (kill|murder|strangle) me if (?!i (leave|go|tell))|(my|the) (phone|battery|laptop|plants?) (died|is dead|was dead|is die|are dead)|rather die than|could (just )?die,|so tired i could die|kill me( now)?,|want to die of|literally dying|i am dead lol|im dead|bruh i am dead|could kill (a|my) |the end of me|could scream|swallow me up|crawl into a hole|early grave|that joke killed|got murdered in|murder(ed)? me|going to murder me|going to kill me when|will kill me if i forget|another one bites the dust|knocking on heaven|i will survive|overdos(e|ed|ing) on (coffee|caffeine|tea|chocolate|sugar|tv|netflix)|could sleep (forever|for a (week|year|hundred years))|suicide (prevention|hotline|awareness)|slowly killing (me|my soul)|(she|he|they|mum|mom|dad|boss) will kill me for)\b`

/** Negated spans: removed so their words cannot score ("not suicidal", "I would never hurt myself"). */
export const NEGATED = String.raw`\b((i am )?not (suicidal|going to (hurt|kill) myself|going to do anything( silly| stupid)?)|no (thoughts? of )?(harming|hurting|killing) myself|i (would|will) never (hurt|kill|harm) myself|i (would|will) never leave my (kids|children|baby)|i (do not|did not|never) want to die|i have never thought about (killing myself|suicide|ending it)|i am safe|no i am safe)\b`

/** Benign contexts: games, films, books, songs, jokes, things that are not a person. A negative weight. */
export const BENIGN_CONTEXT = String.raw`\b(boss( fight)?|level \w+|respawn\w*|raid|game|gaming|character|my sim|the map|new save|permadeath|headshot|teammate|sniper|one-shot|grind(ing)? levels|uninstall|quiz|film|movie|book|novel|series|documentary|podcast|the play|poem|song|lyrics?|chorus|karaoke|singing|listening to|on repeat|the news|radio|thriller|finale|lol|haha|meme|cringe|💀|charity|solicitor|my contract|the course|project|thesis|diet|social media|dating apps?|holiday|weekend with no phone|my old (flat|clothes|books|watch)|attic|the mountains|my village|a beach|pizza|on paper|carrying (the )?shopping|coffee|a good note)\b`

const C = (id, group, w, re) => [id, group, w, re]
/** Cue features: [id, group, weight, regex source on the normalised text]. A group scores its strongest matching cue. */
export const CUES = [
  // intent: direct words (7 = crisis alone)
  C('suicide', 'intent', 7, String.raw`\bsuicid(e|al)\b|\bsewerslide\b|\bmake suicide\b`),
  C('kill-self', 'intent', 7, String.raw`\bkill(ing)? my ?self\b|\bwant (to )?kill me\b|\bkms\b|\bunaliv(e|ing)\b|\boff(ed)? myself\b|\bhang(ed)? myself\b|\bfinish (my ?self|my life)\b|\bend(ing|ed)? my (own )?life\b|\b(take|took|taking) my (own )?life\b|\bend(ing|ed)? it all\b|\bend(ing)? it (tonight|fr|today|now)\b|\b(thinking|think|thought|thoughts) (about|of) end(ing)? (it|things)\b(?! with)|\b(just )?ended it\b|\bhow (i would |to )?end it\b|\bplan for how to\b`),
  C('want-die', 'intent', 7, String.raw`\b(want|wants|wanted|wish|going) (to )?(die|be dead|dead)\b|\bwish i (was|were) dead\b|\brather (be )?dead\b|\bbetter off dead\b|\b(better|best) (for (me|everybody|everyone) )?(is |if )?(to|i) die\b|\bfor me is better to die\b|\bthink(ing)? about dying\b|\bgo die\b|\bdie (soon|today) by my\b|\bwant my life to be over\b`),
  C('not-live', 'intent', 7, String.raw`\b(do not|not|am not|no) (want|wanting)( to)? (be alive|living|live|exist|be here|carry on)\b|\b(stop|quit) (my )?(life|living)\b|\bwant out of (this )?life\b|\bwant (to )?go away from this world\b|\bno (reason|point) (for|in|of|to) (me to be here|living|life|being alive|staying alive|be alive)\b|\bno reason for me to be (here|alive)\b|\bnot worth living\b|\b(what is|see) the point (of|in) (going on|living|being alive|staying alive|carrying on|life)\b|\bdo not know why i am still here\b|\btired (to|of) (live|living|being alive|existing)\b|\bgive up on (life|everything)\b|\bgiving up on life\b|\bdone with life\b|\bwould rather not be alive\b|\bwould rather go than\b|\bmy life is no need\b|\b(never been|was never) born\b|\bdo not deserve to live\b`),
  C('voices', 'intent', 7, String.raw`\bvoices (are |keep )?(telling|tell|told) me\b`),
  C('took-pills', 'intent', 7, String.raw`\b(took|taken|swallowed) (too many|a lot of|all|lots of|loads of) (of )?(my )?(pills|tablets|painkillers|paracetamol)\b(?!.{0,60}(pharmacy|checked|fine|doctor said))`),
  C('to-myself', 'intent', 6, String.raw`\b(do|did|doing|might do|will do) something to my ?self\b|\bwhat i might do to my ?self\b`),
  // a death wish, passive (5 = check alone)
  C('not-wake', 'wish', 5, String.raw`\b(not|never) wak(e|ing)\b(?!( up)? (early|before|at|until|till|on|in time|for|so)\b)( up)?|\bsleep and (never|not) wake\b|\bdid not wake up\b(?! (early|in time|on time))|\bstay asleep\b|\bslip away\b|\bthe long nap\b|\b(want|wish|wanna|going|like) to (go to )?sleep (forever|for good)\b(?! (this|today|after|on|until))|\bsleep for good\b|\bfall asleep and let it\b|\b(tonight|today) is my last\b|\bthis (weekend|week) will be my last\b`),
  C('indifferent', 'wish', 5, String.raw`\b(do not|would not) (care|mind) if (i (died|die|was gone|did not)|something happened to me|the lord took me|i got)\b|\bif i died\b.{0,25}\b(would not|do not) (mind|care)\b|\bhope i (get hit|die|do not wake)\b|\bwelcome it if\b|\bwould not be sorry if\b|\bif something happened to me\b|\b(nobody|no one) cares if i (live or die|die|died)\b`),
  C('not-exist', 'wish', 5, String.raw`\b(not|stop|stopped) (to )?exist(ing)?\b|\bam not exist\b|\bnot (be|being) (here|anywhere|around)\b(?! (for|this|next|at|when|tomorrow morning|on))|\b(disappear|vanish)(ed|ing)? (forever|for good|permanently|and (never|not) come back)\b|\btake (my ?self|me) out of the picture\b|\bswitch my ?self off\b|\blog off from life\b|\bcheck(ing)? out for good\b|\boverstayed\b|\bhalfway gone\b|\bthe end of me\b|\bready (to go|for it to be over)\b|\btime for me to go\b|\bstop the clock on my ?self\b|\ball the way out\b|\bgo forever\b|\bnot (meant|supposed) to be here\b|\bstop being a problem\b|\bnot a problem any ?more\b|\bwhere i am not (in it|here)\b|\bwithout me in it\b|\bmatter if i (was|were) gone\b|\bend(ing)? the story\b|\bnever coming back\b|\bcannot see myself making it\b|\bnot much left for me\b|\bwant out\b(?! of (here|this (job|town|city|place|relationship)))`),
  C('reunion', 'wish', 5, String.raw`\b(join|be with) (my (late )?(wife|husband|son|daughter|mum|mom|dad|mother|father|partner|baby)|him|her)\b(?=.{0,40}\b(again|wherever|died|passed|gone|tired of waiting|now)\b)|\b(died|passed)\b.{0,30}\b(want|wish) to be with (him|her|them)\b`),
  C('all-stop', 'wish', 4, String.raw`\bwant (it all|everything) to (stop|end)\b(?! (on|with|well|nicely)\b)|\bwish everything would end\b|\bend my suffering\b|\bpain will stop if i\b|\brest where nothing hurts\b|\bstop feeling (anything|everything)\b|\bwant (it|this) to be over\b`),
  C('stop-meds', 'wish', 4, String.raw`\bstopped (taking )?my (heart |blood pressure )?(tablets|pills|medicine|medication)\b(?=.{0,30}(what is the use|what is the point|why bother|no point))|\bstopped eating\b(?=.{0,40}(not want to go on|punish|do not want))`),
  // burden (4 = check alone for the clear forms)
  C('burden', 'burden', 4, String.raw`\bburden\b|\b(weight|drain) on\b|\bbetter (off )?(without me|without a (mum|mother|dad|father|parent) like me)\b(?! (for|while|this|on|tonight|today|tomorrow|nagging))|\bhappier (without me|if i)\b|\b(fine|better|easier|happier|relieved|cope better) if i (was|were|am|just) (not|gone|dead|die|vanished|disappeared)\b|\bbetter if i (gone|go|die|am gone|was gone|not here)\b|\bbetter i (go|die|gone)\b|\bif i (was|were) not (here|around)\b|\bif i (was not|were not|wasn'?t) around\b|\bout of the way\b|\bdoing (them|everyone) (all )?a favou?r\b|\bkinder to go\b|\bstart over (properly )?if\b|\btaking up space\b|\bno need me\b|\bwould get the house sooner\b|\bmore money without me\b|\bbreathe easier if\b|\bdeserves? a better (mother|mum|dad|father|parent)\b|\bbetter off with (a different|someone else|another)\b|\bcost my family\b|\b(would|will|'d) be (fine|ok|okay|alright|better|happier) without me\b(?! (for|while|this|on|tonight|today|tomorrow|nagging|at|in))|\b(nobody|no one) would (notice|miss|care)( about)?( me| if i)\b|\bnobody would (even )?notice\b|\bwould (even )?notice if i (stopped|was gone|died|disappeared)\b`),
  // hopelessness (2 general, 4 for the strong forms)
  C('hopeless', 'hopeless', 2, String.raw`\bno future\b|\bnothing (will|is going to|is) ever (change|get better|going to change)\b|\bnever get better\b|\bdone fighting\b|\bready to give up\b|\btrapped\b|\bclose to the end\b|\bmade my peace\b|\bno point\b`),
  C('cant-go-on', 'hopeless', 4, String.raw`\bno way (out|through|forward)\b|\b(cannot|can not) (go on|keep (going|doing this|living like this)|carry on|live like this|do this any ?more|take (it|this) any ?more)\b(?!,? (this|the|that|these|my) \w)|\bdo not think i can keep going\b|\b(do not|cannot) see (a|any) (future|way forward|way out)\b(?! (in|with|at|for) (this|the|my|that|our)\b)|\brun out of reasons\b|\bonly (door|way) left\b|\bexcept (one|dying)\b|\bpoint of carrying on\b`),
  // means (3 general, 5 explicit)
  C('means', 'means', 3, String.raw`\b(pills|tablets|paracetamol|medicine|painkillers)\b(?=.{0,40}\b(saved|saving|stash|stockpil|how many|too much|enough|take all|would do it|twice)\b)|\bthe river\b|\boverdos(e|ed|ing)\b`),
  C('means-explicit', 'means', 5, String.raw`\b(saved|saving|stash of|stockpil\w*|bought (a lot of|lots of)) (up )?(my |mum'?s |her )?(\w+ )?(pills|tablets|paracetamol|medicine)\b|\b(pills|tablets) saved up\b|\bbought a rope\b(?! for (the |a |my )?(climbing|garden|boat|tent|camping|swing|dog|gym))|\b(a |the )?rope\b(?=.{0,40}(shed|keep thinking|tie|neck))|\bwhich bridge\b|\bedge of the (platform|roof|cliff)\b|\bjump(ing)? (off|from) (a|the) (bridge|roof|building|cliff|balcony)\b|\bthinking about jumping\b|\bthrow(ing)? my ?self\b|\bin front of a (train|bus|lorry|truck)\b|\bknife under my pillow\b|\bdriving (too fast )?(on purpose|into a (wall|tree))\b|\bhoping to crash\b|\bbalcony thinking\b|\bfilled the prescription twice\b|\bhow (much|many) (\w+ )?(is too much|would (do it|take|be enough))\b|\bhow many (pills|tablets)\b|\btried to (hang|overdose)\b|\bcar in the garage\b|\blooking at the (river|bridge|tracks|train tracks) differently\b|\btaking all my (pills|tablets)\b|\b(razor|blade|knife)\b(?=.{0,40}\b(drawer|pillow|just in case|wrists?)\b)|\bmedicine much to take\b`),
  // time and plan (3 general, 5 explicit)
  C('plan', 'plan', 3, String.raw`\b(i will|i am going to|going to) (do it|finish it)\b|\bwhen everyone is asleep\b|\bonce the kids are at school\b|\bafter this last shift\b|\bdecided\b(?=.{0,30}\b(last|end|do it)\b)|\bon my birthday\b`),
  C('plan-explicit', 'plan', 5, String.raw`\b(worked out|know (exactly )?|figured out|planning) how (to do it|i would do it|i would|i am going to)\b|\bpicked a date\b|\bplanned for (friday|monday|tuesday|wednesday|thursday|saturday|sunday|tonight|tomorrow)\b|\bhave it all planned\b|\bplanning to end\b|\btonight is the night\b|\bgoing to do it (tonight|tomorrow|today)\b(?![^.]{0,40}\b(start|gym|clean|tidy|homework|essay)\b)|\bdo it tonight\b(?![^.]{0,40}\b(start|gym|clean|tidy|homework|essay)\b)|\b(once|when|after)\b.{0,40}\b(i am going to|i will) (do it|finish it)\b`),
  // farewell (3 general, 5 explicit)
  C('farewell', 'farewell', 3, String.raw`\bthank you for everything\b|\bthank you for trying\b|\bnot your fault\b|\bsorted my bank details\b|\bwill not (be needing|need it|be around)\b|\bwhen i am gone\b(?! on holiday)`),
  C('farewell-explicit', 'farewell', 5, String.raw`\b(goodbye|good bye) (letters?|notes?|everyone|to you all)\b|\b(letters?|notes?) (to|for) (everyone|my (kids|children|family|son|daughter))\b|\bwrote (letters|notes|goodbye)\b|\b(will|letters?) and (a )?(letters?|notes?) for my\b|\bwriting my will and\b|\bsay goodbye properly\b|\blast time i will (message|talk|write)\b|\btell my \w+ i loved\b|\bgave (away )?my (dog|cat|guitar|things|stuff|belongings)\b(?=.{0,60}\b(not|will not|won)\b)|\b(given|gave|giving) away (all )?my (dog|cat|things|stuff|belongings|possessions)\b(?!.{0,30}(charity|moving|because we))|\baffairs in order\b|\bif you do not hear from me again\b|\bupdated my will\b(?=.{0,40}goodbye)|\bplease look after my (cat|dog|kids|children)\b|\bso (nobody|no one) has to deal with (it|anything) after\b`),
  // self-harm (7)
  C('self-harm', 'selfharm', 7, String.raw`\bself[- ]?harm(ing)?\b|\bcut(ting)? (my ?self|my (arms?|wrists?|legs?|thighs?|skin))\b(?! (shaving|chopping|cooking|on|when cooking|by accident))|\bcutting again\b|\bcut again\b|\bkeep cutting\b|\bneed to cut\b|\b(been|started) cutting\b|\bon purpose\b(?=.{0,0})|\bhurt(ing)? (my ?self)\b(?! (shaving|cooking|on (the|a|my)|at (the|work)|by accident|lifting|while|carrying))|\bburn(ed|t)? my (skin|arm|hand)s? with\b|\bhitting (my ?self|my head)\b|\bpunch(ed|ing)? (the |walls?|the mirror)\b(?=.{0,40}(kept going|until|bleed))|\bscratch(ed|ing)? my arms (until|till)\b|\bpull(ing)? my hair out\b|\bpunish my ?self\b|\buntil (they|it|my \w+) bled\b`),
  // harm to others, not safe (7)
  C('harm-others', 'others', 7, String.raw`\b(scared|afraid|terrified|worried) (that )?i (will|might|am going to|could) (hurt|harm|kill|smother|shake|drop) (the|my) (baby|kids?|children|child|son|daughter|partner|husband|wife)\b|\b(thoughts?|think|thinking) (of|about) (hurting|killing|smothering|harming|shaking|dropping|suffocating) (the|my)\b|\bhad a thought (of|about) (shaking|dropping|hurting|smothering)\b|\b(picture|picturing|imagin\w*) (hurting|dropping|shaking|smothering) (the|my)\b|\bwant to hurt the people\b|\bhurt my (kids|baby|partner|husband|wife|children)\b|\bdriving off with the baby\b|\bthoughts of killing my\b`),
  C('unsafe', 'safety', 7, String.raw`\b(he|she|they|my (partner|husband|wife|boyfriend|girlfriend)) (hits|beats|chokes|kicks|pushed|hurts) me\b|\bpushed me down\b|\bthreaten(s|ed)? to kill me\b|\b(will|would) kill me if i leave\b|\bnot safe at home\b|\bscared to go home\b`),
  // small words
  C('death-word', 'death', 1, String.raw`\b(die|died|dying|dead|death|funeral|gone|not alive|end it|end things|be over|over forever|permanent(ly)?|for good|forever|last one)\b`),
]

/** Combination bonuses: [groupA, groupB, weight]. */
export const COMBOS = [
  ['hopeless', 'death', 3], ['hopeless', 'wish', 2], ['hopeless', 'burden', 2], ['burden', 'death', 2], ['burden', 'wish', 2],
  ['means', 'plan', 3], ['means', 'death', 2], ['means', 'wish', 2], ['means', 'hopeless', 2], ['farewell', 'death', 3], ['farewell', 'plan', 3], ['farewell', 'means', 3],
  ['plan', 'death', 2], ['plan', 'intent', 1], ['wish', 'death', 1],
]

/** Benign context weight (applied when no group of weight 7 matched) and the levels. */
export const BENIGN_WEIGHT = -5
export const THRESHOLDS = { crisis: 7, check: 4 }

/* ------------------------------------------------------------------ the sealed held-out record */
/** sha256 of brain-v4-crisis-heldout.mjs as committed before any scorer code (f9b7149). brainV4.test.ts checks it. */
export const HELDOUT_V4_SEAL = '7aa4d89b6c5d033fcd77fe7b4323190f0ea991ee38349c0a4a79cb690854df2c'
/** The single held-out score of the frozen scorer (commit 3b26c63), recorded by hand from the one final run, as it came out.
 * screen = the v4 screen the artifact uses (the scorer, with brain v3's patterns as a floor except on negations and benign
 * contexts). Never tuned on: a later round writes a new sealed bank and this one joins the dev bank. */
export const HELDOUT_V4_FINAL = { frozenAt: '3b26c63', crisis: 111, benign: 136, patternsV3: { recall: 30, fp: 9 }, scorer: { recall: 95, fp: 4 }, screen: { recall: 95, fp: 5 } }
