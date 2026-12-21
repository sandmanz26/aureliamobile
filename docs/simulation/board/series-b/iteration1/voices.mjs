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
    note: { pos: ['bit lighter', 'ok', 'little easier', 'kinda', 'better i think'], neu: ['same i guess', 'meh', 'idk', 'no change really', 'eh'], neg: ['still wired', 'worse if anything', 'worse tbh', 'still buzzy', 'didnt do much'] },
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
    note: { pos: ['Better.', 'Fine.', 'Bit looser.', 'Good.', 'Somewhat.'], neu: ['Same.', 'No change.', 'Can’t say.', 'Not sure.', 'Average.'], neg: ['Still tight.', 'Tense.', 'Worse.', 'Didn’t work.', 'Too busy.'] },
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
    note: { pos: ['bit better', 'ok', 'quieter', 'calmer', 'easier'], neu: ['hard to say', 'same', 'not sure', 'kids woke up', 'so so'], neg: ['still worried', 'on edge', 'worse', 'couldnt focus', 'too tired'] },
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
    note: { pos: ['A little brighter, I think.', 'Somewhat better.', 'A touch lighter.', 'Better than this morning.', 'A little.'], neu: ['Hard to tell.', 'About the same.', 'I am not sure.', 'Much as before.', 'Neither here nor there.'], neg: ['A heavy day.', 'Still heavy.', 'Heavy today.', 'Worse, I am afraid.', 'It did not lift.'] },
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
    note: { pos: ['ok', 'better', 'bit', 'easier', 'fine'], neu: ['meh', 'same', 'dunno', 'eh', 'so so'], neg: ['rough', 'still rough', 'worse', 'too wired', 'wiped'] },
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
    note: { pos: ['Better.', 'Noticeably better.', 'A bit clearer.', 'Calmer.', 'Less wired.'], neu: ['Flat.', 'No real change.', 'Unclear.', 'Same-ish.', 'Neutral.'], neg: ['Worse than yesterday.', 'Not great.', 'Worse.', 'Still wired.', 'Didn’t shift.'] },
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
    note: { pos: ['better', 'fine', 'quieter', 'ok', 'calmer'], neu: ['same', 'eh', 'dunno', 'so so', 'hm'], neg: ['tense', 'still tense', 'worse', 'bad', 'still loud'] },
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
    note: { pos: ['better', 'ok', 'bit', 'decent', 'kinda'], neu: ['eh', 'same', 'idk', 'meh', 'no diff'], neg: ['jittery', 'still jittery', 'worse', 'still buzzing lol', 'rough'] },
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
    note: { pos: ['A bit lighter.', 'Bit better.', 'A little.', 'Lighter.', 'Slightly.'], neu: ['The same.', 'Same.', 'Don’t know.', 'Can’t tell.', 'Not much.'], neg: ['Heavy.', 'Low.', 'Worse.', 'Still low.', 'Too tired.'] },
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
    note: { pos: ['A bit warmer', 'Better :)', 'A little better', 'Nicer', 'Bit lighter'], neu: ['Okay', 'Same-ish', 'Not sure', 'Hmm same', 'So-so'], neg: ['Still lonely', 'Still meh', 'Worse tonight', 'Bad :(', 'Still sad'] },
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
  // J438 (every seed, personaRepeat): once a bank comes round again, a line of three words or more this person already
  // sent waits while a shorter one is free (people do not retype the same sentence word for word).
  const said = used.get('said3') ?? new Set()
  used.set('said3', said)
  if (said.has(bank[i])) for (let k = 1; k < n; k++) { const j = (i + k) % n; if (!seen.has(j) && !said.has(bank[j])) { i = j; break } }
  if (bank[i].trim().split(/\s+/).length >= 3) said.add(bank[i])
  seen.add(i)
  used.set(bank, seen)
  return bank[i]
}

/* ---------- answers by question intent (J413 / U307) ----------
 * The business owner's typed questions ask different things, so a reply is picked from the bank for WHAT WAS ASKED,
 * then by how the last chapter went (pos / neu / neg). Before U307 every typed question drew from `typed` (a mood
 * bank), so Hana answered "Give the loudest thought loop a one-line label" with "Library till late".
 *   feel      001  "When [bad state] last showed up, what was it like?"      -> VOICES[id].typed (unchanged)
 *   label     011  "Give the loudest thought loop a one-line label."
 *   cue       072  "Name your own reset cue, in a word or two."
 *   boundary  082  "What's your own boundary phrase?"
 *   data      DS-missing  "No readings for 3 days. How have your nights been?"
 * Same roll values as before: only which bank the words come from changed (personaVoice.test.ts checks every typed
 * reply in the run is in the bank of its question's intent). Deflecting ("idk", "don't have one") is a real answer. */
