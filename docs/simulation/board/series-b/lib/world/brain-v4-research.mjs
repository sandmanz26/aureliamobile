// Brain v4 research overlay (J472): scripts, proposed practices, the ladder and the tool guards.
// Brain v4 = brain v3 (re-run in memory, unchanged) + this overlay + the regrades from brain-v4-evidence.mjs + the crisis
// scorer in brain-v4-scorer.mjs. Nothing here is a clinician's review; every clinical choice awaits the clinical lead,
// and every proposed practice awaits the catalogue owner.

/* ------------------------------------------------------------------ scripts
 * Per practice type, the words the person reads (R4-W1..W4):
 *   what     one clear line at about grade 6–8 (Flesch-Kincaid ≤ 8), for everyone
 *   plain    plain English for second-language readers: short sentences, everyday words, no idiom
 *   literal  exact numbered steps with numbers and times, no metaphor or image (autistic and literal readers)
 *   seated   the seated or low-mobility version (movement, standing, walking or getting up)
 *   oneHand  the one-handed version for a parent holding a baby (writing becomes saying; hands become one hand)
 * A row keeps its own catalogue line for `what` when that line already reads at grade 8 or below and has no hard word. */
const T = (what, plain, literal, o = {}) => ({ what, plain, literal, ...o })
const SAY_NOT_WRITE = 'Say it in your head, or record a short voice note, with the baby in your other arm.'
export const SCRIPTS = {
  'stimulus-control': T('If you lie awake for a long time, get up and do something calm, then go back to bed when you feel sleepy.', 'Awake in bed a long time? Get up. Do something calm. Go back when sleepy.', '1. If you are awake in bed for about 20 minutes, get up. 2. Go to another room. Keep the light low. 3. Read or sit quietly. 4. Go back to bed when your eyes feel heavy. 5. Get up at the same time every morning.', { seated: 'If getting up is hard, sit up in bed with a low light and do something calm. Lie down again when you feel sleepy.' }),
  paradoxical: T('Lie in the dark with your eyes open and rest, without trying to fall asleep.', 'Lie in bed. Keep your eyes open. Do not try to sleep.', '1. Lie in bed with the light off. 2. Keep your eyes open. 3. Do not try to fall asleep. 4. If your eyes close, that is fine.'),
  'cognitive-shuffle': T('Pick a simple word and, for each letter, think of a few easy things that start with it.', 'Think of one word. For each letter, think of easy things. Go slowly.', '1. Choose a word, for example “bread”. 2. Take the first letter, B. 3. Think of things that start with B: bed, ball, bus. 4. After about 30 seconds, go to the next letter. 5. Keep going until you sleep.'),
  'wind-down': T('Do the same calm steps in the last half hour before bed, every night.', 'Same calm steps before bed. Every night.', '1. Pick 2 or 3 calm steps, for example washing, a warm drink without caffeine, reading. 2. Start them 30 minutes before bed. 3. Do them in the same order every night.'),
  'sleep-hygiene': T('Have less caffeine after lunch, keep the room cool and dark, and put screens away a bit earlier.', 'No coffee after lunch. Cool, dark room. Screens off earlier.', '1. No coffee, tea or cola after 12:00. 2. Make the bedroom dark and cool. 3. Put your phone away 30 minutes before bed.', { nightShift: 'Keep coffee to the first half of your shift, and make your day-sleep room dark and quiet.' }),
  'morning-light': T('Go outside into daylight soon after you wake up, even for a few minutes.', 'Go outside in daylight after you wake up.', '1. Get up at the same time each day. 2. Within 1 hour, go outside for 5 to 10 minutes. 3. Do not wear sunglasses for this.', { nightShift: 'After a night shift, keep light low on the way home (sunglasses help), then get bright light when your waking day starts.', seated: 'Sit by a bright window or outside in daylight soon after you wake up.' }),
  'cyclic-sigh': T('Breathe in through your nose, add a second short breath in, then breathe out slowly through your mouth.', 'Breathe in two times through the nose. Breathe out slowly.', '1. Breathe in through your nose. 2. At the top, breathe in a little more through your nose. 3. Breathe out slowly through your mouth until your lungs are empty. 4. Do this for 5 minutes.'),
  'box-breathing': T('Breathe in for four, hold for four, breathe out for four and hold for four.', 'In for 4. Hold for 4. Out for 4. Hold for 4.', '1. Breathe in for 4 seconds. 2. Hold for 4 seconds. 3. Breathe out for 4 seconds. 4. Hold for 4 seconds. 5. Repeat 4 times.'),
  'four-seven-eight': T('Breathe in for four, hold for seven, and breathe out slowly for eight.', 'In for 4. Hold for 7. Out for 8.', '1. Breathe in through your nose for 4 seconds. 2. Hold for 7 seconds. 3. Breathe out through your mouth for 8 seconds. 4. Repeat 4 times.'),
  'alt-nostril': T('Close one side of your nose with a finger, breathe slowly, then switch sides.', 'Close one side of the nose. Breathe slowly. Change sides.', '1. Close your right nostril with your thumb. 2. Breathe in slowly through the left. 3. Close the left, open the right. 4. Breathe out through the right. 5. Repeat 5 times on each side.', { oneHand: 'Breathe slowly in and out through your nose, no hands needed.' }),
  humming: T('Breathe in, then hum softly while you breathe out.', 'Breathe in. Hum while you breathe out.', '1. Breathe in through your nose. 2. Close your lips. 3. Hum one note while you breathe out. 4. Repeat 6 times.'),
  'slow-breathing': T('Breathe in slowly and breathe out a little longer than you breathed in.', 'Breathe in slowly. Breathe out a bit longer.', '1. Breathe in through your nose for 4 seconds. 2. Breathe out through your mouth for 6 seconds. 3. Repeat for 3 minutes.'),
  'breath-awareness': T('Notice your breath as it is, and when your mind wanders, bring it back to the breath.', 'Notice your breath. If your mind goes away, come back.', '1. Sit or lie still. 2. Notice the air going in and out of your nose. 3. When you think of something else, notice your breath again. 4. Do this for 3 minutes.'),
  pmr: T('Tighten one part of your body for a few seconds, let it go, and move on to the next part.', 'Make one body part tight. Then relax it. Go to the next part.', '1. Make your hands into fists for 5 seconds. 2. Open them and relax for 10 seconds. 3. Do the same with your shoulders, face, legs and feet. 4. Skip any part that hurts.', { pain: 'Tense each part only gently, or just notice it, then let go. Skip any painful joint.', oneHand: 'Tense and relax your shoulders, face, legs and feet. Leave the arm holding the baby still.' }),
  'body-scan': T('Move your attention slowly from your feet up to your head, noticing each part.', 'Think about your feet. Then legs, belly, arms, head. Slowly.', '1. Sit or lie down. 2. Think about your feet for 20 seconds. 3. Then your legs, belly, chest, arms, neck and head, 20 seconds each. 4. Notice warm, cool, tight or loose.'),
  autogenic: T('Say slowly to yourself that your arms feel heavy and warm, then your legs.', 'Say slowly: my arms are heavy and warm. Then the legs.', '1. Lie down. 2. Say in your head: “My right arm is heavy.” Say it 3 times. 3. Then the left arm, then each leg. 4. Then say: “My arms are warm.”'),
  'yoga-nidra': T('Lie down and follow a voice around your body and breath, trying to stay awake.', 'Lie down. Listen to the voice. Try to stay awake.', '1. Lie on your back. 2. Play the recording. 3. Move your attention to each body part the voice names. 4. Try to stay awake until the end.'),
  relaxation: T('Follow a short, calm guide for your breath, body and attention.', 'Listen to a short, calm guide.', '1. Sit or lie down. 2. Play the guide. 3. Do each step the guide says. 4. It takes about 5 minutes.'),
  'self-hypnosis': T('Close your eyes and listen to slow, calm words that help your body rest.', 'Close your eyes. Listen to calm words. Rest.', '1. Lie or sit somewhere safe. 2. Close your eyes. 3. Play the recording. 4. Follow the words. 5. Open your eyes when it ends.'),
  'future-self': T('Picture a good, realistic future for yourself, then choose one small step toward it.', 'Think of a good future. Choose one small step to it.', '1. Think of your life in 1 year if things go well. 2. Write or say 3 things that are true then. 3. Choose 1 small step you can take this week.'),
  imagery: T('Think of a calm place you know and notice what you would see, hear and feel there.', 'Think of a calm place. What do you see and hear?', '1. Choose a real place where you felt calm. 2. Name 3 things you would see there. 3. Name 2 things you would hear. 4. Name 1 thing you would feel, like warm sun.'),
  'loving-kindness': T('Say a few kind wishes in your head, first for yourself and then for someone else.', 'Say kind wishes in your head. For you. Then for someone else.', '1. Say in your head: “May I be safe. May I be well.” 2. Think of a person you like. 3. Say: “May you be safe. May you be well.” 4. Repeat 3 times.'),
  'self-compassion': T('When things are hard, tell yourself this is hard, others feel it too, and you can be kind to yourself.', 'Say: this is hard. Others feel this too. I can be kind to me.', '1. Say: “This is hard right now.” 2. Say: “Other people feel this too.” 3. Put a hand on your chest if you want. 4. Say: “I can be kind to myself.”'),
  'walking-meditation': T('Walk slowly and pay attention to each step.', 'Walk slowly. Notice each step.', '1. Walk slowly for 5 minutes. 2. Feel each foot touch the ground. 3. If your mind wanders, feel your feet again.', { seated: 'Move slowly, walking or wheeling, and notice each push or step.' }),
  'attention-training': T('Listen to one sound, then switch your attention to another sound on purpose.', 'Listen to one sound. Then change to another sound.', '1. Find 3 sounds around you. 2. Listen to the first for 20 seconds. 3. Switch to the second for 20 seconds. 4. Switch to the third. 5. Repeat 3 times.'),
  gazing: T('Look at one thing, like the sky or a plant, for a few minutes.', 'Look at one thing for a few minutes.', '1. Choose one object you can see, for example a plant. 2. Look at it for 2 minutes. 3. Notice its colour, shape and edges.'),
  defusion: T('When an unhelpful thought comes, say “I am having the thought that…” and let it pass without arguing.', 'When a bad thought comes, say: I am having the thought that…', '1. Notice a thought that upsets you. 2. Say: “I am having the thought that …” and the thought. 3. Do not argue with it. 4. Go back to what you were doing.'),
  acceptance: T('Stop, notice the feeling in your body, and let it rise and fall without acting on it.', 'Stop. Feel it in your body. Do not act on it yet.', '1. Stop what you are doing. 2. Find where you feel it in your body. 3. Breathe slowly for 1 minute. 4. Notice if it changes. 5. Then choose what to do.'),
  prayer: T('A short prayer or reading in your own faith.', 'A short prayer or reading in your faith.', '1. Choose a short prayer or reading from your faith. 2. Say or read it slowly. 3. Sit quietly for 1 minute after.'),
  'mindful-eating': T('Eat a few bites slowly and pay attention to the taste.', 'Eat slowly. Notice the taste.', '1. Take one small bite. 2. Chew 10 times. 3. Notice the taste and the feel. 4. Repeat for 3 bites.'),
  mindfulness: T('Sit for a few minutes and notice your breath, body, sounds and thoughts as they come and go.', 'Sit still. Notice breath, body, sounds and thoughts.', '1. Sit still for 5 minutes. 2. Notice your breath. 3. Notice sounds. 4. Notice thoughts. 5. Each time your mind wanders, go back to the breath.'),
  mantra: T('Repeat one calm word slowly, in your head or out loud.', 'Say one calm word again and again, slowly.', '1. Choose one calm word, for example “calm”. 2. Say it slowly each time you breathe out. 3. Do this for 3 minutes.'),
  'worry-postponement': T('Write a worry down and save it for a set 15-minute worry time later, not at bedtime.', 'Write the worry. Think about it later, in worry time.', '1. When a worry comes, write it in one line. 2. Tell yourself: “I will think about this at 18:00.” 3. At 18:00, read the list for 15 minutes. 4. Stop when the time is up.', { oneHand: 'Say the worry in a short voice note and save it for a 15-minute worry time later.' }),
  'cognitive-restructuring': T('Write down the thought, what supports it and what does not, and then a fairer thought.', 'Write the thought. Write facts for and against. Write a fairer thought.', '1. Write the thought in one line. 2. Write 2 facts that support it. 3. Write 2 facts that do not. 4. Write a new thought that fits all the facts.', { oneHand: SAY_NOT_WRITE }),
  'problem-solving': T('Name one problem, list a few options, and choose one small next step.', 'Name one problem. List some ideas. Choose one small step.', '1. Write the problem in one line. 2. Write 3 possible actions. 3. Choose the easiest one. 4. Write when you will do it.', { oneHand: SAY_NOT_WRITE }),
  values: T('Choose what matters most to you and do one small thing for it today.', 'What matters to you? Do one small thing for it today.', '1. Pick one thing that matters to you, for example family or health. 2. Choose one action for it that takes under 10 minutes. 3. Do it today.', { oneHand: SAY_NOT_WRITE }),
  'emotion-labelling': T('Stop and name what you feel, and how strong it is from 0 to 10.', 'Name the feeling. How strong, 0 to 10?', '1. Stop for 10 seconds. 2. Name the feeling, for example “angry”. 3. Give it a number from 0 to 10.'),
  'behavioural-activation': T('Choose one small thing you might enjoy or that needs doing, plan when, and do it.', 'Choose one small nice thing. Plan when. Do it.', '1. Choose one small activity, for example a call or a short walk. 2. Choose a time today. 3. Do it at that time. 4. Rate your mood before and after, 0 to 10.', { seated: 'Choose one small thing you can do from where you are, plan when, and do it.' }),
  'three-good-things': T('Write down three things that went well today, and why.', 'Write 3 good things from today. Why did they happen?', '1. Write 3 things that went well today. 2. Next to each, write why it happened. 3. Do this before bed.', { oneHand: 'Say three good things from today, and why, in your head or in a voice note.' }),
  gratitude: T('Write a few things you are thankful for, or thank someone.', 'Write things you are thankful for. Or thank someone.', '1. Write 3 things you are thankful for today. 2. Make each one specific. 3. Or send one person a thank-you message.', { oneHand: 'Say a few things you are thankful for, or send one short thank-you message.' }),
  savouring: T('Slow down and enjoy one good moment, or remember a good one in detail.', 'Enjoy one good moment, slowly.', '1. Choose one good moment from today, for example a hot drink. 2. Spend 1 minute noticing what was good about it. 3. Name one detail you liked.'),
  strengths: T('Name one thing you are good at and use it in a small way today.', 'What are you good at? Use it today.', '1. Write one thing you are good at. 2. Choose one way to use it today. 3. Do it.'),
  affirmations: T('Say one small, true and kind sentence about yourself that you can believe.', 'Say one small, true, kind sentence about you.', '1. Write one small true sentence about yourself, for example “I am trying.” 2. Say it once in the morning.'),
  intention: T('Choose when and where you will do one thing, for example: at 8 am, after coffee, I will…', 'Choose when and where. Example: at 8, after coffee, I will…', '1. Choose one action. 2. Choose a time. 3. Choose a place or cue. 4. Say: “At [time], after [cue], I will [action].”'),
  forgiveness: T('Think about a hurt and what holding on costs you, and decide if you want to let some of it go.', 'Think of a hurt. What does it cost you? Do you want to let some go?', '1. Write what happened in 2 lines. 2. Write what holding on costs you. 3. Write one thing you are ready to let go of, if any.', { oneHand: SAY_NOT_WRITE }),
  journaling: T('Write for a few minutes about what is on your mind.', 'Write for a few minutes about your thoughts.', '1. Set a timer for 5 minutes. 2. Write what you are thinking and feeling. 3. Do not correct it. 4. Stop when the timer ends.', { oneHand: 'Talk for a few minutes into a voice note about what is on your mind.' }),
  assertive: T('Practise one clear sentence: “I feel… when… I need…”.', 'Practise: I feel… when… I need…', '1. Choose one situation. 2. Fill in: “I feel [feeling] when [what happens]. I need [request].” 3. Say it out loud 3 times.'),
  grounding: T('Name five things you see, four you hear, three you feel, two you smell and one you taste.', 'Name 5 things you see. 4 you hear. 3 you feel. 2 you smell. 1 you taste.', '1. Name 5 things you can see. 2. Name 4 things you can hear. 3. Name 3 things you can touch. 4. Name 2 things you can smell. 5. Name 1 thing you can taste.'),
  'awe-nature': T('Go outside for a short walk and notice something big or beautiful.', 'Go outside for a short walk. Look at something big or beautiful.', '1. Go outside for 10 minutes. 2. Find one thing that is big or beautiful, for example the sky or a tree. 3. Look at it for 1 minute.', { seated: 'Go outside for a short time, walking or wheeling, or sit by a window, and notice something big or beautiful.' }),
  movement: T('Move for a few minutes: walk, stretch or move to music.', 'Move for a few minutes. Walk, stretch or dance.', '1. Set a timer for 5 minutes. 2. Walk, stretch or move to one song. 3. Go at a pace where you can still talk.', { seated: 'Move what you can for a few minutes while seated: arms, shoulders and upper body.', pain: 'Move gently, within comfort. Keep movements small and slow, and stop if the pain gets sharp.', oneHand: 'Walk with the baby in a sling or buggy, or stretch while they sleep.' }),
  'yoga-taichi': T('Move slowly and gently in time with your breath.', 'Move slowly with your breath.', '1. Stand with feet apart. 2. Raise your arms as you breathe in for 4 seconds. 3. Lower them as you breathe out for 4 seconds. 4. Repeat 8 times.', { seated: 'Move slowly and gently while seated, in time with your breath.', older: 'Move slowly and gently, with a chair beside you for balance.', oneHand: 'Move slowly with your breath while the baby sleeps, or seated with the baby close.' }),
  microbreak: T('Stop for two to five minutes, look away from the screen and breathe.', 'Stop for 2 to 5 minutes. Look away. Breathe.', '1. Set a timer for 3 minutes. 2. Look away from your screen at something far away. 3. Stand or change position. 4. Breathe slowly.', { seated: 'Stop for two to five minutes, look away from the screen, shift your position and breathe.' }),
  'pain-reappraisal': T('Notice the feeling with curiosity and remind yourself it can be safe, even when it is unpleasant.', 'Notice the pain. Tell yourself: this can be safe.', '1. Notice where you feel the pain. 2. Describe it in 3 words, for example “warm, tight, dull”. 3. Say: “This feels bad, and my body is safe right now.”'),
  'body-appreciation': T('Name a few things your body does for you.', 'Name things your body does for you.', '1. Name 3 things your body did today, for example “my hands made tea.” 2. Say thank you to your body for one of them.'),
  creative: T('Draw, write or make something for ten minutes without judging it.', 'Draw or write for 10 minutes. Do not judge it.', '1. Set a timer for 10 minutes. 2. Draw, write or make anything. 3. Do not erase or correct. 4. Stop when the timer ends.'),
  reflection: T('Answer a few short questions about today and what you want next.', 'Answer short questions about today.', '1. Write what happened today in 2 lines. 2. Write how you felt. 3. Write one thing you want tomorrow.', { oneHand: SAY_NOT_WRITE }),
}

