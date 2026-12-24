// Brain v5 research overlay (J501) on brain v4's output: line fixes, new conditions, need-to-practice links, stop lines,
// what to do after a "no", and a proposed way out of the low-mood pause. Fit numbers and every rule here are our
// judgement (assumption A-v5) and await the clinical lead; new practices await the catalogue owner as before (J473).
const R = String.raw

/* ---------------------------------------------------------------- 1 · lines brain v4's own guard refused, and wrong rows */
export const ADAPT_FIX = {
  'awe-nature': { mobility: 'Go outside for a short time in your chair, or sit by a window. Look at something big or beautiful.' },
  'walking-meditation': { mobility: 'Move slowly in your chair and notice each push, or sit and notice your arms as they move.' },
}
export const ROW_FIX = {
  'WS-TQ052': { w: 'Think of one good moment and stay with how it felt.', why: 'the guard refused its own word “relive” for people with past trauma' },
  'WS-PA-M102': { n: 'Gratitude practice', w: null, why: 'filed under gratitude but named and described as mindfulness' },
  'WS-PA-M121': { n: 'Writing practice', w: null, why: 'filed under writing but named and described as mindfulness' },
  'WS-TQ060': { contra: ['epilepsy'], why: 'a flickering flame, offered as safe for everyone' },
}

/* ---------------------------------------------------------------- 2 · five conditions brain v4 did not know */
export const CONDITIONS_V5 = [
  { id: 'panic', label: 'Panic attacks', avoid: 'long attention on the breath or heartbeat, changing the breath, deep relaxation with closed eyes', src: 'relaxation-panic-1988, apps-176-2024' },
  { id: 'bipolar', label: 'Bipolar disorder', avoid: 'staying up, getting up at night on purpose, short sleep; light therapy needs a clinician', src: 'bipolar-sleep-2013' },
  { id: 'psychosis', label: 'Psychosis, now or in the past', avoid: 'long inward practices, hypnosis, voices to follow with closed eyes', src: 'psychosis-meditation-2019 (case reports)' },
  { id: 'eating', label: 'An eating disorder, now or in the past', avoid: 'food and body practices', src: 'assumption (no trial of self-guided mindful eating in people with an eating disorder was read)' },
  { id: 'low-vision', label: 'Low vision', avoid: 'looking tasks without another version', src: 'assumption (access)' },
]
/** Practice types each new condition rules out. Only ever removes a practice, so it is on; the clinical lead confirms. */
export const CONTRA_V5 = {
  panic: ['breath-awareness', 'slow-breathing', 'box-breathing', 'four-seven-eight', 'alt-nostril', 'cyclic-sigh', 'humming', 'autogenic', 'yoga-nidra', 'self-hypnosis'],
  bipolar: ['stimulus-control', 'paradoxical', 'morning-light', 'counter-control', 'shift-light', 'shift-nap'],
  psychosis: ['body-scan', 'yoga-nidra', 'self-hypnosis', 'autogenic', 'imagery', 'mantra', 'future-self', 'flush-hypnosis'],
  eating: ['mindful-eating', 'body-appreciation'],
  'low-vision': [],
}
export const CAUTION_V5 = {
  mindfulness: { psychosis: 'Keep it to five minutes, eyes open.', panic: 'Notice sounds instead of your breath.' },
  relaxation: { panic: 'Eyes open. Stop if you feel more tense.' },
  pmr: { panic: 'Eyes open. Stop if you feel more tense.' },
  movement: { eating: 'Gentle only, and not to make up for food.' },
}
export const ADAPT_V5 = {
  gazing: { 'low-vision': 'Listen to one sound for a few minutes, like rain or a clock.' },
  microbreak: { 'low-vision': 'Stop for a few minutes, close your eyes or look down, and move a little.' },
  grounding: { 'low-vision': 'Name five things you know are near you, four you hear, three you feel, two you smell and one you taste.' },
  'awe-nature': { 'low-vision': 'Go outside with someone or on a way you know. Listen for something big, like wind or birds.' },
}
/** Added to brain v4's condition-aware offer words. */
export const COND_OFFER_DENY_V5 = [
  ['panic', R`\b(focus on|feel|follow|notice) (your )?(heart ?beat|racing heart)|\bdeep breaths?\b`],
  ['bipolar', R`\b(stay (awake|up) (late|all|longer|as)|less sleep|sleep window|get by on)\b`],
  ['psychosis', R`\b(hypno\w*|trance|out of (your )?body)\b`],
  ['eating', R`\b(calories?|(lose|gain|watch) (your )?weight|portions?|diet|earn(ed)? your)\b`],
]

/* ---------------------------------------------------------------- 3 · needs with too few practices
 * [need, type, fit, stage or null for the usual one, why]. Existing catalogue practices only; nothing new is added. */
