# Design v15: guided journeys (notes and research)

v15 = v14 + guided journeys. Staging only (`RELEASES.uiV15`); v1 to v14 unchanged.
Code in `src/v15/`; previews in `public/versions/v15/`.

## 1. The feedback

The business owner, testing the app: **"I feel having hard time to kickstart the journey
towards StateFlips.. No real guidance, milestone insights.. proactive coachings that
inspires me."** In an earlier, partly cut message: keep logs short, "system language",
track screens, time on them and features used, "assisted featuring conversions", and
"set up milestones user needs to reach.. as to MVP product validation".

Three problems, in his order:

1. **Starting.** Nothing tells a new person what a StateFlip is, which one to start, or
   what it will ask of them. v14 opens on a composer and a list of suggestions: a person
   who does not already know what to type has no first step.
2. **Knowing you are getting somewhere.** A StateFlip is 42 chapters on the plan model
   (`flipChapterPlan`, X at chapter 9, Y at 22, Z at 42). Nothing between chapter 1 and
   chapter 42 says "you got somewhere". The line on Progress is example data.
3. **Being spoken to.** Aurelia speaks first only about wearable readings (proactive chat,
   v8). It never speaks about the journey: the missed night, tonight's chapter, the good
   week, the week that stalls.

Plus one for us: **we cannot tell whether any of this works.** Click insights record taps,
not progress. The MVP gates (activation, back after a week, feels better) cannot be read
from the app.

## 2. Who, what job, which moment

**Who.** A signed-in adult who came for one thing (most often sleep), has little time in
the evening, has tried a meditation app before and stopped. Low patience for setup, high
sensitivity to guilt ("you broke your streak") and to being sold to.

**The jobs (JTBD).**
- *When I open the app for the first time, help me pick one thing and start tonight, so I
  do not have to work out what this app is first.*
- *When I have done a few nights, show me I am getting somewhere, in my own words, so I
  keep going.*
- *When I slip or it stops helping, tell me what to change without making me feel bad.*

**The moments.** First entry (Create, signed in, nothing started). Evening, before the
chapter. The morning after a missed night. The third good night in a row. The week the
check-ins stop rising. Each moment gets exactly one thing from Aurelia.

## 3. Principles used

- **One next step, always** (Hick's law; Fogg's behaviour model: motivation, ability,
  prompt). Every v15 surface ends in one primary action. The kickstart is two taps and a
  Begin; the coach card is one line and one button.
- **Small ask, clear cost** (goal-gradient effect, implementation intentions). The
  recommendation says what it takes in the person's own minutes: "about 10 minutes a
  night, about 7 weeks", computed from the plan (42 chapters, the standard pace of six a
  week), never typed.
- **Milestones as a calm path, not a game** (self-determination theory: competence
  without controlling rewards). No points, no badges, no streak counter that can break.
  Five named places on one road; a reached one gets a short, warm moment, then the road
  again. A missed night never removes a milestone.
- **Insight from their own data, labelled honestly** (explainable AI: conclusion, then
  evidence). Each milestone moment carries one sentence built from the person's check-ins
  ("Your evenings went from Unpleasant to Pleasant over these nights"). When the
  check-ins are example data, the sentence says Example.
- **Proactive, never pushy** (calm technology). Aurelia reaches out only inside the app
  (a card at the top of Create and Progress, the first message in the chat). No
  notifications are added. Four moments, one at a time, highest need first: a missed
  night (no guilt, no catching up), a stall (one adjustment from the plan's own
  alternates), a quiet celebration after three nights in a row, and "why tonight matters"
  before tonight's chapter.
