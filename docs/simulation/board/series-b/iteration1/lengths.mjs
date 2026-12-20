// How long a persona's message is (J420 / U313). The product owner: "the persona's answers in the simulator are always
// short, that is not natural." Real people mostly send a few words, but now and then two or three sentences (a detail,
// some context, a question back) and, more rarely, a long message: venting after a bad day, explaining what is going on,
// telling a small story. How often depends on the person (Ken and Hana talk; Sofia and Lina rarely do), their mood
// (a bad day makes a vent more likely) and their life (an event gives them something to tell).
//
// Content only, with NEW roll keys (`<key>|len`, `<key>|lentxt`): whether someone answers, what they answer and every
// other roll stay exactly as before, so no play, answer, check-in or outcome moves (the generators check it). The short
// answer is always the first part of the message, so it still answers what was asked; the rest is added after it.
// Same voice rule as voices.mjs (J411): neutral, a real person typing, no thanks or app praise, no coach or therapy
// words, no metric or practice names, no digits. Checked by src/admin/data/simulation/personaVoice.test.ts.
//
//   RATE[id]          chance of a medium (2–3 sentences) and a long (40+ words) message, for a typed answer on an
//                     ordinary day; a bad day (neg) makes both likelier, an event day makes a long one likelier, the few
//                     words after a mood chip a little less often, a "name it" answer only by a second thought (QMORE).
//                     Simulator realism, set from how people text; reads no outcome.
//   MORE[id][mood]    one or two sentences added after the short answer (a detail, context, a question back)
//   LONG[id][mood]    a longer add-on: a vent, an explanation, a small story about the day
//   QMORE[id]         a second thought after a short answer to a "name it" question (label, cue, boundary): no story
//   STORY[id][event]  what follows an unprompted message about a life event (it continues the message, never repeats it);
//                     on later event days a long message is a LONG one (the event only makes it likelier)

export const RATE = {
  maya: { medium: 0.3, long: 0.1 },
  tomas: { medium: 0.2, long: 0.06 },
  siti: { medium: 0.3, long: 0.1 },
  ken: { medium: 0.45, long: 0.18 },
  lina: { medium: 0.18, long: 0.06 },
  arjun: { medium: 0.36, long: 0.12 },
  sofia: { medium: 0.16, long: 0.05 },
  budi: { medium: 0.3, long: 0.09 },
  grace: { medium: 0.2, long: 0.07 },
  hana: { medium: 0.42, long: 0.2 },
}
/** Multipliers (assumptions, set before the first run). */
export const MOOD_X = { pos: { medium: 1, long: 0.9 }, neu: { medium: 0.9, long: 0.8 }, neg: { medium: 1.25, long: 1.7 } }
export const EVENT_LONG_X = 2
export const NOTE_X = 0.8
export const TOLD_X = 1.5

