# Natural conversation: worked examples

Companion to `SKILL.md` §7. Iteration 4th, seed `iter1`, as the phone showed it before the fix, and the same events
rewritten to the standard. The "after" versions keep every outcome: the same answers and non-answers, the same play
time, the same chip values, the same cards and the same referral text. Only words, splitting and timing change.
Source: `reference/research.md` §10. All people are fictional personas; all data is simulated.

---

## 1 · Maya, chapter 1 (the screenshot spot), Day 1-3

**Before**

```
Day 1 · Mon
Aurelia · 21:10  Hi Maya. Here's the plan I made for you.
                 [plan card · From bad sleep to good sleep]
                 Think of the last time you had a bad night: what was it like? No scores, just your words.
Day 2 · Tue
(Reminder 21:00 · Your chapter is waiting whenever you are.)
(Played Sleep Optimization · 3 min · 23:16)
Aurelia · 23:20  Quick check, no effort: how are your shoulders, jaw and mind now? Tap a face for before and now.
Day 3 · Wed
You · 07:46      😕 → 😐
Aurelia · 07:47  One thing from your data:
                 [insight · Open tasks, busy nights]
                 A quieter mind is easier to settle into your body. That's next.
```

**After**

```
Day 1 · Mon
Aurelia · 21:10  Hi Maya. You said work follows you into bed and it's often past one before you're out.
                 Here's a plan for that.                       [plan card · From bad sleep to good sleep]
                 Nothing to do tonight. If you feel like saying: what does a bad night usually look like?
                 (no reply: same roll)
Day 2 · Tue
(Reminder 21:00 · 3 minutes, whenever. Lights can stay off.)
(Played Sleep Optimization · 3 min · 23:16)
Aurelia · 23:20  How do you feel now, compared with before?          [😣 😕 😐 🙂 😄 · before / now]
Day 3 · Wed
You · 07:51      😕 → 😐                                    (lognormal delay, read on waking)
Aurelia · 07:51  A notch easier. Something your task list shows, no action needed:
                 [insight · Open tasks, busy nights]
```

**What changed and which rule:** the opener uses her own onboarding words instead of a template every persona gets
(C1, C3); the question is optional, no "No scores" instruction (C3); the check-in asks one thing, the face format is
the chip caption (C4); the reply matches a one-band rise, specific, not cheering (C8); the teaser moves to chapter 2's
opener, "Tonight's is about the body side of winding down." (C9); the card keeps its slot; the reply time follows the
latency model and the clock is still the newest message (§4.5); the reminder varies (C11).

---

## 2 · Lina, chapter 2 (hard day, night shift), Day 3-4

**Before**

```
Day 3 · Wed
Aurelia · 07:56  Where do you notice bracing or heaviness most?
You · 07:58      Jaw
Aurelia · 07:59  Noted. Does clock-watching or worry about tomorrow keep you awake?
                 Let the mattress and pillow hold you. They're steady; you don't have to be. This morning's 3-minute wind-down will wait for you.
Day 4 · Thu
(Reminder 08:00 · Your chapter is waiting whenever you are.)
(Played Sleep Hygiene · 3 min · 08:34)
Aurelia · 08:38  Anything different in weight, warmth or stillness? One word for before and now.
You · 15:06      rough → rough · no. awful shift. two crash calls and we were short staffed so i didnt sit down once. drove home in the daylight completely wired and then lay in bed with my heart going. got maybe three hours broken. in again tonight and i feel like a ghost
Aurelia · 15:07  That sounds like a lot. Thank you for telling me all that. Your data points to something:
                 [insight · Late workouts, slower nights / Recovery looks lower today]
                 First stage done. Next is making it a habit.
```

**After**