- **Measure what we claim** (the business owner's "system language"). Short structured
  events (`ms.reached flip=sleep m=2`), screen time, features used, and two funnels:
  kickstart to first chapter, and coach card shown → tapped → chapter played ("assisted
  feature conversions"). Labels and ids only, never text the person typed.

## 4. The flows

**Kickstart (first entry, and on Create until a journey has started).**
Create opens with one card: "Start your first StateFlip", one line ("Two questions, then
tonight's first chapter"), Start. It opens `/start`, full screen, no tab bar:

1. *What would you most like to change?* Four plain choices, each a StateFlip with a
   plan: Sleep better (bad sleep → good sleep), Feel less stressed, Worry less, More
   energy. "Something else" opens the chat, where the brief is matched by meaning
   (`matchBrief`) and the safety screen applies.
2. *How much time do you have most evenings?* 5, 10 or 15 minutes.
3. *Your first StateFlip.* "From bad sleep to good sleep." Why (their answer in one
   line), what it takes (minutes a night, weeks, from the plan), the five milestones as
   a preview, and one button: **Begin chapter 1**. "Choose another" goes back.

Begin starts the journey (the same `aurelia.journey` record the player's check-in writes
to), stores the StateFlip, and plays chapter 1. Nothing else asks for anything.

**Journey and milestones (Progress, and one line on Create).**
Progress leads with the coach card, then the StateFlip as a calm path of five
milestones: First calm night (chapter 1), Three nights in a row, It feels easier (the
plan's first step, "winds down before bed", chapter 9), Halfway (the habit step, chapter
22), Flipped (chapter 42). Reached ones carry a check and their insight; the next one
says what it takes ("2 more nights"). Create shows the next milestone in one line under
the coach card.

**A milestone moment.** The first time Create or Progress opens after a milestone is
reached: a sheet with the name, what changed, one insight from the check-ins, what is
next, and Keep going. Shown once per milestone.

**Coach moments.** Chosen by `pickCoachMoment` (pure, tested), in this order:
1. *Missed a night or more:* "Welcome back. No catching up needed: tonight picks up
   where you left off." Play tonight.
2. *Stalled* (four or more check-ins, the last four not rising and not high): "It has
   felt the same for a few nights. Want to try X instead of Y for three nights?" from
   the plan's own alternate leads (`planLead`). Opens a chat with that request.
3. *Three nights in a row, played today:* "Three nights in a row. This is how a habit
   starts." No button needed beyond See your path.
4. *Before tonight's chapter:* "Why tonight matters: chapter N builds on …" Play.
With nothing started, the card is the kickstart.

**The chat opener.** Opened from the coach card (`from=coach`) or fresh with a journey
running, Aurelia's first message is the same moment in chat form, with its action as a
button and two quick replies.

## 5. Instrumentation (system language)

`src/v15/events.ts` defines every event and formats it as one short line:

| Event | Example | When |
| --- | --- | --- |
| `scr.time` | `scr.time p=/wellness s=34` | leaving a screen |
| `feat.use` | `feat.use f=ask.dock m=progress` | a feature used |
| `kick.step` | `kick.step s=goal v=sleep` | each kickstart step |
| `kick.begin` | `kick.begin flip=sleep min=10` | Begin |
| `coach.shown` / `coach.tap` | `coach.tap c=missed` | the coach card |
| `ch.play` | `ch.play n=3 src=coach` | a chapter started from a v15 surface |
| `ms.reached` / `ms.seen` | `ms.reached flip=sleep m=2` | a milestone |

They ride on click insights (`/api/clicks`, a new `event` type with an `ev` line), so the
per-deployment scoping, the local fallback and the CSV export are the same. Values are
ids, numbers and the names of choices, never a field's text.

`/__demo/insights` gains a **Guided journeys (v15)** section: the kickstart funnel
(opened → goal → time → Begin → chapter 1), the milestone funnel (m1 to m5, the share of
people who began), the assisted conversions (coach shown → tapped → chapter played, per
moment) and median time on each menu.

## 6. Goals, baselines, "done when"

The milestones map to the product goals tree (`productGoals.ts`, `JOURNEY_MILESTONE_GOALS`;
targets are read from there, never typed):

| Milestone / funnel step | Goal | Baseline | Done when |
| --- | --- | --- | --- |
| Begin → chapter 1 played | `activation` | the buyer agents' activation on the live design | the kickstart funnel's Begin → chapter 1 meets the activation target with real people |
| First calm night (m1) | `completion` | none measured | m1 / Begin meets the completion target |
| Three nights in a row (m2) | `d7` | none measured | people with m2 return on days 7 to 13 at the d7 target |
| It feels easier (m3) | `felt` | example check-ins only | m3 reached with own check-ins by the share the felt target names |
| Halfway, Flipped (m4, m5) | `stateflip` | the plan model's chance | the share reaching m5 among those who began meets the stateflip stage 1 target |
| Coach shown → tapped → played | `chapters-week` | none measured | assisted plays lift chapters a week to the target |

**Simulated scoring.** The Dashboard's buyer agents walk a new design 15: the live
design's steps (v15 descends from v8, not from v10 and v11, so v10's three-question
onboarding and v11's offers are not credited) plus the v15 offers (`V15_OFFERS` in
`buyerSim.ts`). Every effect size is ours, assumed and labelled; nothing is measured.
The Dashboard's "Scores by design" table shows v15 beside v11 and the live design.

## 7. What was not done

- No notifications or emails: the coach speaks only inside the app.
- No new chapter audio: chapter 1 plays the StateFlip's stand-in recording, as v10 does.
- No server-side journey: the journey stays in this browser until accounts exist.
- Not tested with real people.