export const MORE = {
  maya: {
    pos: ['actually shut the laptop before eleven', 'didnt check slack in bed for once', 'still tired but less wired', 'is it weird that the quiet bit felt long'],
    neu: ['the launch keeps moving so who knows', 'ate at my desk again', 'not bad not good just a lot', 'does it matter if i do it in bed'],
    neg: ['lay there going over the standup in my head', 'my manager pinged me at ten which didnt help', 'kept thinking about the review', 'honestly just want one normal night'],
  },
  tomas: {
    pos: ['Got two deals over the line.', 'Left on time for once.', 'Wife noticed I was calmer.', 'Did the walk at lunch.'],
    neu: ['Same calls as every week.', 'Numbers look fine so far.', 'Not much to add.', 'Does it work better in the morning?'],
    neg: ['Boss wants a forecast by Monday.', 'Client pulled out late.', 'Jaw was tight all evening.', 'Didn’t get home till nine.'],
  },
  siti: {
    pos: ['little one went down without a fight', 'even had tea while it was still hot', 'paid the electric so thats off my mind', 'my sister took them for an hour'],
    neu: ['school forms again, so many forms', 'husband on lates this week', 'did the washing at midnight lol', 'is it ok if i do it in the kitchen'],
    neg: ['kept adding up the bills in my head', 'the big one had a meltdown about shoes', 'school called about a trip we cant afford', 'too tired to even sit down properly'],
  },
  ken: {
    pos: ['The ducks were out on the water, which was nice to see.', 'She asked after my garden, so we talked about the roses.', 'I made a proper lunch for once instead of toast.', 'The man at the bakery knew my name.'],
    neu: ['I tidied the shed a little, then stopped.', 'The house is very quiet after six.', 'I had the television on but was not really watching.', 'Is it normal to feel tired when I have done very little?'],
    neg: ['I found one of her cardigans in the wardrobe.', 'Nobody rang, which is not unusual, but still.', 'I meant to go to the club but could not face it.', 'The evenings are the hardest part, I find.'],
  },
  lina: {
    pos: ['blinds worked for once', 'didnt wake at noon', 'ate before bed which helps i think', 'quiet ward last night'],
    neu: ['back on days thursday', 'car park was full again', 'just want to sleep', 'can i do it in the car before driving home'],
    neg: ['two admissions at four', 'neighbours drilling at ten am', 'lay there buzzing', 'handover ran long again'],
  },
  arjun: {
    pos: ['No phone after ten, which probably mattered.', 'Fell asleep somewhere in the second half.', 'Woke before the alarm and felt fine.', 'Kept the room colder, might be it.'],
    neu: ['Checked the time twice, then left it.', 'Late coffee, so that probably did not help.', 'Not sure the earlier bedtime makes a difference.', 'Does it matter if I fall asleep halfway?'],
    neg: ['Pager went off at two, false alarm.', 'Lay there replaying the incident review.', 'Got up at four and read emails, which was a mistake.', 'Woke at three, wide awake for an hour.'],
  },
  sofia: {
    pos: ['kids were calm', 'no meetings', 'left early', 'quiet evening'],
    neu: ['too many emails', 'marking pile', 'long staff meeting', 'can it be shorter'],
    neg: ['year nine again', 'head hurts', 'no break today', 'parents emailing'],
  },
  budi: {
    pos: ['closed the laptop at like midnight which is early for me', 'one investor actually replied', 'didnt doomscroll after', 'ok maybe theres something to this'],
    neu: ['deck v nine lol', 'cofounder wants another call tmrw', 'not sure its doing anything tbh', 'can i skip the talking part and just do the sound'],
    neg: ['another no from a fund today', 'burn rate keeps me up', 'brain on fire, tabs everywhere', 'kinda feel like im wasting time here'],
  },
  grace: {
    pos: ['Had a shower and got dressed.', 'Sat by the window for a bit.', 'Answered a message from a friend.', 'Ate something proper.'],
    neu: ['Didn’t do much else.', 'Slept in the afternoon.', 'Couldn’t decide what to eat.', 'Is it ok to just listen and not do anything?'],
    neg: ['Couldn’t face the emails.', 'Stayed under the blanket most of the day.', 'Cried a bit, don’t know why.', 'Everything takes so long.'],
  },
  hana: {
    pos: ['We cooked dumplings in the shared kitchen :)', 'Mum showed me the dog on video!', 'Someone saved me a seat in the lecture', 'Felt like I belonged a little today'],
    neu: ['The library is so quiet at night', 'Made instant noodles again haha', 'Group chat was silent all day', 'Is it ok to do it lying in bed?'],
    neg: ['Saw everyone’s photos from the weekend', 'Nobody sat with me at lunch', 'It’s the middle of the night at home so I can’t call', 'I keep asking myself if I made the wrong choice coming here'],
  },
}