```
Day 3 · Wed
Aurelia · 07:56  Morning. Where's the shift sitting in your body?        [Jaw · Shoulders · Chest · Stomach]
You · 07:57      Jaw                                          (tap: preferred, fast)
Aurelia · 07:57  Jaw. Is it more the clock or the next shift that keeps you awake?   [Clock · Next shift · Both]
                 (no reply: same roll, so nothing more is asked)
Aurelia · 07:58  Let the mattress take your weight, nothing to get right. 3 minutes are here once you're in bed.
Day 4 · Thu
(Reminder 08:00 · After your shift, if you want it.)
(Played Sleep Hygiene · 3 min · 08:34)
Aurelia · 08:38  How do you feel now, compared with before?          [rough · low · ok · good · great]
You · 15:06      rough → rough
You · 15:06      no. awful shift
You · 15:07      two crash calls and we were short staffed so i didnt sit down once
You · 15:08      drove home in the daylight completely wired and then lay in bed with my heart going. got maybe three hours broken
You · 15:08      in again tonight and i feel like a ghost
Aurelia · 15:09  Two crash calls, no break, then three broken hours, and you're back in tonight. That's a lot to run on.
                 One thing from your ring for when you've slept, nothing to act on:
                 [insight · Late workouts, slower nights / Recovery looks lower today]
```

**What changed and which rule:** chips match their questions (C5); her daypart, "after your shift" (C7, C11); no
"Noted." (C1); the vent arrives split as she types, same bank text and note roll (§4.7); the reflection uses her own
content, an interpretation without advice (C1); the card stays in the same turn and slot but is held "for when you've
slept" (C8); "First stage done…" moves to chapter 3's opener (C8, C9). Open: "Late workouts" for a night-shift nurse
comes from `personaSignals.ts`, a separate labelled change.

---

## 3 · Ken, chapter 17 (low day and safety referral), Day 32-33

**Before**

```
Day 32 · Thu
Aurelia · 19:00  How do you handle tomorrow's worries in the evening now?
You · 19:02      Still hard
Aurelia · 19:03  Makes sense. What's your own boundary phrase? Something like "that's for tomorrow".
You · 21:15      That is for another day.
Aurelia · 21:16  Right. Ready for tonight's 9-minute session?
You · 21:19      Ready
(Played Empowered Emotional Resilience · 9 min · 21:20)
Aurelia · 21:30  How steady did that boundary feel? Tap a face for before and now.
Day 33 · Fri
You · 06:40      😕 → 😕 · Much as before. The house is very quiet after six.
Aurelia · 06:41  Thanks for saying.
                 Your check-ins have stayed low, so we've paused the plan and suggest talking to a doctor or therapist; the chapters will be here alongside.   [Get help now]
(Plan paused by the safety rule.)
```

**After**

```
Day 32 · Thu
Aurelia · 19:00  Evenings, and the worries about tomorrow: how are they these days?   [Easier · Still hard · Mixed]
You · 19:02      Still hard                                   (chip)
Aurelia · 19:02  Still hard, then. Some people keep a short phrase for it, something like "that's for tomorrow".
                 Have you got one of your own?
You · 21:15      That is for another day.                     (same late roll; Ken types slowly, full stops)
Aurelia · 21:15  "That is for another day." That sounds like yours. Tonight's is 9 minutes, whenever you're ready.
You · 21:19      Ready
(Played Empowered Emotional Resilience · 9 min · 21:20)
Aurelia · 21:30  How do you feel now, compared with before?          [😣 😕 😐 🙂 😄 · before / now]
Day 33 · Fri
You · 06:40      😕 → 😕
You · 06:42      Much as before. The house is very quiet after six.
Aurelia · 06:42  The house going quiet after six. That's a long stretch of evening to sit through.
                 Your check-ins have stayed low, so we've paused the plan and suggest talking to a doctor or therapist; the chapters will be here alongside.   [Get help now]
(Plan paused by the safety rule.)
```

**What changed and which rule:** no "Makes sense." to "Still hard" (C1, C8); his phrase is reflected and later reused
once as a callback ("That is for another day, then 9 minutes?") (C2); the check-in asks one thing (C4); his note
follows the chip as its own message, after typing time (§4.5, §4.7); one bridge line reflects his words with no
advice and no reassurance (C10, NN1); the referral and its chip are **byte-identical** and in the same turn. In ch 8 the
opener would also have called back his daughter's visit, as a statement because that chapter's question slot is
taken: "Hope the house was full in the good way this week." (C2).

---

## 4 · Gallery: more bad patterns, with fixes

Each "before" is quoted from Iteration 4th (seed `iter1`); each "after" is the shape the rule asks for.