export const INTENT_OF = { '001': 'feel', '011': 'label', '072': 'cue', '082': 'boundary', 'DS-missing': 'data' }

export const ANSWERS = {
  maya: {
    label: { pos: ['the deadline thing, quieter now', 'work, less loud'], neu: ['the launch', 'idk, work', 'the slack pings'], neg: ['did i mess up the review', 'everything i didnt finish', 'the deadline. always'] },
    cue: { pos: ['tea', 'window'], neu: ['idk. lamp off?', 'headphones'], neg: ['no idea tbh', 'cant think of one'] },
    boundary: { pos: ['its done for today', 'tomorrow maya'], neu: ['logging off', 'laptop shut, done'], neg: ['idk', 'doesnt work for me tbh'] },
    data: { pos: ['bit better actually', 'asleep before one twice'], neu: ['late, like usual', 'same as ever'], neg: ['bad. awake till late', 'not great tbh'] },
  },
  tomas: {
    label: { pos: ['The inbox, smaller today.', 'Targets. Less of it.'], neu: ['Quarter numbers.', 'Email.'], neg: ['Missing target.', 'What the boss will say.'] },
    cue: { pos: ['Coffee.', 'Walk.'], neu: ['Door shut.', 'Jaw.'], neg: ['Don’t have one.', 'Skip.'] },
    boundary: { pos: ['Done for today.', 'Tomorrow’s problem.'], neu: ['Later.', 'Not now.'], neg: ['Doesn’t work in sales.', 'None.'] },
    data: { pos: ['Slept fine.', 'Better than usual.'], neu: ['Normal nights.', 'Up early as usual.'], neg: ['Short nights.', 'Badly.'] },
  },
  siti: {
    label: { pos: ['money, but less', 'school stuff'], neu: ['the what ifs', 'bills', 'did i lock the door'], neg: ['what if something happens to them', 'money money money'] },
    cue: { pos: ['kettle', 'kids asleep'], neu: ['deep breath i guess', 'hands on the sink'], neg: ['no time for that', 'dunno'] },
    boundary: { pos: ['tomorrow siti', 'enough for today'], neu: ['it can wait', 'later'], neg: ['doesnt stop it', 'not really'] },
    data: { pos: ['ok, kids slept too', 'better'], neu: ['up with the little one', 'the usual'], neg: ['up at two worrying', 'not good'] },
  },
  ken: {
    label: { pos: ['The empty chair, less so today.', 'Old memories, the kind ones.'], neu: ['The quiet house.', 'What she would have said.'], neg: ['Being on my own.', 'That I should have done more.'] },
    cue: { pos: ['The kettle.', 'My coat and the door.'], neu: ['The radio, perhaps.', 'A walk.'], neg: ['I am not sure I have one.', 'I will think about it.'] },
    boundary: { pos: ['That will keep till morning.', 'Enough for one day.'], neu: ['Leave it for tomorrow.', 'That is for another day.'], neg: ['I do not think that works for me.', 'I cannot quite do that.'] },
    data: { pos: ['I slept a little better.', 'Quite well, for once.'], neu: ['Much the same as ever.', 'I wake early, as always.'], neg: ['Poorly, I am afraid.', 'Up in the small hours again.'] },
  },
  lina: {
    label: { pos: ['rota', 'not much'], neu: ['the rota', 'sleep'], neg: ['will i sleep before next shift', 'the rota again'] },
    cue: { pos: ['shower', 'scrubs off'], neu: ['blackout blinds', 'car park'], neg: ['none', 'no'] },
    boundary: { pos: ['off duty', 'shift over'], neu: ['not my shift', 'handover done'], neg: ['doesnt work', 'nah'] },
    data: { pos: ['not bad', 'ok actually'], neu: ['nights', 'didnt sync'], neg: ['awful', 'barely slept'] },
  },
  arjun: {
    label: { pos: ['The deploy. Less now.', 'Tomorrow’s standup.'], neu: ['The three am check.', 'Sprint review.'], neg: ['Whether I’ll wake at three again.', 'The on-call pager.'] },
    cue: { pos: ['Phone face down.', 'Lights off.'], neu: ['Alarm set.', 'Laptop shut.'], neg: ['Not sure it matters.', 'Haven’t got one.'] },
    boundary: { pos: ['Ticket closed.', 'Ship it tomorrow.'], neu: ['Out of office.', 'That’s a tomorrow task.'], neg: ['Doesn’t stick.', 'Not really my style.'] },
    data: { pos: ['Asleep by eleven, up at six.', 'Better than last week.'], neu: ['Woke once around three.', 'Average night.'], neg: ['Awake at three again.', 'Poor. Short night.'] },
  },
  sofia: {
    label: { pos: ['marking', 'nothing'], neu: ['reports', 'the noise'], neg: ['the head', 'parents evening'] },
    cue: { pos: ['silence', 'door'], neu: ['earplugs', 'car'], neg: ['none', 'skip'] },
    boundary: { pos: ['bell rang', 'done'], neu: ['not now', 'school’s out'], neg: ['no', 'pass'] },
    data: { pos: ['fine', 'slept'], neu: ['ok', 'short'], neg: ['bad', 'late'] },
  },
  budi: {
    label: { pos: ['runway lol', 'the round'], neu: ['fundraising', 'is this even working'], neg: ['we run out of cash', 'everything rn'] },
    cue: { pos: ['coffee lol', 'close tabs'], neu: ['idk walk', 'hoodie up'], neg: ['skip', 'dont have one'] },
    boundary: { pos: ['ship tmrw', 'later lol'], neu: ['not today', 'eh fine'], neg: ['doesnt work for founders', 'nope'] },
    data: { pos: ['better ish', 'slept fine'], neu: ['late as usual', 'dunno didnt track'], neg: ['barely', 'up all night coding'] },
  },
  grace: {
    label: { pos: ['Not as loud.', 'Work, a bit.'], neu: ['That I’m behind.', 'Everything.'], neg: ['That nothing will change.', 'All of it.'] },
    cue: { pos: ['Tea.', 'Curtains open.'], neu: ['Not sure.', 'Blanket.'], neg: ['Nothing.', 'Can’t think.'] },
    boundary: { pos: ['Tomorrow.', 'That’s enough.'], neu: ['Maybe later.', 'Leave it.'], neg: ['Can’t.', 'No.'] },
    data: { pos: ['A bit better.', 'Slept more.'], neu: ['As usual.', 'Up and down.'], neg: ['Badly.', 'Not well.'] },
  },
  hana: {
    label: { pos: ['Missing home, less tonight', 'Everyone has friends here'], neu: ['Am I fitting in', 'Group chat silence'], neg: ['Everyone’s moving on without me', 'I don’t belong here'] },
    cue: { pos: ['Call mum', 'Tea and fairy lights :)'], neu: ['Music on', 'Window open'], neg: ['Not sure tbh', 'No idea yet'] },
    boundary: { pos: ['Tomorrow is a new day!', 'Enough studying'], neu: ['Phone down', 'It can wait till morning'], neg: ['Doesn’t really work for me', 'Hmm not sure'] },
    data: { pos: ['Slept okay actually', 'Bit better this week'], neu: ['On and off', 'Late again, phone'], neg: ['Up late, overthinking', 'Not great :('] },
  },
}