export const LONG = {
  maya: {
    pos: ['ok so weirdly good day. finished the thing i was dreading by four, went for a walk without my phone, and when i got into bed i didnt do the usual scrolling till one. not saying im fixed but it felt different', 'honestly the first evening in ages where i wasnt thinking about work at midnight. cooked something, called my sister, went to bed like a normal person. no idea if it lasts but ill take it. even slept through till the alarm'],
    neu: ['not much to report tbh. work was work, launch got pushed again so the pressure just sort of hangs there. i did the listening thing in bed but i think i fell asleep halfway, does that count or should i do it earlier', 'kind of a blur. long meetings, ate lunch at my desk, came home and just sat on the sofa staring at nothing. not bad exactly, just flat. i keep meaning to go to bed earlier and then its suddenly late'],
    neg: ['awful night again. lay there from about midnight going over everything i said in the review, like word by word. got up, made tea, came back, same thing. at some point it got light and i just gave up. today was a write off', 'sorry this is a lot but i cant switch off. the launch is a mess, my manager keeps changing what he wants and i feel like whatever i do is wrong. then i get into bed and my brain just replays it all on a loop'],
  },
  tomas: {
    pos: ['Good week, actually. Hit the target two days early, so the pressure is off for now. Took the kids to football on Saturday and did not check email once. Slept better than I have in a while. Not sure what changed, but fine.'],
    neu: ['Normal week. Calls, pipeline review, the same forecast meeting on Thursday. Nothing went wrong, nothing went right either. I do the evening thing most nights now. Hard to say if it does much. I sleep about the same.'],
    neg: ['Bad one. Lost a deal I had been working on for three months, found out on a call at six. Then had to tell the boss, who was not happy. Drove home with my jaw clenched. Did not sleep much. Not much else to say.', 'Quarter is not going well and everyone is watching the numbers. I am in calls from eight till seven and then answering emails after dinner. My wife says I grind my teeth at night. I know it is not sustainable but I do not see a way out.'],
  },
  siti: {
    pos: ['honestly a nice evening for once. kids went to bed early, husband was home so i didnt have to do everything, and i actually sat down with a tea and nobody needed anything. didnt even think about the bills, which is rare for me', 'small win today, sorted the school payment plan so that worry is gone for now. the little one slept straight through and i only woke up once. feel almost human, dont want to jinx it lol. going to bed early while its quiet'],
    neu: ['the usual chaos. school run, work, dinner, homework, bath, then the washing. by the time i sit down its gone ten and i just want to lie in the dark. i do try the listening thing but half the time someone shouts for me in the middle', 'not good not bad. worked all day, came home, cooked, the kids fought about the tablet. i keep thinking i should do something for myself but by the evening i just dont have anything left. is that normal'],
    neg: ['really bad night. the electric bill came and its almost double, and i lay there doing sums in my head till two. then the little one woke up crying and i was up with her. today i was so tired i snapped at everyone and now i feel guilty', 'sorry for the rant but i cant cope with all of it today. money is tight, work wants me to do extra hours, the school keeps asking for things we cant pay for. my head just goes round and round and i cant switch it off at night'],
  },
  ken: {
    pos: ['It was a better day than most. My daughter rang this morning and we talked for nearly an hour, about the grandchildren mostly. Afterwards I walked down to the river and sat on the bench we used to sit on. I felt sad for a moment, but mostly I felt glad.', 'I went to the market this morning and the woman at the flower stall asked how I was getting on. I told her honestly, and she said her husband passed two years ago. We talked for a while. It was good to speak to someone who understands.'],
    neu: ['Much the same as most days. I got up, made breakfast, read the paper and pottered in the garden. The afternoon is the long part. I listen to the radio and think about what she would have said about the news. I am not unhappy exactly, just very aware of the quiet.', 'Nothing much happened, if I am honest. I meant to clear out the spare room but only managed one drawer. I had soup for lunch and fell asleep in the chair. In the evening I listened to your recording and then went to bed a little earlier than usual.'],
    neg: ['A hard day. It would have been her birthday, and I did not know what to do with myself. I bought the flowers she liked and then did not know where to put them. The house felt very empty this evening. I did not sleep well and kept waking up thinking I heard her.', 'I could not get going today. I sat at the kitchen table for most of the morning and did not open the curtains until lunch. My son was meant to visit but he cancelled, which I understand, he is busy. Still, I had been looking forward to it more than I let on.'],
  },
  lina: {
    pos: ['ok so actually slept six hours after nights. blinds down, phone in the other room, ate toast before bed. still groggy but better than last week. back on days on thursday so thats the next problem to sort out'],
    neu: ['just the usual after a run of nights. got home at nine, couldnt settle, lay there with my eyes shut till about one, slept a bit, woke up at four in the afternoon feeling worse. no idea how other people do this for years'],
    neg: ['awful shift. two crash calls and we were short staffed so i didnt sit down once. drove home in the daylight completely wired and then lay in bed with my heart going. got maybe three hours broken. in again tonight and i feel like a ghost'],
  },
  arjun: {
    pos: ['Better night. In bed by eleven, read for twenty minutes, lights off. Woke once around four but fell back asleep within a few minutes, which normally does not happen. Alarm at seven and I actually felt rested. Going to try to repeat the same routine tonight and see if it holds.', 'I moved the phone charger to the kitchen like I said I would, so no checking in the night. Fell asleep during the recording, slept through until six. First time in about three weeks I have not woken at three. Could be luck, but noting it.'],
    neu: ['Mixed night. Asleep around midnight, which is later than I wanted because of a late deploy. Woke at three as usual, but this time I did not look at the clock, just lay there and listened again. Not sure when I fell back asleep. Felt fine in the morning, nothing special.', 'Average. I am trying to work out what actually changes my sleep. Last week the earlier bedtime seemed to help, this week not really. Coffee after two seems to matter more than I thought. Would be useful to know if the evening timing matters or not.'],
    neg: ['Rough night. On call, and the pager went off at two for something that turned out to be nothing. After that I was wide awake, checking dashboards until half four. Slept maybe two hours total. Today I made two silly mistakes at work and I know it is because of the sleep.', 'Woke at three again and could not get back to sleep. Lay there thinking about the incident review tomorrow, then about whether I would wake up at three again, which is ridiculous. Got up at five and gave up. This pattern is really starting to wear me down.'],
  },
  sofia: {
    pos: ['ok day. classes were calm, nobody shouting, i got my marking done at school for once and went home early. sat in the garden in silence for an hour. that is all i want really. quiet. slept fine'],
    neu: ['normal day. six lessons, a duty, then a meeting that could have been an email. by the end i had no voice left and nothing left in me. came home, did not talk to anyone, went to bed. not bad. just tired of noise'],
    neg: ['bad day. year nine were impossible, one kid threw a chair, the head wants a report on it by tomorrow. then parents evening till eight. my ears are ringing and i still have forty books to mark. i just want everyone to stop talking'],
  },
  budi: {
    pos: ['ok not gonna lie today was good. investor call went better than expected, they want a second meeting next week. went for a run after, didnt open my laptop till nine. slept like a normal person. weird feeling lol'],
    neu: ['idk man same as always. calls all day, deck changes, cofounder and i argued about pricing again. i do the listening thing at night but im kinda sceptical it does much, my brain is still running through numbers when i lie down'],
    neg: ['honestly worst week in a while. lead investor pulled out, we have maybe four months of runway, i have to tell the team on monday. lay awake till three doing spreadsheets in my head. feel like everyone is looking at me to fix it and i dont know how'],
  },
  grace: {
    pos: ['A slightly better day. I managed to get up before ten and have a shower. Then I walked to the corner shop and back, which I haven’t done in a while. It doesn’t sound like much, but it felt like something. Tired now.'],
    neu: ['Not much to say. I slept a lot, which I know isn’t good. Watched something, can’t even say what. Ate toast. I keep meaning to call my sister back but I don’t have the energy to talk. Maybe tomorrow.'],
    neg: ['Bad day. I didn’t get out of bed until the afternoon and then just sat on the sofa. Everything feels heavy, like moving through water. I know I should do the things that help but I can’t make myself. Sorry, I don’t really know what else to say.', 'Everything feels pointless today. Work emailed about coming back and I couldn’t even open it properly. I lay in bed most of the day feeling guilty for lying in bed. I listened to the recording because it was something to do. It was okay, I think.'],
  },
  hana: {
    pos: ['Okay today was actually really nice! After the seminar a girl from my course asked if I wanted to get coffee, and we ended up talking for two hours about home and food and everything. I didn’t feel like the odd one out for once :) Going to bed happy', 'Such a good evening. Called mum and dad and they put my little brother on, he’s grown so much. Then my flatmate knocked and we watched a film together. First time this term the flat felt like home a bit. Hope tomorrow is like this too'],
    neu: ['Pretty normal day I guess. Lectures in the morning, library all afternoon, came home and cooked noodles again. Nobody really talked in the kitchen. Not sad exactly, just a bit quiet. I listened before bed and it was nice, I like the music part', 'Nothing special happened. I keep thinking I should join a club but then I don’t go because I don’t know anyone. Is that silly? Anyway I studied, ate, scrolled too much, and now it’s late again. Trying to sleep earlier this week'],
    neg: ['Feeling really low tonight. Everyone in my group chat was posting from a party I wasn’t invited to, and I just sat in my room pretending I didn’t care. It’s the middle of the night at home so I can’t even call mum. I don’t know, sometimes I ask myself why I came here', 'Bad day honestly. I got a lower mark than I expected and there was nobody to tell. In the kitchen everyone was laughing about something and I just took my food back to my room. I know I should try harder to make friends but it’s so hard when you’re tired all the time'],
  },
}

