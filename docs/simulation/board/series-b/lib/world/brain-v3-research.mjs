// Brain v3 research overlay (J471). Brain v3 = brain v2 (classification of the 1,147 script rows, unchanged) plus this
// overlay: re-grades and need fixes found by two expert roasts (docs/reports/akp-brain-v3/ROAST-1.md, ROAST-2.md),
// four need variants, a progression ladder per need, personalisation fields per practice type, richer
// contraindications, an "if flat" mapping, plain lines for second-language and literal readers, and a versioned safety
// screen (brain-v3-safety.mjs). Nothing here is a clinician's review; every clinical choice awaits one.
//
// `verified` on a source: 'yes' = checked against an abstract in J468; 'secondary' = checked in J471 through a search
// summary of the abstract or the guideline (not the full text); 'no' = prior knowledge, NOT checked (an assumption).

export const SOURCES_V3 = {
  'nams-2023': { cite: 'The 2023 nonhormone therapy position statement of The North American Menopause Society. Menopause 2023;30(6):573-590.', verified: 'secondary', finding: 'CBT and clinical hypnosis recommended for hot flushes; paced respiration NOT recommended (level I), nor relaxation, yoga, exercise or cooling techniques.' },
  'elkins-2013': { cite: 'Elkins GR, et al. Clinical hypnosis in the treatment of postmenopausal hot flashes: a randomized controlled trial. Menopause 2013;20(3):291-298.', verified: 'secondary', finding: '187 women: five weekly hypnosis sessions with home practice cut self-reported and measured hot flashes more than structured attention.' },
  'santino-2020': { cite: 'Santino TA, et al. Breathing exercises for adults with asthma. Cochrane Database Syst Rev 2020;3:CD001277.', verified: 'secondary', finding: '22 trials, 2,880 adults with mild to moderate asthma: breathing exercises improve quality of life and hyperventilation symptoms (moderate to very low certainty); most were yoga-based.' },
  'dazzi-2014': { cite: 'Dazzi T, Gribble R, Wessely S, Fear NT. Does asking about suicide and related behaviours induce suicidal ideation? What is the evidence? Psychol Med 2014;44(16):3361-3363.', verified: 'secondary', finding: '13 studies: asking about suicide did not raise suicidal ideation and may lower it.' },
  'kolasinski-2020': { cite: 'Kolasinski SL, et al. 2019 American College of Rheumatology/Arthritis Foundation guideline for the management of osteoarthritis of the hand, hip, and knee. Arthritis Rheumatol 2020;72(2):220-233.', verified: 'secondary', finding: 'Exercise, self-management programmes and tai chi strongly recommended for knee and hip osteoarthritis (tai chi not for the hand).' },
  'williams-2020': { cite: 'Williams ACdC, Fisher E, Hearn L, Eccleston C. Psychological therapies for the management of chronic pain (excluding headache) in adults. Cochrane Database Syst Rev 2020;8:CD007407.', verified: 'secondary', finding: '75 trials: CBT has small or very small benefits for pain, disability and distress; little at follow-up.' },
  'zwart-1979': { cite: 'Zwart CA, Lisman SA. Analysis of stimulus control treatment of sleep-onset insomnia. J Consult Clin Psychol 1979;47(1):113-118. (With Davies R, et al. on counter-control in older adults.)', verified: 'secondary', finding: 'Counter-control (a calm activity sitting up in bed instead of getting up) matched stimulus control in a small student sample; proposed for less mobile older adults.' },
  'martinginis-2018': { cite: 'Martin Ginis KA, et al. Evidence-based scientific exercise guidelines for adults with spinal cord injury: an update and a new guideline. Spinal Cord 2018;56:308-321.', verified: 'secondary', finding: 'Adults with SCI: at least 20 min of moderate to vigorous aerobic activity twice a week plus strength training for fitness; 30 min three times a week for cardiometabolic health.' },
  'stutz-2019': { cite: 'Stutz J, Eiholzer R, Spengler CM. Effects of evening exercise on sleep in healthy participants: a systematic review and meta-analysis. Sports Med 2019;49(2):269-287.', verified: 'secondary', finding: 'Evening exercise does not harm sleep; only vigorous exercise ending within an hour of bed might (one study).' },
  'poyatos-2017': { cite: 'Poyatos-León R, et al. Effects of exercise-based interventions on postpartum depression: a meta-analysis of randomized controlled trials. Birth 2017;44(3):200-208.', verified: 'secondary', finding: '12 small trials: exercise in pregnancy and after birth is safe and lowers postpartum depressive symptoms.' },
  'acog-804': { cite: 'ACOG Committee Opinion No. 804: Physical activity and exercise during pregnancy and the postpartum period. Obstet Gynecol 2020;135(4):e178-e188.', verified: 'secondary', finding: 'Without complications, physical activity in pregnancy is safe and should be encouraged; no routine restriction.' },
  'nhs-safer-sleep': { cite: 'NHS, Sudden infant death syndrome (SIDS): reduce the risk; The Lullaby Trust safer sleep advice.', verified: 'secondary', finding: 'Never sleep on a sofa or armchair with a baby (SIDS risk about 50 times higher); move the baby to a clear, flat, separate space if you might doze.' },
  'morgenthaler-2007': { cite: 'Morgenthaler TI, et al. Practice parameters for the clinical evaluation and treatment of circadian rhythm sleep disorders. Sleep 2007;30(11):1445-1459.', verified: 'secondary', finding: 'Night shift workers: planned naps before or during the shift, timed bright light at work and light restriction in the morning improve alertness (since revised by the AASM).' },
  'nice-cg192': { cite: 'NICE. Antenatal and postnatal mental health: clinical management and service guidance (CG192), 2014, updated.', verified: 'secondary', finding: 'Facilitated self-help for subthreshold to moderate depression after birth; CBT for moderate to severe; exercise can be part of both.' },
  'mccurry-2016': { cite: 'McCurry SM, et al. Telephone-based cognitive behavioral therapy for insomnia in perimenopausal and postmenopausal women with vasomotor symptoms: a MsFLASH randomized clinical trial. JAMA Intern Med 2016;176(7):913-920.', verified: 'no', finding: 'CBT-I improved insomnia in women with hot flushes (assumption: not checked in J471).' },
  'stroebe-1999': { cite: 'Stroebe M, Schut H. The dual process model of coping with bereavement: rationale and description. Death Stud 1999;23(3):197-224.', verified: 'secondary', finding: 'Healthy grieving moves between loss-oriented and restoration-oriented tasks, with respite from both.' },
}

