// The coach's reflections (J429, rule C1 of .claude/skills/natural-conversation/reference/research.md): what a coach who
// listened would say back to each persona line of six words or more, written by hand, one per line. The composer reads
// this sidecar by the exact line the persona engine already chose (bank metadata, never parsed), so no roll moves.
//
// The rules every reflection follows (the spec's §5 and §7):
//   - it says back what the person said, in the coach's words, with one of their own words in it (a simple reflection),
//     sometimes with the likely meaning (a complex one); no advice, no reassurance, no "but", no "at least";
//   - good days affirm what the person did, not the app; hard days are met, never cheered;
//   - no exclamation marks, no therapy-speak, no claims of the coach's own feelings or experiences;
//   - the person's register: Sofia, Lina and Siti get a few words, Ken and Hana more;
//   - daypart: no "evening", "tonight" or "bed" to Lina (she sleeps after night shifts) or Tomás (his reset is at 16:00).
// `kind` marks a fact the coach may remember (C2): hypothesis, people, event. `gist` is how the coach names it later.

export const META = {
  // ---- J438 (every seed, N4): short add-ons and messages that, with a word before them, reach six words ----
  'still tired but less wired': { r: 'Less wired, even if still tired.' },
  'quiet ward last night': { r: 'A quiet ward for once.' },
  'blinds worked for once': { r: 'The blinds did their job.' },
  'didnt wake at noon': { r: 'No waking at noon this time.' },
  'still at my desk, skip': { r: 'Long day at the desk, then. Skipping is fine.' },
  'kids still up, maybe later': { r: 'Fair enough with the kids still up. Later works, or not at all.' },
  'little one awake, cant': { r: 'Fair enough with the little one awake. Another time.' },
  'too late now, tomorrow': { r: 'Fine, tomorrow it is.' },
  'Too late now, tomorrow?': { r: 'Tomorrow works fine.' },
  'Not this evening, I am afraid.': { r: 'That’s fine, another evening.' },
  'Skipping today, late deploy.': { r: 'Fair enough, the deploy comes first.' },
  'talked to mum, a bit better': { r: 'Talking to your mum helped a bit.' },
  'done, waiting for marks': { r: 'Done, and now the wait for marks.' },
  'survived exam week': { r: 'Exam week survived.' },
  'It was a hard day, as expected.': { r: 'A hard day, as you thought it would be.' },
  'It was lovely having her here.': { r: 'Lovely to have her there.' },
  'The house felt full for a while.': { r: 'The house full for a while.' },
  // ---- maya (lengths.mjs MORE / LONG / QMORE / STORY, voices.mjs, voices3.mjs) ----
  'actually shut the laptop before eleven': { r: 'Laptop shut before eleven. That was you deciding the day was over.' },
  'didnt check slack in bed for once': { r: 'No Slack in bed for once. That’s a real change.' },
  'the launch keeps moving so who knows': { r: 'The launch keeps moving, so the pressure never quite lands.' },
  'not bad not good just a lot': { r: 'Not bad, not good, just a lot. That’s tiring in its own way.' },
  'lay there going over the standup in my head': { r: 'The standup going round in your head while you lay there.' },
  'my manager pinged me at ten which didnt help': { r: 'A ping from your manager at ten. That keeps work in the room.' },
  'honestly just want one normal night': { r: 'One normal night. That’s what we’re working towards.' },
  'fell asleep before midnight for once': { r: 'Asleep before midnight, for once.' },
  'did i mess up the review': { r: 'The review’s still going round, then.' },
  'not sure if thats what you mean': { r: 'That’s exactly the kind of thing I mean.' },
  'took me a while to think of that': { r: 'Took a while, and worth it. That’s a good one.' },
  'ok so weirdly good day. finished the thing i was dreading by four, went for a walk without my phone, and when i got into bed i didnt do the usual scrolling till one. not saying im fixed but it felt different':
    { r: 'Finished the thing you were dreading, walked without your phone, and skipped the scrolling. That was you doing it.', kind: 'hypothesis', gist: 'the walk without your phone' },
  'honestly the first evening in ages where i wasnt thinking about work at midnight. cooked something, called my sister, went to bed like a normal person. no idea if it lasts but ill take it. even slept through till the alarm':
    { r: 'Cooked, called your sister, and no work in your head at midnight. Slept through to the alarm, too.', kind: 'people', gist: 'the call with your sister' },
  'not much to report tbh. work was work, launch got pushed again so the pressure just sort of hangs there. i did the listening thing in bed but i think i fell asleep halfway, does that count or should i do it earlier':
    { r: 'The launch pushed again, so the pressure just hangs there.' },
  'kind of a blur. long meetings, ate lunch at my desk, came home and just sat on the sofa staring at nothing. not bad exactly, just flat. i keep meaning to go to bed earlier and then its suddenly late':
    { r: 'Meetings, lunch at your desk, then the sofa. Flat, and suddenly it’s late.' },
  'awful night again. lay there from about midnight going over everything i said in the review, like word by word. got up, made tea, came back, same thing. at some point it got light and i just gave up. today was a write off':
    { r: 'Going over the review word by word until it got light. No wonder today was a write-off.' },
  'sorry this is a lot but i cant switch off. the launch is a mess, my manager keeps changing what he wants and i feel like whatever i do is wrong. then i get into bed and my brain just replays it all on a loop':
    { r: 'Nothing to be sorry for. The launch, your manager changing his mind, and then it all replays in bed.' },
  'basically living at my desk till it ships. i keep waking up at like four thinking about bugs and then i cant get back to sleep. will try to do the evening thing but no promises':
    { r: 'Living at your desk till it ships, and awake at four with bugs in your head.', kind: 'event', gist: 'the launch' },
  'hotel bed is way too soft and the aircon is loud. got in late and my body has no idea what time it is. will do it from the room tonight':
    { r: 'A soft hotel bed, a loud aircon and a body on another clock.', kind: 'event', gist: 'the trip' },
  'my manager basically said im not ready for the promotion. trying not to overthink it but its all i can think about tonight':
    { r: 'Your manager saying you’re not ready for the promotion. Hard not to think about that.', kind: 'event', gist: 'the promotion news' },
  'launch week, everything is on fire': { r: 'Launch week, and everything on fire.', kind: 'event', gist: 'launch week' },
  'gonna be a late one all week': { r: 'Late ones all week, then.', kind: 'event', gist: 'the late week' },
  'in a hotel the next few nights': { r: 'A few nights in a hotel, then.', kind: 'event', gist: 'the hotel nights' },

  // ---- tomas ----
  'Got two deals over the line.': { r: 'Two deals over the line.' },
  'Boss wants a forecast by Monday.': { r: 'A forecast due Monday.' },
  'That is the best I have.': { r: 'That’ll do fine.' },
  'Will think about a better one.': { r: 'That one is fine as it is.' },
  'Good week, actually. Hit the target two days early, so the pressure is off for now. Took the kids to football on Saturday and did not check email once. Slept better than I have in a while. Not sure what changed, but fine.':
    { r: 'Target hit early, football with the kids and no email. Slept better too.', kind: 'people', gist: 'football with the kids' },
  'Normal week. Calls, pipeline review, the same forecast meeting on Thursday. Nothing went wrong, nothing went right either. I do the evening thing most nights now. Hard to say if it does much. I sleep about the same.':
    { r: 'Calls, pipeline, the Thursday forecast. A level week.' },
  'Bad one. Lost a deal I had been working on for three months, found out on a call at six. Then had to tell the boss, who was not happy. Drove home with my jaw clenched. Did not sleep much. Not much else to say.':
    { r: 'Three months on a deal, lost on one call. Then telling the boss.' },
  'Quarter is not going well and everyone is watching the numbers. I am in calls from eight till seven and then answering emails after dinner. My wife says I grind my teeth at night. I know it is not sustainable but I do not see a way out.':
    { r: 'Calls from eight till seven, emails after dinner, teeth ground at night. That can’t run for long.' },
  'Every deal has to close this week or the numbers fall short. I am on calls from seven. Will try, but expect short replies from me.':
    { r: 'Every deal closing this week, calls from seven. Short replies are fine.', kind: 'event', gist: 'the quarter close' },
  'Hotel, client dinners, early flights. Sleep will be whatever it is. Will do the evening one from the room.':
    { r: 'Hotel, client dinners, early flights. Do it from the room when you can.', kind: 'event', gist: 'the client trip' },

  // ---- siti ----
  'little one went down without a fight': { r: 'The little one went down without a fight. That helps.' },
  'even had tea while it was still hot': { r: 'Tea while it was still hot. Good.' },
  'paid the electric so thats off my mind': { r: 'Electric paid, one thing off your mind.' },
  'my sister took them for an hour': { r: 'An hour while your sister had them.', kind: 'people', gist: 'your sister' },
  'school forms again, so many forms': { r: 'School forms again. So many of them.' },
  'did the washing at midnight lol': { r: 'Washing at midnight. Long day.' },
  'kept adding up the bills in my head': { r: 'Bills adding up in your head. Hard to switch off from.' },
  'the big one had a meltdown about shoes': { r: 'A meltdown about shoes. Tiring.' },
  'school called about a trip we cant afford': { r: 'A school trip you can’t afford. That weighs.' },
  'too tired to even sit down properly': { r: 'Too tired even to sit down.' },
  'kids asleep early, had a minute': { r: 'Kids asleep early, a minute for you.' },
  'what if something happens to them': { r: 'That fear that something happens to them. It’s a heavy one at night.' },
  'it was the first thing in my head': { r: 'That works, the first thing in your head.' },
  'i can try another one later': { r: 'That one works, no need for another.' },
  'honestly a nice evening for once. kids went to bed early, husband was home so i didnt have to do everything, and i actually sat down with a tea and nobody needed anything. didnt even think about the bills, which is rare for me':
    { r: 'Kids down early, help at home, tea and no bills in your head.' },
  'small win today, sorted the school payment plan so that worry is gone for now. the little one slept straight through and i only woke up once. feel almost human, dont want to jinx it lol. going to bed early while its quiet':
    { r: 'School payment sorted, and the little one slept through.' },
  'the usual chaos. school run, work, dinner, homework, bath, then the washing. by the time i sit down its gone ten and i just want to lie in the dark. i do try the listening thing but half the time someone shouts for me in the middle':
    { r: 'School run to washing, and it’s gone ten before you sit.' },
  'not good not bad. worked all day, came home, cooked, the kids fought about the tablet. i keep thinking i should do something for myself but by the evening i just dont have anything left. is that normal':
    { r: 'Nothing left for yourself by the time the kids are down.' },
  'really bad night. the electric bill came and its almost double, and i lay there doing sums in my head till two. then the little one woke up crying and i was up with her. today i was so tired i snapped at everyone and now i feel guilty':
    { r: 'A doubled bill, sums till two, then up with the little one.' },
  'sorry for the rant but i cant cope with all of it today. money is tight, work wants me to do extra hours, the school keeps asking for things we cant pay for. my head just goes round and round and i cant switch it off at night':
    { r: 'Not a rant. Money, extra hours, school asks, all going round.' },
  'shes had a fever since last night so ive been up with her, keeping an eye on her temperature. doctor says its a virus and should pass. so tired i can barely see straight, sorry if i dont reply':
    { r: 'Up all night with her fever. No need to reply.', kind: 'event', gist: 'her fever' },
  'doing extra hours and then coming home to everything else. the kids barely see me this week and i feel bad about it. trying to keep going':
    { r: 'Extra hours, then everything at home.', kind: 'event', gist: 'the extra hours' },
  'kid has a fever, not tonight': { r: 'A fever at home. Not tonight, then.', kind: 'event', gist: 'the fever' },

  // ---- ken ----
  'The ducks were out on the water, which was nice to see.': { r: 'The ducks out on the water. A good thing to have seen.' },
  'She asked after my garden, so we talked about the roses.': { r: 'She asked after the garden, and you talked about the roses.', kind: 'people', gist: 'the roses' },
  'I made a proper lunch for once instead of toast.': { r: 'A proper lunch instead of toast. That’s looking after yourself.' },
  'The man at the bakery knew my name.': { r: 'The man at the bakery knowing your name. Small, and it matters.' },
  'I tidied the shed a little, then stopped.': { r: 'A little tidying in the shed, then stopping. That’s allowed.' },
  'The house is very quiet after six.': { r: 'The house going quiet after six. That’s a long stretch of evening.' },
  'I had the television on but was not really watching.': { r: 'The television on, but not really watching. Company, more than anything.' },
  'Is it normal to feel tired when I have done very little?': { r: 'Tired after a day of very little.' },
  'I found one of her cardigans in the wardrobe.': { r: 'Finding one of her cardigans in the wardrobe. That would stop anyone.' },
  'Nobody rang, which is not unusual, but still.': { r: 'Nobody rang. Not unusual, and it still lands.' },
  'I meant to go to the club but could not face it.': { r: 'You meant to go to the club and couldn’t face it today.' },
  'The evenings are the hardest part, I find.': { r: 'So the evenings are still the hardest. That makes sense.' },
  'Had a good walk by the river.': { r: 'A good walk by the river. Glad you got out.', kind: 'place', gist: 'the river walks' },
  'Listened to the radio for a while.': { r: 'A while with the radio. Good company.' },
  'A neighbour stopped by for tea.': { r: 'A neighbour in for tea. Company helps.', kind: 'people', gist: 'your neighbour' },
  'The weather was fine, I went out.': { r: 'Fine weather, and you went out in it.' },
  'The evenings are quiet. Too quiet.': { r: 'Quiet evenings. Too quiet.' },
  'Read the paper, that was it.': { r: 'Just the paper today. A quiet one.' },
  'Did not get out of the house.': { r: 'A day without getting out of the house. Those days happen.' },
  'A long day on my own.': { r: 'A long day on your own. That can wear on you.' },
  'Not one of the better days.': { r: 'Not one of the better days, then.' },
  'The empty chair, less so today.': { r: 'The empty chair, a little less today.' },
  'That I should have done more.': { r: 'That thought that you should have done more. It’s a hard one to put down.' },
  'I am not sure I have one.': { r: 'Not sure you have one yet. That’s fine.' },
  'I do not think that works for me.': { r: 'That doesn’t work for you. Fair enough.' },
  'Up in the small hours again.': { r: 'Up in the small hours again. That’s wearing.' },
  'I hope that is the sort of thing you meant.': { r: 'That is the sort of thing I meant.' },
  'It took me a moment to think of it.': { r: 'Worth the moment it took. That’s a good one.' },
  'My wife used to say something like that.': { r: 'Something your wife used to say. That makes it yours twice over.', kind: 'people', gist: 'what your wife used to say' },
  'I am not sure what to say.': { r: 'You don’t have to say anything.' },
  'My daughter is here this week.': { r: 'Your daughter’s here this week. That’s nice.', kind: 'event', gist: 'your daughter’s visit' },
  'We went to the coast today.': { r: 'A day at the coast. Sounds good.', kind: 'event', gist: 'the coast' },
  'It would have been our anniversary.': { r: 'It would have been your anniversary. A hard date.', kind: 'event', gist: 'the anniversary' },
  'Today is a difficult date for me.': { r: 'A difficult date today. No need to do anything with it.', kind: 'event', gist: 'the difficult date' },
  'Not a good day, I am afraid.': { r: 'Not a good day, then. Sorry.', kind: 'event', gist: 'the hard day' },
  'It was a better day than most. My daughter rang this morning and we talked for nearly an hour, about the grandchildren mostly. Afterwards I walked down to the river and sat on the bench we used to sit on. I felt sad for a moment, but mostly I felt glad.':
    { r: 'An hour on the phone with your daughter, then the bench by the river. Sad for a moment, mostly glad.', kind: 'people', gist: 'the bench by the river' },
  'I went to the market this morning and the woman at the flower stall asked how I was getting on. I told her honestly, and she said her husband passed two years ago. We talked for a while. It was good to speak to someone who understands.':
    { r: 'The woman at the flower stall, and talking honestly with someone who understands.', kind: 'people', gist: 'the woman at the flower stall' },
  'Much the same as most days. I got up, made breakfast, read the paper and pottered in the garden. The afternoon is the long part. I listen to the radio and think about what she would have said about the news. I am not unhappy exactly, just very aware of the quiet.':
    { r: 'The long afternoons, the radio, and wondering what she would have said. Very aware of the quiet.' },
  'Nothing much happened, if I am honest. I meant to clear out the spare room but only managed one drawer. I had soup for lunch and fell asleep in the chair. In the evening I listened to your recording and then went to bed a little earlier than usual.':
    { r: 'One drawer of the spare room, soup, a nap in the chair. A quiet day, and an earlier night.' },
  'A hard day. It would have been her birthday, and I did not know what to do with myself. I bought the flowers she liked and then did not know where to put them. The house felt very empty this evening. I did not sleep well and kept waking up thinking I heard her.':
    { r: 'Her birthday, the flowers she liked with nowhere to put them, and waking up thinking you heard her.' },
  'I could not get going today. I sat at the kitchen table for most of the morning and did not open the curtains until lunch. My son was meant to visit but he cancelled, which I understand, he is busy. Still, I had been looking forward to it more than I let on.':
    { r: 'Your son cancelling, after you’d been looking forward to it more than you let on.' },
  'She is bringing the two little ones. The house will be full of noise again and I had forgotten how much I missed that. I may not get round to listening every evening, but I wanted you to know it is a good week.':
    { r: 'The little ones coming, and the house full of noise again. A good week.', kind: 'event', gist: 'your daughter’s visit' },
  'It is a year since she went into hospital. My son is coming round later, which is good of him. I thought I was ready for it, but I am finding it harder than I expected.':
    { r: 'A year since she went into hospital, and harder than you expected.', kind: 'event', gist: 'the anniversary of the hospital' },
  'My daughter arrives today.': { r: 'Your daughter arriving today. Enjoy having her.', kind: 'event', gist: 'your daughter’s visit' },
  'Family visiting this week.': { r: 'Family with you this week. Enjoy it.', kind: 'event', gist: 'the family visit' },

  // ---- lina ----
  'ate before bed which helps i think': { r: 'Eating first seems to help you settle.', kind: 'hypothesis', gist: 'eating first' },
  'can i do it in the car before driving home': { r: 'In the car before driving home.' },
  'ask me after a day shift': { r: 'After a day shift, then. I’ll ask you then.' },
  'will i sleep before next shift': { r: 'Whether you’ll sleep before the next shift.' },
  'ok so actually slept six hours after nights. blinds down, phone in the other room, ate toast before bed. still groggy but better than last week. back on days on thursday so thats the next problem to sort out':
    { r: 'Six hours after nights. Blinds, phone out, toast first.', kind: 'hypothesis', gist: 'blinds down and the phone out' },
  'just the usual after a run of nights. got home at nine, couldnt settle, lay there with my eyes shut till about one, slept a bit, woke up at four in the afternoon feeling worse. no idea how other people do this for years':
    { r: 'Home at nine, eyes shut till one, up at four feeling worse.' },
  'awful shift. two crash calls and we were short staffed so i didnt sit down once. drove home in the daylight completely wired and then lay in bed with my heart going. got maybe three hours broken. in again tonight and i feel like a ghost':
    { r: 'Two crash calls, no sit-down, three broken hours, and back on shift.' },
  'was meant to be on days all week. my sleep was just getting sorted and now its all upside down again':
    { r: 'Days were meant to be this week. Upside down again.', kind: 'event', gist: 'the rota change' },
  'picked it up at work. feel rubbish and cant breathe through my nose so sleep is bad anyway':
    { r: 'A cold from work, and blocked up too.', kind: 'event', gist: 'the cold' },

  // ---- arjun ----
  'No phone after ten, which probably mattered.': { r: 'No phone after ten. Worth keeping an eye on that.', kind: 'hypothesis', gist: 'no phone after ten' },
  'Fell asleep somewhere in the second half.': { r: 'Asleep somewhere in the second half. That’s fine.' },
  'Woke before the alarm and felt fine.': { r: 'Up before the alarm and feeling fine.' },
  'Kept the room colder, might be it.': { r: 'The colder room. Worth keeping an eye on.', kind: 'hypothesis', gist: 'the colder room' },
  'Checked the time twice, then left it.': { r: 'Checked the time twice, then left it. That’s the skill.' },
  'Late coffee, so that probably did not help.': { r: 'Late coffee. Could be part of it.', kind: 'hypothesis', gist: 'the late coffee' },
  'Not sure the earlier bedtime makes a difference.': { r: 'The earlier bedtime, not clearly making a difference yet.' },
  'Pager went off at two, false alarm.': { r: 'A false alarm on the pager at two. That’s a rough way to be woken.' },
  'Lay there replaying the incident review.': { r: 'The incident review on replay. Hard to switch off from.' },
  'Got up at four and read emails, which was a mistake.': { r: 'Emails at four. You spotted that one yourself.' },
  'Woke at three, wide awake for an hour.': { r: 'Three o’clock, and an hour wide awake. That’s a long hour.' },
  'Slept through till six. First time in weeks.': { r: 'Through till six, first time in weeks.' },
  'Woke with the alarm for once.': { r: 'The alarm woke you, for once.' },
  'Woke at three, back asleep by half past.': { r: 'Awake at three, asleep again by half past.' },
  'Three am, wide awake, checked my phone.': { r: 'Three o’clock, wide awake, phone in hand.' },
  'Awake from three till half four.': { r: 'Awake from three till half four. That’s a long stretch.' },
  'Whether I’ll wake at three again.': { r: 'Waiting to see if three o’clock comes again.' },
  'Asleep by eleven, up at six.': { r: 'Asleep by eleven, up at six. That’s a solid night.' },
  'Not sure that is what you are after.': { r: 'That’s what I’m after.' },
  'Different time zone, awake at odd hours.': { r: 'Another time zone, awake at odd hours. Do it when you can.', kind: 'event', gist: 'the time difference' },
  'Flying out today, back next week.': { r: 'Flying out today, back next week. Safe travels.', kind: 'event', gist: 'the conference trip' },
  'On the road, different time zone.': { r: 'On the road, in another time zone. Do it when it fits.', kind: 'event', gist: 'the trip' },
  'Pager week, sleep will be patchy.': { r: 'A pager week, so sleep will be patchy. Fair enough.', kind: 'event', gist: 'the on-call week' },
  'Better night. In bed by eleven, read for twenty minutes, lights off. Woke once around four but fell back asleep within a few minutes, which normally does not happen. Alarm at seven and I actually felt rested. Going to try to repeat the same routine tonight and see if it holds.':
    { r: 'Bed by eleven, twenty minutes reading, back asleep fast at four. Worth repeating to see if it holds.', kind: 'hypothesis', gist: 'reading for twenty minutes' },
  'I moved the phone charger to the kitchen like I said I would, so no checking in the night. Fell asleep during the recording, slept through until six. First time in about three weeks I have not woken at three. Could be luck, but noting it.':
    { r: 'Charger in the kitchen, no checking, and through till six. Worth seeing if it holds.', kind: 'hypothesis', gist: 'the charger in the kitchen' },
  'Mixed night. Asleep around midnight, which is later than I wanted because of a late deploy. Woke at three as usual, but this time I did not look at the clock, just lay there and listened again. Not sure when I fell back asleep. Felt fine in the morning, nothing special.':
    { r: 'Awake at three again, but no clock this time. That’s the part that changed.' },
  'Average. I am trying to work out what actually changes my sleep. Last week the earlier bedtime seemed to help, this week not really. Coffee after two seems to matter more than I thought. Would be useful to know if the evening timing matters or not.':
    { r: 'Coffee after two mattering more than the earlier bedtime. A good thing to test.', kind: 'hypothesis', gist: 'coffee after two' },
  'Rough night. On call, and the pager went off at two for something that turned out to be nothing. After that I was wide awake, checking dashboards until half four. Slept maybe two hours total. Today I made two silly mistakes at work and I know it is because of the sleep.':
    { r: 'A pager false alarm at two, dashboards till half four, two hours of sleep.' },
  'Woke at three again and could not get back to sleep. Lay there thinking about the incident review tomorrow, then about whether I would wake up at three again, which is ridiculous. Got up at five and gave up. This pattern is really starting to wear me down.':
    { r: 'Three o’clock again, the incident review, then worrying about three o’clock itself. Wearing.' },
  'Eight hours time difference, so my sleep will be all over the place. I will still try the evening one at local time and see what happens.':
    { r: 'Eight hours’ difference. Local time it is, then.', kind: 'event', gist: 'the eight-hour difference' },
  'I usually sleep badly on call weeks even when nothing happens. Will keep doing it but expect worse nights.':
    { r: 'On-call weeks, then, even when nothing happens. The waiting does it.', kind: 'event', gist: 'the on-call week' },

  // ---- sofia ----
  'ok day. classes were calm, nobody shouting, i got my marking done at school for once and went home early. sat in the garden in silence for an hour. that is all i want really. quiet. slept fine':
    { r: 'Calm classes, marking done, an hour of garden silence.' },
  'normal day. six lessons, a duty, then a meeting that could have been an email. by the end i had no voice left and nothing left in me. came home, did not talk to anyone, went to bed. not bad. just tired of noise':
    { r: 'Six lessons, a duty, no voice left. Tired of noise.' },
  'bad day. year nine were impossible, one kid threw a chair, the head wants a report on it by tomorrow. then parents evening till eight. my ears are ringing and i still have forty books to mark. i just want everyone to stop talking':
    { r: 'A thrown chair, parents evening, forty books. Quiet now.' },
  'thirty to write by friday on top of teaching. no time for anything. will listen when i can':
    { r: 'Thirty reports by Friday. Listen when you can.', kind: 'event', gist: 'the reports' },
  'marking from bed anyway. sleeping a lot': { r: 'Marking from bed, sleeping a lot. Rest is fine.', kind: 'event', gist: 'the cold' },

  // ---- budi ----
  'closed the laptop at like midnight which is early for me': { r: 'Laptop closed by midnight. Early, for you.' },
  'ok maybe theres something to this': { r: 'Maybe something to it. We’ll see.' },
  'not sure its doing anything tbh': { r: 'Not sure it’s doing anything yet. Fair.' },
  'can i skip the talking part and just do the sound': { r: 'Just the sound, no talking part.' },
  'another no from a fund today': { r: 'Another no from a fund. That’s a hard one.' },
  'kinda feel like im wasting time here': { r: 'Feeling like this is wasted time. Fair to say.' },
  'idk if thats the right answer lol': { r: 'No right answer. That one works.' },
  'kinda made that up on the spot': { r: 'That still counts, even made up on the spot.' },
  'ok not gonna lie today was good. investor call went better than expected, they want a second meeting next week. went for a run after, didnt open my laptop till nine. slept like a normal person. weird feeling lol':
    { r: 'A second meeting, a run, laptop shut till nine. Slept like a normal person.' },
  'idk man same as always. calls all day, deck changes, cofounder and i argued about pricing again. i do the listening thing at night but im kinda sceptical it does much, my brain is still running through numbers when i lie down':
    { r: 'Pricing fights and numbers still running when you lie down.' },
  'honestly worst week in a while. lead investor pulled out, we have maybe four months of runway, i have to tell the team on monday. lay awake till three doing spreadsheets in my head. feel like everyone is looking at me to fix it and i dont know how':
    { r: 'The lead investor out, four months of runway, and telling the team Monday.' },
  'its all deck and numbers till friday. probably sleeping three hours a night till then lol. will try to do the thing but no promises':
    { r: 'Deck and numbers till Friday on three hours a night.', kind: 'event', gist: 'the investor deadline' },
  'different city every day. hotel wifi is trash and im running on airport coffee. sleep is whatever':
    { r: 'A different city a day on airport coffee.', kind: 'event', gist: 'the pitch trip' },
  'had the call an hour ago. not sure what happens to the company now. sorry if im not really here this week':
    { r: 'That call an hour ago, and the company up in the air. That’s a lot to sit with.', kind: 'event', gist: 'the deal' },

  // ---- grace ----
  'Had a shower and got dressed.': { r: 'A shower and dressed. That’s a real step.' },
  'Sat by the window for a bit.': { r: 'A while by the window. That’s something.' },
  'Answered a message from a friend.': { r: 'You answered your friend. That counts.' },
  'Stayed under the blanket most of the day.': { r: 'Under the blanket most of the day. Some days are like that.' },
  'Cried a bit, don’t know why.': { r: 'Crying a bit, without a reason. That happens.' },
  'It’s all I could think of.': { r: 'All you could think of is enough.' },
  'In bed most of the day.': { r: 'In bed most of the day. That’s okay to say.', kind: 'event', gist: 'the flu' },
  'A slightly better day. I managed to get up before ten and have a shower. Then I walked to the corner shop and back, which I haven’t done in a while. It doesn’t sound like much, but it felt like something. Tired now.':
    { r: 'Up before ten, a shower, the corner shop and back. It is something.' },
  'Not much to say. I slept a lot, which I know isn’t good. Watched something, can’t even say what. Ate toast. I keep meaning to call my sister back but I don’t have the energy to talk. Maybe tomorrow.':
    { r: 'Sleeping a lot, and calling your sister back can wait.', kind: 'people', gist: 'calling your sister' },
  'Bad day. I didn’t get out of bed until the afternoon and then just sat on the sofa. Everything feels heavy, like moving through water. I know I should do the things that help but I can’t make myself. Sorry, I don’t really know what else to say.':
    { r: 'Heavy, like moving through water. You said plenty.' },
  'Everything feels pointless today. Work emailed about coming back and I couldn’t even open it properly. I lay in bed most of the day feeling guilty for lying in bed. I listened to the recording because it was something to do. It was okay, I think.':
    { r: 'The work email unopened, and guilt about lying in bed.' },
  'I’ve mostly been in bed with a temperature. Everything aches. I’ll try to listen when I can but I’m not up to much.':
    { r: 'A temperature and everything aching. Rest up.', kind: 'event', gist: 'the flu' },
  'She’s been worried about me. I’m a bit nervous about having someone around all the time, but I think it will be good for me.':
    { r: 'Nervous about someone around all the time, and thinking it’ll be good.', kind: 'event', gist: 'your sister staying' },

  // ---- hana ----
  'We cooked dumplings in the shared kitchen :)': { r: 'Dumplings in the shared kitchen. That sounds like a good evening.' },
  'Mum showed me the dog on video!': { r: 'Seeing the dog on video with your mum. That sounds nice.' },
  'Someone saved me a seat in the lecture': { r: 'Someone saving you a seat in the lecture. That counts.' },
  'Felt like I belonged a little today': { r: 'Belonging a little today. That’s worth noticing.' },
  'The library is so quiet at night': { r: 'The library so quiet at night. Quiet can feel lonely.' },
  'Group chat was silent all day': { r: 'A silent group chat all day. That can sting.' },
  'Saw everyone’s photos from the weekend': { r: 'Everyone’s weekend photos. That stings.' },
  'Nobody sat with me at lunch': { r: 'Nobody sitting with you at lunch. That’s lonely.' },
  'It’s the middle of the night at home so I can’t call': { r: 'Middle of the night at home, so no call. That’s hard.' },
  'I keep asking myself if I made the wrong choice coming here': { r: 'Asking yourself whether coming here was the wrong choice. That’s a big question to carry.' },
  'Went out with the lab people': { r: 'Out with the lab people. Good.', kind: 'people', gist: 'the lab people' },
  'Is that the kind of thing you mean?': { r: 'It is.' },
  'It sounds a bit silly written down haha': { r: 'Not silly at all written down.' },
  'My friend back home says that': { r: 'Something your friend back home says. Nice to carry that.', kind: 'people', gist: 'your friend back home' },
  'Got some bad news from home': { r: 'Bad news from home. Sorry, that’s hard from so far away.', kind: 'event', gist: 'the news from home' },
  'Going out with classmates tonight :)': { r: 'Out with classmates tonight. Enjoy it.', kind: 'event', gist: 'the night out' },
  'Okay today was actually really nice! After the seminar a girl from my course asked if I wanted to get coffee, and we ended up talking for two hours about home and food and everything. I didn’t feel like the odd one out for once :) Going to bed happy':
    { r: 'Two hours of coffee with a girl from your course, and not the odd one out.', kind: 'people', gist: 'the girl from your course' },
  'Such a good evening. Called mum and dad and they put my little brother on, he’s grown so much. Then my flatmate knocked and we watched a film together. First time this term the flat felt like home a bit. Hope tomorrow is like this too':
    { r: 'Your brother on the call, then a film with your flatmate. The flat felt like home a bit.', kind: 'people', gist: 'your flatmate' },
  'Pretty normal day I guess. Lectures in the morning, library all afternoon, came home and cooked noodles again. Nobody really talked in the kitchen. Not sad exactly, just a bit quiet. I listened before bed and it was nice, I like the music part':
    { r: 'Lectures, library, noodles, and a quiet kitchen. Glad the music part works for you.' },
  'Nothing special happened. I keep thinking I should join a club but then I don’t go because I don’t know anyone. Is that silly? Anyway I studied, ate, scrolled too much, and now it’s late again. Trying to sleep earlier this week':
    { r: 'Wanting to join a club, and not going because you don’t know anyone yet.' },
  'Feeling really low tonight. Everyone in my group chat was posting from a party I wasn’t invited to, and I just sat in my room pretending I didn’t care. It’s the middle of the night at home so I can’t even call mum. I don’t know, sometimes I ask myself why I came here':
    { r: 'A party you weren’t invited to, your room, and no one at home awake to call.' },
  'Bad day honestly. I got a lower mark than I expected and there was nobody to tell. In the kitchen everyone was laughing about something and I just took my food back to my room. I know I should try harder to make friends but it’s so hard when you’re tired all the time':
    { r: 'A lower mark and nobody to tell, then eating in your room.' },
  'I’ve been in the library every day this week and I barely sleep. Everyone else seems so calm about it':
    { r: 'The library every day and barely sleeping, while everyone seems calm.', kind: 'event', gist: 'exam week' },
  'My grandma is in hospital. Mum says not to worry and to focus on my studies but it’s hard being so far away. I just want to be there':
    { r: 'Your grandma in hospital, and you so far away.', kind: 'event', gist: 'your grandma' },
  'I’m nervous but excited, it’s the first time anyone has asked me to something like this. Might be late tonight haha':
    { r: 'Nervous and excited, the first invitation like this.', kind: 'event', gist: 'the party' },
  // ---- B3 (J429): the "last time" answers as memories (natural.mjs FEEL_MEMORY) ----
  'sunday, couldnt stop replaying a meeting': { r: 'Sunday, replaying a meeting. That’s exactly the kind of night this is for.' },
  'last week, lay there rewriting an email in my head': { r: 'Rewriting an email in your head. That keeps you up.' },
  'tuesday, awake till two going over the launch': { r: 'Up till two going over the launch. That’s a long night.' },
  'most nights tbh, the laptop comes to bed with me': { r: 'The laptop coming to bed with you, most nights.' },
  'last night. kept checking slack at one': { r: 'Slack at one in the morning. That keeps you switched on.' },
  'yesterday, the review, round and round': { r: 'The review going round and round.' },
  'Last month, quarter close. Teeth clenched all day.': { r: 'Quarter close, teeth clenched all day.' },
  'Friday. Missed a target, jaw tight on the drive.': { r: 'A missed target and a tight jaw on the drive.' },
  'Monday, four calls back to back, jaw like iron.': { r: 'Calls back to back, jaw like iron.' },
  'Most afternoons around four, the inbox gets to me.': { r: 'Around four, the inbox getting to you.' },
  'Yesterday. Lost a client at five.': { r: 'A client lost at five. That’s a hard end to a day.' },
  'Today, actually. Still in it.': { r: 'Still in it today, then. Sorry.' },
  'the week the boiler broke, doing sums all night': { r: 'The boiler, and sums all night.' },
  'sunday, school trip money, couldnt sleep': { r: 'School trip money keeping you up.' },
  'last night, little one coughing and me doing bills in my head': { r: 'A coughing little one and bills in your head.' },
  'wednesday, the bank letter, heart racing': { r: 'The bank letter, heart racing.' },
  'yesterday, the school called and i panicked': { r: 'The school calling, and panic.' },
  'Her birthday last month. I did not know what to do with the day.': { r: 'Her birthday, and not knowing what to do with the day.' },
  'A Sunday in spring. The house felt very still.': { r: 'A spring Sunday with the house very still.' },
  'Most evenings after the news. The quiet gets in.': { r: 'After the news, when the quiet gets in.' },
  'Last Tuesday, sorting her letters. I had to stop.': { r: 'Sorting her letters, and having to stop.' },
  'Yesterday. I sat in the car outside the shop and could not go in.': { r: 'Sitting in the car outside the shop, unable to go in.' },
  'This week, all of it. The days run together.': { r: 'All of this week, the days running together.' },
  'after the last run of nights, wired till noon': { r: 'Wired till noon after nights.' },
  'last week, slept two hours then shift': { r: 'Two hours, then a shift.' },
  'yesterday after nights, lay there with my heart going': { r: 'Heart going after nights.' },
  'today. home at nine, still awake': { r: 'Home at nine, still awake.' },
  'last night shift, couldnt come down after': { r: 'Couldn’t come down after the shift.' },
  'Last Thursday. Awake at three thinking about a deploy.': { r: 'Three o’clock and a deploy on your mind.' },
  'Two weeks ago, three am, checking dashboards.': { r: 'Dashboards at three in the morning.' },
  'Most nights around three. Wide awake, mind on work.': { r: 'Wide awake around three, mind on work.' },
  'Monday. Woke at three, gave up at five.': { r: 'Awake at three, gave up at five.' },
  'Last night. Three am again, phone in hand.': { r: 'Three o’clock again, phone in hand.' },
  'This week, every night at three.': { r: 'Every night at three this week.' },
  'parents evening, ears ringing after': { r: 'Parents evening, ears ringing.' },
  'pitch day, heart going like crazy lol': { r: 'Pitch day, heart going.' },
  'last month, the round nearly fell over': { r: 'The round nearly falling over.' },
  'yesterday, investor call, couldnt sit still after': { r: 'The investor call, then not sitting still.' },
  'most nights tbh, numbers in my head': { r: 'Numbers in your head most nights.' },
  'last night, runway maths at three': { r: 'Runway maths at three.' },
  'A few weeks ago. I couldn’t get out of bed.': { r: 'A few weeks ago, not getting out of bed.' },
  'Last month, a whole weekend in the dark.': { r: 'A whole weekend in the dark.' },
  'Most mornings. It’s hard to start.': { r: 'Mornings, hard to start.' },
  'Sunday. Didn’t open the curtains.': { r: 'Curtains closed on Sunday.' },
  'My first week here, I cried in the library toilets': { r: 'Your first week, crying in the library toilets.' },
  'Last weekend, everyone went out and I stayed in': { r: 'Everyone out last weekend, and you staying in.' },
  'Sunday evening, nobody in the kitchen, felt so far from home': { r: 'An empty kitchen on Sunday and home feeling far away.' },
  'Most nights after the library, the walk home alone': { r: 'The walk home alone after the library.' },
  'Yesterday, saw the group photos and stayed in my room': { r: 'The group photos, and staying in your room.' },
  // ---- J435: every told life event (voices3.mjs EVENT_MSG) said back, so none is echoed in lower case or left bare ----
  'away for work till thursday': { r: 'Away for work till Thursday, then.' },
  'rough day, review went badly': { r: 'The review went badly. Sorry, that’s a rough day.' },
  'not in the mood today': { r: 'Not in the mood today. That’s fine.' },
  'Quarter end this week.': { r: 'Quarter end this week, then.' },
  'Busy week. Closing.': { r: 'A busy week of closing, then.' },
  'Away for a client.': { r: 'Away for a client, then.' },
  'Out of town till Friday.': { r: 'Out of town till Friday, then.' },
  'little one is sick, sorry': { r: 'Nothing to be sorry for. Hope the little one feels better soon.' },
  'taxes at work, crazy week': { r: 'Taxes at work, and a crazy week.' },
  'working late all week': { r: 'Working late all week, then.' },
  'on nights from today': { r: 'Nights from today, then.' },
  'rota flipped, nights again': { r: 'Nights again, then. The rota flipped.' },
  'off sick': { r: 'Off sick. Hope you feel better soon.' },
  'got a cold, in bed': { r: 'A cold, and in bed. Hope it passes quickly.' },
  'On call this week.': { r: 'On call this week, then.' },
  'report week': { r: 'Report week, then.' },
  'busy, reports': { r: 'Busy with reports, then.' },
  'sick today': { r: 'Sick today. Hope you feel better soon.' },
  'home with a cold': { r: 'Home with a cold. Hope it passes quickly.' },
  'crunch week, investor deadline': { r: 'Crunch week, with the investor deadline.' },
  'gonna be slammed till friday': { r: 'Slammed till Friday, then.' },
  'flying to the pitch tmrw': { r: 'Flying to the pitch tomorrow. Good luck with it.' },
  'on the road for pitches': { r: 'On the road for pitches, then.' },
  'deal just died': { r: 'The deal just died. That’s a blow.' },
  'bad news on the round': { r: 'Bad news on the round. That’s a hard one.' },
  'I’ve got the flu.': { r: 'The flu. Hope you feel better soon.' },
  'Not well, staying in bed.': { r: 'Not well, and staying in bed. Rest up.' },
  'My sister’s coming to stay.': { r: 'Your sister’s coming to stay. That sounds nice.' },
  'Visitor this weekend.': { r: 'A visitor this weekend. Enjoy it.' },
  'Exams start tomorrow :(': { r: 'Exams start tomorrow. That’s a lot to walk into.' },
  'Exam week, wish me luck': { r: 'Exam week. Good luck with it.' },
  'Really not okay today': { r: 'Not okay today. Sorry it’s like that.' },
  'Got invited to a party!': { r: 'Invited to a party. Enjoy it.' },
  // J440 (every seed of the 8th, N36): an answer that tells what is going on instead (ASIDE, voices3.mjs) gets a reaction to
  // that news as its word back, never their words quoted as if they had answered the question (“Going to a party tonight”.
  // That works.). Words only; no kind or gist, so no new memory fact.
  'launch is friday, cant think': { r: 'Launch on Friday, no wonder your head’s full.' },
  'deadline brain sorry': { r: 'No need to be sorry. Deadline weeks do that.' },
  'hotel bed is weird': { r: 'Strange beds are hard to settle in.' },
  'on a train rn': { r: 'On the train, fair enough.' },
  'review went badly': { r: 'Sorry the review went badly.' },
  'not my week': { r: 'Sorry it’s been that kind of week.' },
  'Quarter end. Busy.': { r: 'Quarter end, of course.' },
  'Closing the books.': { r: 'Books to close, understood.' },
  'At the airport.': { r: 'At the airport, fair enough.' },
  'Hotel. Long day.': { r: 'A long day, and a hotel at the end of it.' },
  'little one has a fever': { r: 'Sorry, a fever at home is hard.' },
  'up all night with her': { r: 'A whole night up with her. That’s exhausting.' },
  'tax stuff at work': { r: 'Tax work on top of everything, that’s a lot.' },
  'office till late': { r: 'Late at the office again. That’s a long day.' },
  'A hard day, the date.': { r: 'Sorry. That date is a hard one.' },
  'rota changed again': { r: 'Another rota change. That’s hard to plan around.' },
  'nights now apparently': { r: 'Back on nights. That’s a big switch.' },
  'got a cold': { r: 'Sorry you’ve got a cold.' },
  'sick, home': { r: 'Sorry you’re ill.' },
  'Conference all day.': { r: 'A whole day of conference, that’s draining.' },
  'On call, pager went off.': { r: 'Sorry, a pager night. That breaks up the evening.' },
  'Incident at work.': { r: 'An incident at work, that’s a lot to carry home.' },
  'reports due': { r: 'Report week, got it.' },
  'marking all night': { r: 'Marking all night. Tiring.' },
  'got the cold': { r: 'Sorry, a cold.' },
  'voice gone': { r: 'No voice, sorry.' },
  'deck due tmrw': { r: 'Deck due tomorrow, that’s a crunch.' },
  'investors breathing down my neck': { r: 'Investor pressure, that’s a lot.' },
  'airport wifi lol': { r: 'Airport wifi, fair enough.' },
  'jetlagged': { r: 'Jetlag scrambles everything.' },
  'deal fell through': { r: 'Sorry the deal fell through.' },
  'bad day, lost the lead': { r: 'Losing the lead stings. Sorry.' },
  'I have the flu.': { r: 'Sorry you have the flu.' },
  'My sister is staying.': { r: 'Nice, your sister is staying.' },
  'Had company today.': { r: 'Company today, that’s nice.' },
  'Exams this week, so stressed': { r: 'Exam week, no wonder you’re stressed.' },
  'Studying all night': { r: 'A whole night of studying, that’s tiring.' },
  'Bad news from home today': { r: 'Sorry about the news from home.' },
  'Grandma is unwell': { r: 'Sorry your grandma is unwell.' },
  'Going to a party tonight!': { r: 'A party tonight, nice.' },
  'Classmates invited me out': { r: 'Out with classmates, that’s good.' },
}
