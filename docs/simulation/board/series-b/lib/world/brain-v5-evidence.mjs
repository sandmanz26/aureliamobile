// Brain v5 evidence (J501): 29 new practice sources on top of brain v4's 86, read from the fetched records
// (graph/brain-v5/evidence-fetched.json). Brain v4's rubric and grading code are used unchanged; the build fails when a
// check phrase is not in its record. A literature summary and our judgement, awaiting the clinical lead.
import { FLAG_WORDS, LINKS, VERIFIED, gradeOfLevel, levelOf } from './brain-v4-evidence.mjs'
export { FLAG_WORDS, gradeOfLevel }
const S = (type, level, pop, delivery, check, finding, flags = '') => ({ verified: 'yes', type, level, pop, delivery, check, finding, flags, era: 'v5' })

export const VERIFIED_V5 = {
  'kjaervik-2024': S('meta-analysis', 4, '10,189 people, 154 studies', 'digital, researcher or therapist', ['arousal-decreasing activities decreased anger and aggression', 'digital platforms', 'going for a run are effective anger management'], 'Activities that calm the body (deep breathing, mindfulness, meditation) lower anger (g −0.63), also on digital platforms. Activities that raise arousal (hitting a bag, jogging) do not (g −0.02).'),
  'joubert-2023': S('rct', 3, '137 adults with high worry and rumination', 'online, self-help or guided', ['self-help and clinician guided groups had significantly lower RNT'], 'A three-lesson online programme lowered rumination, anxiety and depression, self-help included; with guidance it worked better.'),
  'furukawa-2024': S('meta-analysis', 4, '31,452 adults with chronic insomnia, 241 trials', 'mixed; in person strongest', ['cognitive restructuring', 'relaxation procedures were found to be potentially counterproductive', 'Sleep hygiene education was not essential'], 'What works in CBT for insomnia: changing thoughts about sleep (iOR 1.68), acceptance and mindfulness parts (1.49), sleep restriction (1.49), getting up when awake (1.43). Sleep hygiene advice adds nothing (1.01); relaxation may work against it (0.81, 0.64–1.02).'),
  'zuelke-2021': S('meta-analysis', 4, 'bereaved adults', 'internet programmes, mostly with a therapist writing back', ['overall quality of evidence was graded low'], 'Internet programmes lower grief (g 0.54) and depression; the quality is low for grief and the trials are small.', 'C'),
  'web-grief-2025': S('meta-analysis', 4, 'bereaved adults', 'web programmes', ['three months of follow-up'], 'Web programmes help with grief and depression, with small effects still there after three months.'),
  'loneliness-digital-2025': S('meta-analysis', 4, '6,062 people, 40 trials', 'digital', ['self-guided individual activities, and conversational robots showed limited impact'], 'Digital help for loneliness works mostly when it involves other people or a psychological programme with a group; things done alone, and chat robots, did little.', 'C'),
  'manco-2021': S('meta-analysis', 4, 'people with illness or hardship, 33 trials', 'mixed, some brief', ['relatively brief and do not require licensed professionals'], 'Programmes can raise meaning in life; smaller against an active control; brief ones without professionals exist.', 'C'),
  'diniz-2023': S('meta-analysis', 4, '64 trials', 'mostly self-guided', ['Sixty-four randomized clinical trials'], 'Gratitude exercises raise gratitude and positive mood and lower anxiety and depression a little; most comparisons are with doing nothing.', 'C'),
  'walking-2024': S('meta-analysis', 4, '8,636 people, 75 trials', 'walking programmes over weeks', ['Various forms of walking can be effective in reducing symptoms of depression and anxiety'], 'Walking lowers low mood (SMD −0.59) and anxiety, about as much as other active help.'),
  'farias-2020': S('systematic-review', 2, '6,703 people who meditated', 'mixed', ['total prevalence of adverse events was 8.3%'], 'About 8 in 100 meditators in studies report an unwanted effect, most often anxiety or low mood. A reason for a clear way to stop.'),
  'karyotaki-harm-2018': S('meta-analysis', 4, '3,805 adults with low mood', 'self-guided internet CBT', ['less likely to deteriorate'], 'Fewer people got clearly worse with self-guided help (5.8%) than without it (9.1%). Stopping all help in a low spell is not the safer choice by itself.'),
  'zainal-2023': S('meta-analysis', 4, '9,538 beginners, 111 trials', 'programmes; in person stronger than self-guided', ['face-to-face (vs. self-guided) delivery'], 'Mindfulness courses give small to moderate gains in attention, less so when self-guided.'),
  'induction-ef-2025': S('meta-analysis', 4, '66 studies', 'one short session', ['practical relevance of these null to small effect sizes is very limited'], 'One short mindfulness exercise hardly changes focus (g 0.09). We do not promise a clearer head from one session.'),
  'ssi-umbrella-2025': S('systematic-review', 3, '415 trials in 24 reviews', 'single sessions', ['415 unique trials'], 'One well-made session can help a little (SMD −0.25): short, complete practices are a fair format.'),
  'ourrelationship-2023': S('rct', 3, '740 low-income couples', 'online programme, one arm with automatic messages only', ['automated-coach'], 'An online couples programme helped as much with automatic messages (d 0.40) as with a coach.'),
  'iba-2023': S('meta-analysis', 4, 'adults with low mood', 'internet behavioural activation', ['iBA is effective in reducing depressive symptoms', 'at least some concerns for all studies'], 'Planning and doing small good things works over the internet too; some risk of bias in every study.', 'C'),
  'apps-176-2024': S('meta-analysis', 4, '33,567 app users, 176 trials', 'phone apps', ['non-significant negative effect on panic symptoms'], 'Apps have small, real effects on low mood (g 0.28) and anxiety; chat and mood check-ins go with larger effects; none on panic.', 'C'),
  'mindfulness-apps-2024': S('meta-analysis', 4, '45 trials', 'phone apps', ['Effects remained stable when restricting analyses to lower risk of bias', 'higher quality studies with longer follow-ups are needed'], 'Mindfulness apps lower low mood (g 0.24) and anxiety (g 0.28) a little; no better than another active help.', 'C'),
  'savoring-2026': S('meta-analysis', 4, '4,805 people, 20 trials', 'mixed; no difference by format', ['no statistically significant differences across delivery formats'], 'Savouring exercises raise good feelings (g 0.50) and lower negative ones (g 0.61), whatever the format.'),
  'menos-work-2018': S('rct', 3, '124 working women with hot flushes', 'unguided self-help booklet', ['unguided SH-CBT booklet is a potentially effective'], 'A short self-help CBT booklet, no guidance, made hot flushes less of a problem at 6 and 20 weeks.'),
  'wakelin-2022': S('meta-analysis', 4, '1,350 people, 20 trials', 'mixed', ['promising evidence', 'reducing self-criticism'], 'Self-compassion exercises lower self-criticism (g 0.51), more when longer.', 'C'),
  'han-kim-2023': S('meta-analysis', 4, 'mixed', 'mostly in person', ['fewer studies involved online self-compassion interventions'], 'Self-compassion programmes help mood, anxiety and stress; few online trials, high risk of bias.', 'C'),
  'selfcomp-mothers-2021': S('rct', 3, '248 mothers of babies under two', 'short online resources, self-guided', ['Overall, 62.8%'], 'Brief online self-compassion resources helped mothers’ mood a little; about four in ten did not open them.', 'C'),
  'brief-mindfulness-2018': S('meta-analysis', 4, '5,489 people, 65 trials', 'single to two-week training', ['when accounting for publication bias'], 'Very short mindfulness training looks helpful (g 0.21) until missing negative studies are allowed for (g 0.04).', 'C'),
  'psychosis-meditation-2019': S('review', 1, '28 case reports', 'mixed meditation', ['difficult to attribute a causal relationship'], 'Rare case reports of psychosis around intense meditation; cause not shown. A reason to leave long inward practices out for people who have had it.'),
  'relaxation-panic-1988': S('theory', 1, 'panic disorder', 'n/a', ['panic attacks during relaxation'], 'Relaxing with attention on the breath can set off panic in some people with panic disorder (an explanation, not a trial).'),
  'bipolar-sleep-2013': S('uncontrolled', 2, '15 people with bipolar disorder', 'clinician, watching mood', ['mild increases in hypomanic symptoms the week following instruction on stimulus control'], 'Getting-up and short-sleep methods brought mild high moods in some people with bipolar disorder; regular bed and rise times came first, with a clinician watching.'),
  'writing-2023': S('meta-analysis', 4, '1,558 people, 24 trials', 'self-guided writing', ['PW was more positive on mood than EW'], 'Writing about good things lifts mood more than writing about hard ones.', 'C'),
  'nice-ng222-monitoring': S('guideline', 4, 'adults with less severe depression', 'practitioner', ['arrange a further assessment, normally within 2 to 4 weeks', 'make contact (with repeated attempts if necessary)'], 'For people waiting or not in treatment: look again within two to four weeks, and make contact if they do not come back.'),
}