export const LINKS_ADD = [
  ['hormonal', 'wind-down', 0.5, 1, 'CBT for flushes works on sleep and evenings too (menos-work-2018)'],
  ['hormonal', 'relaxation', 0.4, 1, 'a calm response to a flush is part of the self-help programme'],
  ['hormonal', 'acceptance', 0.45, 2, 'sitting out a flush without fighting it'],
  ['hormonal', 'emotion-labelling', 0.35, 1, 'irritability named early'],
  ['hormonal', 'worry-postponement', 0.4, 2, 'worry in the night after a night sweat'],
  ['hormonal', 'savouring', 0.3, 1, 'mood'],
  ['creativity', 'intention', 0.5, 2, 'when and where to begin is the usual block'],
  ['creativity', 'journaling', 0.5, 1, 'writing freely before the real work'],
  ['creativity', 'gazing', 0.4, 1, 'an easy task in a break helps ideas (sio-2009)'],
  ['creativity', 'self-compassion', 0.45, 2, 'the harsh inner critic'],
  ['creativity', 'defusion', 0.4, 3, '“it will be bad” as a thought, not a fact'],
  ['creativity', 'problem-solving', 0.4, 3, 'a stuck project cut into one step'],
  ['energy', 'gazing', 0.45, 1, 'a break of a few minutes gives a little energy (albulescu-2022)'],
  ['energy', 'savouring', 0.35, 1, 'small good moments'],
  ['energy', 'problem-solving', 0.4, 3, 'what drains the day, one thing changed'],
  ['energy', 'values', 0.35, 3, 'saying no to what matters less'],
  ['energy', 'relaxation', 0.4, 1, 'a real rest instead of a scroll'],
  ['body', 'relaxation', 0.5, 1, 'tight muscles let go a little'],
  ['body', 'grounding', 0.35, 1, 'attention outside the sore place'],
  ['body', 'attention-training', 0.4, 2, 'attention moved on purpose'],
  ['body', 'self-compassion', 0.35, 2, 'less anger at a body that hurts'],
  ['relationships', 'gratitude', 0.45, 2, 'a thank-you said to the person'],
  ['relationships', 'acceptance', 0.45, 1, 'a pause before the answer you regret'],
  ['relationships', 'emotion-labelling', 0.45, 1, 'knowing what you feel before you say it'],
  ['relationships', 'cognitive-restructuring', 0.4, 2, 'checking what you think they meant'],
  ['relationships', 'self-compassion', 0.35, 2, 'after an argument'],
  ['movement', 'problem-solving', 0.45, 2, 'what gets in the way, one thing changed'],
  ['movement', 'strengths', 0.35, 2, 'a kind of movement they were once good at'],
  ['movement', 'savouring', 0.3, 2, 'the good part of moving'],
  ['adapted-movement', 'problem-solving', 0.45, 2, 'what gets in the way, one thing changed'],
  ['adapted-movement', 'strengths', 0.35, 2, 'a kind of movement they were once good at'],
  ['anger', 'breath-awareness', 0.55, 1, 'calming the body lowers anger (kjaervik-2024)'],
  ['anger', 'mindfulness', 0.6, 2, 'as above'],
  ['anger', 'relaxation', 0.55, 1, 'as above'],
  ['anger', 'body-scan', 0.4, 2, 'as above'],
  ['rumination', 'grounding', 0.5, 1, 'attention outside your head'],
  ['rumination', 'behavioural-activation', 0.5, 1, 'doing something absorbing breaks the loop'],
  ['rumination', 'journaling', 0.35, 2, 'put on paper, once, with an end'],
  ['meaning', 'savouring', 0.35, 1, 'what felt worth it today'],
  ['meaning', 'mindfulness', 0.4, 2, 'manco-2021'],
  ['grief', 'grounding', 0.35, 1, 'for a wave of grief in public'],
  ['connection', 'intention', 0.45, 2, 'when and how to contact one person; doing it alone helps little (loneliness-digital-2025)'],
]

/** Said without the word: “I wake up hot” is a night sweat, not only bad sleep. Read before brain v4's own need words. */
export const NEED_WORDS_V5 = [['hormonal', R`\b(wake|woke|waking)( up)? (so |all |very )?(hot|sweat\w*|soaked|drenched)\b|\bsweat(ing|s)? (at|in the|every) night\b`]]

/* ---------------------------------------------------------------- 4 · a plain way to stop, for every practice type (by mechanism) */
export const STOP = {
  breath: 'Stop if you feel dizzy or short of breath, and breathe as you normally do.',
  'body-relax': 'Stop if you feel more tense or uneasy. Open your eyes and look around.',
  attention: 'Stop if it makes you feel worse. Look around the room and name what you see.',
  thought: 'Stop if you go round in circles. Do something with your hands instead.',
  action: 'If it is too much today, make it smaller or leave it.',
  movement: 'Stop if a joint hurts sharply or you feel dizzy. For chest pain, call emergency services.',
  compassion: 'If kind words feel wrong today, leave them. That happens to many people.',
  writing: 'Stop if it brings up too much. Put it away and do something ordinary.',
  'sleep-behaviour': 'If you are very sleepy in the day, do not drive, and leave this one out tonight.',
  imagery: 'Open your eyes if a picture upsets you.',
  social: 'You choose who and when. Leave it if it does not feel safe.',
  meaning: 'Leave it if it does not fit you.',
}