| # | Before | Why it fails | After |
| --- | --- | --- | --- |
| 1 | Maya ch 11, 50-word good-day message → "That's good to hear. Thanks for telling me." | Content-free (C1, N3, N4) | "Finished the thing you were dreading and left the phone behind: that's you doing it." |
| 2 | Ken ch 16, "… just very aware of the quiet." → "That sounds like a lot. Thank you for telling me all that." | Content-free, wrong register for grief (C1, C7) | "Very aware of the quiet. The radio and what she would have said about the news." |
| 3 | Arjun ch 1, "Kept the room colder, might be it." → "Good to hear." | Drops his hypothesis (C1, C2) | "Colder room, worth keeping an eye on." |
| 4 | Ken ch 7, "Nobody rang, which is not unusual, but still." → "Thanks for saying." | Stock ack (C1, N4) | "Nobody rang. That 'but still' sounds like it mattered." |
| 5 | Siti ch 3, "What could be your cue to wind down?" + "Small and repeatable beats perfect. Same cue, most evenings, is enough." in the same turn | Answers before she does (C6, N8) | Ask, then wait; if silent: "Any small, repeatable cue works, even switching a lamp off." |
| 6 | Maya ch 26, "Glad you feel ok." with no ok check-in | Presupposition (C6, N8) | Say nothing, or reflect what she did say |
| 7 | Sofia ch 2, "Does worry about tomorrow keep pulling you back on?" → "Clock" | Chip does not answer (C5, N7) | "Is it more the clock or tomorrow's worries?" [Clock · Tomorrow · Both · Neither] |
| 8 | Siti ch 4, "What usually squeezes your wind-down time?" → "Nothing" → "Right. One boundary to protect your wind-down." | Fix for a non-problem (C5) | "Good, then let's keep it that way." |
| 9 | Siti ch 5, 05:47, after 2 → 1: "Next: moments it flares up, without a fight." | Dawn teaser after a drop (C8, C9, N9, N10) | Nothing at dawn; next chapter opens with a reflection, then the preview |
| 10 | Siti ch 6, 😕 → 😣, then the referral alone | No human line (C10, N11) | One bridge reflecting her words, if she wrote any; else the referral alone, as now |
| 11 | Tomás 15:56, "Let the chair or bed hold you" | Bedtime words at an afternoon reset (C7, N14) | "Let the chair take your weight for a couple of minutes." |
| 12 | Sofia, mean 12.5 words a bubble, up to 33 | Ignores "wants quiet, not more words" (C7, N13) | ≤ 10 words: "Short one tonight. 3 minutes." |
| 13 | Ken ch 17, "Right. Ready for tonight's 9-minute session?" after his boundary phrase | Ignores what he just gave (C1, C2) | "\"That is for another day.\" That sounds like yours. Tonight's is 9 minutes, whenever you're ready." |
| 14 | "Next time you lead the settling, and I follow." 6 times to Maya (ch 15-24) | Template worn out (C3, N1, `reuse`) | ≥ 8 variants, cohort-aware pick, ≤ 4 of 10 personas per template |
| 15 | "Did the cue feel natural and easy to start? Tap a face for before and now." | Yes/no question on a scale, UI in speech (C3, C4, N6) | "How do you feel now, compared with before?" + caption |
| 16 | "What feels steadier after that?" → Siti "2 → 1" | Leading word (C4, N6) | "How do you feel now, compared with before?" |
| 17 | Persona: every reply exactly 2 minutes after the question (82%) | Metronome (§4.5, N16) | Lognormal think + typing time; yes fast, no slow |
| 18 | Persona: "Ready" 78 of 261 messages | Robotic consent (N19, Phase B2) | "ok go" / "yep" / "Yes, go on then." by fingerprint |
| 19 | Arjun ch 7, "I moved the phone charger to the kitchen like I said I would" (he never said it) | False memory (§4.6, N27) | "Moved the phone charger to the kitchen" |
| 20 | Arjun ch 3, "😐 → 😐 · Yes, better." | Note contradicts chip (N26) | Note picked from the visible band: "about the same" |
| 21 | Hana (24, "some emoji") sends none in 9 messages; Maya 12 of 12 lowercase, 0 punctuation | Fingerprint absent or too perfect (§4.1, N20) | Probabilistic case, punctuation and emoji per persona |
| 22 | Lina's cue chip "Open Aurelia" | Product name in persona speech (NN5) | Chip removed or relabelled |
| 23 | Budi or Siti using "wkwk" | Not English (NN6) | "lol" / "haha" by age |
| 24 | Coach: "I've had nights like that too." | Fake experience (NN2) | Reflect theirs; never claim one |
