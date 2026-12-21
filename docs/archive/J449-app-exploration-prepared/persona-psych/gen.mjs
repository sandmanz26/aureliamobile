import { writeFileSync } from 'node:fs'
import { FINGERPRINT } from '/home/user/aureliamobile/.claude/worktrees/agent-a46b09dd245015aed/docs/simulation/board/series-b/iteration1/natural.mjs'
const P = (mbti, why, O, C, E, A, N, ai, flag = null) => ({ mbti, why, bigFive: { O, C, E, A, N }, ai, ...(flag ? { flag } : {}) })
const ai = (trust, disclosure, longWords, repetition, triggers, note) => ({ trust, disclosure, longWords, repetition, triggers, note })
const people = {
  maya: P('INFP', 'A designer whose mind races at night, unsure about AI, short lowercase replies: introverted, values-led, open, prone to rumination.', 75, 45, 30, 60, 70,
    ai(0.3, 0.4, 25, 0.8, ['a long message', 'the same question twice', 'feeling judged'], 'Unsure about AI; opens up only when a reply shows it heard her.')),
  tomas: P('ESTJ', 'A sales manager who likes numbers and has little patience for wellness talk: outgoing at work, structured, blunt with an app.', 30, 70, 60, 40, 55,
    ai(0.45, 0.2, 20, 0.9, ['feelings talk', 'small talk', 'a claim with no number'], 'Trusts a figure more than advice (algorithm appreciation for numeric tasks); discloses little.'),
    'His voice is curt for an extravert; kept ESTJ because curtness tracks low agreeableness and low openness, not introversion. Extraversion set moderate (60).'),
  siti: P('ESFJ', 'A mother of two who answers friendly but rushed, family first, organised around others: warm, dutiful, worried.', 45, 70, 55, 75, 70,
    ai(0.5, 0.5, 20, 0.6, ['a reminder after the kids’ bedtime', 'anything over five minutes'], 'Time, not trust, is her limit; a late notification is the likeliest reason she stops.')),
  ken: P('INFJ', 'A retired engineer and widower who answers slowly in full, polite sentences and wants to be listened to: reflective, warm, meaning-seeking.', 60, 65, 40, 75, 55,
    ai(0.55, 0.75, 60, 0.5, ['being rushed', 'a reply that misses what he said', 'slang'], 'Discloses most of the ten: a listener that cannot judge lowers the fear of telling (Lucas et al. 2014).'),
    'An engineer reads as a Thinking type (ISTJ/INTJ); his voice is warm and wants to be heard, so the type was set to INFJ, not the voice changed.'),
  lina: P('ISTP', 'A nurse on rotating shifts, practical, one or two words, no time for chat: reserved, hands-on, steady under pressure.', 40, 55, 35, 55, 50,
    ai(0.5, 0.3, 15, 0.7, ['chat after a night shift', 'an evening word on a day she works nights'], 'Uses it as a tool; drops off when it ignores her shifts.')),
  arjun: P('INTJ', 'A software engineer who checks his ring score every morning and optimises everything: analytical, planned, data first.', 70, 80, 35, 45, 50,
    ai(0.7, 0.4, 40, 0.7, ['vague advice', 'advice that contradicts his own data'], 'Highest trust in AI of the ten, conditional on it being right; one visible error costs more than with a person (Dietvorst et al. 2015).')),
  sofia: P('ISTJ', 'A teacher who talks all day, wants quiet and control, and answers in one to three words: reserved off duty, orderly, wants control.', 35, 75, 25, 50, 55,
    ai(0.4, 0.2, 10, 0.9, ['long text', 'a question back', 'losing control of the plan'], 'Taps rather than types; control over the plan lowers her aversion (Dietvorst et al. 2016).'),
    'A teacher reads as an Extraverted type; her voice is spare and private, so the type was set to ISTJ (introverted off duty), not the voice changed.'),
  budi: P('ENTP', 'A founder who types fast, tests the system and is impatient: curious, argumentative, quick, restless.', 85, 35, 75, 35, 60,
    ai(0.35, 0.45, 25, 0.95, ['slowness', 'a visible mistake', 'a canned reply'], 'Tests before he trusts; most sensitive of the ten to repetition and errors.')),
  grace: P('ISFJ', 'An office manager in a severe low mood, low energy, who needs gentleness: quiet, dutiful, kind; depression lowers drive and energy.', 45, 50, 20, 70, 85,
    ai(0.4, 0.5, 25, 0.6, ['pressure to do more', 'cheerfulness after a bad day', 'an effortful task'], 'Rarely writes first; low energy, not low trust, is why she goes quiet.')),
  hana: P('ENFP', 'A student, lonely in a new city, friendly with the odd emoji, who answers warmth with warmth: sociable, open, warm, sensitive.', 75, 45, 65, 75, 70,
    ai(0.6, 0.8, 50, 0.6, ['a cold reply', 'being left unanswered at night'], 'Most likely to treat the coach as company (anthropomorphism under loneliness, Epley et al. 2007).')),
}
for (const [id, p] of Object.entries(people)) p.ai.writesFirst = FINGERPRINT[id].init.rate
const json = {
  id: 'persona-psychology', request: 'J448', assumption: 'A-psych',
  note: 'MBTI is a communication label for people reading the board; the Big Five (0–100, 50 = average adult) are the operative variables. Every number is our assumption, chosen to fit each persona’s existing biography and voice; nothing was measured. The module is OFF in iterations 1st to 8th.',
  caveat: 'MBTI is a communication label; Big Five drives the model. MBTI types are unstable on retest and its four scales overlap four of the Big Five (not neuroticism). Trait–behaviour effects in text are small (r ≈ 0.1–0.3).',
  scale: { traits: { O: 'openness', C: 'conscientiousness', E: 'extraversion', A: 'agreeableness', N: 'neuroticism' }, z: 'z = (score − 50) / 50, in [−1, 1]' },
  formula: {
    applied: 'p′ = clamp(p + Σ_k beta[p][k] · z_k (+ betaAi[p] · (trust − 0.5) · 2), lo, hi); p ∈ {talk, tap} on the engine persona; maxMin′ = round(maxMin + Σ beta.maxMin · z). A parameter whose delta is 0 is not touched (so a zero mapping is byte-identical).',
    derived: 'Carried for the composer and timing, not read by the engine yet: replyLenMul = exp(Σ beta.lenLog · z); latencyMul = exp(Σ beta.latLog · z); disclosure = clamp(ai.disclosure + Σ beta.disclosure · z, 0, 1); opensChapter = clamp(opensShare · writesFirst · exp(Σ beta.opensLog · z + betaAi.opensLog · (trust − 0.5) · 2), 0, 0.25): the chance a chapter opens with the person writing first (the future “asks first” moment); writesFirst is the existing per-chapter initiation rate (FINGERPRINT init.rate).',
    opensShare: 0.3,
    clamp: { talk: [0.05, 0.95], tap: [0.05, 0.97], maxMin: [3, 15] },
  },
  beta: {
    talk: { O: 0.04, C: 0, E: 0.08, A: 0.03, N: 0.03 },
    tap: { O: 0, C: 0.06, E: 0, A: 0.03, N: 0 },
    maxMin: { O: 1, C: 1, E: 0, A: 0, N: -1 },
    lenLog: { O: 0.1, C: 0, E: 0.25, A: 0.05, N: 0.05 },
    latLog: { O: 0, C: -0.15, E: -0.2, A: 0, N: 0.1 },
    disclosure: { O: 0.05, C: 0, E: 0.1, A: 0.05, N: 0.1 },
    opensLog: { O: 0.3, C: 0, E: 0.6, A: 0, N: 0 },
  },
  betaAi: { talk: 0.04, opensLog: 0.3 },
  sources: {
    talk: 'Extraversion: more words and more messages (Mairesse et al. 2007; smartphone-sensing meta-analysis); openness and agreeableness weaker; neuroticism: more expression of distress (Yarkoni 2010).',
    tap: 'Conscientiousness: adherence to digital interventions (review, PMC8218207).',
    maxMin: 'Openness and conscientiousness: tolerance for a longer practice; neuroticism: lower.',
    lenLog: 'Extraversion: longer messages (Mairesse et al. 2007).',
    latLog: 'Conscientiousness and extraversion: quicker replies; neuroticism: hesitation. Assumed, weak evidence.',
    disclosure: 'Extraversion and neuroticism: more emotional disclosure; to a machine disclosure is higher than to a human (Lucas et al. 2014).',
    opensLog: 'Extraversion, openness and trust in AI: more likely to write first. Drives the future “the person asks first” moment (the product owner’s note, J448).',
  },
  people,
}
writeFileSync(process.argv[2], JSON.stringify(json, null, 2) + '\n')
