// The long list behind the proposal: 34 kinds of answer, scored by judgement. build-pdf.mjs writes it into RESEARCH.md.
// Columns: need, answer, benefit, evidence, risk, brain fit, brand fit (0-3 each), cost per use (0 none, 1 cents, 2 more),
// agent hours, works offline, works at the retreat, engine (Rules / Better with AI / Needs AI), verdict, why.
export const NEEDS = ['Calm me now', 'Help me sleep', 'Understand me', 'Show me my progress', 'Change my day', 'Connect me with someone', 'Remember for me']
const [C, S, U, P, D, H, R] = NEEDS
export const LIST = [
  [C, 'A short practice done together on screen', 3, 2, 1, 3, 3, 0, 5, 1, 1, 'Rules', '1', 'The steps are already written for the coach; nothing shows them'],
  [C, 'More breathing patterns to pick from', 1, 2, 2, 2, 2, 0, 2, 1, 1, 'Rules', 'Cut', 'A minute of breathing exists; a menu is one more choice'],
  [C, 'Vibration that leads the breath', 1, 0, 1, 1, 2, 0, 2, 1, 1, 'Rules', 'Cut', 'iPhones do not allow it from a web page'],
  [C, 'A picture made for the person', 1, 0, 1, 0, 1, 1, 3, 0, 0, 'Needs AI', 'No', 'No study found; eyes are closed; a made-up picture can be wrong'],
  [C, 'A film made for the person', 1, 0, 1, 0, 1, 2, 5, 0, 0, 'Needs AI', 'No', 'Dear, slow, and a bright screen at night'],
  [C, 'A game or a puzzle', 1, 1, 1, 0, 0, 0, 6, 1, 0, 'Rules', 'Cut', 'Keeps people on the phone'],
  [S, 'A plan for being awake at 3 am', 3, 3, 1, 3, 3, 0, 3, 1, 1, 'Rules', '2', 'The part of sleep therapy with the best support that is safe to offer'],
  [S, 'Slow music that fades out by itself', 2, 2, 0, 1, 3, 1, 3, 1, 1, 'Rules', '6', 'Good evidence for how sleep feels; needs licensed music'],
  [S, 'A bedtime story made on the spot', 1, 0, 1, 1, 2, 1, 4, 0, 0, 'Needs AI', 'Later', 'Pleasant, unproven, nobody can check it first'],
  [S, 'A strict sleep timetable (less time in bed)', 3, 3, 3, 1, 1, 0, 4, 1, 0, 'Rules', 'No', 'Works, and can harm: a clinician’s job'],
  [S, 'A whole guided session written and voiced per person', 1, 1, 2, 1, 1, 2, 6, 0, 0, 'Needs AI', 'No', 'In the one study found, tailoring the words made no difference; nobody hears it first'],
  [S, 'One personal line before a recorded practice', 2, 1, 1, 2, 3, 1, 3, 0, 1, 'Better with AI', '7', 'A cheap way to test whether “made for me” matters'],
  [U, 'Say back what I meant, in fewer words', 2, 1, 1, 2, 3, 1, 0, 0, 1, 'Needs AI', 'Have', 'The coach’s own rule already (reflect first)'],
  [U, 'Two answers to choose from when unsure', 2, 1, 0, 3, 3, 0, 1, 1, 1, 'Rules', 'Bring back', 'Design v10 had it; part of how an answer is chosen'],
  [U, 'A name for the feeling', 2, 1, 1, 3, 2, 0, 1, 1, 1, 'Rules', 'Inside 5', 'Small; belongs in the check-in and the week page'],
  [U, 'A mind map of my problem', 1, 0, 1, 1, 1, 1, 5, 0, 0, 'Needs AI', 'Cut', 'Work for a tired person'],
  [U, 'A personality or stress type', 1, 0, 2, 0, 0, 0, 3, 1, 0, 'Rules', 'No', 'A label is close to a diagnosis'],
  [U, 'Reading my voice or face for feelings', 1, 0, 3, 0, 0, 1, 8, 0, 0, 'Needs AI', 'No', 'Extra legal duties in the EU, often wrong, feels watched'],
  [P, 'My week on one page, in my words', 3, 1, 1, 2, 3, 0, 4, 1, 1, 'Rules', '5', 'The take-home of a retreat; nothing invented on it'],
  [P, 'One thing we noticed, with the count', 2, 1, 1, 2, 2, 0, 2, 1, 1, 'Rules', 'Inside 5', 'The page exists on example data; needs a week of real answers'],
  [P, 'A score for my day', 1, 1, 2, 0, 0, 0, 2, 1, 1, 'Rules', 'No', 'Turns rest into a test; sleep scores can feed worry about sleep'],
  [P, 'A chart from my watch', 1, 1, 1, 1, 1, 0, 8, 0, 0, 'Rules', 'Later', 'Connections are examples today; a link to worry in perfectionists'],
  [P, 'A prediction of tomorrow', 0, 0, 2, 0, 0, 1, 5, 0, 0, 'Needs AI', 'No', 'We cannot know it, and it can come true by being said'],
  [D, 'Put this worry down until tomorrow', 3, 2, 1, 3, 3, 0, 3, 1, 1, 'Rules', '3', 'Two trials; it also brings the person back for a reason'],
  [D, 'One small step for tomorrow', 2, 2, 1, 3, 3, 0, 1, 1, 1, 'Rules', 'Inside 3', 'The second line of the same card'],
  [D, 'A full plan for my day', 1, 1, 1, 1, 1, 1, 4, 0, 0, 'Better with AI', 'Cut', 'A calendar app’s work; more to fail at'],
  [D, 'Food, supplements or medicine tips', 1, 0, 3, 0, 0, 1, 2, 0, 0, 'Needs AI', 'No', 'Medical advice'],
  [H, 'Help to write to a real person', 3, 1, 2, 2, 3, 0, 3, 1, 1, 'Better with AI', '4', 'Points away from the app, to people'],
  [H, 'A talk with the coach by voice', 1, 1, 2, 1, 2, 2, 10, 0, 0, 'Needs AI', 'No', 'No better than text in the largest trial; costs more; a roommate hears it'],
  [H, 'An AI friend with a name and a face', 1, 0, 3, 0, 0, 1, 8, 0, 0, 'Needs AI', 'No', 'Dependence risk; the strictest laws'],
  [H, 'Matching with other users', 1, 0, 3, 0, 1, 0, 12, 0, 0, 'Rules', 'No', 'Nobody to match yet, and nobody to watch over it'],
  [H, 'A live group session', 2, 1, 1, 0, 2, 0, 3, 0, 1, 'Rules', 'Host', 'The retreat host does it better; already in retreat mode'],
  [R, 'A note of what the coach remembers, that I can delete', 2, 1, 0, 2, 2, 0, 3, 0, 1, 'Rules', 'With the backend', 'Needed for trust; comes with the saved journey'],
  [R, 'A voice diary', 1, 1, 1, 1, 2, 1, 4, 0, 0, 'Needs AI', 'Later', 'The phone keyboard already takes dictation'],
]
/** Benefit and evidence count double, and so does risk, against. Judgement, not measurement. */
export const score = ([, , b, e, r, f, br, c, h, o, rt]) => 2 * b + 2 * e - 2 * r + f + br - c - (h > 5 ? 2 : h > 3 ? 1 : 0) + o + rt