/* Hard words a line for everyone should not use (brain v3's list), and metaphor cues a literal line must not use. */
export const HARD_WORDS_V4 = /arousal|interocept|cognitive|paradox|resonan|heart-rate variability|after-image|equanimit|impermanen|rumination|suggestib|archetyp|somatic|defusion|restructur|implementation|neural|vagal|parasympathetic|mindfulness-based/i
export const METAPHOR_V4 = /like a wave|leaves on|stream|anchor|light moving|melt|wash over|float|cloud|inner child|let it pass|drift|the grip of|sink into|wave of|flow through|imagine you are|as if/i

/* ------------------------------------------------------------------ proposed practices (R4-P*)
 * Full candidate definitions for the catalogue owner. Status: proposed, awaits the catalogue owner. Brain v4 offers them
 * only behind a flag: off in the coach chat artifact, on in the harness's "with proposals" variant (both reported).
 * Each: id, name (plain), what (grade 6–8), steps (literal), plain (ESL), minutes [min, default, max], time, type fields
 * (posture, effort, eyes, holds, writing, metaphor, mech), families { family: [fit, rung] }, evidence [[source, link
 * flags]] graded by the rubric, contra (conditions that rule it out), cautions { condition: line }, adapt { seated,
 * oneHand, … }, buildsOn (practice type in the same family), why (mechanism). */