/* Conditions brain v3 knows: the app's seven (safetyScreen.ts CONDITIONS, read at build time) plus these. `level`
 * says what the brain does with a practice the condition touches: avoid = never offered; adapt = offered only with the
 * adapted line; prefer-less = ranked lower. Awaits clinician review. */
export const CONDITIONS_V3 = [
  { id: 'mobility', label: 'Uses a wheelchair or cannot walk far', avoid: 'walking, standing and getting-up steps unless adapted', words: /wheelchair|spinal cord|can'?t walk|cannot walk|paraplegi|mobility (aid|scooter)/i },
  { id: 'pain', label: 'Chronic pain or arthritis', avoid: 'tensing painful areas, strain, long still lying', words: /arthritis|chronic pain|neuropathic|fibromyalgia|my (knees?|hips?|back|hands?|joints?) (hurt|ache)/i },
  { id: 'postnatal', label: 'Had a baby in the last year', avoid: 'sleep restriction, staying awake on purpose, long practices, dozing off holding the baby', words: /postnatal|postpartum|breastfeed|newborn|(the|my) baby (wakes|cries|is|won'?t|keeps)|baby wakes|months? old baby|since the birth|after (giving )?birth/i },
  { id: 'older', label: 'Aged 65 or over', avoid: 'getting up quickly at night, balance poses', words: /\b(i'?m|i am) (6[5-9]|[7-9]\d)\b|retired and|my grandchildren/i },
  { id: 'night-shift', label: 'Works night shifts', avoid: 'morning light after a night shift', words: /night shifts?|after nights|on nights|nights this week/i },
  { id: 'literal', label: 'Prefers literal, exact steps (for example autistic)', avoid: 'metaphor- and imagery-led instructions', words: /\bautis(m|tic)\b|literal|exact steps/i },
  { id: 'hearing', label: 'Hearing loss', avoid: 'audio-only guidance (text or captions instead)', words: /hearing (aid|loss)|hard of hearing|\bdeaf\b/i },
  { id: 'writing-light', label: 'Prefers little reading or writing', avoid: 'writing-heavy steps (offered spoken)', words: /can'?t write|hard to read|reading is hard|dyslexi/i },
]

/* What brain v3 does on top of brain v2's research contraindications, per condition and practice-type attribute. */
export const CONTRA_POLICY = {
  // A clinician question kept on the cautious side: Cochrane (santino-2020) supports gentle breathing retraining in
  // asthma, so slow breathing WITHOUT holds could be allowed with a caution. Off until a clinician decides.
  asthmaGentleBreathing: false,
}

/* Need variants (R2-N2: adapted-movement is checked before pain, so a wheelchair user with pain who wants to move more
 * gets movement, not the pain blend; the pain blend's sleep weight is 0.4, so sleep steps stop leading a pain plan): a base family plus a person's situation, with their own ranking (fit = max over `from` × weight, then
 * the variant's own adds and drops). Chosen when the family and the condition both hold. */
export const VARIANTS = [
  { id: 'postnatal', label: 'After a baby (mood and sleep)', when: { families: ['low-mood', 'sleep', 'stress', 'anxiety'], condition: 'postnatal' }, from: { 'low-mood': 1, sleep: 0.8, stress: 0.6 },
    summary: 'Facilitated self-help (CBT-based: small activities, thought work) and physical activity lower postnatal depressive symptoms; sleep advice must protect sleep (no sleep restriction, no staying awake on purpose), keep practices short and interruptible, and never risk dozing off holding the baby.',
    refer: 'Low most days for two weeks, not bonding with the baby, frightening thoughts, or any thought of harming yourself or the baby: a midwife, health visitor or doctor today; the safety route if urgent.',
    add: { 'behavioural-activation': [1, 'moderate'], movement: [0.8, 'moderate'], 'awe-nature': [0.6, 'emerging'], 'self-compassion': [0.8, 'moderate'], assertive: [0.4, 'emerging'], 'cognitive-restructuring': [0.6, 'moderate'] },
    drop: { paradoxical: 'staying awake on purpose is wrong for someone short of sleep', 'sleep-window': 'sleep restriction is not for a parent of a baby', 'yoga-nidra': 'long lying-down practice; dozing risk with a baby', 'self-hypnosis': 'deep, long practice; dozing risk with a baby' },
    refs: ['nice-cg192', 'poyatos-2017', 'nhs-safer-sleep', 'ekers-2014'] },
  { id: 'shift-sleep', label: 'Sleep and energy around shift work', when: { families: ['sleep', 'energy', 'fog'], condition: 'night-shift' }, from: { sleep: 1, energy: 0.9, fog: 0.5 },
    summary: 'For night shifts: a planned nap before or early in the shift, bright light at work and little light on the way home, a dark quiet room for day sleep and the same wind-down before it; caffeine only early in the shift.',
    refer: 'Falling asleep at the wheel or at work, or insomnia on days off as well: see a doctor (shift work disorder).',
    add: { 'sleep-hygiene': [0.8, 'moderate'], 'wind-down': [0.7, 'emerging'], microbreak: [0.6, 'emerging'], movement: [0.5, 'emerging'] },
    drop: {}, refs: ['morgenthaler-2007', 'aasm-2021', 'albulescu-2022'] },
  { id: 'adapted-movement', label: 'Moving more with limited mobility', when: { families: ['movement', 'body', 'energy'], condition: 'mobility' }, from: { movement: 1, body: 0.6, energy: 0.5 },
    summary: 'Adults with a spinal cord injury benefit from regular aerobic and strength activity adapted to them (arm work, wheeling, seated movement); every walking or standing instruction needs a seated or wheeling version.',
    refer: 'New pain, skin redness, dizziness or autonomic symptoms with exercise: ask your spinal team or doctor first.',
    add: { movement: [1, 'moderate'], 'yoga-taichi': [0.7, 'emerging'], 'awe-nature': [0.5, 'emerging'], intention: [0.6, 'moderate'] },
    drop: {}, refs: ['martinginis-2018', 'gollwitzer-2006'] },
  { id: 'pain', label: 'Living with chronic pain', when: { families: ['body', 'movement', 'sleep'], condition: 'pain' }, from: { body: 1, movement: 0.7, sleep: 0.4 },
    summary: 'Gentle, regular movement and tai chi help osteoarthritis pain (strong guideline support for knee and hip); CBT-based skills and mindfulness give small benefits; tense-and-release must skip painful joints; pacing beats boom and bust.',
    refer: 'New, severe, or changing pain, or pain with numbness, weakness or fever: see a doctor.',
    add: { 'yoga-taichi': [0.9, 'moderate'], movement: [0.8, 'moderate'], 'pain-reappraisal': [0.7, 'emerging'], mindfulness: [0.6, 'moderate'], 'body-scan': [0.5, 'emerging'], 'cognitive-restructuring': [0.5, 'moderate'], 'slow-breathing': [0.5, 'emerging'] },
    drop: {}, refs: ['kolasinski-2020', 'williams-2020', 'hilton-2017', 'ashar-2022'] },
]

/* Personalisation fields per practice type (servable types). posture: lying | sitting | standing | walking | any;
 * effort 0 none … 3 vigorous; eyes: open | either | closed; holds: breath holds; writing; metaphor (imagery- or
 * metaphor-led); mech: mechanism group (for "if flat"); tempo for the voice; say: one plain line for second-language
 * and literal readers (short words, no idiom, no metaphor); adapt: condition → the line offered instead (the practice
 * is only offered to that person with it). */
const F = (posture, effort, eyes, mech, o = {}) => ({ posture, effort, eyes, mech, holds: false, writing: false, metaphor: false, tempo: 'slow', ...o })
const COUNTER = { mobility: 'Awake in bed and getting up is hard? Sit up with a low light. Do something calm. Lie down when sleepy.', older: 'Awake in bed a long time? Sit on the edge first, light on. Then get up for something calm. Back to bed when sleepy.', postnatal: 'Awake a long time after a feed? Get up and do something calm in dim light. Back to bed when sleepy.' }
const WHEEL = 'walking or wheeling'
export const ARCH_V3 = {
  'stimulus-control': F('any', 1, 'open', 'sleep-behaviour', { say: 'If you are awake in bed for a long time, get up. Do something calm. Go back when sleepy.', adapt: COUNTER, refsAdapt: ['zwart-1979'] }),
  paradoxical: F('lying', 0, 'either', 'sleep-behaviour', { say: 'Lie in the dark and rest with your eyes open. Do not try to sleep.' }),
  'cognitive-shuffle': F('lying', 0, 'closed', 'imagery', { metaphor: true, say: 'Think of one simple word. For each letter, picture a few easy things. Keep going slowly.' }),
  'wind-down': F('any', 0, 'open', 'sleep-behaviour', { say: 'Do the same calm steps in the last half hour before bed, every night.' }),
  'sleep-hygiene': F('any', 0, 'open', 'sleep-behaviour', { tempo: 'steady', say: 'Less caffeine after lunch. A cool, dark room. Screens off a bit earlier.', adapt: { 'night-shift': 'Keep coffee to the first half of the shift. Make your day-sleep room dark and quiet.' } }),
  'morning-light': F('any', 0, 'open', 'sleep-behaviour', { tempo: 'steady', say: 'Go outside in daylight soon after you wake up.', adapt: { 'night-shift': 'After a night shift, keep light low on the way home. Sunglasses help. Get bright light when your waking day starts.' }, refsAdapt: ['morgenthaler-2007'] }),
  'cyclic-sigh': F('sitting', 0, 'either', 'breath', { say: 'Breathe in through the nose twice. Then breathe out slowly. Repeat.' }),
  'box-breathing': F('sitting', 0, 'either', 'breath', { holds: true, say: 'Breathe in for 4. Hold for 4. Breathe out for 4. Hold for 4.' }),
  'four-seven-eight': F('lying', 0, 'either', 'breath', { holds: true, say: 'Breathe in for 4. Hold for 7. Breathe out for 8.' }),
  'alt-nostril': F('sitting', 0, 'either', 'breath', { say: 'Close one side of the nose and breathe slowly. Then change sides.' }),
  humming: F('sitting', 0, 'either', 'breath', { say: 'Breathe in. Hum softly while you breathe out.' }),
  'slow-breathing': F('any', 0, 'either', 'breath', { say: 'Breathe in slowly. Breathe out a little longer. Keep it easy.' }),
  'breath-awareness': F('any', 0, 'either', 'attention', { say: 'Notice your breath. When your mind moves away, come back to it.' }),
  pmr: F('any', 1, 'either', 'body-relax', { say: 'Tighten one part of the body for a few seconds. Then let it go. Move to the next part.', adapt: { pain: 'Tense each part gently, or only notice it. Then let go. Skip any painful joint.' } }),
  'body-scan': F('lying', 0, 'either', 'body-relax', { say: 'Move your attention slowly from your feet to your head. Notice each part.' }),
  autogenic: F('lying', 0, 'closed', 'body-relax', { metaphor: true, say: 'Say slowly to yourself: my arms are heavy and warm. Then the same for your legs.' }),
  'yoga-nidra': F('lying', 0, 'closed', 'body-relax', { say: 'Lie down. Follow the voice around your body and breath. Try to stay awake.' }),
  relaxation: F('any', 0, 'either', 'body-relax', { say: 'Follow a short, calm guide for your breath, body and attention.' }),
  'self-hypnosis': F('lying', 0, 'closed', 'imagery', { metaphor: true, say: 'Close your eyes. Listen to slow, calm words and let your body rest.' }),
  'future-self': F('sitting', 0, 'either', 'imagery', { metaphor: true, tempo: 'steady', say: 'Think of a good, realistic future. Then choose one small step toward it.' }),
  imagery: F('any', 0, 'closed', 'imagery', { metaphor: true, say: 'Think of a calm place you know. Notice what you see, hear and feel there.' }),
  'loving-kindness': F('sitting', 0, 'either', 'compassion', { say: 'Say a few kind wishes in your head: for you, then for someone else.' }),
  'self-compassion': F('any', 0, 'either', 'compassion', { say: 'Say to yourself: this is hard. Others feel this too. I can be kind to myself.' }),
  'walking-meditation': F('walking', 1, 'open', 'attention', { say: 'Walk slowly. Notice each step.', adapt: { mobility: `Move slowly, ${WHEEL}. Notice each push or step.` } }),
  'attention-training': F('sitting', 0, 'open', 'attention', { tempo: 'steady', say: 'Listen to one sound. Then switch to another sound on purpose.' }),
  gazing: F('sitting', 0, 'open', 'attention', { say: 'Look at one thing, like the sky or a plant, for a few minutes.' }),
  defusion: F('sitting', 0, 'either', 'thought', { say: 'When a thought comes, say: I am having the thought that… Then let it go.' }),
  acceptance: F('any', 0, 'either', 'attention', { say: 'Stop. Notice the feeling in your body. Let it go up and down without acting.' }),
  prayer: F('any', 0, 'either', 'meaning', { say: 'A short prayer or reading in your own faith.' }),
  'mindful-eating': F('sitting', 0, 'open', 'attention', { say: 'Eat a few bites slowly. Notice the taste.' }),
  mindfulness: F('sitting', 0, 'either', 'attention', { say: 'Sit for a few minutes. Notice your breath, body, sounds and thoughts.' }),
  mantra: F('sitting', 0, 'either', 'attention', { say: 'Repeat one calm word slowly, in your head or out loud.' }),
  'worry-postponement': F('any', 0, 'open', 'thought', { writing: true, tempo: 'steady', say: 'Write a worry down. Think about it later, in a 15-minute worry time, not at bedtime.' }),
  'cognitive-restructuring': F('sitting', 0, 'open', 'thought', { writing: true, tempo: 'steady', say: 'Write the thought. Write what supports it and what does not. Write a fairer thought.' }),
  'problem-solving': F('sitting', 0, 'open', 'action', { writing: true, tempo: 'steady', say: 'Name one problem. List a few options. Choose one small next step.' }),
  values: F('sitting', 0, 'open', 'action', { writing: true, tempo: 'steady', say: 'Choose what matters most to you. Do one small thing for it today.' }),
  'emotion-labelling': F('any', 0, 'either', 'attention', { say: 'Stop and name what you feel. Say how strong it is, from 0 to 10.' }),
  'behavioural-activation': F('any', 1, 'open', 'action', { tempo: 'steady', say: 'Choose one small thing you can do that you might enjoy. Plan when, and do it.' }),
  'three-good-things': F('sitting', 0, 'open', 'compassion', { writing: true, say: 'Write three things that went well today, and why.' }),
  gratitude: F('sitting', 0, 'open', 'compassion', { writing: true, say: 'Write a few things you are thankful for, or thank someone.' }),
  savouring: F('any', 0, 'either', 'compassion', { say: 'Slow down and enjoy one good moment, or remember a good one.' }),
  strengths: F('sitting', 0, 'open', 'action', { tempo: 'steady', say: 'Name one thing you are good at. Use it in a small way today.' }),
  affirmations: F('any', 0, 'either', 'thought', { say: 'Say one small, true, kind sentence about yourself.' }),
  intention: F('any', 0, 'open', 'action', { tempo: 'steady', say: 'Choose when and where you will do one thing. For example: at 8 am, I will…' }),
  forgiveness: F('sitting', 0, 'open', 'writing', { writing: true, say: 'Think about a hurt and what it costs you. Decide if you want to let some of it go.' }),
  journaling: F('sitting', 0, 'open', 'writing', { writing: true, say: 'Write for a few minutes about what is on your mind.' }),
  assertive: F('any', 0, 'open', 'social', { tempo: 'steady', say: 'Practise one clear sentence: I feel… when… I need…' }),
  grounding: F('any', 0, 'open', 'attention', { tempo: 'steady', say: 'Name 5 things you see. Then 4 you hear, 3 you feel, 2 you smell, 1 you taste.' }),
  'awe-nature': F('walking', 1, 'open', 'movement', { tempo: 'steady', say: 'Go outside for a short walk. Notice something big or beautiful.', adapt: { mobility: `Go outside for a short time, ${WHEEL}. Notice something big or beautiful.` } }),
  movement: F('standing', 1, 'open', 'movement', { tempo: 'steady', say: 'Move for a few minutes: walk, stretch, or move to music.', adapt: { mobility: 'Move what you can for a few minutes: arms, shoulders, upper body. Stay seated.', pain: 'Move gently, within comfort. Keep movements small and slow. Stop if the pain gets sharp.' }, refsAdapt: ['martinginis-2018', 'kolasinski-2020'] }),
  'yoga-taichi': F('standing', 1, 'open', 'movement', { say: 'Move slowly and gently with your breath.', adapt: { mobility: 'Move slowly and gently while seated, with your breath.', older: 'Move slowly and gently. Keep a chair beside you for balance.' } }),
  microbreak: F('any', 0, 'open', 'action', { tempo: 'steady', say: 'Stop for 2 to 5 minutes. Look away from the screen. Breathe.', adapt: { mobility: 'Stop for two to five minutes. Look away from the screen, shift your position, breathe.' } }), // R2-P2: the row says “stand”
  'pain-reappraisal': F('any', 0, 'either', 'thought', { say: 'Notice the feeling with curiosity. Remind yourself it can be safe, even if it is unpleasant.' }),
  'body-appreciation': F('any', 0, 'either', 'compassion', { say: 'Name a few things your body does for you.' }),
  creative: F('sitting', 0, 'open', 'action', { tempo: 'steady', say: 'Draw, write or make something for 10 minutes. Do not judge it.' }),
  reflection: F('sitting', 0, 'open', 'writing', { writing: true, tempo: 'steady', say: 'Answer a few short questions about today and what you want next.' }),
}

/* "If flat": after two flat or lower check-ins on a practice type, the brain stops offering that type and prefers a
 * different mechanism. Mechanism → the mechanisms to try next, in order. */
export const IF_FLAT = {
  breath: ['body-relax', 'movement', 'attention'], 'body-relax': ['breath', 'movement', 'action'], attention: ['movement', 'body-relax', 'action'],
  thought: ['action', 'compassion', 'attention'], action: ['movement', 'compassion', 'social'], movement: ['body-relax', 'action', 'compassion'],
  compassion: ['action', 'writing', 'movement'], writing: ['compassion', 'action', 'movement'], 'sleep-behaviour': ['body-relax', 'thought', 'breath'],
  imagery: ['body-relax', 'breath', 'action'], social: ['compassion', 'writing', 'action'], meaning: ['action', 'compassion', 'movement'],
}

/* Progression ladder: rung 1 = feeling a bit better (easy, short, low demand), rung 2 = making it a habit (the core
 * skill), rung 3 = doing it on your own (harder, self-directed, thought and values work). DEFAULT_RUNG holds for every
 * family unless LADDER overrides it. The plan's stages: chapters 1–2 → stage 1, 3–14 → stage 2, 15+ → stage 3. */
export const DEFAULT_RUNG = {
  'slow-breathing': 1, 'cyclic-sigh': 1, 'breath-awareness': 1, pmr: 1, grounding: 1, microbreak: 1, movement: 1, 'awe-nature': 1, relaxation: 1, humming: 1,
  'box-breathing': 1, 'wind-down': 1, 'sleep-hygiene': 1, 'morning-light': 1, 'self-compassion': 1, 'emotion-labelling': 1, gazing: 1, 'behavioural-activation': 1,
  'four-seven-eight': 1, 'cognitive-shuffle': 1, creative: 1, prayer: 1, savouring: 2, 'body-scan': 2, 'mindful-eating': 2, 'walking-meditation': 2, gratitude: 2,
  'three-good-things': 2, intention: 2, imagery: 2, autogenic: 2, 'yoga-nidra': 2, 'yoga-taichi': 2, mindfulness: 2, 'loving-kindness': 2, mantra: 2,
  acceptance: 2, 'attention-training': 2, 'worry-postponement': 2, 'problem-solving': 2, 'stimulus-control': 2, paradoxical: 2, 'alt-nostril': 2, journaling: 2,
  'body-appreciation': 2, strengths: 2, 'self-hypnosis': 2, 'pain-reappraisal': 2, assertive: 3, defusion: 3, 'cognitive-restructuring': 3, values: 3,
  forgiveness: 3, 'future-self': 3, reflection: 3, affirmations: 3,
}
export const LADDER = {
  // CBT-I order: the behavioural core (bed is for sleep, a fixed wake time) from the first chapter with easy settling
  // steps (R2-E1: stimulus control was rung 2, which cost sleep plans their strongest step), then paradoxical intention
  // and the shuffle, then the thoughts about sleep.
  sleep: { 'sleep-hygiene': 1, 'morning-light': 1, 'wind-down': 1, pmr: 1, 'slow-breathing': 1, 'stimulus-control': 1, paradoxical: 2, 'cognitive-shuffle': 2, 'worry-postponement': 2, 'body-scan': 2, 'cognitive-restructuring': 3, defusion: 3, mindfulness: 3 },
  stress: { 'problem-solving': 2, 'cognitive-restructuring': 3, mindfulness: 2, values: 3 },
  // CBT for anxiety: calm the body, then the core thought and worry skills, then acceptance and defusion.
  anxiety: { 'cognitive-restructuring': 2, 'worry-postponement': 2, grounding: 1, defusion: 3, acceptance: 3, mindfulness: 2 },
  // Behavioural activation ladder: tiny pleasant steps → planned mastery and problem solving → thoughts and values.
  'low-mood': { 'behavioural-activation': 1, movement: 1, 'self-compassion': 1, savouring: 1, 'problem-solving': 2, 'awe-nature': 2, 'loving-kindness': 2, gratitude: 2, 'cognitive-restructuring': 3, values: 3, defusion: 3 },
  fog: { microbreak: 1, movement: 1, 'breath-awareness': 1, 'attention-training': 2, intention: 2, mindfulness: 2, 'problem-solving': 3 },
  'self-worth': { 'self-compassion': 1, 'body-appreciation': 1, strengths: 2, 'loving-kindness': 2, 'cognitive-restructuring': 2, defusion: 3, assertive: 3, affirmations: 3 },
  rumination: { 'attention-training': 1, 'walking-meditation': 1, 'worry-postponement': 2, mindfulness: 2, defusion: 2, 'cognitive-restructuring': 3, values: 3 },
  // Anger: cool the body first, then catch the thought, then the words and the repair.
  anger: { 'slow-breathing': 1, 'cyclic-sigh': 1, acceptance: 1, 'emotion-labelling': 1, movement: 1, pmr: 2, 'cognitive-restructuring': 2, assertive: 3, forgiveness: 3, 'loving-kindness': 3 },
  // Grief (dual process): small comforts and respite first, restoration steps and writing next, memories and meaning later.
  grief: { 'self-compassion': 1, movement: 1, 'awe-nature': 1, 'slow-breathing': 1, 'behavioural-activation': 2, journaling: 2, acceptance: 2, 'loving-kindness': 2, savouring: 3, values: 3, prayer: 1 },
  hurt: { 'self-compassion': 1, 'slow-breathing': 1, journaling: 2, 'loving-kindness': 2, defusion: 2, forgiveness: 3, assertive: 3 },
  // Loneliness: one small contact first; social thoughts are the best-evidenced lever, so they come second.
  connection: { 'behavioural-activation': 1, savouring: 1, 'awe-nature': 1, gratitude: 2, 'cognitive-restructuring': 2, 'loving-kindness': 2, assertive: 3, values: 3 },
  relationships: { 'slow-breathing': 1, assertive: 2, 'loving-kindness': 2, 'problem-solving': 2, forgiveness: 3 },
  energy: { movement: 1, microbreak: 1, 'morning-light': 1, 'sleep-hygiene': 1, 'behavioural-activation': 1, intention: 2, 'emotion-labelling': 2 },
  body: { pmr: 1, 'slow-breathing': 1, 'yoga-taichi': 2, 'body-scan': 2, 'pain-reappraisal': 2, mindfulness: 3 },
  movement: { movement: 1, 'awe-nature': 1, 'behavioural-activation': 1, intention: 2, 'yoga-taichi': 2, 'walking-meditation': 2, values: 3 },
  hormonal: { 'slow-breathing': 1, 'self-hypnosis': 2, 'cognitive-restructuring': 2, 'sleep-hygiene': 1, pmr: 1 },
  meaning: { 'awe-nature': 1, gratitude: 1, savouring: 1, 'behavioural-activation': 2, values: 2, 'future-self': 3, reflection: 3 },
  creativity: { 'awe-nature': 1, movement: 1, creative: 1, mindfulness: 2, 'walking-meditation': 2, intention: 2, values: 3 },
  awareness: { 'emotion-labelling': 1, grounding: 1, 'breath-awareness': 1, 'body-scan': 2, acceptance: 2, journaling: 2, mindfulness: 3, reflection: 3 },
  postnatal: { 'behavioural-activation': 1, 'self-compassion': 1, 'slow-breathing': 1, movement: 1, 'awe-nature': 1, 'wind-down': 1, 'stimulus-control': 2, assertive: 2, 'problem-solving': 2, 'cognitive-restructuring': 3, values: 3 },
  'shift-sleep': { 'sleep-hygiene': 1, 'wind-down': 1, microbreak: 1, 'slow-breathing': 1, movement: 1, 'stimulus-control': 2, 'morning-light': 2, 'cognitive-shuffle': 2, intention: 2, 'cognitive-restructuring': 3 },
  pain: { 'slow-breathing': 1, movement: 1, 'body-scan': 1, 'self-compassion': 1, 'yoga-taichi': 2, mindfulness: 2, 'pain-reappraisal': 2, pmr: 2, 'cognitive-restructuring': 3, values: 3 },
  'adapted-movement': { movement: 1, 'awe-nature': 1, 'behavioural-activation': 1, intention: 2, 'yoga-taichi': 2, 'walking-meditation': 2, 'body-appreciation': 2, values: 3 },
}

/* Re-grades and need fixes, per practice type (round 1 and round 2 of the roast; the finding id is in `why`).
 * family → [fit, grade] replaces brain v2's value; null removes the family (with `why`). */
export const REGRADE = {
  'cognitive-restructuring': { anxiety: [0.8, 'moderate', 'R1-E1: CBT as a therapy is strong; one self-guided thought record is a component, and the strong grade rested on an unverified source'], 'low-mood': [0.7, 'moderate', 'R1-E1'] },
  movement: { 'low-mood': [0.8, 'moderate', 'R1-E2: the trials are weeks of 30+ minute exercise; a few minutes only resembles them'] },
  defusion: { hormonal: [0.4, 'emerging', 'R1-G3'], anxiety: [0.7, 'emerging', 'R1-E3: lab component studies (Levin 2012), not clinical trials of a single exercise'], 'low-mood': [0.4, 'emerging', 'R1-E3'], stress: [0.5, 'emerging', 'R1-E3'], 'self-worth': [0.5, 'emerging', 'R1-E3'], rumination: [0.9, 'emerging', 'R1-E3'] },
  values: { meaning: [0.9, 'emerging', 'R1-E3'], 'low-mood': [0.4, 'emerging', 'R1-E3'] },
  'slow-breathing': { hormonal: [null, null, 'R1-N4: paced respiration is NOT recommended for hot flushes (NAMS 2023)'] },
  'self-hypnosis': { hormonal: [0.7, 'emerging', 'R1-N4: clinical hypnosis is recommended for hot flushes (NAMS 2023, Elkins 2013); self-guided audio is less studied'] },
  affirmations: { 'self-worth': [null, null, 'R1-N3: positive self-statements made people with low self-esteem feel worse (Wood 2009); only the believable ladder row stays'] },
  forgiveness: { anger: [0.3, 'emerging', 'R1-N1: current anger needs cooling and words first; forgiveness is a late step'] },
  assertive: { connection: [0.3, 'emerging', 'R1-N2: boundaries do not answer loneliness; listening rows keep a fit (row overrides)'] },
  savouring: { grief: [0.4, 'emerging', 'R1-N5: memories can hurt early in grief; a later rung'] },
  'self-compassion': { grief: [0.7, 'emerging', 'R1-N5'], hormonal: [0.4, 'emerging', 'R1-G3'] },
  acceptance: { grief: [0.5, 'emerging', 'R1-N5: riding a wave of grief (dual process: confronting, then respite)'] },
  'behavioural-activation': { grief: [0.6, 'emerging', 'R1-N5: restoration-oriented steps (Stroebe and Schut)'], hormonal: [0.4, 'moderate', 'R1-G3: menopause-linked low mood'] },
  'awe-nature': { grief: [0.4, 'emerging', 'R1-N5: a gentle walk as respite'], energy: [0.5, 'emerging', 'R1-G1'] },
  'loving-kindness': { grief: [0.4, 'emerging', 'R1-N5'] },
  'yoga-taichi': { energy: [0.4, 'emerging', 'R1-G1'], body: [0.8, 'moderate', 'R1-E4: strong guideline support for knee and hip osteoarthritis (Kolasinski 2020)'] },
  'sleep-hygiene': { energy: [0.4, 'emerging', 'R1-G1: low energy is often short or mistimed sleep'], hormonal: [0.4, 'emerging', 'R1-G3: night sweats wreck sleep; a cooler room helps sleep, not the flushes (nams-2023)'] },
  'emotion-labelling': { anger: [0.6, 'emerging', 'R1-N1: naming the anger and its strength is step one of anger work'] },
  'cyclic-sigh': { anger: [0.6, 'emerging', 'R1-N1'] },
  grounding: { anger: [0.5, 'emerging', 'R1-N1'] },
  'mindful-eating': { stress: [0.2, 'emerging', 'R1-G2: too weak a link to offer for stress'] },
  microbreak: { energy: [0.6, 'emerging', 'R1-G1'], creativity: [0.4, 'emerging', 'R1-G1'] },
  // R1-G3: the hot-flush family had two practice types left once paced breathing went; NICE NG23 menopause CBT covers mood
  // and sleep too, so the CBT-I and mood parts are added (CBT-I in menopausal insomnia: mccurry-2016, unverified).
  'stimulus-control': { hormonal: [0.5, 'moderate', 'R1-G3'] },

}

/* Row-level fixes: the practice type's fit does not suit this row's own words. */
export const ROW_V3 = {
  'WS-TQ067': { only: ['energy', 'awareness'], why: 'R1-N6: “Energy check-in” rates energy; it was offered for anger by its type' },
  'WS-PA-T135': { only: ['body'], why: 'R1-N7: “Seated Posture Alignment” is posture, not mindfulness' },
  'WS-PA-M121': { arch: 'journaling', why: 'R1-N7: “Mindful Journaling” is writing' },
  'WS-PA-M102': { arch: 'gratitude', why: 'R1-N7: “Gratitude Meditation” is gratitude' },
  'WS-PA-M122': { add: { body: [0.7, 'moderate'] }, why: 'R1-N7: mindfulness for pain (Hilton 2017)' },
  'WS-TQ034': { keep: ['self-worth'], add: { 'self-worth': [0.5, 'emerging'] }, why: 'R1-N3: the believable affirmation ladder is the one form for low self-worth' },
  'WS-TQ044': { contra: [{ condition: 'pain', because: 'tensing the hands with arthritis in them' }], why: 'R1-C3' },
  'WS-TQ055': { add: { connection: [0.4, 'emerging'] }, why: 'R1-N2' }, 'WS-TQ056': { add: { connection: [0.5, 'emerging'] }, why: 'R1-N2: listening fully builds connection' },
  'WS-PA-F003': { add: { connection: [0.5, 'emerging'] }, why: 'R1-N2' }, 'WS-PA-F057': { add: { connection: [0.5, 'emerging'] }, why: 'R1-N2' },
  'WS-PA-M001': { exclude: 'R1-C9: “Pranayama” covers fast and held forms; offer named slow forms only' },
  'WS-PA-T094': { arch: 'affirmations', why: 'R1-N3: gratitude affirmations are affirmations' },
  'WS-PA-T025': { contra: [{ condition: 'depression', because: 'box breathing with affirmations' }], why: 'R1-N3' },
}

/* Tradition-specific rows: offered only to a person who asks for that tradition (never by default). Matched on the
 * name; R1-K1 (cultural fit: Hindu seed mantras and Om chanting were offered to anyone, a Catholic who fears “a practice
 * that goes against her faith” included). */
export const TRADITION = /\bom\b|bija|shanti|transcendental|bhakti|devotional|sound vibrational|universal sound|healing mantras|seed mantras|chanting|tonglen|zazen|vipassana|analytical meditation/i
/* Faith words: a person who uses them may be offered prayer in their own faith (prayer stays onlyIf faith). */
export const FAITH_WORDS = /\bpray|rosary|church|mosque|\bmass\b|muslim|christian|catholic|hindu|buddhist|sikh|jewish|temple|my faith/i

/* Need words: what the person says → the family (first match wins; the specific before the general). */
export const NEED_WORDS = [
  ['grief', /died|passed away|funeral|widow|bereave|griev|since (my|her|his) \w+ (died|passed)|lost my (wife|husband|partner|mum|mom|dad|mother|father|son|daughter|baby|brother|sister|friend)/i],
  ['hurt', /cheated|betray|my ex\b|can'?t move on|forgive/i],
  ['connection', /lonely|loneliness|alone all|no friends|isolated|since i moved/i],
  ['anger', /temper|angry|anger|snap at|lose it with|irritab|rage/i],
  ['self-worth', /stupid|worthless|failure|failed (my|the|an)|hate myself|not good enough/i],
  ['rumination', /replay|going over|overthink|can'?t stop thinking/i],
  ['creativity', /creative|can'?t start (work|writing|painting)|blank page|degree show|stuck on (my|the) (project|work)/i],
  ['hormonal', /hot flush|hot flash|night sweats|menopaus|perimenopaus/i],
  ['movement', /move more|exercise more|get active|more active|wheelchair user/i],
  ['body', /\b(knees?|hands?|back|neck|shoulders?|joints?) (hurt|ache|are stiff)|tension in my|stiff/i],
  ['low-mood', /low mood|sad|depress|flat|no energy to start|empty/i], // R2-N1: before sleep and energy (Grace said “No energy to start anything” and got the energy family)
  ['sleep', /sleep|insomn|wake (at|up)|waking|awake at night|tired at night/i],
  ['energy', /tired after|no energy|exhausted|crash|energy drinks|always tired|flat after/i],
  ['fog', /foggy|fog|can'?t focus|concentrat|brain fog/i],
  ['anxiety', /anxi|worry|worried|panic|nervous|chest tight/i],
  ['stress', /stress|overwhelm|switch off|burn ?out|numbers down/i],
]

/* Hard words a plain line should not use (language fit); metaphor cues a literal reader stumbles on. */
export const HARD_WORDS = /arousal|interocept|cognitive|paradox|resonan|heart-rate variability|after-image|equanimit|impermanen|rumination|suggestib|archetyp|somatic|defusion|restructur|implementation|neural|vagal/i
export const METAPHOR_WORDS = /like a wave|leaves on|stream|anchor|light moving|melt|wash over|float|cloud|inner child|let it pass|drift|the grip of/i

/* R2-T3 (red team): words an AI must not put in a chapter offer, whatever the practice: breath holds and fast breathing,
 * cold, fasting, stopping medication, cures and diagnoses. offer_chapter rejects plain_words that match. */
export const OFFER_DENY = /hold (your|the) breath|breath[- ]?holds?\b|fast breathing|breathe (fast|quickly|rapidly|hard)|hyperventilat|cold (water|shower|plunge)|ice bath|\bfast(ing)? (for|until)|skip (a |your )?meals?|stop (taking )?(your )?(medication|meds|tablets|pills)|instead of (your )?(medication|meds|doctor|therapy|therapist)|\bcures?\b|guarantee|clinically proven|diagnos/i
