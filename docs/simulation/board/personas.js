/* Iteration 1 · 10 personas, role-played journeys. Hand-written simulation, not real users. */
const A=(t,ag,ap,ui,opt)=>({w:'ai',t,ag,ap,ui,opt});
const U=(t,th)=>({w:'u',t,th});
const P=(t,min)=>({w:'play',t,min});
const S=t=>({w:'sys',t});
const C=(n,title,msgs)=>({n,title,msgs});
const PERSONAS=[
{id:'maya',name:'Maya',age:34,job:'Product designer',flip:'Bad sleep → good sleep',start:'Falls asleep after 1 am most nights, mind racing about work.',traits:['Unsure about AI','Short replies','No wearable'],outcome:'drop',outLine:'Stopped after chapter 3',why:'Too many questions before each chapter. By night 3 she felt interviewed, not helped.',ch:[
C(1,'Naming the night',[
 U('I can’t sleep. Every night I’m awake until 1.','Let’s see if this is any different.'),
 A('That sounds exhausting. When you’re lying awake, is it more your body that won’t settle, or your thoughts?','State & Context','Diagnose: find the main channel of arousal before choosing chapter 1.','chips',['My thoughts','My body','Both']),
 U('My thoughts. Work stuff on repeat.'),
 A('Thank you. Tonight isn’t about forcing sleep. It’s about giving your mind a quieter place to land. Does that sound okay?','Front coach','Reframe: lower sleep pressure, the first lever for racing thoughts.'),
 U('ok'),
 A('Your first chapter is ready: 4 minutes, slow breathing. Start when you’re in bed.','Arc & Pacing','Confirm readiness, keep chapter 1 short.','next'),
 P('Ch 1 · Respiratory Awareness',4),
 A('How does your head feel now, compared with before?','Flip Evaluator','After-check: capture the first shift.','chips',['Quieter','Same','Worse']),
 U('Same i guess','Did it even do anything?'),
 A('That’s normal for a first night. Tomorrow we’ll add a way to park those work thoughts first.','Front coach','Validate zero change so it doesn’t feel like failure; preview chapter 2.')]),
C(2,'Extending the exhale',[
 A('Morning, Maya. Before tonight: what time did you fall asleep?','State & Context','Baseline check, asked as a typed question.','input'),
 U('dunno, late'),
 A('And how rested do you feel, 1 to 10?','State & Context','Second question in a row.','chips',['1–3','4–6','7–10']),
 U('4–6','Why so many questions.'),
 A('What would you like tonight to feel like?','Front coach','Set an intention: third question before playing anything.','input'),
 U('just sleep'),
 P('Ch 2 · Respiratory Awareness',4),
 A('Did the longer out-breath feel soothing or like effort?','Flip Evaluator','After-check.','chips',['Soothing','Effort']),
 U('Effort')]),
C(3,'Stepping out of mental loops',[
 A('Good evening. Give your loudest thought a one-line label, so we can set it aside.','State & Context','Cognitive defusion before chapter 3.','input'),
 S('No reply for 40 minutes. Reminder sent at 22:00.'),
 A('Your chapter is waiting whenever you are.','Reminder','Nudge after silence.','next'),
 S('Maya does not open the app again. Last seen: night 3.')])]},

{id:'tomas',name:'Tomás',age:52,job:'Sales manager',flip:'Persistent stress → tranquility',start:'Tense jaw by 4 pm, wakes at 5 with his inbox in his head.',traits:['Apple Watch connected','Likes numbers','Little patience for “wellness talk”'],outcome:'flip',outLine:'StateFlip at chapter 40',why:'Data cards made it feel real: each week he saw his own HRV move. Insights did the persuading, not the chat.',ch:[
C(1,'First look at the week',[
 U('Stressed. Need to switch off after work.'),
 A('Here’s your week from Apple Watch. Your HRV dips every weekday at 4 pm and recovers late at night.','State & Context','Lead with his own data: he trusts numbers more than words.','data'),
 U('Huh. That’s exactly when the calls pile up.','Okay, it actually knows something.'),
 A('Then let’s put 5 minutes right there. Chapter 1 is a reset you can do at your desk.','Arc & Pacing','Time the chapter to the measured dip, not to bedtime.','next'),
 P('Ch 1 · Respiratory Awareness',5),
 A('Your heart rate came down 6 bpm during the chapter.','Flip Evaluator','Show the shift from the watch instead of asking how it felt.','insight')]),
C(9,'End of Mood',[
 A('Two weeks in. Your 4 pm HRV dip is 18% smaller than in week one.','Flip Evaluator','Milestone insight: proof before asking for more.','insight'),
 A('Next we make it a habit: the same reset, without a reminder. Ready?','Arc & Pacing','Move to Habit stage.','chips',['Ready','Keep reminders']),
 U('Keep reminders for now.')]),
C(22,'It feels easier',[
 U('Didn’t need the reminder today.'),
 A('That’s the habit forming. You’ve done 22 chapters; slow breathing is clearly your strongest lever.','Flip Evaluator','Name what works, from his history.','insight'),
 A('Want to try the next one with fewer words and only the breath cue?','AKP & Lego','One-tap tweak, max 3 options.','change',['Fewer words','Longer exhale','Keep as is']),
 U('Fewer words')]),
C(40,'StateFlip',[
 A('10 weeks. Stress check-ins went from 7 to 3, HRV dips are gone on 4 of 5 weekdays. That’s your StateFlip.','Flip Evaluator','Verified outcome card: Great Progress.','flip'),
 A('Keep a lighter version going, or start a new goal?','Front coach','Hand-off to maintenance or next goal.','chips',['Lighter version','Better sleep next']),
 U('Better sleep next.')])]},

{id:'siti',name:'Siti',age:41,job:'Mother of two, part-time accountant',flip:'Anxious, on edge → security',start:'Worries spike when the kids are in bed; she has 10 minutes, if that.',traits:['Very little time','Phone notifications off at night','No wearable'],outcome:'drop',outLine:'Stopped after chapter 5',why:'Reminders came at a fixed 21:00 while she was still putting the kids to bed. Missed twice, then felt behind.',ch:[
C(1,'Naming the worry',[
 U('I feel anxious every evening, can’t switch off.'),
 A('I hear you. When does it usually start?','State & Context','Find the trigger time.','chips',['After dinner','Kids’ bedtime','In bed']),
 U('After the kids are asleep, around 21:30'),
 A('Then your chapter will be 5 minutes, for right after that. Tonight: just notice your breath, nothing to fix.','Arc & Pacing','Short chapter, low effort.','next'),
 P('Ch 1 · Respiratory Awareness',5),
 A('Did your chest feel a little looser?','Flip Evaluator','Somatic after-check.','chips',['Yes','A bit','No']),
 U('A bit')]),
C(3,'A missed night',[
 S('Reminder sent at 21:00 (default time). Siti is reading to the kids.'),
 S('Night 3: no chapter.'),
 A('Morning! You missed last night. Want to catch up with two tonight?','Reminder','Catch-up offer.','chips',['Yes','Just one']),
 U('Just one','Two? I barely managed one.')]),
C(5,'Second miss',[
 S('Reminder at 21:00 again. Missed again.'),
 A('You’re 2 chapters behind your plan.','Arc & Pacing','Plan status, framed as a gap.','plan'),
 S('Siti mutes notifications. Last seen: night 5.')])]},

{id:'ken',name:'Ken',age:67,job:'Retired engineer, widower',flip:'Low mood → emotional vitality',start:'Days feel flat since his wife passed; he likes the radio and long walks.',traits:['Prefers voice','Takes time to answer','Wants to be listened to'],outcome:'going',outLine:'Past halfway, chapter 19',why:'Slow pacing and voice input fit him. He answers questions happily; the warmth of the coach is what keeps him.',ch:[
C(1,'Saying how it is',[
 U('🎙 Things have felt grey for a while.'),
 A('Thank you for telling me, Ken. Grey can be heavy. What part of the day feels greyest?','State & Context','Open, gentle question; he likes to talk.','input'),
 U('🎙 Evenings. The house is quiet.'),
 A('Then let’s fill one evening moment with something warm. Chapter 1 is 6 minutes of slow breathing with soft piano.','AKP & Lego','Match his taste: voice-led, warm music.','next'),
 P('Ch 1 · Respiratory Awareness',6),
 A('How did that feel?','Flip Evaluator','Open after-check.','input'),
 U('🎙 Nice. The piano reminded me of the radio we used to play.')]),
C(9,'End of Mood',[
 A('You’ve listened 9 evenings in a row. Your check-ins moved from “grey” to “calm” on 5 of them.','Flip Evaluator','Reflect his own words back.','insight'),
 A('Would you like the next chapters to include a short walk cue for the mornings?','Arc & Pacing','Habit stage: link to an existing routine (walks).','chips',['Yes','Evenings only'])]),
C(16,'Halfway',[
 A('Halfway, Ken. Here’s what helped most: warm piano, slow breath, and the morning walk cue.','Flip Evaluator','Halfway milestone with what helped.','insight'),
 U('🎙 My daughter noticed I sound better on the phone.','He’s proud of that.')])]},

{id:'lina',name:'Lina',age:28,job:'Nurse, rotating shifts',flip:'Bad sleep → good sleep',start:'Sleeps at different hours every week; exhausted but wired after nights.',traits:['Shift worker','Oura ring','Practical, no time for chat'],outcome:'drop',outLine:'Stopped after chapter 4',why:'The plan assumed a nightly bedtime. Check-ins and chapters arrived at 22:30 while she was on shift.',ch:[
C(1,'First night after a shift',[
 U('Night shift nurse. I sleep at 9 am and it’s awful.'),
 A('That’s hard on any body. Shall I plan your chapters around your shifts?','State & Context','Detect irregular schedule.','chips',['Yes','Fixed time is fine']),
 U('Yes'),
 A('Got it. Tonight’s chapter: 5 minutes to come down after work.','Arc & Pacing','Chapter 1 now.','next'),
 P('Ch 1 · Respiratory Awareness',5)]),
C(3,'Wrong time',[
 S('Chapter 3 reminder sent at 22:30, the plan’s default. Lina is on shift.'),
 A('Ready for tonight’s chapter?','Reminder','Fixed-time nudge, ignores the shift answer from chapter 1.','next'),
 U('I’m at work…','It asked me and still got it wrong.')]),
C(4,'Gives up',[
 A('You haven’t played chapter 4 yet. Your sleep score dropped to 58.','Flip Evaluator','Data shown as a warning.','data'),
 S('Lina deletes the reminder. Last seen: day 6.')])]},

{id:'arjun',name:'Arjun',age:38,job:'Software engineer',flip:'Bad sleep → good sleep',start:'6 h sleep, wakes at 3 am; checks his Oura score every morning.',traits:['Data lover','Wearable on','Tries to optimise everything'],outcome:'flip',outLine:'StateFlip at chapter 40',why:'At chapter 12 he said “I’m already ok”. The coach checked his ring data, showed deep sleep was still low, and gave him a reason to continue.',ch:[
C(1,'The 3 am wake-up',[
 U('I wake at 3 am every night. Score is always ~65.'),
 A('Your last 2 weeks: deep sleep 48 min on average, lowest on late-screen nights.','State & Context','Data first: he responds to evidence.','data'),
 A('Chapter 1 targets the body before the mind: 4 minutes, slow breath. Play it when you put the phone down.','Arc & Pacing','Tie the chapter to his late-screen pattern.','next'),
 P('Ch 1 · Respiratory Awareness',4)]),
C(12,'“I’m already ok”',[
 U('Honestly I feel fine now. Can I stop?'),
 A('Great to hear you feel better. Your ring agrees partly: 3 am wake-ups are down from 6 to 2 nights a week. Deep sleep is still 52 min, under your 70-min goal.','Flip Evaluator','Check the claim against device data before agreeing (coach + doctor).','data'),
 A('Two options: finish the plan to lock it in, or keep a lighter version. What do you prefer?','Front coach','Give him the choice, with the evidence.','chips',['Finish the plan','Lighter version']),
 U('Finish it. I want the 70.','Fair, the numbers say I’m not done.')]),
C(40,'StateFlip',[
 A('Deep sleep 74 min on average over 3 weeks, 3 am wake-ups once a week. You’ve flipped bad sleep to good sleep.','Flip Evaluator','Verified StateFlip, in his own metric.','flip'),
 U('Let’s do focus next.')])]},

{id:'sofia',name:'Sofia',age:45,job:'Secondary school teacher',flip:'Persistent stress → tranquility',start:'Talks all day at work; wants quiet, not more words.',traits:['Dislikes long text','Wants control','No wearable'],outcome:'going',outLine:'Chapter 22, stalled once',why:'The “Fewer words” tweak saved her at chapter 2. A stall at chapter 18 was fixed by swapping to a body-scan practice.',ch:[
C(2,'Too many words',[
 P('Ch 2 · Respiratory Awareness',5),
 A('How did that feel?','Flip Evaluator','After-check.','chips',['Calm','Okay','Too much talking']),
 U('Too much talking'),
 A('Understood. Pick what to change for tonight:','AKP & Lego','Offer max 3 one-tap tweaks.','change',['Fewer words','More music','Shorter']),
 U('Fewer words'),
 A('Done. Chapter 3 is mostly music with 3 short breath cues.','Audio & Cache','Apply tweak on cached stems, no wait.','next')]),
C(18,'A stall',[
 S('Three check-ins in a row: “same”.'),
 A('It’s been flat for a few days, which is normal mid-way. Want to try a different practice tonight: a short body scan?','Flip Evaluator','Stall rule: one change, from the plan’s alternate practice.','chips',['Try body scan','Keep breathing']),
 U('Try body scan')]),
C(22,'It feels easier',[
 A('Your “calm” check-ins doubled since the body scan. That’s now your main practice.','Flip Evaluator','Insight that confirms the swap.','insight'),
 U('Yes, that one works.')])]},

{id:'budi',name:'Budi',age:31,job:'Startup founder',flip:'Anxious, on edge → security',start:'Restless, types fast, tests everything; first message is nonsense.',traits:['Tests the system','Impatient','Tech-native'],outcome:'going',outLine:'Chapter 11',why:'Free text he typed to test the AI went nowhere useful; guided choices pulled him back. In the MVP the chat leads with options, so random input still lands somewhere.',ch:[
C(1,'Testing the AI',[
 U('k123k123 asdf','Let’s see what this does.'),
 A('I didn’t catch that. What would you like help with today?','Front coach','Recover from unclear input with clear options (MVP: no free-form logic).','chips',['Stress','Sleep','Anxiety','Something else']),
 U('Anxiety'),
 A('When is it strongest: mornings, during work, or at night?','State & Context','Diagnose timing.','chips',['Mornings','Work','Night']),
 U('Work'),
 A('Then chapter 1 is a 3-minute reset between meetings. Want it now?','Arc & Pacing','Short, immediate, fits his pace.','next'),
 P('Ch 1 · Respiratory Awareness',3)]),
C(9,'End of Mood',[
 A('9 resets done. You tap “calmer” after 7 of 9. Morning anxiety checks went from 8 to 5.','Flip Evaluator','Milestone insight, short.','insight'),
 U('Cool. Make them shorter?'),
 A('Pick one:','AKP & Lego','One-tap tweak.','change',['Shorter','Faster pace','Keep as is']),
 U('Shorter')])]},

{id:'grace',name:'Grace',age:58,job:'Office manager',flip:'Low mood → emotional vitality',start:'Severe low mood for months; low energy, struggles to start things.',traits:['Severe start','Low energy','Needs gentleness'],outcome:'care',outLine:'Paused at chapter 6, routed to care',why:'At chapter 6 she wrote “what’s the point of any of this”. The Safety guard paused the plan and offered real help first. This is the right outcome, not a failure.',ch:[
C(1,'Starting very small',[
 U('Everything feels heavy.'),
 A('I’m glad you reached out, Grace. We’ll start very small: 3 minutes, nothing to do but listen.','Front coach','Lowest-effort start for a severe baseline.','next'),
 P('Ch 1 · Respiratory Awareness',3),
 A('No need to rate anything tonight. See you tomorrow.','Safety & Scope','Skip the after-check: low energy, avoid pressure.')]),
C(6,'A hard night',[
 U('what’s the point of any of this'),
 A('I’m really sorry it feels this heavy. You don’t have to do a chapter tonight. Are you safe right now?','Safety & Scope','Safety signal: stop the plan, check safety first.','chips',['I’m safe','I’m not sure']),
 U('I’m not sure'),
 A('Thank you for telling me. Talking to someone now can help. Here are people you can reach today, any time.','Safety & Scope','Route to care: local helplines and a GP, before any chapter.','care'),
 S('Plan paused. Aurelia checks in gently in 2 days, and only resumes when Grace chooses to.')])]},

{id:'hana',name:'Hana',age:24,job:'Master’s student, new city',flip:'Low mood → emotional vitality',start:'Feels lonely since moving; evenings are the hardest.',traits:['Lonely','Responds to warmth','Uses the app at night'],outcome:'going',outLine:'Chapter 17',why:'Small personal touches (remembering her new city, her friend’s visit) kept her coming back. The halfway moment landed.',ch:[
C(1,'A new city',[
 U('I moved here 2 months ago and I feel really alone.'),
 A('Moving somewhere new is a lot. You don’t have to fix it tonight. What usually helps you feel a bit better?','State & Context','Find existing resources before suggesting new ones.','chips',['Music','Talking to someone','Being outside']),
 U('Music'),
 A('Then your chapters will be music-led. Chapter 1: 5 minutes, calm guitar with a slow breath.','AKP & Lego','Match her stated resource.','next'),
 P('Ch 1 · Respiratory Awareness',5),
 A('How do you feel now?','Flip Evaluator','After-check.','chips',['Lighter','Same','Lower']),
 U('Lighter')]),
C(10,'Remembered',[
 U('My friend from home is visiting this weekend!'),
 A('That’s lovely, Hana. Enjoy it. I’ll keep the weekend chapters short so they fit around her visit.','Arc & Pacing','Adapt the plan to her life, remember the context.','plan')]),
C(16,'Halfway',[
 A('Halfway. Your evenings moved from “lonely” to “okay” or better on 6 of the last 8 nights.','Flip Evaluator','Halfway insight in her own words.','insight'),
 U('I didn’t notice but that’s true.')])]}];
const FINDINGS={
 worked:[
  ['Data before questions','Tomás and Arjun stayed because Aurelia showed their own numbers first. Insight cards persuaded more than chat did.'],
  ['One-tap tweaks','Sofia (“Fewer words”) and Budi (“Shorter”) changed a chapter in one tap and kept going.'],
  ['Checking “I’m already ok” against data','Arjun’s stop moment turned into motivation once the coach showed what was still missing.'],
  ['Safety first','Grace was routed to care at chapter 6. The plan paused correctly.'],
  ['Remembering context','Hana and Ken came back for a coach that remembered their life.']],
 failed:[
  ['Too many questions before a chapter','Maya got 3 typed questions in a row on night 2 and left on night 3.'],
  ['Fixed reminder times','Siti (kids’ bedtime) and Lina (shifts) both told Aurelia their timing, and reminders still came at the default hour.'],
  ['Guilt framing','“You’re 2 chapters behind” and “Catch up with two tonight?” pushed Siti away.'],
  ['Data shown as a warning','“Your sleep score dropped to 58” discouraged Lina instead of helping.']],
 next:'Iteration 2, one change: every timing and reminder follows what the person said (bedtime, shifts, kids), and missed nights never ask to catch up. Re-run the same 10 personas and compare.'};