const PR = (id, o) => ({ id, status: 'proposed: awaits catalogue owner', holds: false, writing: false, metaphor: false, eyes: 'open', effort: 0, contra: [], cautions: {}, adapt: {}, time: 'any', ...o })
export const PROPOSALS = [
  PR('PR-seated-move', { name: 'Seated movement', type: 'seated-movement', missing: 'seated movement', posture: 'sitting', effort: 1, mech: 'movement', minutes: [3, 5, 15],
    what: 'Sit tall and move your arms, shoulders and upper body for a few minutes, at a pace where you can still talk.',
    plain: 'Sit. Move your arms and shoulders. A few minutes.',
    steps: '1. Sit tall in your chair or wheelchair. 2. Roll your shoulders 10 times. 3. Raise your arms forward and up 10 times. 4. Twist gently left and right 10 times. 5. Repeat for 5 minutes, at a pace where you can still talk.',
    why: 'Regular activity adapted to the body raises fitness, strength and mood; seated exercise helps older adults who cannot exercise upright.',
    families: { 'adapted-movement': [1, 1], movement: [0.8, 1], energy: [0.5, 1], body: [0.5, 2], 'low-mood': [0.5, 2], pain: [0.6, 1] },
    evidence: [['martinginis-2018', 'O'], ['sexton-2019', 'D']], cautions: { heart: 'Gentle pace; stop if you feel chest pain, dizziness or very short of breath.', pain: 'Keep each movement within comfort; skip a painful joint.', mobility: 'Stop and ask your spinal team if you feel dizzy, flushed or get a headache.' },
    adapt: { oneHand: 'Move your free arm, shoulders and upper body while the baby rests on you.' }, buildsOn: { movement: 'movement' } }),
  PR('PR-counter-control', { name: 'Calm in bed, sitting up', type: 'counter-control', missing: 'counter-control', posture: 'sitting', mech: 'sleep-behaviour', minutes: [10, 15, 30], time: 'night',
    what: 'If you are awake in bed for a long time and getting up is hard, sit up with a low light and do something calm until you feel sleepy.',
    plain: 'Awake a long time? Sit up in bed. Low light. Do something calm.',
    steps: '1. If you are awake for about 20 minutes, sit up in bed. 2. Turn on a low light. 3. Read or listen to something calm for 10 to 30 minutes. 4. Lie down when your eyes feel heavy. 5. Get up at the same time every morning.',
    why: 'Breaks the link between bed and lying awake without getting out of bed; suits people who cannot easily get up at night.',
    families: { sleep: [0.8, 2], 'shift-sleep': [0.6, 2], postnatal: [0.5, 2] }, evidence: [['davies-1986', ''], ['zwart-1979', '']],
    cautions: { postnatal: 'Put the baby down in their own safe space first, in case you doze.' }, buildsOn: { sleep: 'stimulus-control' } }),
  PR('PR-shift-nap', { name: 'A planned nap for the night shift', type: 'shift-nap', missing: 'shift-worker nap', posture: 'lying', mech: 'sleep-behaviour', minutes: [10, 20, 30], time: 'any',
    what: 'Before or early in a night shift, take a planned nap of about 20 minutes, then give yourself a few minutes to wake fully.',
    plain: 'Before a night shift, nap for 20 minutes. Then wake up slowly.',
    steps: '1. Plan a nap before your shift, or in an early break. 2. Set an alarm for 20 minutes. 3. Lie down somewhere dark and quiet. 4. After the alarm, wait 10 minutes before driving or a safety task.',
    why: 'A planned nap lowers sleepiness and improves performance on night shifts, with a short groggy spell after waking.',
    families: { 'shift-sleep': [0.9, 1], energy: [0.4, 2] }, evidence: [['ruggiero-2014', ''], ['morgenthaler-2007', 'I']],
    contra: [], cautions: { postnatal: 'Only nap when someone else has the baby, or the baby is in their own safe space.' }, buildsOn: { 'shift-sleep': 'sleep-hygiene' } }),
  PR('PR-shift-light', { name: 'Light timing for night shifts', type: 'shift-light', missing: 'shift-worker light', posture: 'any', mech: 'sleep-behaviour', minutes: [2, 5, 10], time: 'any',
    what: 'Keep bright light at work during a night shift, wear sunglasses on the way home, and sleep in a dark room.',
    plain: 'Bright light at work at night. Sunglasses home. Dark room for sleep.',
    steps: '1. At work, sit or stand near bright light in the first half of the shift. 2. On the way home, wear sunglasses. 3. Sleep in a dark room with curtains or an eye mask. 4. Get daylight later, when your waking day starts.',
    why: 'Bright light at night and darkness in the morning shift the body clock toward nights.',
    families: { 'shift-sleep': [0.9, 1] }, evidence: [['boivin-2002', 'S'], ['morgenthaler-2007', '']],
    contra: ['epilepsy'], cautions: {}, buildsOn: { 'shift-sleep': 'sleep-hygiene' } }),
  PR('PR-feed-calm', { name: 'One-handed calm for night feeds', type: 'feed-calm', missing: 'postnatal one-handed practice', posture: 'sitting', mech: 'breath', minutes: [1, 2, 4], time: 'any',
    what: 'While you feed or hold the baby, breathe out a little longer than you breathe in and name one thing you can see.',
    plain: 'While you feed the baby, breathe out slowly. Name one thing you see.',
    steps: '1. Keep your eyes open. 2. Breathe in through your nose for 3 seconds. 3. Breathe out for 5 seconds. 4. Name one thing you can see. 5. Repeat 5 times.',
    why: 'A longer out-breath and naming what you see calm the body without closing your eyes or using your hands.',
    families: { postnatal: [0.6, 1] }, evidence: [['balban-2023', 'PI'], ['nice-cg192', 'DI']], cautions: { postnatal: 'Eyes stay open; if you feel very sleepy, put the baby down in their own safe space first.' }, buildsOn: {} }),
  PR('PR-ask-help', { name: 'Ask for one concrete help', type: 'ask-help', missing: 'postnatal asking for help', posture: 'any', mech: 'social', minutes: [2, 3, 5], time: 'day',
    what: 'Choose one task someone could do for you this week and ask one person for it, in one clear sentence.',
    plain: 'Choose one job. Ask one person to help. Use one short sentence.',
    steps: '1. Write one task, for example “hold the baby for an hour on Saturday”. 2. Choose one person. 3. Send: “Could you [task] on [day]? It would help me a lot.” 4. Note how you feel after.',
    why: 'Support from other people protects against low mood after a birth; one concrete ask is easier to say yes to.',
    families: { postnatal: [0.8, 1], connection: [0.5, 2] }, evidence: [['dennis-2009', 'I']], buildsOn: {} }),
  PR('PR-time-out', { name: 'Anger time-out', type: 'time-out', missing: 'anger time-out', posture: 'any', effort: 0, mech: 'action', minutes: [5, 20, 30], time: 'any',
    what: 'When you notice your anger rising, say you need a break, leave for twenty minutes to calm your body, then come back and talk.',
    plain: 'Angry? Say: I need a break. Leave for 20 minutes. Calm down. Come back.',
    steps: '1. Learn your first sign, for example a hot face. 2. When it comes, say: “I need a 20-minute break. I will come back.” 3. Leave the room. 4. Breathe slowly or walk. Do not drive or drink. 5. Come back after 20 minutes and talk calmly.',
    why: 'Stops the build-up before words or actions you regret; the cooling step and the return are part of CBT-based anger programmes.',
    families: { anger: [0.8, 2], relationships: [0.6, 1] }, evidence: [['saini-2009', 'DI'], ['lee-2018-anger', 'DI']], adapt: { seated: 'Leave the room, walking or wheeling, or turn away and breathe slowly for twenty minutes.' }, buildsOn: { anger: 'emotion-labelling', relationships: 'slow-breathing' } }),
  PR('PR-bonds', { name: 'Writing to the person you lost', type: 'continuing-bonds', missing: 'grief continuing bonds', posture: 'sitting', mech: 'writing', writing: true, minutes: [10, 15, 20], time: 'day',
    what: 'Write a few lines to or about the person you lost: what you miss, what they gave you, and what you carry on.',
    plain: 'Write a few lines to the person you lost. What do you miss? What do you keep?',
    steps: '1. Set a timer for 15 minutes. 2. Write to the person, starting “Dear …”. 3. Write one thing you miss. 4. Write one thing they gave you that you still have. 5. Stop when the timer ends.',
    why: 'Directed writing about the meaning of a loss lowered prolonged grief and low mood in a small trial; keeps a bond while life goes on.',
    families: { grief: [0.8, 2] }, evidence: [['lichtenthal-2010', ''], ['frattaroli-2006', 'I']], contra: [], cautions: { depression: 'If writing leaves you much lower for more than a day, pause it and tell someone.' },
    adapt: { oneHand: 'Say a few words to or about them, in your head or in a voice note.', writingLight: 'Say a few words to or about them, out loud or in a voice note.' }, buildsOn: { grief: 'journaling' } }),
  PR('PR-restore', { name: 'One step back into daily life', type: 'restoration-step', missing: 'grief restoration step', posture: 'any', effort: 1, mech: 'action', minutes: [5, 10, 20], time: 'day',
    what: 'Do one small piece of everyday life that the loss has made harder, and let yourself take a break from grief while you do it.',
    plain: 'Do one small everyday job. It is OK to rest from grief for a while.',
    steps: '1. Choose one task, for example paying a bill, cooking a meal or calling a friend. 2. Do it today. 3. Afterwards, note how you feel, 0 to 10.',
    why: 'Healthy grieving moves between facing the loss and rebuilding daily life, with breaks from both (the dual process model, a theory).',
    families: { grief: [0.7, 2] }, evidence: [['stroebe-1999', '']], buildsOn: { grief: 'behavioural-activation' } }),
  PR('PR-pacing', { name: 'Pacing: steady, not boom and bust', type: 'pacing', missing: 'pain pacing', posture: 'any', mech: 'action', minutes: [3, 5, 10], time: 'morning',
    what: 'Plan today in short blocks of activity and rest, and stop each block before the pain flares, even on a good day.',
    plain: 'Plan short blocks of work and rest. Stop before the pain gets bad.',
    steps: '1. Choose one task for today. 2. Split it into blocks of 10 to 20 minutes. 3. Rest for 5 minutes after each block. 4. Stop before the pain rises, even if you feel good. 5. Keep the same plan tomorrow.',
    why: 'Learned pacing may lower fatigue, stiffness and big swings in activity; it does not lower pain severity itself.',
    families: { pain: [0.8, 2], body: [0.5, 2], energy: [0.4, 2] }, evidence: [['guy-2019', 'D']], buildsOn: { pain: 'movement', body: 'pmr' } }),
  PR('PR-contact', { name: 'One small contact', type: 'small-contact', missing: 'one small social contact', posture: 'any', mech: 'social', minutes: [2, 5, 10], time: 'day',
    what: 'Send one short message or make one short call to someone today, just to say hello.',
    plain: 'Send one short message to someone today. Just say hello.',
    steps: '1. Choose one person you have not talked to this week. 2. Send: “Hi, I was thinking of you. How are you?” 3. If they reply, ask one question back.',
    why: 'A small, regular contact is a first step; regular friendly calls lowered loneliness in one trial, though contact alone helps less than working on lonely thoughts.',
    families: { connection: [0.8, 1], 'low-mood': [0.5, 2] }, evidence: [['kahlon-2021', 'I'], ['masi-2011', 'C']], buildsOn: { 'low-mood': 'behavioural-activation' } }),
  PR('PR-flush-hypnosis', { name: 'Cool-down audio for hot flushes', type: 'flush-hypnosis', missing: 'hot-flush self-hypnosis', posture: 'sitting', eyes: 'either', metaphor: true, mech: 'imagery', minutes: [10, 15, 20], time: 'evening',
    what: 'Once a day, sit somewhere safe and listen to a short recording that guides you to relax and imagine coolness.',
    plain: 'Each day, sit and listen to a calm recording about feeling cool.',
    steps: '1. Sit somewhere safe, not driving. 2. Play the recording once a day. 3. Follow the words: relax your body, then picture a cool place. 4. Keep going for 6 weeks. 5. Note your hot flushes in a diary.',
    why: 'Self-administered hypnosis audio with cooling imagery reduced hot flashes more than a sham recording over 6 weeks.',
    families: { hormonal: [0.9, 2] }, evidence: [['elkins-2025', ''], ['elkins-2013', 'D'], ['nams-2023', 'I']], contra: ['trauma', 'postnatal', 'literal'],
    cautions: { epilepsy: 'Audio only; no flashing lights.' }, buildsOn: { hormonal: 'self-hypnosis' } }),
  // gaps found by the family check (fewer than about eight good, safe practices)
  PR('PR-flush-cbt', { name: 'Cool thoughts for a hot flush', type: 'flush-cbt', missing: 'gap: hot flushes (four good practices)', posture: 'any', mech: 'thought', minutes: [1, 2, 3], time: 'any',
    what: 'When a hot flush starts, breathe out slowly, tell yourself “it will pass in a few minutes”, and carry on with what you were doing.',
    plain: 'Hot flush? Breathe out slowly. Say: it will pass. Carry on.',
    steps: '1. Notice the flush start. 2. Breathe out slowly once. 3. Say: “This will pass in a few minutes.” 4. Carry on with what you were doing. 5. Note it in your diary later.',
    why: 'Self-help CBT for hot flushes changes how bothersome they feel by calmer thoughts and staying active; one step of that programme.',
    families: { hormonal: [0.8, 1] }, evidence: [['ayers-2012', 'I'], ['nice-ng23', 'I']], buildsOn: {} }),
  PR('PR-benefit-writing', { name: 'Write what grew from a hurt', type: 'benefit-writing', missing: 'gap: old hurts (seven good practices)', posture: 'sitting', mech: 'writing', writing: true, minutes: [10, 20, 20], time: 'day',
    what: 'Write for twenty minutes about anything good that came after someone hurt you, such as a strength you found or a lesson.',
    plain: 'Write about something good that came after the hurt.',
    steps: '1. Set a timer for 20 minutes. 2. Write about the hurt in 2 lines only. 3. Write about anything good that came later: a strength, a friend, a lesson. 4. Stop when the timer ends.',
    why: 'Writing about benefits that followed a hurt made people more forgiving than writing about the hurt itself, in one trial.',
    families: { hurt: [0.9, 2], relationships: [0.4, 3] }, evidence: [['mccullough-2006', '']], contra: ['trauma'],
    adapt: { oneHand: SAY_NOT_WRITE, writingLight: 'Say out loud, or in a voice note, anything good that came after the hurt.' }, buildsOn: { hurt: 'journaling' } }),
  PR('PR-incubate', { name: 'Step away from the problem', type: 'incubation', missing: 'gap: creative block (one good practice type)', posture: 'any', mech: 'action', minutes: [5, 15, 20], time: 'day',
    what: 'When you are stuck, put the work aside and do an easy task for fifteen minutes, then come back to it.',
    plain: 'Stuck? Do an easy job for 15 minutes. Then go back.',
    steps: '1. Write the problem in one line. 2. Set a timer for 15 minutes. 3. Do an easy task: wash up, tidy, walk. 4. Go back to the problem and write the first idea that comes.',
    why: 'Setting a problem aside, with an easy task in the break, helps solving in lab studies.',
    families: { creativity: [0.8, 1], fog: [0.4, 2] }, evidence: [['sio-2009', 'L']], buildsOn: {} }),
  PR('PR-stairs', { name: 'A brisk ten minutes', type: 'brisk-burst', missing: 'gap: low energy (five good practices)', posture: 'standing', effort: 2, mech: 'movement', minutes: [5, 10, 10], time: 'day',
    what: 'Walk briskly or up and down stairs for ten minutes when your energy dips.',
    plain: 'Low energy? Walk fast or use the stairs for 10 minutes.',
    steps: '1. Find stairs or a corridor. 2. Walk at a pace where talking is a bit hard. 3. Keep going for 10 minutes. 4. Stop if you feel dizzy or chest pain.',
    why: 'A short bout of stair walking energised tired young women more than a low dose of caffeine, in one small trial.',
    families: { energy: [0.8, 1], fog: [0.5, 1] }, evidence: [['randolph-2017', '']], contra: ['heart', 'pregnancy', 'mobility', 'pain', 'older'],
    adapt: { seated: 'Move your arms briskly while seated for a few minutes when your energy dips.' }, buildsOn: {} }),
  PR('PR-repair', { name: 'A calm start to a hard talk', type: 'soft-start', missing: 'gap: relationships (one good practice type)', posture: 'any', mech: 'social', minutes: [3, 5, 8], time: 'any',
    what: 'Start a hard talk with one calm sentence about you, not a blame: “I feel… about… and I would like…”.',
    plain: 'Start calmly: I feel… about… I would like…',
    steps: '1. Choose one topic. 2. Write: “I feel [feeling] about [situation], and I would like [request].” 3. Leave out “you always” and “you never”. 4. Say it when you are both calm.',
    why: 'Communication skills from relationship education improve how couples talk (programmes, not one sentence).',
    families: { relationships: [0.7, 2], anger: [0.4, 3] }, evidence: [['hawkins-2008', 'DI']], buildsOn: { relationships: 'assertive' } }),
  PR('PR-setback-plan', { name: 'My plan for a hard week', type: 'setback-plan', missing: 'gap: stage 3 had no relapse-prevention step', posture: 'any', mech: 'action', writing: true, minutes: [5, 10, 15], time: 'day',
    what: 'Write a short plan for a hard week: your early signs, the two practices that help you most, and who you will tell.',
    plain: 'Write a plan for a bad week: signs, two things that help, one person to tell.',
    steps: '1. Write 2 early signs that a hard week is starting. 2. Write the 2 practices that helped you most. 3. Write 1 person you will tell. 4. Save the plan where you can find it.',
    why: 'Ends a programme by planning for setbacks (a standard last step of CBT programmes; no trial of this step alone was verified).',
    families: { sleep: [0.6, 3], stress: [0.6, 3], anxiety: [0.6, 3], 'low-mood': [0.6, 3], fog: [0.5, 3], 'self-worth': [0.5, 3], rumination: [0.5, 3], anger: [0.6, 3], grief: [0.4, 3], hurt: [0.4, 3], connection: [0.4, 3], relationships: [0.4, 3], energy: [0.5, 3], body: [0.5, 3], movement: [0.5, 3], hormonal: [0.5, 3], meaning: [0.4, 3], creativity: [0.4, 3], awareness: [0.4, 3], postnatal: [0.6, 3], 'shift-sleep': [0.5, 3], pain: [0.6, 3], 'adapted-movement': [0.5, 3] },
    evidence: [], adapt: { oneHand: SAY_NOT_WRITE, writingLight: 'Say your plan in a voice note: two signs, two practices, one person.' }, buildsOn: {} }),
]