/** Links added to or replacing brain v4's, same shape: { type: { family: [[source, link flags]] } }. */
export const LINKS_V5 = {
  'slow-breathing': { anger: [['kjaervik-2024', 'O']] },
  'breath-awareness': { anger: [['kjaervik-2024', 'O']] },
  mindfulness: { anger: [['kjaervik-2024', 'O']], 'low-mood': [['mindfulness-apps-2024', '']], anxiety: [['mindfulness-apps-2024', '']], sleep: [['furukawa-2024', 'D']], rumination: [['brief-mindfulness-2018', 'I']], fog: [['zainal-2023', 'DO']], meaning: [['manco-2021', 'O']] },
  'cyclic-sigh': { anger: [['kjaervik-2024', 'OI']] },
  pmr: { anger: [['kjaervik-2024', 'OI']], sleep: [['furukawa-2024', 'DPI']] },
  relaxation: { anger: [['kjaervik-2024', 'OI']], sleep: [['furukawa-2024', 'DPI']] },
  'body-scan': { anger: [['kjaervik-2024', 'OI']] },
  movement: { 'low-mood': [['walking-2024', 'O']], anxiety: [['walking-2024', 'O']] },
  'behavioural-activation': { 'low-mood': [['iba-2023', '']], grief: [['web-grief-2025', 'DI']], connection: [['loneliness-digital-2025', 'I']] },
  'cognitive-restructuring': { sleep: [['furukawa-2024', 'D']], rumination: [['joubert-2023', 'I']], hormonal: [['menos-work-2018', 'I']] },
  acceptance: { sleep: [['furukawa-2024', 'DI']] },
  'worry-postponement': { rumination: [['joubert-2023', 'I']] },
  savouring: { 'low-mood': [['savoring-2026', 'P']], meaning: [['savoring-2026', 'PI']], grief: [['savoring-2026', 'PI']] },
  'three-good-things': { 'low-mood': [['writing-2023', 'P'], ['diniz-2023', 'P']] },
  gratitude: { 'low-mood': [['diniz-2023', 'P']] },
  'self-compassion': { 'self-worth': [['wakelin-2022', 'O']], 'low-mood': [['han-kim-2023', 'D']], postnatal: [['selfcomp-mothers-2021', '']] },
  journaling: { grief: [['zuelke-2021', 'DI'], ['web-grief-2025', 'DI']] },
  assertive: { relationships: [['ourrelationship-2023', 'I']] },
}
/** Evidence that lowers a grade whatever else is linked: [type, family, source, grade cap, fit after]. */
export const AGAINST = [
  { type: 'pmr', family: 'sleep', src: 'furukawa-2024', cap: 'emerging', fit: 0.5 },
  { type: 'relaxation', family: 'sleep', src: 'furukawa-2024', cap: 'emerging', fit: 0.45 },
  { type: 'autogenic', family: 'sleep', src: 'furukawa-2024', cap: 'emerging', fit: 0.4 },
  { type: 'sleep-hygiene', family: 'sleep', src: 'furukawa-2024', cap: 'emerging', fit: 0.3 },
  { type: 'pmr', family: 'shift-sleep', src: 'furukawa-2024', cap: 'emerging', fit: 0.5 },
  { type: 'relaxation', family: 'shift-sleep', src: 'furukawa-2024', cap: 'emerging', fit: 0.45 },
]
const ALL = { ...VERIFIED, ...VERIFIED_V5 }
export const sourceOf = (k) => ALL[k]
export function levelV5(src, linkFlags = '') {
  if (VERIFIED[src]) return levelOf(src, linkFlags)
  const v = VERIFIED_V5[src]
  if (!v) throw new Error(`unknown source ${src}`)
  const flags = new Set([...v.flags, ...linkFlags])
  return { src, level: Math.max(1, v.level - flags.size), flags: [...flags].sort().join('') }
}
export function gradePair(type, family) {
  const links = [...(LINKS[type]?.[family] ?? []), ...(LINKS_V5[type]?.[family] ?? [])]
  if (!links.length) return null
  const trail = links.map(([s, f]) => levelV5(s, f)), best = trail.reduce((a, b) => (b.level > a.level ? b : a))
  return { grade: gradeOfLevel(best.level), level: best.level, best: best.src, trail }
}
/** The same rule as brain v4: a finding cannot claim what its record does not say. */
export function checkEvidenceV5(cache) {
  const norm = (s) => String(s).replace(/[  ]/g, ' ').replace(/\s+/g, ' ').toLowerCase()
  for (const [k, v] of Object.entries(VERIFIED_V5)) {
    const rec = cache.records[k]
    if (!rec?.found) throw new Error(`evidence: no fetched record for ${k}`)
    const text = norm(`${rec.abstract ?? ''} ${rec.title ?? ''} ${(rec.snippets ?? []).map((s) => s.around).join(' ')}`)
    const missing = v.check.filter((c) => !text.includes(norm(c)))
    if (missing.length || !v.check.length) throw new Error(`evidence: ${k} does not contain “${missing.join('”, “')}”`)
  }
  return Object.keys(VERIFIED_V5).length
}
