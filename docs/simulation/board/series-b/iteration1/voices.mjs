// Series B · Iteration 1: how each persona TYPES (the standing "real human voice" rule, J411 / U305).
// Content only: which line is picked uses the same seeded roll value as before (only scaled to a bigger bank), and
// whether a note follows a mood rating uses its own new roll key, so no play/answer roll and no outcome changes.
// Rule (docs/simulation/board/README.md "Persona voice"): short, casual, neutral; no thanks or app praise, no
// coach wording or therapy jargon, no metric or AKP names; numbers only on the number chip itself.
// Checked by src/admin/data/simulation/personaVoice.test.ts.
//   line     one plain line shown on the board next to the persona (the ⓘ holds the profile)
//   profile  length, case, punctuation, emoji, formality, typical words: the brief the lines were written to
//   noteRate chance a short note follows the mood chip (most people just tap the number)
//   typed    answers to a typed question, by how the last chapter went (pos / neu / neg)
//   note     the optional few words after the mood chip, by the change during the chapter
export const VOICES = {
  maya: {
    line: 'Short, lowercase, a bit tired',
    profile: { length: '2–6 words', case: 'lowercase', punctuation: 'almost none', emoji: 'none', formality: 'casual', typical: 'idk, tbh, again, late' },
    noteRate: 0.45,
    typed: {
      pos: ['bit better tbh', 'fell asleep before midnight for once', 'ok night', 'less in my head today', 'not bad actually', 'slept ok'],
      neu: ['work stuff', 'idk, late again', 'same deadlines', 'just the usual', 'tired but fine', 'meh'],
      neg: ['awake till one again', 'brain wouldnt stop', 'bad night', 'not really', 'slept badly again', 'ugh deadline'],
    },
    note: { pos: ['bit lighter', 'ok', 'yeah a bit', 'kinda', 'better i think'], neu: ['same i guess', 'meh', 'idk', 'no change really', 'eh'], neg: ['not really', 'nah', 'worse tbh', 'nope', 'didnt do much'] },
  },
  tomas: {
    line: 'Brief, plain, no small talk',
    profile: { length: '2–6 words', case: 'sentence case', punctuation: 'full stops', emoji: 'none', formality: 'plain, a bit curt', typical: 'Fine., Busy., calls, inbox' },
    noteRate: 0.35,
    typed: {
      pos: ['Calls went fine.', 'Better day.', 'Jaw less tight.', 'Slept past five.', 'Quiet afternoon.', 'Fine today.'],
      neu: ['The inbox.', 'The late calls.', 'Busy.', 'Same as usual.', 'Quarter end.', 'Nothing new.'],
      neg: ['Bad day. Targets.', 'Up at five again.', 'Long day.', 'Not great.', 'Lost a deal.', 'Tired.'],
    },
    note: { pos: ['Better.', 'Fine.', 'Bit looser.', 'Good.', 'Somewhat.'], neu: ['Same.', 'No change.', 'Can’t say.', 'Not sure.', 'Average.'], neg: ['Not today.', 'No.', 'Worse.', 'Didn’t work.', 'Too busy.'] },
  },
  siti: {
    line: 'Quick, between chores, no time',
    profile: { length: '2–7 words', case: 'mixed, often no capital', punctuation: 'commas, no full stop', emoji: 'rare', formality: 'friendly, rushed', typical: 'kids, bills, finally, later' },
    noteRate: 0.4,
    typed: {
      pos: ['kids asleep early, had a minute', 'quieter tonight', 'ok actually', 'bit easier today', 'sat down for once', 'fine tonight'],
      neu: ['bills, school run', 'everything at once', 'the usual', 'tired, kids', 'work and kids', 'long day'],
      neg: ['cant switch off', 'too tired to think', 'not good tonight', 'worried about money again', 'kids sick', 'head full'],
    },
    note: { pos: ['bit better', 'ok', 'quieter', 'yes a bit', 'easier'], neu: ['hard to say', 'same', 'not sure', 'kids woke up', 'so so'], neg: ['still worried', 'no', 'worse', 'couldnt focus', 'too tired'] },
  },
  ken: {
    line: 'Full sentences, slow, a little formal',
    profile: { length: '5–12 words', case: 'sentence case', punctuation: 'full stops', emoji: 'none', formality: 'polite, older', typical: 'I think, today, walk, the radio' },
    noteRate: 0.55,
    typed: {
      pos: ['Had a good walk by the river.', 'My daughter rang this morning.', 'Listened to the radio for a while.', 'Went to the market today.', 'A neighbour stopped by for tea.', 'The weather was fine, I went out.'],
      neu: ['The evenings are quiet. Too quiet.', 'Same as most days, really.', 'Not much to say today.', 'Pottered about the house.', 'Read the paper, that was it.', 'An ordinary day, I suppose.'],
      neg: ['Missed her a lot today.', 'Did not get out of the house.', 'A long day on my own.', 'Not one of the better days.', 'Could not settle to anything.', 'Stayed in, it rained.'],
    },
    note: { pos: ['A little brighter, I think.', 'Somewhat better.', 'Yes, a bit.', 'Better than this morning.', 'A little.'], neu: ['Hard to tell.', 'About the same.', 'I am not sure.', 'Much as before.', 'Neither here nor there.'], neg: ['A heavy day.', 'Not really.', 'No, not today.', 'Worse, I am afraid.', 'It did not lift.'] },
  },
  lina: {
    line: 'Minimal, after shifts, lowercase',
    profile: { length: '1–5 words', case: 'lowercase', punctuation: 'none', emoji: 'none', formality: 'practical', typical: 'nights, shift, ok, no' },
    noteRate: 0.3,
    typed: {
      pos: ['slept six hours, ok', 'better', 'day off', 'ok', 'slept after nights', 'fine'],
      neu: ['nights this week', 'shift', 'post night', 'early shift', 'tired', 'meh'],
      neg: ['wired after nights', 'no', 'couldnt sleep', 'bad shift', 'awake all day', 'nope'],
    },
    note: { pos: ['ok', 'better', 'bit', 'yeah', 'fine'], neu: ['meh', 'same', 'dunno', 'eh', 'so so'], neg: ['nope', 'no', 'worse', 'too wired', 'nah'] },
  },
  arjun: {
    line: 'Precise, talks about times',
    profile: { length: '3–9 words', case: 'sentence case', punctuation: 'full stops', emoji: 'none', formality: 'matter of fact', typical: 'times of night, woke at, back asleep' },
    noteRate: 0.5,
    typed: {
      pos: ['Slept through till six. First time in weeks.', 'Only woke once.', 'Back asleep pretty fast.', 'Felt rested this morning.', 'Woke with the alarm for once.', 'Decent night.'],
      neu: ['Woke at three, back asleep by half past.', 'Mixed night.', 'Normal, I think.', 'Late dinner, ok sleep.', 'Up once around four.', 'Not sure yet.'],
      neg: ['Three am, wide awake, checked my phone.', 'Rough night.', 'Awake from three till half four.', 'Felt wrecked this morning.', 'Late deploy, slept late.', 'Woke at three again.'],
    },
    note: { pos: ['Better.', 'Noticeably better.', 'A bit clearer.', 'Yes, better.', 'Less wired.'], neu: ['Flat.', 'No real change.', 'Unclear.', 'Same-ish.', 'Neutral.'], neg: ['Worse than yesterday.', 'Not great.', 'Worse.', 'Still wired.', 'Didn’t shift.'] },
  },
  sofia: {
    line: 'One or two words, wants quiet',
    profile: { length: '1–3 words', case: 'lowercase', punctuation: 'rare', emoji: 'none', formality: 'curt', typical: 'fine, marking, loud, tired' },
    noteRate: 0.25,
    typed: {
      pos: ['quiet. good.', 'fine', 'easier day', 'ok', 'better', 'calm class'],
      neu: ['marking', 'year nine', 'meetings', 'reports', 'busy', 'same'],
      neg: ['loud day', 'tired', 'too much talking', 'no', 'long day', 'headache'],
    },
    note: { pos: ['better', 'fine', 'quieter', 'ok', 'yes'], neu: ['same', 'eh', 'dunno', 'so so', 'hm'], neg: ['no', 'not really', 'worse', 'nope', 'still loud'] },
  },
  budi: {
    line: 'Fast, typos, a bit sceptical',
    profile: { length: '2–6 words', case: 'lowercase', punctuation: 'none', emoji: 'rare', formality: 'very casual', typical: 'tmrw, rn, lol, eh, typos' },
    noteRate: 0.3,
    typed: {
      pos: ['ok slightly better', 'calmer, weirdly', 'not bad rn', 'slept ok lol', 'fine i guess', 'less buzzing'],
      neu: ['investor call tmrw', 'asdf. fundraising', 'deck stuff', 'busy rn', 'meetings all day', 'eh'],
      neg: ['this is slow', 'still buzzing', 'cant focus', 'bad call today', 'no', 'whatever'],
    },
    note: { pos: ['better', 'ok', 'bit', 'yeah ok', 'kinda'], neu: ['eh', 'same', 'idk', 'meh', 'no diff'], neg: ['nah', 'no', 'worse', 'still buzzing lol', 'nope'] },
  },
  grace: {
    line: 'Very few words, low energy',
    profile: { length: '1–5 words', case: 'sentence case', punctuation: 'full stops', emoji: 'none', formality: 'quiet, polite', typical: 'Tired., Same., today' },
    noteRate: 0.3,
    typed: {
      pos: ['A little lighter today.', 'Did the shopping.', 'Got dressed early.', 'Bit better.', 'Went outside.', 'Okay today.'],
      neu: ['Tired.', 'Same.', 'Not much.', 'Quiet day.', 'Just tired.', 'Don’t know.'],
      neg: ['Everything feels heavy.', 'Couldn’t get up today.', 'Bad day.', 'Stayed in bed.', 'No.', 'Very tired.'],
    },
    note: { pos: ['A bit lighter.', 'Bit better.', 'A little.', 'Yes.', 'Slightly.'], neu: ['The same.', 'Same.', 'Don’t know.', 'Can’t tell.', 'Not much.'], neg: ['Heavy.', 'No.', 'Worse.', 'Not really.', 'Too tired.'] },
  },
  hana: {
    line: 'Warm, chatty at night, some emoji',
    profile: { length: '3–10 words', case: 'sentence case', punctuation: 'loose, the odd !', emoji: 'sometimes', formality: 'friendly', typical: 'tonight, home, classmate, alone' },
    noteRate: 0.5,
    typed: {
      pos: ['Had coffee with a classmate!', 'Called home tonight :)', 'Went out with the lab people', 'Nice walk after class', 'Someone asked me to lunch', 'Good day actually'],
      neu: ['Studying alone again', 'Quiet evening', 'Library till late', 'Just class and home', 'Cooked, watched something', 'Nothing special'],
      neg: ['Pretty lonely tonight', 'Didn’t talk to anyone today', 'Miss home', 'Long evening alone', 'Bit down', 'Couldn’t sleep, kept thinking'],
    },
    note: { pos: ['A bit warmer', 'Better :)', 'Yes a little', 'Nicer', 'Bit lighter'], neu: ['Okay', 'Same-ish', 'Not sure', 'Hmm same', 'So-so'], neg: ['Still lonely', 'Not really', 'Worse tonight', 'Nope :(', 'Still sad'] },
  },
}

/** Pick a line from a bank with the existing roll value r (0..1), skipping lines this persona already sent while any
 * are left, so one persona does not repeat itself verbatim until the bank is used up. Deterministic. */
export function pickLine(bank, r, used) {
  const n = bank.length
  let i = Math.floor(r * n) % n
  const seen = used.get(bank) ?? new Set()
  if (seen.size >= n) seen.clear()
  while (seen.has(i)) i = (i + 1) % n
  seen.add(i)
  used.set(bank, seen)
  return bank[i]
}