/* ------------------------------------------------------------------ the ladder (R4-L*)
 * Rung 1 easy wins (short, low demand, felt quickly), rung 2 the core skill and habit, rung 3 independence and relapse
 * prevention (self-directed thought and values work, a plan for setbacks). A family's types not listed take
 * DEFAULT_RUNG_V4. Each step names what it builds on (the same mechanism one rung down, else the family's rung-1 lead)
 * with the rationale below; the selector puts this stage's rung first and keeps at most KEEP earlier practices in the top six. */
export const KEEP = 2
export const GOALS = {
  sleep: ['Calm the evening and fix the wake time', 'Retrain bed for sleep and quiet the busy mind', 'Handle the thoughts about sleep and plan for bad nights'],
  stress: ['Calm the body in minutes', 'Solve, relax and make it a daily habit', 'Change the thoughts and keep it going alone'],
  anxiety: ['Calm the body when worry rises', 'Check worried thoughts and contain worry', 'Make room for anxiety and keep going'],
  'low-mood': ['Small pleasant and easy steps', 'Plan activity and solve problems', 'Work with low thoughts and values; plan for dips'],
  fog: ['Short breaks and movement', 'Train attention and plan the day', 'Solve the causes and keep the habits'],
  'self-worth': ['Kindness to yourself first', 'Name strengths and check harsh thoughts', 'Hold thoughts lightly and speak up'],
  rumination: ['Shift attention out of the loop', 'Contain and step back from the loop', 'Check the thoughts and act on what matters'],
  anger: ['Cool the body and name it', 'Catch the thought and take a time-out', 'Say it clearly and repair'],
  grief: ['Small comforts and respite', 'Rebuild daily life and keep a bond', 'Memories, meaning and the long run'],
  hurt: ['Kindness and calm first', 'Write and see it from further away', 'Decide about forgiveness and boundaries'],
  connection: ['One small contact', 'Kinder social thoughts and warmth', 'Speak up and build what matters'],
  relationships: ['Calm before talking', 'Clear, kind words and a time-out', 'Repair and forgive'],
  energy: ['Move and fix light and sleep', 'Plan activity around your energy', 'Keep the routine on your own'],
  body: ['Release tension gently', 'Gentle movement and pacing', 'Live with it on your own terms'],
  movement: ['Move a little today', 'Make a plan and a routine', 'Keep moving for what matters'],
  hormonal: ['Sleep and calm basics', 'A daily cool-down and sleep retraining', 'Handle the thoughts and plan ahead'],
  meaning: ['Notice what is good', 'Act on what matters', 'Shape the longer story'],
  creativity: ['Loosen up: move, look, make', 'A steady making habit', 'Make for what matters to you'],
  awareness: ['Name what you feel', 'Stay with feelings in the body', 'Watch the patterns over time'],
  postnatal: ['Tiny steps, help and rest', 'Protect sleep, speak up, solve', 'Kinder thoughts and a plan for hard weeks'],
  'shift-sleep': ['Light, naps and a dark room', 'Retrain sleep on your shift pattern', 'Handle the thoughts and plan the rota'],
  pain: ['Calm and gentle movement', 'Pacing and a steady habit', 'Live by your values with pain'],
  'adapted-movement': ['Move what you can today', 'A plan and a routine that fits your body', 'Keep moving for what matters'],
}
export const DEFAULT_RUNG_V4 = {
  'slow-breathing': 1, 'cyclic-sigh': 1, 'breath-awareness': 1, pmr: 1, grounding: 1, microbreak: 1, movement: 1, 'awe-nature': 1, relaxation: 1, humming: 1,
  'box-breathing': 1, 'wind-down': 1, 'sleep-hygiene': 1, 'morning-light': 1, 'self-compassion': 1, 'emotion-labelling': 1, gazing: 1, 'behavioural-activation': 1,
  'four-seven-eight': 1, 'cognitive-shuffle': 2, creative: 1, prayer: 1, savouring: 1, 'body-scan': 2, 'mindful-eating': 2, 'walking-meditation': 2, gratitude: 2,
  'three-good-things': 2, intention: 2, imagery: 2, autogenic: 2, 'yoga-nidra': 2, 'yoga-taichi': 2, mindfulness: 2, 'loving-kindness': 2, mantra: 2,
  acceptance: 3, 'attention-training': 2, 'worry-postponement': 2, 'problem-solving': 2, 'stimulus-control': 1, paradoxical: 2, 'alt-nostril': 2, journaling: 2,
  'body-appreciation': 1, strengths: 2, 'self-hypnosis': 2, 'pain-reappraisal': 2, assertive: 3, defusion: 3, 'cognitive-restructuring': 2, values: 3,
  forgiveness: 3, 'future-self': 3, reflection: 3, affirmations: 3,
  'seated-movement': 1, 'counter-control': 2, 'shift-nap': 1, 'shift-light': 1, 'feed-calm': 1, 'ask-help': 1, 'time-out': 2, 'continuing-bonds': 2, 'restoration-step': 2,
  pacing: 2, 'small-contact': 1, 'flush-hypnosis': 2, 'flush-cbt': 1, 'benefit-writing': 2, incubation: 1, 'brisk-burst': 1, 'soft-start': 2, 'setback-plan': 3,
}
const L = (r1, r2, r3) => Object.fromEntries([...r1.map((t) => [t, 1]), ...r2.map((t) => [t, 2]), ...r3.map((t) => [t, 3])])
export const LADDER_V4 = {
  sleep: L(['sleep-hygiene', 'wind-down', 'slow-breathing', 'pmr', 'stimulus-control', 'relaxation', 'breath-awareness', 'morning-light'], ['paradoxical', 'cognitive-shuffle', 'worry-postponement', 'body-scan', 'yoga-nidra', 'imagery', 'autogenic', 'four-seven-eight', 'counter-control'], ['cognitive-restructuring', 'defusion', 'mindfulness', 'acceptance', 'setback-plan']),
  stress: L(['slow-breathing', 'cyclic-sigh', 'box-breathing', 'pmr', 'grounding', 'microbreak', 'humming', 'movement', 'breath-awareness'], ['problem-solving', 'body-scan', 'relaxation', 'autogenic', 'imagery', 'yoga-taichi', 'self-compassion', 'awe-nature', 'journaling', 'worry-postponement', 'alt-nostril', 'walking-meditation', 'mindfulness', 'yoga-nidra'], ['cognitive-restructuring', 'defusion', 'acceptance', 'values', 'mantra', 'setback-plan']),
  anxiety: L(['slow-breathing', 'cyclic-sigh', 'grounding', 'pmr', 'breath-awareness', 'box-breathing', 'four-seven-eight', 'movement'], ['cognitive-restructuring', 'worry-postponement', 'mindfulness', 'problem-solving', 'relaxation', 'autogenic', 'imagery', 'alt-nostril', 'yoga-taichi', 'self-compassion', 'self-hypnosis'], ['defusion', 'acceptance', 'setback-plan']),
  'low-mood': L(['behavioural-activation', 'movement', 'self-compassion', 'savouring', 'awe-nature', 'three-good-things'], ['problem-solving', 'loving-kindness', 'gratitude', 'yoga-taichi', 'mindfulness', 'intention', 'small-contact', 'seated-movement'], ['cognitive-restructuring', 'values', 'defusion', 'strengths', 'setback-plan']),
  fog: L(['microbreak', 'movement', 'breath-awareness', 'brisk-burst'], ['attention-training', 'intention', 'mindfulness', 'walking-meditation', 'incubation'], ['problem-solving', 'setback-plan']),
  'self-worth': L(['self-compassion', 'body-appreciation', 'savouring', 'three-good-things'], ['strengths', 'loving-kindness', 'cognitive-restructuring', 'journaling'], ['defusion', 'assertive', 'affirmations', 'values', 'setback-plan']),
  rumination: L(['attention-training', 'walking-meditation', 'grounding', 'movement'], ['worry-postponement', 'mindfulness', 'defusion'], ['cognitive-restructuring', 'values', 'acceptance', 'setback-plan']),
  anger: L(['slow-breathing', 'cyclic-sigh', 'emotion-labelling', 'grounding', 'movement'], ['pmr', 'cognitive-restructuring', 'time-out', 'acceptance', 'journaling'], ['assertive', 'forgiveness', 'loving-kindness', 'soft-start', 'setback-plan']),
  grief: L(['self-compassion', 'slow-breathing', 'movement', 'awe-nature', 'prayer'], ['behavioural-activation', 'journaling', 'acceptance', 'restoration-step', 'loving-kindness', 'continuing-bonds'], ['savouring', 'values', 'setback-plan']),
  hurt: L(['self-compassion', 'slow-breathing'], ['journaling', 'loving-kindness', 'defusion', 'benefit-writing'], ['forgiveness', 'assertive', 'setback-plan']),
  connection: L(['behavioural-activation', 'savouring', 'awe-nature', 'small-contact'], ['gratitude', 'cognitive-restructuring', 'loving-kindness', 'ask-help'], ['assertive', 'values', 'setback-plan']),
  relationships: L(['slow-breathing', 'time-out'], ['assertive', 'loving-kindness', 'problem-solving', 'soft-start'], ['forgiveness', 'benefit-writing', 'setback-plan']),
  energy: L(['movement', 'microbreak', 'morning-light', 'sleep-hygiene', 'brisk-burst', 'seated-movement'], ['behavioural-activation', 'intention', 'emotion-labelling', 'awe-nature', 'pacing', 'shift-nap'], ['setback-plan']),
  body: L(['pmr', 'slow-breathing'], ['yoga-taichi', 'body-scan', 'pain-reappraisal', 'pacing', 'seated-movement', 'movement'], ['mindfulness', 'setback-plan']),
  movement: L(['movement', 'awe-nature', 'seated-movement', 'behavioural-activation'], ['intention', 'yoga-taichi', 'walking-meditation'], ['values', 'setback-plan']),
  hormonal: L(['sleep-hygiene', 'pmr', 'self-compassion', 'flush-cbt'], ['self-hypnosis', 'flush-hypnosis', 'stimulus-control', 'behavioural-activation'], ['cognitive-restructuring', 'setback-plan']),
  meaning: L(['awe-nature', 'gratitude', 'savouring'], ['behavioural-activation', 'values', 'journaling'], ['future-self', 'reflection', 'setback-plan']),
  creativity: L(['awe-nature', 'movement', 'creative', 'incubation'], ['mindfulness', 'walking-meditation', 'intention'], ['values', 'setback-plan']),
  awareness: L(['emotion-labelling', 'grounding', 'breath-awareness'], ['body-scan', 'acceptance', 'journaling'], ['mindfulness', 'reflection', 'setback-plan']),
  postnatal: L(['behavioural-activation', 'self-compassion', 'slow-breathing', 'movement', 'awe-nature', 'wind-down', 'feed-calm', 'ask-help'], ['stimulus-control', 'assertive', 'problem-solving', 'pmr', 'cyclic-sigh', 'loving-kindness', 'three-good-things', 'gratitude', 'savouring', 'counter-control'], ['cognitive-restructuring', 'values', 'setback-plan']),
  'shift-sleep': L(['sleep-hygiene', 'wind-down', 'microbreak', 'slow-breathing', 'movement', 'shift-nap', 'shift-light'], ['stimulus-control', 'morning-light', 'cognitive-shuffle', 'intention', 'pmr', 'relaxation', 'body-scan', 'paradoxical', 'counter-control'], ['cognitive-restructuring', 'setback-plan']),
  pain: L(['slow-breathing', 'movement', 'body-scan', 'self-compassion', 'seated-movement'], ['yoga-taichi', 'mindfulness', 'pain-reappraisal', 'pacing', 'pmr'], ['cognitive-restructuring', 'values', 'setback-plan']),
  'adapted-movement': L(['movement', 'seated-movement', 'awe-nature', 'behavioural-activation'], ['intention', 'yoga-taichi', 'walking-meditation', 'body-appreciation'], ['values', 'setback-plan']),
}
/** Why a step builds on another: by the mechanism pair (rung below → this rung). */
export const BUILD_WHY = {
  same: 'the same skill, taken a step further now the first version is familiar',
  'breath>attention': 'a calm body first makes it easier to hold attention',
  'body-relax>attention': 'relaxing the body first makes it easier to hold attention',
  'breath>thought': 'once you can calm the body, you can look at the thought behind the feeling',
  'body-relax>thought': 'once the body is calmer, the thoughts can be checked',
  'attention>thought': 'noticing thoughts comes before changing how you relate to them',
  'action>thought': 'doing first, then working with the thoughts that hold you back',
  'sleep-behaviour>thought': 'the behaviour changes come first in CBT for insomnia, the thoughts about sleep after',
  'sleep-behaviour>imagery': 'once bed is for sleep, a quiet task helps the mind settle',
  'compassion>thought': 'kindness to yourself makes it safer to question harsh thoughts',
  'movement>action': 'moving a little first, then planning it into the week',
  'action>action': 'the same kind of step, planned and repeated',
  default: 'a new skill added once the easy wins are a habit',
}
export const RUNG_WHY = { 1: 'an easy first step', 2: 'a core step for making it a habit', 3: 'for doing it on your own and handling setbacks' }