/** After a short answer to a "name it" question (a label, a cue, a boundary phrase): a second thought, never a story. */
export const QMORE = {
  maya: ['not sure if thats what you mean', 'took me a while to think of that', 'it changes every week tbh'],
  tomas: ['That is the best I have.', 'Not sure it counts.', 'Will think about a better one.'],
  siti: ['if that makes sense', 'it was the first thing in my head', 'i can try another one later'],
  ken: ['I hope that is the sort of thing you meant.', 'It took me a moment to think of it.', 'My wife used to say something like that.'],
  lina: ['if that counts', 'best i got', 'ask me after a day shift'],
  arjun: ['Not sure that is what you are after.', 'Will see if it sticks.', 'Open to a better one.'],
  sofia: ['will do', 'maybe', 'for now'],
  budi: ['idk if thats the right answer lol', 'kinda made that up on the spot', 'ill try it i guess'],
  grace: ['If that’s okay.', 'It’s all I could think of.', 'Not sure, sorry.'],
  hana: ['Is that the kind of thing you mean?', 'It sounds a bit silly written down haha', 'My friend back home says that'],
}

export const STORY = {
  maya: { deadline: ['basically living at my desk till it ships. i keep waking up at like four thinking about bugs and then i cant get back to sleep. will try to do the evening thing but no promises'], travel: ['hotel bed is way too soft and the aircon is loud. got in late and my body has no idea what time it is. will do it from the room tonight'], 'bad-news': ['my manager basically said im not ready for the promotion. trying not to overthink it but its all i can think about tonight'] },
  tomas: { deadline: ['Every deal has to close this week or the numbers fall short. I am on calls from seven. Will try, but expect short replies from me.'], travel: ['Hotel, client dinners, early flights. Sleep will be whatever it is. Will do the evening one from the room.'] },
  siti: { 'sick-kid': ['shes had a fever since last night so ive been up with her, keeping an eye on her temperature. doctor says its a virus and should pass. so tired i can barely see straight, sorry if i dont reply'], deadline: ['doing extra hours and then coming home to everything else. the kids barely see me this week and i feel bad about it. trying to keep going'] },
  ken: { good: ['She is bringing the two little ones. The house will be full of noise again and I had forgotten how much I missed that. I may not get round to listening every evening, but I wanted you to know it is a good week.'], 'bad-news': ['It is a year since she went into hospital. My son is coming round later, which is good of him. I thought I was ready for it, but I am finding it harder than I expected.'] },
  lina: { 'shift-change': ['was meant to be on days all week. my sleep was just getting sorted and now its all upside down again'], sick: ['picked it up at work. feel rubbish and cant breathe through my nose so sleep is bad anyway'] },
  arjun: { travel: ['Eight hours time difference, so my sleep will be all over the place. I will still try the evening one at local time and see what happens.'], deadline: ['I usually sleep badly on call weeks even when nothing happens. Will keep doing it but expect worse nights.'] },
  sofia: { deadline: ['thirty to write by friday on top of teaching. no time for anything. will listen when i can'], sick: ['marking from bed anyway. sleeping a lot'] },
  budi: { deadline: ['its all deck and numbers till friday. probably sleeping three hours a night till then lol. will try to do the thing but no promises'], travel: ['different city every day. hotel wifi is trash and im running on airport coffee. sleep is whatever'], 'bad-news': ['had the call an hour ago. not sure what happens to the company now. sorry if im not really here this week'] },
  grace: { sick: ['I’ve mostly been in bed with a temperature. Everything aches. I’ll try to listen when I can but I’m not up to much.'], good: ['She’s been worried about me. I’m a bit nervous about having someone around all the time, but I think it will be good for me.'] },
  hana: { deadline: ['I’ve been in the library every day this week and I barely sleep. Everyone else seems so calm about it'], 'bad-news': ['My grandma is in hospital. Mum says not to worry and to focus on my studies but it’s hard being so far away. I just want to be there'], good: ['I’m nervous but excited, it’s the first time anyone has asked me to something like this. Might be late tonight haha'] },
}

/** Join an add-on to the short answer the way this person types: a full stop where they use them, else ". ". */
export function joinLine(core, add) {
  const end = /[.!?)…:(]$/.test(core.trim())
  return end ? `${core} ${add}` : `${core}. ${add}`
}

/**
 * How long this message is: 'short' (the answer alone), 'medium' or 'long', from the person's rate, their mood, a life
 * event and the kind of message. `r` is the message's own new roll (`<key>|len`). Deterministic.
 */
export function lengthOf(id, { mood = 'neu', event = false, kind = 'typed', r }) {
  const base = RATE[id]
  if (kind === 'q') return r < base.medium * 0.6 ? 'medium' : 'short'
  const x = kind === 'note' ? NOTE_X : kind === 'told' ? TOLD_X : 1
  const long = Math.min(0.5, base.long * MOOD_X[mood].long * (event ? EVENT_LONG_X : 1) * x)
  const medium = Math.min(0.6, base.medium * MOOD_X[mood].medium * x)
  return r < long ? 'long' : r < long + medium ? 'medium' : 'short'
}