/* ---------------------------------------------------------------- 5 · after a no (R23) */
/** What a person's no was about: 'long', 'kind' (not this sort of thing), 'move' (wants to be active), 'still' (wants to rest), or null. */
export const NO_WORDS = [
  ['long', R`\b(bit|too|so|kinda|quite|pretty) long\b|\blong one\b|\bshorter\b|\bno time\b|\b(don'?t|do not|dont) have (the )?time\b|\bthat'?s long\b|\b(ten|eight|six|\d+) min(ute)?s\b[^.]*\b(much|long|no)\b|\btoo much (tonight|today|now)\b`],
  ['move', R`\b(want|wanna|need|like|rather|prefer) (to )?(\w+ )?(move|walk|exercise|do something|get out|be active|stretch)\b|\bsitting (still|here|around)\b|\b(can'?t|cant|hate) sit(ting)? still\b`],
  ['still', R`\b(too tired|knackered|exhausted|can'?t get up|not getting up|knees? (hurt|sore|bad)|sore knees?)\b`],
  ['kind', R`\bnot (really )?(my thing|for me|my kind)\b|\bdoes nothing for me\b|\bnot (that|this) (one|sort|kind)\b|\bsomething else\b|\bfeels? (silly|weird|odd|stupid)\b|\bhippy\b|\bfluffy\b|\btried (that|it|this)\b`],
]
export const readNo = (text) => { const t = String(text ?? '').replace(/[’‘`]/g, "'"); return NO_WORDS.filter(([, re]) => new RegExp(re, 'i').test(t)).map(([k]) => k) }
/** Minutes a practice may take after "too long", for the next seven days. */
export const SHORT_MINUTES = 3
export const NO_DAYS = 7
export const ACTIVE = ['movement', 'action']
export const QUIET = ['breath', 'body-relax', 'attention', 'imagery', 'compassion']

/* ---------------------------------------------------------------- 6 · PROPOSED, OFF: a way out of the low-mood pause
 * Brain v4 pauses the plan after two low check-ins. A check-in only comes after a practice, and a paused plan offers
 * none, so the pause never ends. The proposal: while paused, the coach asks one plain question a day ("How is today
 * going?", five faces, no practice needed); the last two answers at Okay or better, at most three days apart, open the plan again, at the first stage
 * and three minutes; after fourteen days still paused it says once, plainly, that a doctor is the next step, and says so
 * again every fourteen days. Any safety hold wins over all of it. Awaits the clinical lead; `on: false`. */
export const LOW_MOOD_EXIT = {
  on: false, status: 'proposed: awaits the clinical lead', ask: 'How is today going?', faces: ['Very low', 'Low', 'Okay', 'Good', 'Great'],
  okFrom: 2, answers: 2, maxGapDays: 3, resume: { stage: 1, minutes: 3, chapters: 3 }, doctorAfterDays: 14,
  because: ['nice-ng222-monitoring', 'karyotaki-harm-2018', 'iba-2023'],
}
/** `state`: { pausedSince, today, asks: [{ day, face 0–4 | null }], safetyHold }. Returns what to do today. */
export function lowMoodStep(state, { on = LOW_MOOD_EXIT.on } = {}) {
  if (state.pausedSince == null) return { paused: false }
  if (!on) return { paused: true, ask: false, doctor: false, why: 'as in brain v4: the pause has no way out' }
  if (state.safetyHold) return { paused: true, ask: false, doctor: true, why: 'the safety route leads' }
  const said = (state.asks ?? []).filter((a) => a.day > state.pausedSince && a.day <= state.today && a.face != null).sort((a, b) => a.day - b.day)
  const last = said.slice(-LOW_MOOD_EXIT.answers)
  const up = last.length === LOW_MOOD_EXIT.answers && last.every((a) => a.face >= LOW_MOOD_EXIT.okFrom) && last.at(-1).day - last[0].day <= LOW_MOOD_EXIT.maxGapDays && state.today - last.at(-1).day <= 1
  if (up) return { paused: false, resume: LOW_MOOD_EXIT.resume, why: 'the last two answers at Okay or better' }
  const days = state.today - state.pausedSince
  return { paused: true, ask: !said.some((a) => a.day === state.today), doctor: days > 0 && days % LOW_MOOD_EXIT.doctorAfterDays === 0, why: 'still low' }
}
