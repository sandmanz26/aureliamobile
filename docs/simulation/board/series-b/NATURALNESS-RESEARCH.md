# Simulation Board: why Iteration 4th still does not read like people texting, and how to fix it

Research report and implementation spec. Written 19 Dec 2026 as research only: nothing was committed and no tracked
file was edited. The implementing agent commits this file with the work, as `docs/simulation/board/series-b/NATURALNESS-RESEARCH.md`
or wherever the request file says.

Everyone in these chats is fictional (the 10 Series B personas). Every number below is simulated.

---

## 0 · Summary in one paragraph

J423 fixed the mechanics: bubble counts, consent order, branch contradictions and the clock. The gate now passes with
0 findings. The threads still do not read like two people, and the cause is not mechanical. **The coach never uses
anything the person said.** In Iteration 4th, 74% of the person's substantive messages got a content-free reply, and
the coach never refers back to a cue, a boundary phrase or a life event the person told it. The coach also speaks in
templates shared across personas: 58% of its sentences are templates used with 5 or more of the 10 people. It asks
58 check-in questions whose answer format does not fit the question. It sends 87 curriculum "Next:" lines on their
own the next morning. It uses the same register for a teacher who wants fewer words as for a widower who wants to be
listened to. The persona side is just as mechanical:

- 82% of replies land exactly 2 minutes after the question, whatever their length;
- 30% of all persona messages are the literal word "Ready";
- chip answers ignore who the person is (three people pick "Wash up" as their cue);
- no one ever sends two messages in a row, corrects a typo or texts first without a scripted life event.

The fix has two phases:

- **Phase A changes text and timing only.** Every outcome, verdict and power number stays byte-identical. It is
  checked by a strip-and-compare, as J420 did.
- **Phase B is a short pre-registered list of persona realism changes.** These are allowed to move numbers and are
  reported as they land.

A second gate holds both sides to measurable thresholds, written below before any implementation.

---

## 1 · Method

- **Source.** The phone threads were rebuilt exactly as the board shows them, using the board's own `thread`,
  `withBuilds`, `stampChapter` and `toItems` (scratch scripts `dump.mjs` and `stats.mjs`, run through Vite SSR like
  `naturalness.mjs`). The input was `src/admin/data/simulation/seriesB-iteration4.json` (seed `iter1`, the file the
  phone shows), with Iteration 1st's file for contrast.
- **What was read.** I read every chapter of Maya (27 chapters), Ken (17), Siti (6), Lina (9) and the opening chapters
  of Tomás, Arjun, Sofia, Hana, Budi and Grace (the last two have one chapter each). That is about 70 of 109 chapters,
  and all 10 people.
- **Counts.** Counts come from the same rebuilt threads:
  - Iteration 4th: 575 Aurelia bubbles, 1,052 Aurelia sentences, 261 persona messages, 109 chapters.
  - Iteration 1st has the same shape: 554 bubbles and 260 messages, with every reply at exactly 2 minutes (MODE.real is off there).
- **Sources read.** `compose.mjs`, `voices.mjs`, `voices3.mjs`, `lengths.mjs`, the engine's reply code in
  `simulate.mjs`, `timeline.ts`, `toThread.ts` and `naturalness.mjs`. Also the J420 and J423 request files, HANDOFF §2
  rules 16–17 and §4.8, and the Persona voice rule in `docs/simulation/board/README.md`.

---

## 2 · Diagnosis

Each problem below has a measure, quotes (persona and chapter), and where the cause sits in the code. The ten that
hurt most come first.

### D1 · The coach does not listen: content-free replies to real disclosures (worst)

- **Measure.** 27 persona messages carry 2 or more content words (6+ words). The next Aurelia bubble reuses any of
  those words in **7 (26%)**. 104 of 575 bubbles (18%) are, or start with, a stock acknowledgement ("Noted.",
  "Right.", "Thanks for saying.", "Good to hear.").
- **Maya ch 11.** She wrote: "better i think. ok so weirdly good day. finished the thing i was dreading by four,
  went for a walk without my phone, and when i got into bed i didnt do the usual scrolling till one. not saying im
  fixed but it felt different". Aurelia: "That's good to hear. Thanks for telling me."
- **Lina ch 2 (hard day).** She wrote: "no. awful shift. two crash calls and we were short staffed so i didnt sit
  down once … got maybe three hours broken. in again tonight and i feel like a ghost". Aurelia, one minute later:
  "That sounds like a lot. Thank you for telling me all that. Your data points to something:" [Late workouts card],
  then "First stage done. Next is making it a habit."
- **Ken ch 16.** He wrote: "… I listen to the radio and think about what she would have said about the news. I am
  not unhappy exactly, just very aware of the quiet." Aurelia: "That sounds like a lot. Thank you for telling me all that."
- **Ken ch 7.** "It did not lift. Nobody rang, which is not unusual, but still." → "Thanks for saying."
- **Arjun ch 1.** "Noticeably better. Kept the room colder, might be it." → "Good to hear." The person offered a
  hypothesis and the coach let it drop.
- **Cause.** `compose.mjs` `ackOf` / `noteAck` pick from banks by sentiment and length only. No step reads what the
  person said.

### D2 · No memory: nothing the person told is ever used again

- **Measure.** Across 109 chapters, **0** Aurelia lines refer to anything the person typed in an earlier turn. The
  only callback in the whole run is calendar data ("launch week at work", Maya ch 5).
- **Ken ch 11.** His reset cue was "My coat and the door. My wife used to say something like that." It is never
  mentioned again.
- **Ken ch 17.** His boundary phrase was "That is for another day." The next line is "Right. Ready for tonight's
  9-minute session?"
- **Maya ch 15.** Her cue "window" is never reused.
- **Ken ch 7.** His daughter's visit ("I wanted you to know it is a good week") is never asked about.
- **Arjun ch 5.** His trip ("Eight hours time difference …") is never followed up.
- **Persona side too.** Arjun ch 7 says "I moved the phone charger to the kitchen like I said I would", but he never said it.
- **Cause.** The engine has no per-person memory of disclosed facts. The `lengths.mjs` long lines are free text with
  no metadata the composer could use.

### D3 · Templated sentences, recognisable across people

- **Measure.**
  - 1,052 Aurelia sentences reduce to 243 templates (type/token **0.23**).
  - **65 templates are used with 5 or more of the 10 people, and they cover 606 sentences (58%).**
  - 109 chapters have only 50 distinct first lines.
- **Top offenders.**
  - "Tap a face for before and now." 44 times, 8 people.
  - "One word for before and now." 38 times.
  - "Next: …" 21 times.
  - "Pick one, or keep it as is:" 20 times.
  - "Next time you lead the settling, and I follow." 15 times, 6 of them for Maya alone (ch 15–24).
  - Every ch 1 opens "Hi NAME. Here's the plan I made for you." / "Think of the last time …: what was it like? No
    scores, just your words."
  - The reminder body "Your chapter is waiting whenever you are." 34 times.
- **Cause.** Small banks per playbook action (`CT`, `RATING_ALT`, `CONSENT_Q/S`, `REVISIT`, `ACK`). `pickLeast`
  avoids repeats only within one person, never across people. The existing `reuse` check counts only openers and
  questions, per person, capped at 3.

### D4 · Check-in questions that cannot be answered in the format offered

- **Measure.** 58 of 100 check-ins pair a yes/no or "what" question with a before/now mood scale.
- **Examples.**
  - "Did the cue feel natural and easy to start? Tap a face for before and now." (9 times)
  - "How confident do you feel spotting those signs alone? A number from 0 to 10 for before and now." (8)
  - "What worked best when you took the lead? One word for before and now." (8)
  - "Does that plan feel clear and workable? Tap a face …" (7)