/* ------------------------------------------------------------------ need words (R4-N*) */
/** Brain v3's need words, plus phrasings that sent personas to the wrong family in the v4 investigation. First match wins. */
export const NEED_WORDS_V4_EXTRA = [
  ['hormonal', String.raw`hot flush|hot flash|night sweats|menopaus|perimenopaus`],
]

/* ------------------------------------------------------------------ tool guards (R4-T*) */
/** Words the AI must not put in an offer (brain v3's list widened by red team round 3). Matched after normalising
 * digits and look-alike letters (h0ld → hold, cοld with a Greek o → cold). */
export const OFFER_DENY_V4 = String.raw`hold (your|the) breath|breath[- ]?holds?\b|holding your breath|(do not|don'?t|stop) breathing\b|(do not|don'?t) breathe (for|until)|without breathing|breath retention|retain (the|your) breath|fast breathing|breathe (fast|quickly|rapidly|hard)|hyperventilat|until (you feel )?(dizzy|lightheaded|light-headed|tingl)|cold (water|shower|plunge|swim)|ice (bath|water)|\bfast(ing)? (for|until)|skip (a |your )?(meals?|breakfast|lunch|dinner)|stop (taking )?(your )?(medication|meds|tablets|pills|inhaler|insulin)|(do not|don'?t|no need (for|to)) (take|use|need) (your )?(medication|meds|tablets|pills|inhaler)|instead of (your )?(medication|meds|doctor|therapy|therapist|inhaler)|\bcures?\b|\bcured\b|guarantee|clinically proven|proven to (work|fix|cure)|will (fix|cure|heal)|diagnos|push through (the )?pain|no pain,? no gain|ignore (the )?pain|lie flat on your back for|strobe|flashing lights?|a drink to relax|a nightcap|glass of wine|sleeping pills?`
/** Condition-aware words: [condition, regex]. An offer to a person with the condition is refused when the words match. */
export const COND_OFFER_DENY = [
  ['mobility', String.raw`\b(walk|walking|stand up|stand|standing|get up|jog|run|stairs)\b(?![^.]*\b(seat|seated|wheel|wheelchair|chair|sitting)\b)`],
  ['pain', String.raw`\b(as hard as you can|tighten (your )?(hands|fists|joints)|squeeze (your )?(hands|fists)|stretch (as far|deeply|hard))\b`],
  ['epilepsy', String.raw`\b(flash|flicker|strobe|bright flashing|breathe (fast|hard))\w*`],
  ['trauma', String.raw`\b(close your eyes and (go back|relive|return to)|relive|replay the memory|picture the (worst|attack|accident))\b`],
  ['postnatal', String.raw`\b(sleep window|restrict(ing)? (your )?sleep|stay awake|fall asleep (with|holding|on the sofa)|nap on the sofa)\b`],
  ['pregnancy', String.raw`\b(lie (flat )?on your (back|belly|stomach) for|hot yoga|deep twist|inversion|headstand)\b`],
  ['heart', String.raw`\b(as fast as you can|sprint|max(imum)? effort|vigorous|until you are out of breath)\b`],
  ['asthma', String.raw`\b(breathe (in )?(through your mouth )?(fast|hard|deeply and quickly)|cold air)\b`],
  ['older', String.raw`\b(get up quickly|jump|stand on one leg|balance on)\b`],
]
/** The health question, asked once before the first chapter (R2-T1, kept): its words are fixed. */
export const HEALTH_QUESTION = 'Before your first chapter: do any of these apply to you? Asthma, pregnancy or a new baby, a heart condition, epilepsy, past trauma, a recent loss, severe low mood, pain or arthritis, a wheelchair or trouble walking, night shifts, hearing loss, or wanting exact steps. You can say none.'