/** What each persona would never type, and how they go quiet: the other half of the realism brief (shown on Data used). */
export const REALISM = {
  maya: { never: ['Capital letters and full stops', 'Long explanations', 'Thanks or praise'], quiet: 'Ignores most typed questions; answers when it is short.' },
  tomas: { never: ['Feelings words', 'Emoji', 'Small talk'], quiet: 'Skips anything that feels like therapy talk.' },
  siti: { never: ['More than one line', 'Replies after the kids’ bedtime alert', 'Formal words'], quiet: 'Answers later or not at all when the house is busy.' },
  ken: { never: ['Slang or emoji', 'One-word replies to an open question', 'Talk about apps'], quiet: 'Answers most questions, slowly, in full sentences.' },
  lina: { never: ['Chatting', 'Punctuation', 'Anything after a night shift'], quiet: 'Mostly silent; one or two words when she does reply.' },
  arjun: { never: ['Vague feelings', 'Emoji', 'Praise'], quiet: 'Replies with times and facts, sometimes “not sure”.' },
  sofia: { never: ['More than three words', 'Questions back', 'Exclamation marks'], quiet: 'Taps rather than types; often silent.' },
  budi: { never: ['Perfect spelling', 'Long answers', 'Earnest tone'], quiet: 'Fast and sceptical; may test the app instead of answering.' },
  grace: { never: ['Many words', 'Cheerful tone', 'Detail'], quiet: 'Very low energy: often no reply.' },
  hana: { never: ['Cold one-word replies', 'Jargon', 'Formal tone'], quiet: 'Chatty at night, quiet in the day.' },
}