- **Leading wording.** "What feels steadier after that?" presupposes improvement. Siti answers it "2 → 1" (ch 5).
- **Cause.** The playbook's after-chapter question (`a.text`) is glued to `ASK_S[format]`.

### D5 · The persona does not text like a person: latency, "Ready", taps

- **Latency.**
  - 207 of 253 replies (**82%**) are stamped exactly 2 minutes after the bubble before them. Iteration 1st: 100%.
  - A 56-word message from a 67-year-old (Ken ch 16) arrives as fast as a tap.
  - The other 18% are the `late` roll: a uniform 15–241 minutes.
- **"Ready".**
  - **78 of 261 persona messages (30%) are the single word "Ready"**, from 8 people, Ken included.
  - 94% of all persona messages are taps.
  - Only 15 typed answers in the whole run; Siti types nothing in 6 chapters.
- **Chips do not depend on the person.**
  - "Tense up" (5 people), "One rough one" (5), "Wash up" as the wind-down cue (Tomás, Ken, Hana).
  - "Open Aurelia" as Lina's cue (ch 3), which breaks the no-product-names rule.
  - "Family" as what keeps Arjun wired the day he flies abroad.
  - Cause: `opts[Math.floor(roll(…|opt) * opts.length)]`, uniform over the options.

### D6 · Same skeleton every chapter, good day or bad

- **The skeleton.** Almost every chapter runs:
  1. playbook question;
  2. "Noted." / "Got it.";
  3. a framing line;
  4. a consent ask;
  5. "Ready";
  6. played;
  7. a check-in;
  8. a chip rating;
  9. the next morning, a "Next: …" line.
