import re,sys
p=sys.argv[1]
s=open(p).read()
def block(name, new):
    global s
    one=re.search(r'^export const '+name+r' = [\[{].*[\]}]\n', s, re.M)
    if one:
        s=s[:one.start()]+new.strip('\n')+'\n'+s[one.end():]; return
    m=re.search(r'^export const '+name+r' = [\[{]\n.*?\n[\]}]\n', s, re.S|re.M)
    assert m, name
    s=s[:m.start()]+new.strip('\n')+'\n'+s[m.end():]

block('FRAME', r"""
export const FRAME = {
  '002': [{ t: '[[{When} isn’t about forcing sleep, just somewhere quiet to land.||{When} isn’t about fixing anything, just somewhere quiet to land.]]', tone: 'any' }, { t: 'Nothing to fix {when}.', tone: 'short' }, { t: 'No goal {when}, just a quiet few minutes.', tone: 'short' }, { t: '[[Sleep can come when it comes. This is just somewhere quiet to land.||Nothing needs fixing. This is just somewhere quiet to land.]]', tone: 'any' }, { t: '[[{When} isn’t about forcing sleep. It’s about giving yourself a quiet place to land.||{When} isn’t about fixing anything. It’s about giving yourself a quiet place to land.]]', tone: 'warm' }],
  // J435: a frame says what the chapter is like, never an order for the body sent hours before it plays
  // ("Let the mattress and pillow hold you" at 21:12 for a chapter played the next night read as a lecture).
  '007': [{ t: 'It’s mostly a slow out-breath. Nothing to get right.', tone: 'any' }, { t: 'Mostly slow breathing. Nothing to get right.', tone: 'short' }, { t: 'It’s mostly a slow out-breath, a brake for your body. Nothing to get right.', tone: 'warm' }],
  '012': [{ t: 'Anything still unsolved can wait for daytime.', tone: 'any' }, { t: 'Whatever’s unsolved can wait.', tone: 'short' }],
  '012d': [{ t: 'Anything still unsolved can wait for later.', tone: 'any' }, { t: 'Whatever’s unsolved can wait.', tone: 'short' }],
  '017': [{ t: '[[It’s mostly about letting the bed take your weight.||It’s mostly about letting the chair take your weight.]]', tone: 'any' }, { t: '[[Lying down is fine for this one.||Sitting is fine for this one.]]', tone: 'short' }],
  '017d': [{ t: 'It’s mostly about letting yourself be heavy for a few minutes.', tone: 'any' }, { t: 'Sitting or lying, either is fine.', tone: 'short' }],
  '022': [{ t: '[[Just resting counts, even if sleep takes a while.||Just resting counts, even if calm takes a while.]]', tone: 'any' }, { t: 'Resting counts too.', tone: 'short' }],
  '032': [{ t: 'This one is about keeping the calm you’ve found.', tone: 'any' }, { t: 'It’s about keeping what you’ve found.', tone: 'short' }],
  '037': [{ t: 'Small and repeatable beats perfect. The same cue most days is enough.', tone: 'any', needs: 'cue' }, { t: 'The same cue most days is enough.', tone: 'short', needs: 'cue' }, { t: 'Any small cue works, even switching a lamp off.', tone: 'any' }, { t: 'Any small, repeatable cue works.', tone: 'short' }],
  '047': [{ t: '[[One rough night doesn’t undo the trend. Your check-ins so far:||One rough day doesn’t undo the trend. Your check-ins so far:]]', tone: 'any' }],
  '052': [{ t: '[[If you wake, keeping it dim and quiet helps sleepiness come back.||If it flares, keeping things slow and quiet helps it pass.]]', tone: 'any' }, { t: '[[If you wake, keep it dim.||If it flares, go slow.]]', tone: 'short' }],
  '067': [{ t: 'Here’s how many days you’ve done so far:', tone: 'any' }, { t: 'Your days so far:', tone: 'short' }],
  '077': [{ t: 'Your own pace now. The voice is there if you want it.', tone: 'any' }, { t: 'Your own pace from here.', tone: 'short' }, { t: 'Trust your own pace now. The voice is there if you want it, not to keep you in line.', tone: 'warm' }],
  '087': [{ t: '[[One off night is just one. No need to make up for it.||One off day is just one. No need to make up for it.]]', tone: 'any' }, { t: 'One off day is just one.', tone: 'short' }],
  '092': [{ t: '[[Good sleep is what a steady day leaves behind, not something you force.||Feeling better is what a steady day leaves behind, not something you force.]]', tone: 'any' }, { t: 'It comes from steady days, not force.', tone: 'short' }],
  '031': [{ t: 'Here’s how your check-ins have moved since the start.', tone: 'any' }, { t: 'Your check-ins since the start:', tone: 'short' }],
  '096': [{ t: 'You at the start and you now, from your own check-ins:', tone: 'any' }, { t: 'Start and now:', tone: 'short' }],
  'bigger': [{ t: 'Here’s the bigger picture, from your own check-ins:', tone: 'any' }],
}
""")
block('CHANGE', r"""
export const CHANGE = {
  '027': [{ t: 'One small buffer to go with {poss} one. Pick one, or keep it as is:', tone: 'any' }, { t: 'Add something small, or keep it as is:', tone: 'short' }, { t: 'A small buffer could go with {poss} one. Choose one if you like, or leave it:', tone: 'any' }, { t: 'Something small to go with it, if you like. Any of these, or none:', tone: 'warm' }],
  '042': [{ t: 'One small boundary to protect it. Pick one, or keep it as is:', tone: 'any' }, { t: 'A small boundary, or keep it as is:', tone: 'short' }, { t: 'A small boundary could protect it. Take one, or leave things as they are:', tone: 'any' }, { t: 'If you’d like, one small boundary to keep it safe. Any of these, or none:', tone: 'warm' }],
  '057': [{ t: 'One gentle change to test over a few days. Pick one, or keep it as is:', tone: 'any' }, { t: 'One thing to test, or keep it as is:', tone: 'short' }, { t: 'Something gentle to try for a few days. Choose one, or leave it:', tone: 'any' }, { t: 'One gentle change to test over the next few days, if you like. Any of these, or none:', tone: 'warm' }],
  '062': [{ t: 'On a heavy day, a lighter version still counts. Pick one, or keep it as is:', tone: 'any' }, { t: 'A lighter version, or keep it as is:', tone: 'short' }, { t: 'A lighter version still counts on a day like this. Take one, or leave it:', tone: 'any' }],
  '062n': [{ t: 'A normal day, then. Keep it as it is, or pick one small change:', tone: 'any' }, { t: 'Keep it, or change one thing:', tone: 'short' }, { t: 'Then no need to change much. Choose one small thing, or leave it:', tone: 'any' }],
  '097': [{ t: 'These helped you most so far. Keep the one that fits from here:', tone: 'any' }, { t: 'Pick the one to keep from here:', tone: 'short' }, { t: 'These helped most so far. Which one would you keep?', tone: 'warm' }],
}
""")
block('PREVIEW', r"""
export const PREVIEW = {
  // J435: "This one …", never "Today …": the preview opens a chapter that may be played the next day.
  '005': ['Don’t worry if nothing’s shifted yet. It often comes slowly.', 'No need for anything to have shifted yet.'],
  '010': ['This one uses slow breathing on the busy thoughts.', 'This one turns the breathing on the thought loops.'],
  '015': ['This one is about letting your body settle.', 'This one moves from your head into your body.'],
  '020': ['[[This one is for restless nights, without watching the clock.||This one is for restless moments, without checking the time.]]', '[[This one is for restless nights, clock face down.||This one is for when you’re restless, without looking at the time.]]'],
  '025': ['This one comes a little earlier, to take the edge off before things wind you up.', 'This one moves the practice a little earlier.'],
  '030': ['One more like this and the first part is done.', 'This one rounds off the first part.'],
  '035': ['From here it’s about doing it most days.', 'This is where it becomes a habit, most days around the same time.'],
  '040': ['{Cue} first, then this one.', 'Your cue, {cue}, starts this one.'],
  '040n': ['This one is about doing it around the same time most days.', 'This one is about a steady time, most days.'],
  '045': ['[[This one is about the morning after, and looking at it calmly.||This one is about looking back on the day, calmly.]]', '[[This one is for the morning after.||This one looks back on the day, calmly.]]'],
  '050': ['[[This one is about waking in the night, and not fighting it.||This one is about the moments it flares up, without fighting it.]]', '[[This one is for waking at night.||This one is for when it flares up.]]'],
  '055': ['This one is about small things in your day that help.', 'This one is about small anchors in the day.'],
  '060': ['This one is for the busy days.', 'This is a version for busy days.'],
  '065': ['This one is about making it part of your routine.', 'This one helps it settle into your routine.'],
  '070': ['From here, you lead more of it yourself.', 'This part is about doing it on your own.'],
  '075': ['This time you lead, and the voice follows.', 'You lead this one, and the voice follows.', 'You set the pace in this one, and the voice keeps up.', 'This one is yours to lead.'],
  '080': ['This one is about a phrase of your own to close the day.', 'This one is about drawing a line under your thoughts.', 'This one is about putting your thoughts down for the day.', 'This one is about a phrase that closes the day.'],
  '085': ['[[This one is about bouncing back after an off night.||This one is about bouncing back after an off day.]]', 'This one is for the day after a bad one.'],
  '090': ['This one takes it into the rest of your day.', 'This one carries it into the rest of the day.'],
  '095': ['This is the last one, and then your plan from here.', 'Last one, then what comes after.'],
}
""")
block('CONSENT_Q', r"""
export const CONSENT_Q = [
  { t: '{Ref} is ready. Start now?', tone: 'any' }, { t: 'Up for {ref}?', tone: 'short' }, { t: '{Ref} is all set. Start now?', tone: 'short' },
  { t: 'Shall we start {ref}?', tone: 'any' }, { t: '{Ref} is ready when you are. Would now suit?', tone: 'warm' }, { t: 'Ready for {ref}?', tone: 'short' },
  { t: 'Want to do {ref} now?', tone: 'any' }, { t: 'Want {ref} now, or later?', tone: 'short' }, { t: 'When you’re settled, shall we start {ref}?', tone: 'warm' },
  { t: 'Okay to start {ref}?', tone: 'any' }, { t: '{Ref} now, or later?', tone: 'short' }, { t: 'Is now a good moment for {ref}?', tone: 'warm' },
  { t: 'Fancy {ref} now?', tone: 'any' }, { t: 'Shall we do {ref}?', tone: 'short' }, { t: 'Would you like to begin {ref} now?', tone: 'warm' },
  { t: 'Time for {ref}?', tone: 'any' }, { t: 'Want to go for {ref}?', tone: 'short' }, { t: 'Shall we do {ref} together now?', tone: 'warm' },
  { t: '{Ref} is good to go. Start?', tone: 'any' }, { t: 'Feel like {ref} now?', tone: 'short' }, { t: 'Whenever you’re ready, {ref} is waiting. Now?', tone: 'warm' },
  { t: 'Start {ref}?', tone: 'short' }, { t: 'Shall I start {ref}?', tone: 'any' }, { t: 'Would {ref} suit now?', tone: 'warm' },
  { t: 'Got a few minutes for {ref}?', tone: 'any' }, { t: '{Ref} now?', tone: 'short' }, { t: 'If you have a quiet moment, shall we do {ref}?', tone: 'warm' },
  { t: 'Is now good for {ref}?', tone: 'any' }, { t: 'Up for it now?', tone: 'short' }, { t: 'Would you like {ref} now, or a little later?', tone: 'warm' },
  { t: 'Shall we go with {ref}?', tone: 'any' }, { t: 'Ready when you are. Want to start?', tone: 'short' }, { t: 'There’s {ref} waiting. Shall we begin?', tone: 'warm' },
  { t: 'How about {ref} now?', tone: 'any' }, { t: 'Quick one now?', tone: 'short' }, { t: 'When it suits you, shall we start {ref}?', tone: 'warm' },
]
""")
block('CONSENT_S', r"""
export const CONSENT_S = [
  { t: '{Ref} is ready whenever you are.', tone: 'any' }, { t: '{Ref} is there when you want it.', tone: 'short' },
  { t: 'No rush. {Ref} is there whenever suits.', tone: 'any' }, { t: '{Ref} is waiting, no rush at all.', tone: 'warm' }, { t: '{Ref} can wait till you’re ready.', tone: 'short' },
]
""")
block('CHECKIN', r"""
export const CHECKIN = [
  // J435 (the product owner's screenshot, "How has that left you, against before?"): plain questions people text; the
  // before/now format stays the caption over the chips.
  { t: 'How do you feel now, compared with before?', tone: 'any' }, { t: 'How do you feel now?', tone: 'short' }, { t: 'How do you feel now, compared with before you began? No rush.', tone: 'warm' },
  { t: 'How are you feeling after that?', tone: 'any' }, { t: 'How are you now?', tone: 'short' }, { t: 'How are you feeling now, compared with when you started?', tone: 'warm' },
  { t: 'How do you feel after that one?', tone: 'any' }, { t: 'How are you feeling?', tone: 'short' }, { t: 'Take your time. How are you feeling now, compared with before?', tone: 'warm' },
  { t: 'How are you doing now, compared with before?', tone: 'any' }, { t: 'All done. How do you feel?', tone: 'short' }, { t: 'However it went, how do you feel now?', tone: 'warm' },
  { t: 'How are you now, compared with when you started?', tone: 'any' }, { t: 'Done. How are you feeling?', tone: 'short' }, { t: 'Now that it’s done, how do you feel, compared with before?', tone: 'warm' },
  { t: 'How did that leave you feeling?', tone: 'any' }, { t: 'And how do you feel now?', tone: 'short' }, { t: 'How are you finding things now, compared with before you began?', tone: 'warm' },
  { t: 'How’s that left you feeling?', tone: 'any' }, { t: 'How are you after that?', tone: 'short' }, { t: 'No rush. How are you feeling after that one?', tone: 'warm' },
]
/** J435: a check-in close to the person's sleep is short and lets them go (no "tonight" or "bed": Lina sleeps in the morning). */
export const CHECKIN_LATE = [
  { t: 'Before you sleep: how do you feel now?', tone: 'any' }, { t: 'Quick one before sleep: how are you feeling?', tone: 'short' }, { t: 'Just a quick one before you sleep. How do you feel now?', tone: 'warm' },
  { t: 'How do you feel now? Then sleep.', tone: 'short' }, { t: 'One quick one, then sleep: how are you feeling?', tone: 'any' }, { t: 'Before you drift off, how do you feel?', tone: 'warm' },
  { t: 'How are you feeling? No need to say much.', tone: 'any' }, { t: 'How do you feel now? Short answer’s fine.', tone: 'short' }, { t: 'Last thing before sleep: how are you feeling now?', tone: 'any' },
  { t: 'How do you feel now? Then rest.', tone: 'short' },
]
""")
block('CHIP_ECHO', r"""
export const CHIP_ECHO = [{ t: '{chip}, okay.', tone: 'any' }, { t: '{chip}, then.', tone: 'any' }, { t: '', tone: 'any' }, { t: '', tone: 'short' }, { t: 'Okay, {chipLc}.', tone: 'warm' }]
/** J435: chips that are actions or states read oddly as a bare echo ("Tense up, okay."): what the coach says instead. */
export const CHIP_SAY = {
  'Tense up': 'You tense up, then.', 'Check the time': 'Checking the time, then.', 'Try harder': 'Trying harder, then.', 'Phone': 'The phone, then.',
  'Worry about it': 'Worrying about it, then.', 'Catch up': 'Catching up, then.', 'Carry on': 'Carrying on, good.', 'Write them down': 'Writing them down, good.',
  'Park them': 'Parking them, good.', 'Still hard': 'Still hard, then.', 'Wash up': 'Washing up, okay.', 'One rough one': 'Just the one rough one, then.',
  'Calm': 'Calm, good.', 'Busy': 'Busy, then.', 'Not sure': '', 'Neither': '', 'Same as now': '', 'Not yet': '', 'Keep as is': '',
}
""")
block('SHORT_ECHO', r"""
export const SHORT_ECHO = [{ t: '{said}, okay.', tone: 'any' }, { t: '{said}. Good.', tone: 'any' }, { t: '{said}, then.', tone: 'short' }, { t: '“{said}”. That works.', tone: 'warm' }]
""")
block('DEFLECTED', r"""
export const DEFLECTED = [{ t: 'That’s fine.', tone: 'any' }, { t: 'No problem.', tone: 'short' }, { t: 'That’s alright, no need.', tone: 'warm' }, { t: '', tone: 'any' }]
""")
block('AFTER_CHECKIN', r"""
export const AFTER_CHECKIN = {
  // J435: a feeling is answered warmly and briefly; never a bare verdict ("Unchanged. Okay.", "Same. Fine.").
  up: [{ t: 'A bit easier, then. Good.', tone: 'any' }, { t: 'Easier, then. Good.', tone: 'short' }, { t: 'A little easier than before. That was you doing it.', tone: 'warm' }, { t: 'Glad it eased a bit.', tone: 'any' }, { t: 'A bit better. Good.', tone: 'short' },
    { t: 'A step easier. Good to see.', tone: 'any' }, { t: 'Good, a little easier.', tone: 'short' }, { t: 'A bit better than when you began. You did that.', tone: 'warm' }, { t: 'That moved a little. Nice.', tone: 'any' }, { t: 'Good, that’s a shift.', tone: 'short' }, { t: 'Easier now than at the start. That’s worth noticing.', tone: 'warm' }],
  same: [{ t: 'About the same, then. That’s fine.', tone: 'any' }, { t: 'Same, then. That’s fine.', tone: 'short' }, { t: 'Much the same as before. Not every one moves things.', tone: 'warm' }, { t: 'No change this time. That happens.', tone: 'any' }, { t: 'About the same. That’s alright.', tone: 'short' },
    { t: 'Same as when you started. You still did it.', tone: 'any' }, { t: 'Steady, then. Nothing wrong with that.', tone: 'short' }, { t: 'About where you started. Some days are like that.', tone: 'warm' }, { t: 'No real change yet. It often takes a few.', tone: 'any' }, { t: 'Same as before. That’s okay.', tone: 'short' }, { t: 'Neither better nor worse this time. That’s alright.', tone: 'warm' }],
  // J435: still low (the same, in the bottom two): not "fine", and not cheered.
  low: [{ t: 'Still low, then. Sorry it didn’t lift.', tone: 'any' }, { t: 'Sorry it’s still low.', tone: 'short' }, { t: 'Still low. Thanks for doing it anyway, on a day like this.', tone: 'warm' }, { t: 'Still feeling low. You still showed up for it.', tone: 'any' }, { t: 'Still low, then. Sorry.', tone: 'short' },
    { t: 'Not much lift. Sorry it’s still heavy.', tone: 'any' }, { t: 'Still heavy, then. Sorry.', tone: 'short' }, { t: 'Still low. That’s okay to say, and you don’t have to do anything with it.', tone: 'warm' }, { t: 'Still down, then. No need to push through anything else.', tone: 'any' }, { t: 'Still low. Go easy.', tone: 'short' }],
  down: [{ t: 'A bit lower than before. Sorry it didn’t help.', tone: 'any' }, { t: 'A bit lower. Sorry.', tone: 'short' }, { t: 'Lower than when you started. Sorry it didn’t help this time.', tone: 'warm' }, { t: 'Down a little. That happens, and it’s worth saying.', tone: 'any' },
    { t: 'A dip, then. Sorry.', tone: 'short' }, { t: 'Lower this time. Not every one lands.', tone: 'any' }, { t: 'A little lower than before. Thank you for being straight about it.', tone: 'warm' }, { t: 'Worse than before. Sorry about that.', tone: 'short' }, { t: 'Sorry it went the other way.', tone: 'any' }, { t: 'A bit worse, then. No need to push through it.', tone: 'any' }],
}
/** J435: the same, close to the person's sleep: brief, and it lets them go (no question, no card that night). */
export const AFTER_LATE = {
  up: [{ t: 'A bit easier, then. Sleep well.', tone: 'any' }, { t: 'Easier, then. Sleep well.', tone: 'short' }, { t: 'A little easier than before. That was you. Sleep well.', tone: 'warm' }, { t: 'Glad it eased a bit. Get some sleep.', tone: 'any' }, { t: 'Good, a bit better. Rest well.', tone: 'short' },
    { t: 'A step easier. Get some rest now.', tone: 'any' }, { t: 'Better than before. Sleep well.', tone: 'short' }, { t: 'Easier than when you started. Rest well.', tone: 'warm' }, { t: 'That helped a bit. Get some sleep.', tone: 'any' }, { t: 'A little better. Rest now.', tone: 'short' }],
  same: [{ t: 'About the same, then. Sleep well.', tone: 'any' }, { t: 'Same, then. Sleep well.', tone: 'short' }, { t: 'Much the same, and that’s fine. Rest well.', tone: 'warm' }, { t: 'No change this time. Get some sleep.', tone: 'any' }, { t: 'About the same. Rest now.', tone: 'short' },
    { t: 'About where you started. Get some rest.', tone: 'any' }, { t: 'Steady, then. Sleep well.', tone: 'short' }, { t: 'Neither better nor worse, and that’s alright. Sleep well.', tone: 'warm' }, { t: 'No real change. Sleep when you can.', tone: 'any' }, { t: 'Same as before. Get some rest.', tone: 'short' }],
  low: [{ t: 'Still low, then. Sorry. Try to get some rest.', tone: 'any' }, { t: 'Still low. Rest if you can.', tone: 'short' }, { t: 'Sorry it’s still low. Nothing more to do now. Get some rest.', tone: 'warm' }, { t: 'Still heavy, then. Sleep if you can.', tone: 'any' }, { t: 'Sorry it’s still low. Get some sleep.', tone: 'short' },
    { t: 'Still low. Thanks for doing it anyway. Rest now.', tone: 'any' }, { t: 'Still low, then. Rest now.', tone: 'short' }, { t: 'Still feeling low. You did it anyway. Try to get some sleep.', tone: 'warm' }, { t: 'Not much lift. Sorry. Sleep if you can.', tone: 'any' }, { t: 'Still down. Get some rest.', tone: 'short' }],
  down: [{ t: 'A bit lower, then. Sorry. Try to get some rest.', tone: 'any' }, { t: 'A bit lower. Sorry. Rest now.', tone: 'short' }, { t: 'Lower than before. Sorry it didn’t help. Rest if you can.', tone: 'warm' }, { t: 'Sorry it went the other way. Get some sleep if you can.', tone: 'any' }, { t: 'A dip, then. Sleep if you can.', tone: 'short' },
    { t: 'Down a little. That happens. Rest now.', tone: 'any' }, { t: 'Lower this time. Get some rest.', tone: 'short' }, { t: 'Worse than before, sorry about that. Try to sleep.', tone: 'warm' }, { t: 'Lower than when you started. Sleep if you can.', tone: 'any' }, { t: 'A bit worse. Sorry. Get some rest.', tone: 'short' }],
}
/** J435: what makes a check-in "close to sleep": within this many minutes of the person's bedtime, or after 22:30. */
export const LATE_BEFORE_BED = 75
export const LATE_CLOCK = 22 * 60 + 30
""")
block('HOLD', r"""
export const HOLD = [{ t: 'One thing from your data, whenever you want it. Nothing to act on:', tone: 'any' }, { t: 'From your data, for whenever. Nothing to act on:', tone: 'short' }, { t: 'No need to look now. One thing from your data, nothing to act on:', tone: 'warm' }]
""")
block('INSIGHT_INTRO', r"""
export const INSIGHT_INTRO = [
  { t: 'Something your data shows:', tone: 'any' }, { t: 'From your data:', tone: 'short' }, { t: 'One thing from your data, nothing you need to do:', tone: 'warm' },
  { t: 'A pattern in your data:', tone: 'any' }, { t: 'Your data shows this:', tone: 'short' }, { t: 'Something worth seeing from your data:', tone: 'warm' },
  { t: 'One thing from your readings:', tone: 'any' }, { t: 'Noticed something:', tone: 'short' }, { t: 'A small thing your readings picked up:', tone: 'warm' },
  { t: 'From your readings this week:', tone: 'any' }, { t: 'Something from your data:', tone: 'short' }, { t: 'Here’s something from your readings, just to see:', tone: 'warm' },
]
""")
block('WEEK_INTRO', r"""
export const WEEK_INTRO = [
  { t: 'Here’s your week.', tone: 'any' }, { t: 'Your week:', tone: 'short' }, { t: 'Here’s how your week looked, from your readings.', tone: 'warm' },
  { t: 'Your last seven days:', tone: 'any' }, { t: 'The last seven days:', tone: 'short' }, { t: 'A look back at your last seven days:', tone: 'warm' },
  { t: 'This past week, from your data:', tone: 'any' }, { t: 'Your week, quickly:', tone: 'short' }, { t: 'This is your week, in short:', tone: 'warm' },
  { t: 'Here’s how the week went:', tone: 'any' }, { t: 'Your week so far:', tone: 'short' }, { t: 'How the week went, from your data:', tone: 'warm' },
]
""")
block('STAGE', r"""
export const STAGE = {
  mood: [{ t: 'The first part is about feeling a bit steadier.', tone: 'any' }, { t: 'First, feeling a bit steadier.', tone: 'short' }],
  habit: [{ t: 'From here, the focus is making it a habit.', tone: 'any' }, { t: 'Now it’s about making it a habit.', tone: 'short' }, { t: 'From here, we work on making this a habit.', tone: 'warm' }],
  skill: [{ t: 'From here, you do more of it on your own.', tone: 'any' }, { t: 'Now it’s more down to you.', tone: 'short' }, { t: 'From here, you lead more of it yourself.', tone: 'warm' }],
}
""")
block('REVISIT', r"""
export const REVISIT = [
  { t: 'Same practice as last time.', tone: 'any' }, { t: 'Same one again.', tone: 'short' }, { t: 'We’re staying with this one a little longer. Repeats are where it starts to stick.', tone: 'warm' },
  { t: 'A familiar one {when}.', tone: 'any' }, { t: 'A familiar one.', tone: 'short' }, { t: 'You know this one already, so there’s nothing to get right.', tone: 'warm' },
  { t: 'Same ground again, on purpose.', tone: 'any' }, { t: 'The same one again.', tone: 'short' }, { t: 'Back to a practice you’ve done before. Let it be easy.', tone: 'warm' },
  { t: 'Nothing new {when}.', tone: 'any' }, { t: 'A repeat of last time.', tone: 'short' }, { t: 'Nothing new {when}, just the same practice again.', tone: 'warm' },
]
""")
block('OK_GOOD', r"""
export const OK_GOOD = [{ t: 'Steady nights in your data this week. The plan carries on as it is.', tone: 'any' }, { t: 'A steady week in your data, so we’ll keep going as we are.', tone: 'short' }, { t: 'Your readings look settled this week. Nothing needs to change.', tone: 'warm' }]
""")
block('OK_SAID', r"""
export const OK_SAID = [{ t: 'Glad you feel ok. Not enough readings to compare yet, so the plan carries on.', tone: 'any' }, { t: 'Good to hear you feel ok. We’ll keep going as we are.', tone: 'short' }]
""")
block('OK_NEUTRAL', r"""
export const OK_NEUTRAL = [{ t: 'Not enough readings to compare yet, so the plan carries on.', tone: 'any' }, { t: 'Too few readings to compare yet, so we’ll keep going.', tone: 'short' }]
""")
block('EVENT_GOOD', r"""
export const EVENT_GOOD = [{ t: 'It’s here if you want it.', tone: 'any' }, { t: 'No pressure to do it.', tone: 'short' }, { t: 'It’s here if you want it, and fine to skip.', tone: 'warm' }]
""")
block('CANT_BACK', r"""
export const CANT_BACK = [{ t: 'No problem. It’s there when you want it.', tone: 'any' }, { t: 'Fine, another day.', tone: 'short' }, { t: 'That’s alright. It’ll be here when you are.', tone: 'warm' }, { t: 'Okay. No pressure.', tone: 'any' }, { t: 'Sure. Another time.', tone: 'short' }]
""")
block('REMIND', r"""
export const REMIND = {
  evening: [
    { t: '{short}, whenever. Lights can stay off.', tone: 'any' }, { t: 'No pressure tonight.', tone: 'short' }, { t: 'It’s there this evening, if you’d like it.', tone: 'warm' },
    { t: 'Still here for tonight, if you want it.', tone: 'any' }, { t: 'Tonight, if you want.', tone: 'short' }, { t: 'A quiet {short}, whenever you’re ready this evening.', tone: 'warm' },
    { t: 'Whenever suits tonight.', tone: 'any' }, { t: '{short}, whenever suits.', tone: 'short' }, { t: 'Your evening one is here, no rush.', tone: 'warm' },
    { t: 'Here when you’re winding down.', tone: 'any' }, { t: 'Still here when you want it.', tone: 'short' }, { t: 'No pressure at all. It’ll be here later this evening.', tone: 'warm' },
    { t: 'A quiet one, whenever you like.', tone: 'short' }, { t: 'Later is fine too.', tone: 'short' }, { t: 'If tonight works.', tone: 'short' }, { t: 'When the house is quiet.', tone: 'short' },
  ],
  day: [
    { t: '{short} at your desk, whenever.', tone: 'any' }, { t: 'Break time, if you want it.', tone: 'short' }, { t: '{short}, whenever you get a minute.', tone: 'any' },
    { t: 'Here for your afternoon break.', tone: 'any' }, { t: 'Whenever you get a gap.', tone: 'short' },
  ],
  shift: [
    { t: 'After your shift, if you want it.', tone: 'any' }, { t: 'Post-shift, if you like.', tone: 'short' }, { t: 'Before you sleep, if you want it.', tone: 'any' },
    { t: 'Whenever you’re home.', tone: 'short' }, { t: '{short}, once you’re home.', tone: 'any' },
  ],
  morning: [{ t: 'No rush. It’s here when you’re ready.', tone: 'any' }, { t: 'It’s here today, whenever.', tone: 'short' }, { t: 'It’s here today, whenever you’re ready.', tone: 'warm' }],
}
""")
open(p,'w').write(s)
print('ok')