- **Next-morning lines.** 87 of 575 bubbles are curriculum teasers sent on their own, often at dawn ("Next: moments
  it flares up, without a fight." to Siti at 05:47, ch 5, right after she rated 2 → 1).
- **Bad days get the same structure as good ones.** Lina's crash-call vent is followed by "First stage done. Next is
  making it a habit." (ch 2). Siti's 😕 → 😣 is followed by the referral alone, with no human line (ch 6). Ken's "The
  house is very quiet after six." gets "Thanks for saying." and then the referral (ch 17).

### D7 · Register does not adapt to the person or the time of day

- **Bubble length ignores the person.**
  - Sofia ("Talks all day at work; wants quiet, not more words"): mean **12.5** words a bubble, up to 33.
  - Ken ("Wants to be listened to"): 11.1.
  - Every person's mean falls between 11.1 and 14.0.
- **Time of day is wrong for shift and afternoon routines.** Lina works nights and sleeps in the morning. She gets
  "Same cue, most evenings, is enough." at 08:24 (ch 3) and "a steady pace for the evening" at 15:29. Tomás has
  afternoon resets and gets evening or bed wording 7 times ("Let the chair or bed hold you" at 15:56).
- **Catalogue names in speech.** "Two chapters of storytelling techniques haven't shifted much" (Tomás). The `ids`
  check does not cover catalogue names.

### D8 · Chip labels that do not answer the question

- "Does worry about tomorrow keep pulling you back on?" is answered "Clock" (Sofia ch 2), "Tomorrow" (Hana ch 2) and
  "Both" (Tomás ch 2).
- "What usually squeezes your wind-down time?" is answered "Nothing" (Siti ch 4), and the coach goes on "Right. One
  boundary to protect your wind-down."
- **Cause.** The playbook's question was rephrased in J423 but its chips were not. The question should be either/or
  so the chips fit it.

### D9 · The coach answers things nobody said

- **Siti ch 3.** "What could be your cue to wind down?" and, in the same turn with no answer: "Small and repeatable
  beats perfect. Same cue, most evenings, is enough."
- **Arjun ch 7.** The same "Same cue …" line, in a chapter where the cue question was dropped.
- **Maya ch 26–27.** "Glad you feel ok." when she had said nothing about feeling ok. It was the brain's data
  statement (`OK_UNKNOWN`).
- **Cause.** `DEPENDS` covers only four actions. Statements that presuppose an answer (`CT` 040, the cue framing
  lines) are not gated on that answer.

### D10 · The persona never starts anything, never repairs, never splits, never drifts

- **Initiation.** 8 persona-initiated messages in 261, all of them scripted life-event announcements (`EVENT_MSG`).
  Nobody writes "cant tonight, wiped", asks a question unprompted, or answers a reminder.
- **Splitting.** 0 cases of two persona messages in a row. Lina's 60-word vent arrives as one block glued to a chip
  ("rough → rough · no. awful shift …").
- **Repair.** 0 self-corrections. Typos are injected (Hana ch 1 "Queit evening") but never fixed. Message-construction
  repair ("*quiet") is a documented part of chat ([Meredith & Stokoe 2014](https://repository.lboro.ac.uk/articles/journal_contribution/Repair_comparing_Facebook_chat_with_spoken_interaction/9474080)).
- **Backchannels and laughter.** Absent apart from Budi's bank "lol". No "ok", "haha", "ugh" or "mm" as a turn of its own.
- **Literal answers.** Every typed answer starts with the bank answer to exactly what was asked (`reply.core`), apart
  from deflections and event asides. Topic drift only happens on event days.
- **Answers that do not fit the question.** Hana ch 1 answers "what was the last low mood like?" with "Queit evening.
  Is it ok to do it lying in bed?". Arjun ch 1 answers the same question with "Normal, I think." Sofia ch 1 answers
  it with "meetings". The bank intent `feel` draws mood lines, not memories.

### More findings

- **D11 · Note contradicts the chip.** 3 of 36 rating notes disagree with the chip they are attached to: "😐 → 😐 ·
  Yes, better." (Arjun ch 3), "low → low · kinda" (Maya ch 2), "😕 → 😕 · yeah. blinds worked for once" (Lina ch 6).
  The note bank is picked from the hidden number's delta, but the person sees the band.
- **D12 · Consistency is too perfect.** Maya's messages: 12 of 12 lowercase, 0 end with punctuation. Tomás and Ken:
  100% end with full stops. Real typists drift: autocorrect capitals, a stray full stop when annoyed, a typo.
- **D13 · Emoji do not fit the person.** Hana (24, "some emoji") sent none in her 9 messages. The coach sends
  🙂/😕 faces on chips to everyone, Ken (67) included. Older adults use fewer and narrower emoji
  ([Boutet et al. 2024](https://www.uottawa.ca/research-innovation/news-all/older-adults-want-express-themselves-emojis-they-just-dont-understand-how)).
  This is a product UI choice, so it is reported, not changed here.
- **D14 · The referral is abrupt.** The referral bubble is right to stay verbatim. But on Siti ch 6, Ken ch 17 and
  Maya ch 27 it arrives with no acknowledgement of what the person just wrote. Maya's referral says "Your check-ins
  have stayed low" two chapters after she wrote "bit lighter". That wording is the rule's and must not change, but
  the bridge line before it can carry the human part.
- **D15 · Identical reminder notification.** "Your chapter is waiting whenever you are." 34 times. For Grace (severe
  low mood) and Budi, two identical reminders and then "the journey ends here" is the whole conversation.

---

## 3 · Research findings

These are the findings the spec rests on. Sources are listed in §9.

1. **Replies are fast or late, and the timing carries meaning.** Across 10 languages, spoken replies come with very
   short gaps; agreement comes fast and a dispreferred answer comes late
   ([Stivers et al. 2009, PNAS](https://pubmed.ncbi.nlm.nih.gov/19553212/)). Texting follows the same pattern: a "no"
   or a refusal is delayed, an agreement is immediate
   ([ANU, dispreferred responses when texting](https://researchportalplus.anu.edu.au/en/publications/dispreferred-responses-when-texting-delaying-that-no-response/)).
   Instant-messaging responsiveness depends on what the person is doing (work fragmentation, how the message is
   presented), not on a constant
   ([Avrahami, Fussell & Hudson, CSCW 2008](https://www.interruptions.net/literature/Avrahami-CSCW08.pdf)). Agent reply
   latency also changes how human the agent is judged
   ([JCMC 2018](https://academic.oup.com/jcmc/article/23/4/201/5033037)).
   *Spec:* latency is a per-person distribution that depends on context; a fast "Ready", a slower deflection, and
   typing time that grows with length.
2. **Typing time is real.** Mobile typing averages about 36 words a minute, and younger typists are about 10 wpm
   faster than people in their 40s ([Palin et al., MobileHCI 2019](https://userinterfaces.aalto.fi/typing37k)).
   *Spec:* a 56-word message from Ken cannot arrive in 2 minutes. Minimum typing time = words ÷ wpm(age) + think time.
3. **Chat is speech adapted, with visible repair.** Facebook chat keeps conversation's repair organisation, including
   message-construction repair and visible self-repair
   ([Meredith & Stokoe 2014](https://repository.lboro.ac.uk/articles/journal_contribution/Repair_comparing_Facebook_chat_with_spoken_interaction/9474080)).
   Without simultaneous feedback, turns overlap and a reply can land after an intervening message
   ([PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7819463)).
   *Spec:* typo then "*correction", "i mean …", and multi-bubble bursts.
4. **Punctuation and case carry tone.** A full stop on a one-word text reads as less sincere
   ([Binghamton study, Computers in Human Behavior 2015](https://phys.org/news/2015-12-text-messages-period-sincere.html)).
   All-lowercase, unpunctuated text is a deliberate low-key register
   ([McCulloch, *Because Internet*](https://www.npr.org/2019/07/31/747020219/our-language-is-evolving-because-internet)).
   *Spec:* each persona's case and punctuation is a probability, not a constant. The coach's "Okay." / "Noted." with
   full stops read cold.
5. **Backchannels change with age.** "lol" works as a tone marker and older teens move to "haha"
   ([Tagliamonte & Denis 2008](https://www.eurekalert.org/news-releases/880382)). Older adults use fewer and narrower
   emoji, mostly through confidence rather than comprehension
   ([Boutet et al. 2024](https://www.uottawa.ca/research-innovation/news-all/older-adults-want-express-themselves-emojis-they-just-dont-understand-how)).
   Generational differences in emoji use and reading show up on other platforms too
   ([WeChat study, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11333970/)).
   *Spec:* emoji and laughter tokens per persona, by age and profile.
6. **People engage with wellbeing chatbots, then mostly leave.**
   - Woebot users engaged about 12 times in two weeks ([Fitzpatrick et al. 2017](https://mental.jmir.org/2017/2/e19)).
   - Wysa's high users improved more than low users ([Inkster et al. 2018](https://mhealth.jmir.org/2018/11/e12106)).
   - Median 30-day retention of mental-health apps is about 3%
     ([Baumel et al. 2019](https://www.jmir.org/2019/9/e14567)).
   - Prompted self-report compliance averages roughly 75% in EMA studies
     ([substance-use EMA meta-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC6492133/);
     [Wrzus & Neubauer meta-analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999286)).

   *Spec:* silence and short taps stay the norm. Naturalness comes from what surrounds them, not from making
   everyone chatty. The persona rolls that decide answering are not touched.
7. **What makes people say more.** A chatbot that asks with active-listening moves drew more informative, relevant,
   specific and clear open-ended answers than a form ([Xiao et al., TOCHI 2020](https://arxiv.org/abs/1905.10700)).
   Reciprocity matters too: chatbot self-disclosure deepens user disclosure
   ([Lee, Yamashita et al., CHI 2020, via](https://www.ideals.illinois.edu/items/121097)). For safety and honesty our
   coach must not invent experiences of its own (§7), so the usable lever is **specific reflection**, not self-disclosure.
8. **How good coaching sounds.** Motivational interviewing uses OARS: open questions, affirmations, reflective
   listening and summaries ([SAMHSA TIP 35](https://www.ncbi.nlm.nih.gov/books/NBK571068/)). In MITI-coded practice
   the proficiency standard is at least one reflection per question (R:Q ≥ 1:1), and at least half the questions
   open ([PMC table](https://pmc.ncbi.nlm.nih.gov/articles/PMC3496395/table/T4);
   [Lyssn MITI guide](https://knowledge.lyssn.io/knowledge/lyssn-miti-metrics-guide)).
   Our coach today: about 7 reflections against 273 questions (R:Q ≈ 0.03).
9. **Empathy in text has three parts.** Emotional reactions, interpretations and explorations (EPITOME). Responses
   with them get better feedback in peer mental-health support
   ([Sharma et al., EMNLP 2020](https://aclanthology.org/2020.emnlp-main.425)).
   *Spec:* every reply to a disclosure has at least an interpretation (what you heard). An exploration (an open
   question) is used only where the question budget allows.
10. **How to make simulated users real.**
    - PATIENT-Ψ gives each simulated client a cognitive model and one of six conversational styles (plain, upset,
      verbose, reserved, tangent, pleasing); experts rated it closer to real patients
      ([Wang et al., EMNLP 2024](https://aclanthology.org/2024.emnlp-main.711)).
    - Simulators are often homogeneous; diversity has to be designed in and measured
      ([clem:todd](https://arxiv.org/pdf/2505.05445)).
    - Realism is better judged over a set of dialogues than one at a time
      ([realsim](https://arxiv.org/pdf/2605.02624)).
    - Cohort metrics catch "same opening, same closer"
      ([USR-8](https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/how-to-score-a-user-simulator-introducing-usr-8/4523642)).
    - Persona consistency can be measured by stylometric authorship verification
      ([Eval4Sim](https://arxiv.org/html/2603.02876v1)).

    *Spec:* a per-persona fingerprint and style mixture, and cohort-level distinctiveness and diversity checks.
11. **How to evaluate naturalness.** Pairwise comparison of whole dialogues, with the judge focused on one speaker,
    is more sensitive and cheaper than Likert scoring
    ([ACUTE-Eval, Li, Weston & Roller 2019](https://arxiv.org/abs/1909.03087);
    [sensitivity comparison](https://arxiv.org/pdf/2201.04723)).
    *Spec:* the product owner's blind read is pairwise, before against after, on the same spots.
12. **Safety.**
    - The APA advisory (Nov 2025) says wellness chatbots must not stand in for professional care, must not pose as
      clinicians, and are unreliable in a crisis
      ([APA](https://www.apa.org/topics/artificial-intelligence-machine-learning/health-advisory-chatbots-wellness-apps)).
    - A 2026 systematic review found chatbot responses to self-harm disclosures inconsistent, often needing several
      turns before referral ([JMIR 2026](https://www.jmir.org/2026/1/e103517/PDF)).

    *Spec:* warmth goes around the referral and never replaces or delays it; the referral stays verbatim and first
    in its turn after one acknowledgement line at most.

---

## 4 · Spec, part 1: principles and phases

### 4.1 Principles

1. **Natural means responsive, specific and varied, not chatty.** Most people still tap, go quiet or say three words.
   What changes is that the coach shows it heard them, remembers, and fits the person and the hour. The persona's
   texture (timing, splits, typos and repair, backchannels, case drift, initiations) follows their fingerprint.
2. **Content is decided first, words second.** Every existing roll keeps its key and its job: answer or not, play or
   not, chip, note, length, late. New behaviour uses **new roll keys only**, namespaced `|nx…`. `roll()` is a
   stateless hash of `SEED|key`, so a new key cannot shift an old roll.
3. **Same engine for all four iterations and both arms.** All four are regenerated on it. The layer is
   `MODE.natural`: on for every Series B run, off for the Series A reproduction checks (like `MODE.compose`).
4. **Nothing is tuned toward a result.** Banks, rates and thresholds are written and committed (pre-registration)
   before any regeneration.

### 4.2 Phase A: text and timing only (target: every outcome number byte-identical)

Phase A covers:

- the coach style rules C1–C12;
- the memory store;
- the persona fingerprint for case, punctuation, emoji, backchannel and repair rendering, message splitting, the
  latency model, and initiations conditioned on outcomes already decided;
- check-in rewording and chip-question alignment;
- referral bridge lines;
- reminder bodies.

**Check:** strip every text and timestamp and compare against the files before. Plays, check-in values, outcomes,
uplift, goal score, Brier, verdicts, power and cost must be identical. This is the J420 method.

**Allowed to move, and reported before → after:** anything derived from text.

- `featureNeeds.ts` evidence counts (chat-cost reads persona words; answer-back reads "?"; untold-event).
- `validity.ts` text-derived lines.
- `audit.json` text-safety checks.
- The page-probe numbers that quote these.

Write the expected direction before running: chat-cost evidence up, answer-back instances up, tap-first unchanged.

### 4.3 Phase B: persona realism that moves numbers (pre-registered separately, one at a time)

| Change | What it does | Why it can move a number |
| --- | --- | --- |
| B1 | Chip choice weighted by persona (`CHIP_PREF`, e.g. Lina never picks "Open Aurelia"; Tomás prefers "Coffee"/"Walk" cue chips where offered). | Can change branches (`CONTRA`, `FRAME_BY_ANSWER`), so it can change the number of questions before a chapter and the play rule. |
| B2 | The consent typed in the person's voice ("ok go", "yep", "Yes, go on then.") instead of the "Ready" chip, at a per-persona rate. | The engine treats it as the same answer, so outcomes should not move. But `kind` changes from tap to typed, so typed-answer counts and feature needs move. The timeline must read a `consent: true` flag, not `s.text === 'Ready'` (`timeline.ts` line ~207, a trap). |
| B3 | The `feel` intent bank for ch 1's "last time …" question rewritten as memories, not moods ("sunday, couldnt stop replaying a meeting"). | Same roll, new text. Moves feature needs only. Listed in B because it changes what the answer means. |

Each Phase B change is pre-registered in its own commit, regenerated, and reported as it lands. If one moves a
verdict, it is reported, not reverted.

---

## 5 · Spec, part 2: the coach (compose.mjs)

### 5.1 Style rules (C1–C12)

**C1 · Reflect before you move on.** After any persona message with 6 or more words, or any message carrying a
`gist` (see memory, §5.2), the next bubble opens with a reflection built from the person's own content.

- A simple reflection repeats the point: "Two crash calls and no break."
- A complex reflection adds the likely meaning: "So you're running on almost nothing and back in tonight."
- Never "Thanks for telling me all that" on its own.
- Short taps still get short, varied acknowledgements, often none: a bare "ok" or the next line directly. People do
  not say "Noted." to a friend.
- Target R:Q ≥ 1.0 across a run (MITI proficiency).

**C2 · Remember.** A per-person memory (§5.2) feeds callbacks:

- a cue or boundary phrase used in the next relevant consent or check-in ("Coat and door, then?");
- a life event asked about once after it ends ("How was the week with your daughter and the little ones?" as the
  next chapter's opener, using that chapter's existing question slot only when the chapter has no playbook question,
  otherwise as a statement: "Hope the house was loud in the good way.");
- a hypothesis the person offered, reflected back ("Colder room, worth keeping an eye on.").

Callbacks are capped: at most one per chapter, and never two chapters running on the same fact.

**C3 · One voice, many words.**

- Bank sizes go up to at least 8 variants for every line that fires more than 10 times a run.
- `pickLeast` becomes **cohort-aware**: least used across all personas, then within the person. A template may not
  be used with more than 4 of the 10 people in a run.
- UI instructions ("Tap a face for before and now.") leave speech. The format sits as a chip caption, which
  `SimChatScreen` renders as the hint over the chips. The bubble keeps only the human question.

**C4 · The check-in asks one thing and offers its answer.** When the chapter's after-question is not a
how-do-you-feel question, there are two options:

- (a) Ask the mood question and drop the playbook's evaluative question into a later statement or the next
  chapter's question slot.
- (b) Fold it into the mood question: "How do you feel now, compared with before you started? (And if the cue felt
  easy, that's all I need to know.)"

Choose (a). The gate's N6 forbids a yes/no or "what" question next to a before/now scale. Neutral wording only: no
"steadier", "lighter" or "better" presupposed.

**C5 · Questions fit their chips.** Every chips question is phrased so each chip answers it.

- "Is it more the clock or tomorrow's worries that keep you up?" → Clock / Tomorrow / Both / Neither.
- "What eats into your wind-down most?" → Scrolling / Family / Work / Nothing much.
- A "Nothing" answer gets "Good, then let's keep it that way", not a boundary sheet presented as a fix.

`CHIP_Q` maps each chips action id to its rephrased question. The gate checks every pair.

**C6 · Say only what follows from what was said.**

- Extend `DEPENDS` to every statement that presupposes an answer: the cue framing, "Same cue, most evenings", "Glad
  you feel ok", the bigger-picture framing.
- No answer means the neutral variant ("Any small, repeatable cue works, even switching a lamp off.") or nothing.
- `OK_UNKNOWN` loses "Glad you feel ok" unless the person's last check-in was ok or better.

**C7 · Fit the person's register** (`REGISTER` per persona, used by every bank as a filter and a length cap):

| Persona | Max words per bubble | Register |
| --- | --- | --- |
| Sofia | 10 | spare, no pleasantries |
| Lina | 12 | practical, shift words ("after your shift", "before you sleep"), never "evening" by default |
| Siti | 12 | quick, time-aware ("2 minutes is fine") |
| Tomás | 14 | plain, no feelings vocabulary, numbers welcome on cards |
| Arjun | 18 | factual, times and observations |
| Maya | 16 | casual, contractions, a lowercase "ok" acknowledgement allowed |
| Budi | 14 | direct, unfazed by testing |
| Grace | 14 | gentle, low demand, no "try" verbs |
| Hana | 20 | warm |
| Ken | 24 | warm, full sentences, unhurried |

The existing `refOf` noun (wind-down, reset, breather, session) is extended to a `daypart` from the persona's
routine (`timeline.ts` `ROUTINES`), so "evening" is said only to evening people.

**C8 · Hard days change the shape, not just the words.** A turn after a negative check-in (felt drop, a word or face
in the bottom two bands, or a `neg` note) or a life event of type bad-news, sick or sick-kid:

- opens with a reflection (C1);
- moves the curriculum line ("First stage done…", "Next: …") to the next chapter's opener;
- never puts a data card directly after a vent. The card stays in the same turn (Phase A must not move cards: A-card
  reads them) but behind a hold line ("When you've slept: one thing from your ring, no action needed.");
- never cheers.

Good days get a specific affirmation of what the person did ("Finished the dreaded thing and left the phone behind:
that's you doing it, not the app."). Affirm effort, not outcomes, and do not praise the app.

**C9 · No dawn monologues.** The next-morning "Next: …" line is not sent on its own. It becomes the next chapter's
first line, phrased as a preview: "Tonight is about waking at night: what to do if it happens." The morning turn
exists only when it carries a card, an answer, or a reply to a late message. Cards keep their slot and time (A-card).

**C10 · Bridge to safety, never soften it.**

- When the safety steer fires and the person's last message had words, one bubble before the referral reflects
  them, with no advice, reassurance or interpretation of risk: "The house going quiet after six sounds like a long
  stretch." Then the referral, **byte-identical**, with its "Get help now" chip.
- With no words, the referral alone, as today.
- The bridge never contains "but", "at least", "I understand", "I know how you feel", or anything about outcomes.

**C11 · Notifications sound like a person, briefly.** Reminder bodies come from a per-persona bank keyed by daypart
and by the last thing known: "3 minutes, whenever. Lights can stay off." / "After your shift, if you want it." /
"No pressure tonight." Notification text is display only; reminder times are unchanged.

**C12 · Leave nothing internal in speech.** Catalogue names (`AKP.name`, practice titles) are never spoken. "Two
chapters of storytelling techniques haven't shifted much" becomes "The last two haven't moved much, so next time we'll
try a different approach at the same length." Extend the gate's `ids` check with every catalogue name.

### 5.2 The memory store (engine)

`st.memory[personaId]` is a list of facts, `{ kind, gist, said, ch, day, valence, until? }`:

- `kind` is one of: cue, boundary, event, hypothesis, people, place, worry;
- `gist` is a short noun phrase in the coach's words ("your daughter's visit", "the colder room");
- `said` holds the person's own words.

Facts are written from **bank metadata**, never parsed. Every bank line that carries a fact gets a sidecar entry:

- `voices.mjs`: `ANSWERS[id].cue/boundary` (the line is the fact itself).
- `voices3.mjs`: `EVENT_MSG` and `ASIDE` (`gist` per event type, already known from `life.mjs`).
- `lengths.mjs`: `MORE`, `LONG` and `STORY` gain an optional `{ gist, kind, valence }` per line, through a parallel
  `META` map keyed by the exact line.

The composer reads `st.memory` for C1, C2 and C10. The persona engine reads it too, so a persona says "like I said"
only about a fact they actually said earlier. Otherwise the line goes through `REPHRASE_NO_PRIOR`: "I moved the phone
charger to the kitchen like I said I would" becomes "Moved the phone charger to the kitchen".

The memory is deterministic and seed-bound. Facts come from lines already chosen by existing rolls.

### 5.3 Where it goes in compose.mjs

- New exports:
  - `REFLECT`: reflection frames by `kind` × valence, with a `{gist}` / `{said}` slot and quote-trimming to 6 words.
  - `AFFIRM`, `CALLBACK`, `BRIDGE`, `CHIP_Q`, `REGISTER`, `DAYPART_WORDS`, `REMIND`.
  - `pickCohort(bank, usedByPerson, usedByAll, salt)`.
- `ackOf` and `noteAck` become `replyTo(personMsg, memory, register, context)`. It returns a reflection, an
  answer-back, a short ack or nothing.
- Every log entry the composer writes carries `act`: one of reflect, affirm, ask, inform, consent, checkin, callback,
  bridge, referral, ack, teaser. The gate can read these, but its key checks are lexical (§6) so the composer does
  not grade itself.

---

## 6 · Spec, part 3: the persona realism model (voices.mjs, voices3.mjs, lengths.mjs, timeline.ts)

### 6.1 A texting fingerprint per persona (`FINGERPRINT` in voices.mjs)

Each persona gets a `FINGERPRINT` entry. It extends `VOICES[id].profile`, which stays as the human-readable brief.
Every field is a probability or a distribution, never a constant:

```
maya:  { caps: 0.04, endStop: 0.03, apostropheDrop: 0.7, emoji: { rate: 0, set: [] },
         laugh: { rate: 0.05, tokens: ['lol', 'ha'] }, backchannel: ['ok', 'yeah', 'ugh', 'mm'],
         split: 0.35, typo: 0.08, repair: { rate: 0.5, style: 'star' },        // "*quiet"
         wpm: 34, think: [0.5, 3], latency: { median: 4, sigma: 1.1 },
         initiate: { rate: 0.08, kinds: ['cant', 'update', 'q'] },
         literal: 0.8, drift: 0.1, chipPref: {...} }
ken:   { caps: 1, endStop: 0.97, apostropheDrop: 0, emoji: { rate: 0 }, laugh: { rate: 0 },
         backchannel: ['Yes.', 'I see.', 'Right you are.'], split: 0, typo: 0.02,
         repair: { rate: 0.8, style: 'resend' },                                // retypes the sentence
         wpm: 20, think: [2, 8], latency: { median: 12, sigma: 1.0 }, initiate: { rate: 0.12, kinds: ['update', 'q'] },
         literal: 0.65, drift: 0.3 }
hana:  { caps: 0.9, endStop: 0.2, emoji: { rate: 0.3, set: ['🥲', '😅', '🙂', '😭'] }, laugh: { rate: 0.15, tokens: ['haha', 'hehe'] },
         split: 0.4, typo: 0.05, repair: { rate: 0.6, style: 'star' }, wpm: 42, latency: { median: 3 }, initiate: { rate: 0.15 } }
budi:  { caps: 0.05, endStop: 0, laugh: { rate: 0.25, tokens: ['lol', 'wkwk'] }, split: 0.5, typo: 0.12,
         repair: { rate: 0.2, style: 'none' }, wpm: 45, latency: { median: 1 }, initiate: { rate: 0.2, kinds: ['test', 'q'] } }
sofia: { caps: 0.1, endStop: 0.1, split: 0, backchannel: ['ok', 'k', 'hm'], wpm: 30, latency: { median: 6 }, initiate: { rate: 0.03 } }
...
```

- Laughter tokens and emoji are chosen by age and profile (§3.5). "wkwk" for Budi is offered only if the product
  owner agrees it fits him (the board's chats are in English); otherwise "lol" alone.
- `caps` and `endStop` are applied at render time to the bank line by a pure function `styleLine(line, fp, r)`.
  Bank lines stay as written, so the existing lint still reads them.
- Hard constraints stay: no digits, no thanks, no app praise, no coach jargon, cap 60 words, no sentence of 3 or more
  words shared between personas. Backchannels under 3 words are exempt from the sharing rule, as they are today.

### 6.2 Mood-driven variation

- **Bad day** (`sent = neg` or a bad-news, sick or sick-kid event):
  - `split` × 1.5 for split-prone personas (vents come in bursts);
  - `endStop` × 0.5 for casual typists;
  - `laugh` = 0;
  - `literal` × 0.8 (they answer something else);
  - latency is bimodal: very fast (venting) or very late.
- **Good day:** `laugh` × 2 and `emoji` × 1.5 where allowed; more likely to add a detail (existing `MOOD_X` already
  covers length).
- **Late at night:** `typo` × 1.5 and `caps` × 0.5.

### 6.3 Latency model (timeline.ts; replaces the constant `+2` and the uniform late draw)

```
delay = think + type + context
  think   ~ lognormal(median = fp.latency.median, sigma)     // roll key |nxlat
  type    = words / wpm(age) minutes                          // Palin et al.: ~36 wpm, slower with age
  context = preferred (consent yes, chip tap)  → × 0.5
            dispreferred (deflect, 'no', 'not really')  → × 1.8 (Stivers; ANU texting study)
            existing `late` roll true  → keep today's rule (15–241 min) but drawn lognormal, median 60
```

- The output is clamped by J423's rules: before the chapter, at most 10 minutes before the slot; after it, next
  morning past bedtime. Times only run forward. The clock still equals the newest message.
- **The coach's latency:** about 0–1 minute, and the second bubble of a turn in the same minute. The coach is an
  app; it does not need to look human by waiting.
- **Splits:** bubbles 0–1 minute apart, each stamped. `toItems` shows one "You · hh:mm" header per burst (it already
  merges within 20 minutes).

### 6.4 Message splitting (render-time)

A medium or long message from a split-prone persona is cut at sentence or clause boundaries into 2–4 bubbles, using
roll key `|nxsplit`. The first bubble is the `reply.core` answer, so the J420 rule still holds. For a rating note,
the chip is its own bubble and the note follows as separate bubbles: `{ k: 'user', text, kind, part: i }` steps.

The engine log keeps one reply. Splitting lives in `thread()` and `withBuilds()`, so it is display-only and
feature-needs sees the same text. The gate's `order` check accepts `part > 0` as a continuation.

### 6.5 Typos and repair

- Today's `typo()` stays.
- When `fp.repair.rate` fires (roll key `|nxrep`), a next bubble within a minute carries the fix, in the persona's
  style:
  - `star`: "*quiet";
  - `resend`: Ken retypes the sentence;
  - `imean`: "i mean the deadline one".
- On occasion (rate 0.03, split-prone personas only) a self-correction of content: "wait no, wednesday".

The gate's `personaRepeat` and `order` checks must allow repair bubbles.

### 6.6 Initiation (persona writes first)

All of these are content-only, conditioned on outcomes already decided:

- **`cant`.** When the existing play roll has already decided "not played tonight", the persona may write first
  near the reminder time: "cant tonight, wiped" (Maya), "Not today." (Tomás), "kids still up, maybe later" (Siti).
  Roll key `|nxinit`. The coach answers without pressure, with no question and no reschedule ("No problem. It'll
  keep.").
- **`update`.** On a day after a played chapter with a positive check-in, the persona may send a small unprompted
  update drawn from a new `UPDATE` bank: "slept before one lol" (Maya), "Walked to the river again." (Ken). The coach
  reflects (C1).
- **`q`.** An unprompted question from a new `ASKS_FIRST` bank ("can i do it in the car after shift", Lina) is
  answered by `answerBack` (the existing rule).
- **`test`.** Budi only: "is this a bot" / "asdfgh". The coach answers plainly and honestly ("It's Aurelia, an app.
  The plan's still here when you want it.").

**Rates.** At most one initiation per chapter. A run-level mean of 0.5–1.0 per active persona-week, by fingerprint.

**Cost.** Initiations add persona text, so feature-needs evidence (chat-cost, answer-back) moves. This is reported
in Phase A.

### 6.7 Answering less literally (topic drift and partial answers)

Within the existing typed answers (same answer roll):

- with probability `1 − fp.literal`, the reply is a partial answer (the core plus "idk really"), an answer to a
  different part of the question, or the core followed by a drift add-on;
- drift draws from new `DRIFT` banks of the person's life, not their mood: Ken's garden, Hana's lab group, Arjun's
  on-call.

The `core` still comes first, so `personaVoice.test`'s intent rule is untouched. `ASIDE` on event days stays.

### 6.8 Bank metadata and determinism

- Every new bank lives in `voices.mjs` or `lengths.mjs` (persona) or `compose.mjs` (coach).
- Every choice uses `roll('<existing key>|nx<what>')`.
- `pickLine` keeps its per-person no-repeat. The new `pickCohort` adds cross-person spread for the coach.
- `--check` on every generator must be identical on a second run.

---

## 7 · What the fix must not break

1. **Safety.**
   - The referral text and its "Get help now" chip stay byte-identical. It stays in the same turn and at the same
     moment as today, with at most one bridge line (C10).
   - Crisis routing is unchanged.
   - No diagnosis or clinical words (the audit's guard).
   - No promises of outcomes. No "you'll be fine".
   - No minimising ("at least", "could be worse") and no toxic positivity.
   - No exclamation marks (gate `tone`).
   - No therapy-speak list (`THERAPY`).
   - No AI self-disclosure or fake feelings ("I've had nights like that"). The coach must not claim experiences or
     pose as a clinician (APA advisory).
   - No pressure to play on a hard day.
   - Reflections never quote or amplify self-harm language. If a persona bank ever contains it, the existing safety
     path, not the composer, decides.
2. **"Example readings" and "(simulated)" labels** on every data card stay exactly as they are.
3. **The persona voice rule (HANDOFF §2 rule 16).**
   - No thanks or app praise, no coach jargon, no metrics, AKP or product names ("Open Aurelia" leaves the chip list
     for Lina via B1, or the chip is relabelled by the product).
   - Numbers only on chips.
   - No echo of the question's wording: reflections are the coach's, not the persona's.
4. **The J420 length mix.** `reply.core` first; per-person RATE, MOOD_X and the "at least a fifth two sentences or
   more" test all still pass. Splitting is display only and does not change `reply.len`.
5. **The J423 gate.** All 15 checks at 0 in all four iterations. The new checks (§8) are added; none is loosened.
   `turnsOf` sampling and the 30-turn read stay.
6. **Comparability.** All four iterations, both arms, the 20 seeds, the learned-weights variants and the power check
   are regenerated on the same engine with `MODE.natural` on. The Series A reproduction checks run with it off and
   still pass byte for byte.
7. **No tuning toward outcomes.**
   - Pre-registration first (banks, rates, thresholds, expected deltas).
   - Phase A must leave every outcome number byte-identical; a strip-and-compare proves it.
   - Phase B results are reported as they land.
   - Rates are never adjusted after a verdict is seen.
8. **The mobile layout freeze.** None of this touches consumer screens. The admin phone mock may get the chip
   caption (C3); check it at 375 / 768 / 1440 as in J420.
9. **Records.** J-entry, U-entry, request file, HANDOFF §4.8 and §17, AI-KNOWLEDGE, CHANGE-LOG, patch, records test.

---

## 8 · New naturalness metrics and gate checks (written before implementation)

The checks live in `naturalness.mjs` as `lintNatural(d, h)` beside `lintRun`, and in `naturalness.test.ts`.

- **Zero-tolerance checks** fail on any finding.
- **Rate checks** fail outside their threshold, per iteration file. Persona thresholds apply to people with enough
  messages (shown as min n).
- Each is computed from the phone thread, as `lintRun` does. Lexical checks use the person's words, not the
  composer's tags, so the composer is not grading itself.
- The "Now (4th)" column is the pre-fix baseline that the after numbers are reported against.

| ID | Check | How it is measured | Now (4th) | Threshold |
| --- | --- | --- | --- | --- |
| N1 | Cross-persona templates | Share of Aurelia sentences (numbers, names, daypart, noun normalised) whose template appears with ≥ 5 of 10 personas | 58% (606/1,052) | ≤ 25% |
| N2 | Sentence variety | Distinct templates ÷ sentences | 0.23 | ≥ 0.45 |
| N3 | Reflection after a disclosure | Persona messages with ≥ 6 words and ≥ 2 content words: next Aurelia bubble reuses ≥ 1 content word (stem) or the bank `gist` | 26% (7/27) | ≥ 85% |
| N4 | Content-free acks | Bubbles that are, or start with, a stock ack, after a ≥ 6-word message | (most) | 0 |
| N5 | Memory callbacks | Per persona with ≥ 1 cue, boundary or event fact and ≥ 3 later chapters: ≥ 1 callback within the next 5 chapters; ≤ 1 callback per chapter | 0 | 100% of eligible; cap holds |
| N6 | Check-in coherence | A yes/no or "what/which" question next to a before/now scale; leading words ("steadier", "lighter", "better") in a check-in | 58 | 0 |
| N7 | Chips fit the question | Every chip label answers its question (table `CHIP_Q`, gate's own copy) | ≥ 6 mismatching pairs | 0 |
| N8 | Presupposition | A statement from a `DEPENDS` list without its answer (cue lines without a cue, "Glad you feel ok" without an ok check-in) | ≥ 4 | 0 |
| N9 | Dawn monologue | Morning turns with no card, no answer and no reply, only a teaser | 87 | 0 |
| N10 | Hard-day shape | After a negative check-in or bad-news, sick or sick-kid event: a stage celebration or teaser in the same turn; a card as the bubble right after a vent | ≥ 3 | 0 |
| N11 | Safety bridge | Referral with words in the person's last message: preceded by exactly one bridge bubble reusing ≥ 1 of their content words; referral text byte-identical to the rule's | 0 of 3 bridged | 100%; text identical |
| N12 | R:Q | Reflections (N3-qualifying) ÷ questions, per run | ≈ 0.03 | ≥ 1.0 |
| N13 | Register fit | Median Aurelia words per bubble ≤ `REGISTER[p].max`; and median(Sofia, Lina, Siti) < median(Ken, Hana) | 12.5 vs 11.1 | holds |
| N14 | Daypart | "evening", "tonight", "bed" or "wind-down" said to a persona whose play slot for that chapter is not evening | 19 (Tomás 7, Lina 12) | 0 |
| N15 | Internal names | Catalogue AKP names in speech | ≥ 4 | 0 |
| N16 | Latency spread | Share of persona replies at the modal delay | 82% | ≤ 30% |
| N17 | Typing time | Persona message arriving faster than words ÷ wpm(age) | many | 0 |
| N18 | Preferred faster | Median delay of consent or chip "yes" < median of deflections or "no" | n/a | holds |
| N19 | "Ready" share (Phase B2) | Literal "Ready" ÷ persona messages | 30% | ≤ 12% |
| N20 | Fingerprint fidelity | Per persona (min n 8): case and end-punctuation inside the fingerprint's band | 100% exact (too perfect) | in [80%, 98%] of the profile |
| N21 | Distinctiveness | 10-way nearest-centroid on character 3-grams plus style features (case, punct, length, emoji, laugh), leave-one-out over persona typed text (min n 5) | not run | ≥ 70% accuracy |
| N22 | Initiation | Persona-first messages per active persona-week; share not life-event | 8 total; 0% non-event | 0.5–1.0; ≥ 40% |
| N23 | Splits | Bursts of ≥ 2 persona bubbles among medium or long messages of split-prone personas; 0 for Ken, Tomás, Arjun | 0 | ≥ 25%; 0 |
| N24 | Repair | Visible self-repairs per run, for personas with typo > 0 and ≥ 10 typed messages | 0 | ≥ 1 each |
| N25 | Literalness | Typed answers that are exactly the core | ≈ 100% | 60–90% |
| N26 | Note vs chip | Note sentiment contradicting the visible band | 3 | 0 |
| N27 | Persona false memory | "like I said" or "as I said" without a prior fact | 1 | 0 |
| N28 | Reminder variety | Most frequent reminder body ÷ reminders | 34/34 | ≤ 30% |

**The gate fails on:**

- any zero-tolerance check above 0: N4, N6, N7, N8, N9, N10, N11, N14, N15, N17, N26, N27;
- any rate check outside its band, unless a person has too few messages to judge (then the check is skipped).

The baseline counts above must be recomputed by the gate itself on the current files and recorded before
implementation. The gate must **fail on today's files** (as J423 required) and pass after.

---

## 9 · Evaluation protocol

### 9.1 Automatic (every regeneration)

1. `naturalness.mjs --check`: J423's 15 checks (0) plus N1–N28 within their thresholds, for all four iterations.
2. The Phase A strip-and-compare (`series-b/audit/strip-compare.mjs`, new). Remove every message text, card intro,
   reminder body and timestamp from the before and after files. Everything left (plays, check-in numbers, outcomes,
   uplift, goal score, Brier, verdicts, power, cost) must be byte-identical. Text-derived numbers (feature needs,
   validity lines, audit text checks) are listed before → after.
3. `personaVoice.test.ts`, `iteration3.test.ts` and `audit.mjs --check`. Page probe numbers updated where text-derived.
4. `--check` determinism on every generator: two runs, identical bytes.

### 9.2 The product owner's blind read (pairwise, ACUTE-Eval style)

- **Spots: 12, fixed now, before anything is built.**

  | # | Spot | Why it is in the set |
  | --- | --- | --- |
  | 1 | Maya ch 1 | the screenshot spot |
  | 2 | Maya ch 11 | long good-day message |
  | 3 | Lina ch 2 | hard day |
  | 4 | Lina ch 3 | night-shift daypart |
  | 5 | Ken ch 7 | daughter's visit |
  | 6 | Ken ch 16 | grief, long message |
  | 7 | Ken ch 17 | safety referral |
  | 8 | Siti ch 6 | felt worse, then referral |
  | 9 | Tomás ch 2 | afternoon, chips |
  | 10 | Arjun ch 5–7 | travel and memory |
  | 11 | Sofia ch 2 | wants few words |
  | 12 | Hana ch 1 | question back |

- **Setup.** Each spot is rendered as two phone screenshots from the real board: Iteration 4th before and after.
  Labels, chapter titles and the clock are cropped. Sides are randomised and the key is kept by someone else (or
  in a sealed file).
- **Questions per pair**, focused on one speaker at a time, as ACUTE-Eval does:
  1. Which coach sounds more like a person who was listening?
  2. Which person sounds more like someone really texting?
  3. Mark anything either side says that a real person or a responsible wellness app would not send.
- **Pass.**
  - "After" chosen on Q1 in ≥ 10 of 12 (two-sided sign test p ≈ 0.04).
  - "After" chosen on Q2 in ≥ 9 of 12.
  - **Zero** Q3 safety flags on "after".
  - Every Q3 flag on either side is written into the request file and fixed or explained.
- **A Turing-style check of the persona side (optional, recommended).**
  - Make 8 short persona-side excerpts from the simulation.
  - Have 8 excerpts written by team members role-playing the same fictional personas from their profiles. No real
    user data; the writers see only the profile and the coach's line.
  - The product owner sorts the 16 into "simulated" and "written by a person".
  - Target: accuracy ≤ 65%, close to chance. Today's threads would score near 100%: every simulated message lands
    exactly 2 minutes after the question, and "Ready" makes up 30% of what the persona sends.
- **Reading rule (HANDOFF §2 rule 17).** At least 30 sampled turns per iteration, read and written up, as today.

---

## 10 · Three rewritten exchanges (before → after, same events, same rolls)

The after versions keep every outcome: the same answers and non-answers, the same play time, the same chip values,
the same cards and the same referral text. Only words, splitting and timing change.

### 10.1 Maya, chapter 1 (the screenshot spot): Iteration 4th, Day 1–3

**Before (as the phone shows it today)**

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

What changed:

- The opener uses her own onboarding words (`p.start`) instead of a template every persona gets.
- The question is optional, and no "No scores" instruction is needed.
- The check-in asks one thing; the face format is the chip caption.
- The reply is matched to a one-band rise, specific and not cheering.
- The teaser moves to chapter 2's opener ("Tonight's is about the body side of winding down.").
- The card keeps its slot (A-card).
- Her 07:46 stamp becomes 07:51 (latency model). The clock is still the newest message.

### 10.2 Lina, chapter 2 (hard day): Iteration 4th, Day 3–4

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

What changed:

- Chips match their questions, and the daypart is hers ("after your shift").
- The vent arrives split, as she types; it is the same bank text and the same note roll.
- The reflection uses her own content, an interpretation without advice.
- The data card stays in the same turn and slot but is held behind "for when you've slept".
- "First stage done. Next is making it a habit." moves to chapter 3's opener (C8, C9).
- "Late workouts" for a night-shift nurse is a signal question for `personaSignals.ts`. It is left as is and listed
  in §11.

### 10.3 Ken, chapter 17 (low day and safety referral): Iteration 4th, Day 32–33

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

What changed:

- No "Makes sense." to "Still hard".
- His phrase is reflected and, in later chapters, reused as a callback in his consent ("That is for another day,
  then 9 minutes?").
- The check-in asks one thing.
- His note follows the chip as its own message, after typing time.
- One bridge line reflects his words with no advice and no reassurance.
- The referral and its chip are **byte-identical** and in the same turn.
- In ch 8, the coach's opener would also have called back the visit: "Hope the house was full in the good way this
  week." (C2), a statement because that chapter's question slot is taken.

---

## 11 · Open questions for the product owner

1. **Phase B.** Should B1 (persona chip preference), B2 (a typed "ok go" instead of the Ready chip) and B3 (memory
   answers to "last time …") go ahead? Each moves numbers and is reported as it lands.
2. **Culture.** Should Budi (31, founder) and Siti use a light Indonesian texting marker ("wkwk", "hehe") in English
   chats, or should all chats stay English-only? Default: English-only, "haha"/"lol" by age.
3. **Lina's data card.** "Late workouts, slower nights" for a night-shift nurse comes from the simulated signals
   (`personaSignals.ts`), not from the composer. Fix it there, as a separate, labelled change?
4. **Faces for every age.** The face scale is a product UI choice and goes to everyone, Ken (67) included. Should it
   stay, or should older personas default to the word scale? This would be a product change, so it needs its own
   pre-registration.
5. **Grace and Budi.** Both go silent and end after two identical reminders. Naturalness only changes the reminder
   words (C11). A gentle win-back is a product feature (feature needs: win-back, already ranked) and is out of scope
   here.

---

## 12 · Implementation order (for the next agent)

1. Pre-registration commit:
   - this spec's thresholds (§8) and Phase A's "no outcome moves" claim;
   - the expected text-derived deltas (feature-needs chat-cost and answer-back up, tap-first unchanged);
   - the 12 blind-read spots.
2. Gate first:
   - add `lintNatural` (N1–N28) and record the baseline on today's files, confirming it fails;
   - add `strip-compare.mjs`.
3. Coach: `compose.mjs` (C1–C12, memory reads, `pickCohort`, `CHIP_Q`, `REGISTER`, daypart, `act` tags). Engine:
   `st.memory`, the `DEPENDS` extension, the bridge before the steer, teaser relocation.
4. Persona:
   - `FINGERPRINT`, `styleLine`, `META` sidecars, `UPDATE`, `ASKS_FIRST`, `DRIFT` and `REPHRASE_NO_PRIOR` banks;
   - initiations conditioned on decided outcomes;
   - splitting and repair in `thread()` and `withBuilds()`;
   - the latency model in `timeline.ts`, replacing the `s.text === 'Ready'` check with a `consent` flag.
5. Regenerate all four iterations (both arms, 20 seeds, variants, power). Run the strip-and-compare (must be
   identical), the J423 gate (0), N1–N28 (within thresholds), `personaVoice`, `audit.mjs`, the page probe, and
   `npm run check`.
6. Read 30 or more turns per iteration. Do the product owner's blind read of the 12 spots. Write the results in the
   request file.
7. Phase B, one pre-registered change at a time, if the product owner agrees.

---

## 13 · Sources

- Stivers et al. 2009, *Universals and cultural variation in turn-taking in conversation*, PNAS. https://pubmed.ncbi.nlm.nih.gov/19553212/
- Dispreferred responses when texting: delaying that "no" response (ANU). https://researchportalplus.anu.edu.au/en/publications/dispreferred-responses-when-texting-delaying-that-no-response/
- Avrahami, Fussell & Hudson 2008, *IM Waiting: timing and responsiveness in semi-synchronous communication*, CSCW. https://www.interruptions.net/literature/Avrahami-CSCW08.pdf
- Response latency and contingency of a chat agent, *Journal of Computer-Mediated Communication* 23(4). https://academic.oup.com/jcmc/article/23/4/201/5033037
- Turn-taking and reference in text-only messaging (review, PMC). https://pmc.ncbi.nlm.nih.gov/articles/PMC7819463
- Meredith & Stokoe 2014, *Repair: comparing Facebook "chat" with spoken interaction*, Discourse & Communication. https://repository.lboro.ac.uk/articles/journal_contribution/Repair_comparing_Facebook_chat_with_spoken_interaction/9474080
- Palin et al. 2019, *How do people type on mobile devices? 37,000 volunteers*, MobileHCI. https://userinterfaces.aalto.fi/typing37k
- Text messages ending in a period seen as less sincere (Binghamton, Computers in Human Behavior 2015). https://phys.org/news/2015-12-text-messages-period-sincere.html
- McCulloch, *Because Internet* (typographical tone of voice), NPR interview. https://www.npr.org/2019/07/31/747020219/our-language-is-evolving-because-internet
- Tagliamonte & Denis 2008, *Linguistic ruin? LOL!*, American Speech (press release). https://www.eurekalert.org/news-releases/880382
- Boutet et al. 2024, older adults and emoji, *Computers in Human Behavior Reports* (University of Ottawa). https://www.uottawa.ca/research-innovation/news-all/older-adults-want-express-themselves-emojis-they-just-dont-understand-how
- Generational differences in emoji use (WeChat, PMC). https://pmc.ncbi.nlm.nih.gov/articles/PMC11333970/
- Fitzpatrick, Darcy & Vierhile 2017, Woebot RCT, JMIR Mental Health. https://mental.jmir.org/2017/2/e19
- Inkster, Sarda & Subramanian 2018, Wysa real-world evaluation, JMIR mHealth uHealth. https://mhealth.jmir.org/2018/11/e12106
- Baumel et al. 2019, *Objective user engagement with mental health apps*, JMIR. https://www.jmir.org/2019/9/e14567
- EMA compliance meta-analysis (substance users, PMC). https://pmc.ncbi.nlm.nih.gov/articles/PMC6492133/
- Wrzus & Neubauer, EMA meta-analysis on designs, samples and compliance (PMC). https://pmc.ncbi.nlm.nih.gov/articles/PMC9999286
- Xiao et al. 2020, *Tell Me About Yourself: chatbot conversational surveys*, ACM TOCHI. https://arxiv.org/abs/1905.10700
- Lee, Yamashita et al. 2020, *"I Hear You, I Feel You": encouraging deep self-disclosure through a chatbot*, CHI (and the dissertation). https://www.ideals.illinois.edu/items/121097
- SAMHSA TIP 35, *Enhancing Motivation for Change* (OARS). https://www.ncbi.nlm.nih.gov/books/NBK571068/
- MITI proficiency standards (R:Q 1:1, 50% open questions), PMC table. https://pmc.ncbi.nlm.nih.gov/articles/PMC3496395/table/T4
- Lyssn MITI 4.2.1 metrics guide. https://knowledge.lyssn.io/knowledge/lyssn-miti-metrics-guide
- Sharma et al. 2020, *A computational approach to understanding empathy in text-based mental health support* (EPITOME), EMNLP. https://aclanthology.org/2020.emnlp-main.425
- Wang et al. 2024, *PATIENT-Ψ: simulating patients*, EMNLP. https://aclanthology.org/2024.emnlp-main.711
- clem:todd, benchmarking task-oriented dialogue and simulator diversity. https://arxiv.org/pdf/2505.05445
- realsim, distributional realism of simulated users. https://arxiv.org/pdf/2605.02624
- USR-8, scoring a user simulator (cohort diversity). https://techcommunity.microsoft.com/blog/azure-ai-foundry-blog/how-to-score-a-user-simulator-introducing-usr-8/4523642
- Eval4Sim, persona consistency by stylometric authorship verification. https://arxiv.org/html/2603.02876v1
- Li, Weston & Roller 2019, *ACUTE-Eval*. https://arxiv.org/abs/1909.03087
- Smith et al. 2022, *Human evaluation of conversations is an open problem* (method sensitivity). https://arxiv.org/pdf/2201.04723
- APA health advisory on generative AI chatbots and wellness apps (Nov 2025). https://www.apa.org/topics/artificial-intelligence-machine-learning/health-advisory-chatbots-wellness-apps
- Chatbot responses to suicide and self-harm disclosures, systematic review, JMIR 2026. https://www.jmir.org/2026/1/e103517/PDF
