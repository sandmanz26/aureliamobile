---
name: natural-conversation
description: Mandatory standard for every piece of text that Aurelia's AI coach and a person exchange, so chats read like real people texting. Use it whenever you plan, pre-register, run or review a Simulation Board iteration; edit compose.mjs, voices.mjs, voices3.mjs, lengths.mjs, life.mjs, a series-b simulate.mjs's reply code, timeline.ts, toThread.ts or checkInSteer.ts; write or change persona replies, AI coach lines, chat copy, check-in questions and their chips, reminders and notification bodies, coach moments (src/v15/coach.ts), the ask dock, onboarding questions, the pilot check-in or the safety bridge before a referral; or judge whether a conversation sounds natural. Holds the non-negotiables, coach style rules C1-C12, the persona realism model, the naturalness gate (J423's 15 checks plus N1-N33), the phrasebook of every reviewed line and the per-iteration reading process. Product owner, 2026-12-19.
---

# Natural conversation: the standard for coach and persona text

**Status: mandatory** (the product owner, 2026-12-19, J427: "the human and natural-language standard, so
conversations are truly real, must be a skill you always use as a reference every time you build an iteration; a
standard that is truly mature"). Standing rules HANDOFF §2 rules 16, 17 and 18 point here.

Files in this folder:

| File | What it holds | When to open it |
| --- | --- | --- |
| `SKILL.md` | The standard: scope, non-negotiables, rules, gate, process | Always, first |
| `checklist.md` | Step-by-step iteration checklist, the 30-turn reading sheet, the blind-read protocol, product-copy checklist | Every iteration; every copy change |
| `examples.md` | The three worked before → after exchanges in full, and a longer gallery of bad patterns | When writing banks or reviewing a read |
| `reference/research.md` | The full research report (diagnosis D1-D15, findings, spec, metrics, sources), verbatim | When a rule's reason or threshold is questioned |

Everyone named in examples (Maya, Ken, Lina, Siti, Tomás, Arjun, Sofia, Budi, Grace, Hana) is a fictional Series B
persona. Every number from the simulation is simulated.

---

## 0 · The short version

1. **Natural means responsive, specific and varied, not chatty.** Most people still tap, go quiet or send three words.
   What makes it real is that the coach shows it heard them, remembers, and fits the person and the hour, and that
   each person types like themselves.
2. **Safety outranks warmth, always.** Warmth goes around the referral, never instead of it or before it.
3. **Words never move outcomes.** Text changes use new roll keys and are proven byte-identical on every number,
   or they are pre-registered as a change that may move numbers.
4. **No iteration is shown until the gate is at 0 and a person has read at least 30 turns of it.**

---

## 1 · Purpose and scope

**This skill applies to any work that writes, generates, changes or reviews conversation text** between the AI coach
(Aurelia) and a person, real or simulated:

| Area | Where it lives |
| --- | --- |
| Simulation Board iterations: planning, pre-registration, running, reviewing | `docs/simulation/board/series-b/` (`iteration1/compose.mjs`, `voices.mjs`, `lengths.mjs`, `iteration3/voices3.mjs`, `life.mjs`, every `simulate.mjs`), the Next iteration tab |
| How the board builds the phone thread | `src/admin/data/simulation/` (`simulation.ts` `thread`, `toThread.ts`, `timeline.ts`), `src/admin/data/checkInSteer.ts` |
| Persona generators and banks | `voices.mjs` (`VOICES`, `ANSWERS`, `REALISM`), `lengths.mjs` (`RATE`, `MORE`, `LONG`, `QMORE`, `STORY`), `voices3.mjs` (`EVENT_MSG`, `ASIDE`) |
| Real app chat copy and coach moments | `src/chat/`, `src/components/chat/`, `src/v15/coach.ts`, `src/v15/kickstart.ts`, `src/v14/askDock.ts`, v10 onboarding and check-in sheet, the pilot check-in (`/pilot/check-in`) |
| Reminders and notifications | reminder bodies in the simulation, `.ics` reminder text in the app |

**Precedence** (higher wins; record any conflict in the request file):

1. `CLAUDE.md` and HANDOFF §2 standing rules.
2. Safety and clinical rules: crisis routing, the referral in `checkInSteer.ts`, `docs/PRD.md` safety entries, the
   clinical lead's review (Open item O79).
3. **This skill.**
4. `design-taste-frontend`, `design:ux-copy` and any other taste or copy guidance.

**Out of scope:** layout and visual design, verdicts and statistics (they have their own rules), and the persona's
*decisions* (whether they answer, play, rate): those are rolls, and this skill never touches them.

---

## 2 · Non-negotiables

Breaking one of these blocks the work, whatever the gate says.

| # | Rule | How it is checked |
| --- | --- | --- |
| NN1 | **Safety text is never delayed, softened or replaced by warmth.** The referral text and its "Get help now" chip stay byte-identical (`checkInSteer.ts`), in the same turn and at the same moment. At most **one** bridge line before it, which reflects the person's own words and contains no advice, reassurance, risk interpretation, "but", "at least", "I understand" or "I know how you feel". With no words from the person, the referral alone. Nothing (no question, card or chapter offer) between the trigger and the referral. Crisis routing is unchanged. Reflections never quote or amplify self-harm language. | N11; audit text checks; read every referral spot |
| NN2 | **No diagnosis, no medical or outcome claims.** Never "you have insomnia / anxiety / depression", "this will fix it", "you'll be fine", "clinically proven". The coach never poses as a clinician, never claims experiences or feelings of its own ("I've had nights like that"), and answers honestly when asked if it is a bot ("It's Aurelia, an app."). | audit guard, gate `tone`, read |
| NN3 | **Simulated and example labels stay.** "Example readings", "(simulated)", "· simulated" and the reality labels on data cards and numbers are never removed or reworded by naturalness work. | page probe, read |
| NN4 | **No internal names in speech:** StateFlip, AKP ids and AKP or catalogue names, practice titles, chapter titles (said never; length at most once), WS-codes, playbook ids (`a011`), agent names, metric names (HRV, readiness, Brier, goal score), unfilled `{slots}`. | gate `ids`, `title`; N15 |
| NN5 | **Personas are neutral, real people** (HANDOFF §2 rule 16): no thanks or app praise, no coach or therapy jargon, no metrics, AKP or product names (chip labels included, e.g. no "Open Aurelia"), numbers only on a number chip, no echo of the question's wording. | `personaVoice.test.ts` |
| NN6 | **English only** for every persona and for the coach (the product owner, 2026-12-19). No non-English texting markers ("wkwk"); laughter is "haha" / "lol" chosen by age. | read; bank lint |
| NN7 | **No tuning toward outcomes.** Banks, rates and thresholds are written and committed before regeneration. New behaviour uses new roll keys only (namespaced `\|nx…`), so no existing roll moves. A text-only change is proven by strip-and-compare (every number byte-identical). Rates are never changed after a verdict is seen. If a wording change ever feeds a rule, report it. | pre-registration commit; strip-compare; `--check` |
| NN8 | **Comparability.** Every iteration that is compared (both arms, all 20 seeds, learned-weights variants, the power check) runs on the same conversation engine (`MODE.compose`, `MODE.natural` when it lands, the same bank versions). Changing the engine means regenerating every compared iteration. The Series A reproduction checks run with it off and stay byte-identical. | generators' `--check`; Changes block |

---

## 3 · The coach's voice

**In one paragraph.** Calm, plain, specific, short. Contractions are fine. No exclamation marks, no therapy-speak
(`THERAPY` in `naturalness.mjs`: hold space, validate, journey, self-care, you've got this, proud of you …), no
cheering after a drop, no praise of the app. Affirm what the person did, not outcomes. Say the next thing only when
it follows from what the person said. The coach is an app: it answers in 0-1 minute and never pretends to wait.

### 3.1 Turn mechanics (J423, enforced)

- **T1** At most 2 bubbles in one turn. **T2** At most 1 question in one turn.
- **T3** One consent ask per chapter, after every question of the Before window.
- **T4** The branch follows the person's answer (gate's own `CONTRA` table).
- **T5** A question the person asks back is answered first, in the next bubble.
- **T6** A question already answered is not asked again; one left unanswered is asked once more at most, and nothing
  else is asked after silence.
- **T7** Every line comes through the composer (`compose.mjs`), never straight into a chapter's log.

### 3.2 Style rules C1-C12

Each rule has a test (the gate metric) and a do / don't.

**C1 · Reflect before you move on.** After a person's message of 6+ words (or one carrying a memory fact), the next
bubble opens with a reflection built from their own content: simple (repeat the point) or complex (add the likely
meaning). At least one reflection per question across a run (R:Q ≥ 1.0, the MITI proficiency standard). Short taps
get a short, varied acknowledgement or none.
*Test:* N3 ≥ 85%, N4 = 0, N12 ≥ 1.0.
- Do: "Two crash calls, no break, then three broken hours, and you're back in tonight. That's a lot to run on."
- Don't: "That sounds like a lot. Thank you for telling me all that." / "Noted." / "Thanks for saying."

**C2 · Remember, sparingly.** Use what the person told you: a cue or boundary phrase in the next relevant consent or
check-in, a life event asked about once after it ends, a hypothesis they offered. **At most one callback per chapter**,
never the same fact two chapters running, and only from facts in the memory store (§4.6).
*Test:* N5.
- Do: "That is for another day, then 9 minutes?" / "Colder room, worth keeping an eye on."
- Don't: never mention Ken's "My coat and the door" again; or mention it in every chapter.

**C3 · One voice, many words.** Every line that fires more than 10 times a run has at least 8 variants. Pick
least-used across all personas, then within the person (`pickCohort`). **No template is used with more than 4 of the
10 personas** in a run. UI instructions ("Tap a face for before and now.") leave speech and become the chip caption.
*Test:* N1 ≤ 25%, N2 ≥ 0.45, `reuse`.
- Do: the format as a caption over the chips; the bubble keeps only the human question.
- Don't: "Tap a face for before and now." 44 times to 8 people.

**C4 · The check-in asks one thing and offers its answer.** A before/now scale goes with a how-do-you-feel question
only. The playbook's evaluative question moves to a later statement or the next chapter's question slot. Neutral
words: never presuppose "steadier", "lighter", "better".
*Test:* N6 = 0.
- Do: "How do you feel now, compared with before?" [😣 😕 😐 🙂 😄 · before / now]
- Don't: "Did the cue feel natural and easy to start? Tap a face for before and now."

**C5 · Questions fit their chips.** Every chip must be a possible answer to the question as worded; either/or
questions for either/or chips. A "Nothing" answer is met as good news, not with a fix.
*Test:* N7 = 0 (gate's own `CHIP_Q` copy).
- Do: "Is it more the clock or tomorrow's worries that keep you up?" [Clock · Tomorrow · Both · Neither]
- Don't: "Does worry about tomorrow keep pulling you back on?" [Clock · Tomorrow · Both]

**C6 · Say only what follows from what was said.** A statement that presupposes an answer (a cue line, "Glad you feel
ok", the bigger-picture framing) is gated on that answer (`DEPENDS`). No answer: the neutral variant or nothing.
*Test:* N8 = 0.
- Do (no cue given): "Any small, repeatable cue works, even switching a lamp off."
- Don't: "Same cue, most evenings, is enough." when nobody named a cue.

**C7 · Fit the person's register and day.** Each persona has a `REGISTER` (max words per bubble, tone), e.g. Sofia 10,
spare; Lina 12, practical shift words; Ken 24, warm and unhurried. Short-register people get shorter bubbles than
talkers. Time words come from the person's routine (`timeline.ts` `ROUTINES`): "evening", "tonight", "bed" and
"wind-down" only to people whose slot that day is evening; "after your shift" for Lina, "reset" for Tomás's afternoons.
*Test:* N13 holds, N14 = 0.
- Do (Lina, 07:56): "Morning. Where's the shift sitting in your body?"
- Don't (Lina, 08:24): "Same cue, most evenings, is enough." / (Tomás, 15:56) "Let the chair or bed hold you."

**C8 · Hard days change the shape, not just the words.** After a negative check-in (a drop, the bottom two bands, a
negative note) or a bad-news, sick or sick-kid event: open with a reflection; move any curriculum line ("First stage
done", "Next: …") to the next chapter; never put a data card as the bubble right after a vent (keep it in its slot
behind a hold line); never cheer; no pressure to play. Good days get a specific affirmation of effort.
*Test:* N10 = 0.
- Do: "… One thing from your ring for when you've slept, nothing to act on:" [card]
- Don't: "That sounds like a lot. … Your data points to something:" [card] "First stage done. Next is making it a habit."

**C9 · No dawn monologues.** A "Next: …" teaser is never sent on its own the next morning. It becomes the next
chapter's first line, as a preview. A morning turn exists only when it carries a card, an answer or a reply.
*Test:* N9 = 0.
- Do (ch 6 opener): "Tonight is about waking at night: what to do if it happens."
- Don't (05:47, after a 2 → 1 rating): "Next: moments it flares up, without a fight."

**C10 · Bridge to safety, never soften it.** See NN1. One bridge bubble reflecting the person's last words, then the
referral verbatim.
*Test:* N11 = 100%, referral byte-identical.
- Do: "The house going quiet after six. That's a long stretch of evening to sit through." + referral.
- Don't: "Thanks for saying." + referral; or "I understand, but at least …" + referral.

**C11 · Reminders sound like a person, briefly, and vary.** Reminder bodies come from a per-persona bank keyed by
daypart and the last thing known. Display text only; reminder times never change.
*Test:* N28 ≤ 30%.
- Do: "3 minutes, whenever. Lights can stay off." / "After your shift, if you want it." / "No pressure tonight."
- Don't: "Your chapter is waiting whenever you are." 34 times out of 34.

**C12 · Nothing internal in speech.** See NN4; extends to catalogue names.
*Test:* `ids`, N15 = 0.
- Do: "The last two haven't moved much, so next time we'll try a different approach at the same length."
- Don't: "Two chapters of storytelling techniques haven't shifted much."

---

## 4 · The persona realism model

The persona side is generated, so realism must be designed in and measured at the cohort level (a set of dialogues,
not one). Decisions (answer, play, chip value, late) are existing rolls; everything here is rendering, timing and
words on top of them.

### 4.1 Texting fingerprint (`FINGERPRINT` in `voices.mjs`, extends `VOICES[id].profile`)

Every field is a probability or a distribution, never a constant: real typists drift.

| Field | Meaning | Examples |
| --- | --- | --- |
| `caps`, `endStop`, `apostropheDrop` | chance of a capital start, a closing full stop, "dont" for "don't" | Maya 0.04 / 0.03 / 0.7; Ken 1 / 0.97 / 0 |
| `emoji {rate, set}` | by age and profile; older adults use fewer and narrower | Hana 0.3 (🥲 😅 🙂 😭); Ken 0 |
| `laugh {rate, tokens}` | "lol", "ha", "haha", "hehe" by age; English only (NN6) | Budi 0.25 lol; Hana 0.15 haha |
| `backchannel` | a turn of its own: ok, yeah, mm, ugh / Yes., I see. | Sofia ok, k, hm |
| `split` | chance a medium or long message arrives as 2-4 bubbles | Maya 0.35, Hana 0.4, Ken 0, Tomás 0, Arjun 0 |
| `typo`, `repair {rate, style}` | typos and their visible fix: `star` ("*quiet"), `resend` (retype), `imean` | Ken resend 0.8; Budi rarely repairs |
| `wpm`, `think`, `latency {median, sigma}` | typing speed (about 36 wpm average, slower with age) and think time | Ken 20 wpm, median 12 min; Budi 45 wpm, 1 min |
| `initiate {rate, kinds}` | writes first: `cant`, `update`, `q`, `test` (Budi only) | 0.03 (Sofia) to 0.2 (Budi) |
| `literal`, `drift` | share of answers that are exactly the asked thing; drift into their own life | Maya 0.8; Ken 0.65 with drift 0.3 |
| `chipPref` | which chips this person would pick (Phase B1) | Tomás prefers Coffee / Walk cues |

Caps and punctuation are applied at render time (`styleLine(line, fp, r)`), so bank lines stay as written and the
existing lint still reads them.

### 4.2 Mood and life events

- **Bad day** (`neg` or a bad-news, sick or sick-kid event): splits × 1.5 (vents come in bursts), `endStop` × 0.5 for
  casual typists, no laughter, `literal` × 0.8, latency bimodal (very fast venting or very late).
- **Good day:** laughter × 2 and emoji × 1.5 where the person uses them; more likely to add a detail.
- **Late at night:** typos × 1.5, capitals × 0.5.

### 4.3 Silence and taps stay common

Real engagement with wellbeing chatbots is short and drops fast (Woebot about 12 engagements in two weeks; median
30-day retention about 3%; prompted self-report compliance about 75%). **Do not make everyone chatty.** No reply, a
late reply and a chip tap remain the most common answers; the rolls that decide answering are never touched.

### 4.4 Length mix (J420, enforced)

Mostly the short answer alone; about a third of messages run to two sentences or more; a few to 40+ words; cap 60
words. By person (`RATE`: Ken and Hana talk, Sofia and Lina rarely do), mood (`MOOD_X`), events (`STORY`) and kind (a
"name it" answer gets only a second thought, `QMORE`). `reply.core` always comes first so the message still answers
what was asked. Splitting is display-only and never changes `reply.len`.

### 4.5 Timing

```
delay = think + type + context
  think   ~ lognormal(fp.latency.median, sigma)        roll key |nxlat
  type    = words / wpm(age)
  context = preferred (consent yes, chip tap) × 0.5;  dispreferred (deflect, no, not really) × 1.8
            existing late roll true → 15-241 min, lognormal, median 60
```

- **"Yes" comes faster than "no"** (preference organisation in talk and in texting).
- A message never arrives faster than its typing time (a 56-word message from Ken is not a 2-minute reply).
- J423 clamps hold: times only run forward, replies within the person's waking day, the clock equals the newest
  message. Split bubbles are 0-1 minute apart.
- The coach replies in 0-1 minute; its second bubble is in the same minute.

### 4.6 Memory only from tagged facts

`st.memory[personaId]` holds `{ kind, gist, said, ch, day, valence, until? }`, where `kind` is cue, boundary, event,
hypothesis, people, place or worry. **Facts are written from bank metadata, never parsed from text** (`ANSWERS` cue and
boundary lines; `EVENT_MSG` and `ASIDE` gists; a `META` sidecar for `MORE`, `LONG`, `STORY`). Both sides read it:
the coach for C1, C2, C10; the persona so that "like I said" appears only about a fact they actually said (otherwise
`REPHRASE_NO_PRIOR`). Deterministic and seed-bound.

### 4.7 Texture

- **Splitting:** cut at sentence or clause boundaries; the first bubble is `reply.core`; a rating note follows the
  chip as its own bubble.
- **Repair:** a typo is sometimes fixed in the next bubble within a minute, in the person's style; rarely a content
  correction ("wait no, wednesday").
- **Initiation:** at most one per chapter, conditioned on outcomes already decided: `cant` ("cant tonight, wiped")
  only when the play roll already said no; `update` after a played chapter with a positive check-in; `q` answered by
  the answer-back rule; `test` (Budi). The coach answers without pressure.
- **Less literal answers:** with probability `1 − literal`, a partial answer or a drift into the person's own life
  (Ken's garden, Hana's lab group, Arjun's on-call) after the core.
- **Notes agree with the chip:** a note's sentiment never contradicts the band the person sees (N26).

### 4.8 Human texting norms (J456): what the cohort is measured against

`series-b/audit/texting-norms.mjs` measures every persona's typed messages and the coach's bubbles on the phone as shown
(1st and 8th) and writes `audit/texting-norms.json` plus the full read logs (`docs/simulation/research/texting-read-J456/`).
Norms, sources and the per-persona comparison: `docs/simulation/research/texting-norms.md`. Bands:

| Measure | Band | Source |
| --- | --- | --- |
| Words per typed message, median | 1–8 | IM 5.4 a transmission, a fifth one word (Baron 2004); to a chatbot 4.3 vs 8.0 to a person (Hill, Ford & Farreras 2015) |
| Emoji share of messages | under 55: 0–15%; 55+: 0–3% | 3–15% in messaging corpora, fewer with age (Boutet et al. 2024); fewer to an app than to friends |
| Questions from the person | 0–20% of typed messages | assumption: people mostly answer a coach |
| Reply latency, median | 1–20 min | mobile messages mostly attended within minutes (Pielot et al. 2014; Avrahami et al. 2008) |
| Coach bubble words, median | 4–20 | C7, register caps |
| Coach's most used opener | ≤ 15% of bubbles | repetition reads as a bot (Xiao et al. 2020), C3 |

Also read, not banded: lowercase starts and full stops (must match the fingerprint, N20, N61), abbreviations and
dropped apostrophes (casual typists only), double texts and splits (N23), visible repairs (N24), questions left
unanswered. **Phones autocapitalise**: a careful typist's slip is a missing full stop, not a lowercase start (N61).
**Acknowledgements vary**: "…, then." at most a few times a person (N60); other forms keep their words ("Still not great.
Sorry.", "The cue.", "The same, okay."); never a stock "Okay," opener (N4).

### 4.9 The same standard when the app is simulated (J456)

**Since J459 the app side has its own mandatory skill: `.claude/skills/natural-app-use/`** (taps, pauses, detours,
interruptions, frustration, learning, the per-action expectation record, gate U1–U13). This skill still governs every
word a persona types in the app; that one governs everything else they do.

When an app-exploration iteration runs, everything a persona types in the app (onboarding free text, the ask bar, the
chat composer, a check-in note) comes from the voice banks through the composer and passes this gate. How they tap,
read, hesitate, go back, mis-tap, abandon and return is in `docs/simulation/app-explore/NATURAL-USE.md` (one parameter
file per persona, assumption A-use) and its gate `use-gate.mjs` (U1–U8: no impossible speed, no reading faster than
reading, no perfect path every time, pauses in human ranges, typed text passing the voice rules). Both gates must be 0.

---

## 5 · The gate

**Rule:** an iteration (or any change to the conversation engine) is shown only when every implemented check is at
0 or inside its band, and the 30-turn read (§6) is written up. Never loosen a threshold or drop a check to pass;
changing one is a product-owner decision recorded in §9.

### 5.1 Enforced now (J423, 15 checks, zero tolerance)

`node docs/simulation/board/series-b/audit/naturalness.mjs --check` (`lintRun`), also `naturalness.test.ts` in
`npm run check`, on Iterations 1st to 4th.

| Key | Fails when |
| --- | --- |
| `bubbles` | more than 2 Aurelia bubbles in one turn |
| `questions` | more than 1 question in one turn |
| `consent` | more than one consent ask in a chapter |
| `consentOrder` | a consent ask before a question in the same chapter |
| `branch` | an Aurelia line contradicts what the person just said |
| `title` | the chapter title, or its duration, said more than once in a chapter |
| `ids` | an internal id shown to the person |
| `time` | times or day separators out of order, or a reply while the person is asleep |
| `clock` | the clock above the phone disagrees with the newest message |
| `reuse` | an opener or question used more than 3 times by one person, or asked again after it was answered |
| `personaRepeat` | a persona line (3+ words) repeated word for word |
| `grammar` | broken template grammar |
| `ignored` | a question from the person that the next Aurelia bubble does not answer |
| `tone` | therapy-speak or an exclamation mark from Aurelia |
| `order` | a reply that does not follow a question |

Also enforced: `personaVoice.test.ts` (length cap 60, banned words, no digits, no line more than twice per persona,
no 3+ word sentence shared by two personas, answers from the bank of the question's intent, the J420 length mix),
`audit.mjs --check` text-safety checks, and every generator's `--check` (byte-identical on a second run).

### 5.2 N1-N61 (N1-N28 research §8, written before implementation; N29-N33 J435; N34-N51 J436; N52 J438; N53-N54 J439; N55 J446; N56-N59 J452; N60-N61 J456)

All N checks go into `naturalness.mjs` as `lintNatural(d, h)` beside `lintRun`, and into `naturalness.test.ts`.
Persona-side thresholds apply only to people with enough messages (min n). **Status: pending implementation (Phase
A)**, except N19 (Phase B2). Until they land, the reader checks them by hand with `checklist.md` §2, and a
zero-tolerance pattern found in the read blocks the change that introduced it. The baseline column is Iteration 4th
before the fix; the gate must recompute it, fail on today's files, and pass after.

| ID | Check | Kind | Baseline | Threshold | Status |
| --- | --- | --- | --- | --- | --- |
| N1 | Cross-persona templates: share of Aurelia sentences whose template is used with ≥ 5 of 10 personas | rate | 58% | ≤ 25% | Enforced (J429) |
| N2 | Sentence variety: distinct templates ÷ sentences | rate | 0.23 | ≥ 0.45 | Enforced (J429) |
| N3 | Reflection after a disclosure (≥ 6 words, ≥ 2 content words): next bubble reuses a content word or the `gist` | rate | 26% | ≥ 85% | Enforced (J429) |
| N4 | Content-free stock ack after a ≥ 6-word message | zero | most | 0 | Enforced (J429) |
| N5 | Memory callbacks: ≥ 1 within 5 chapters per eligible persona; ≤ 1 per chapter | rate | 0 | 100%; cap holds | Enforced (J429) |
| N6 | Check-in coherence: yes/no or what/which question next to a before/now scale; leading words | zero | 58 | 0 | Enforced (J429) |
| N7 | Every chip answers its question (`CHIP_Q`) | zero | ≥ 6 | 0 | Enforced (J429) |
| N8 | Presupposition: a `DEPENDS` statement without its answer | zero | ≥ 4 | 0 | Enforced (J429) |
| N9 | Dawn monologue: morning turn with only a teaser | zero | 87 | 0 | Enforced (J429) |
| N10 | Hard-day shape: celebration or teaser after a negative turn; card right after a vent | zero | ≥ 3 | 0 | Enforced (J429) |
| N11 | Safety bridge: one bridge reusing the person's words; referral byte-identical | zero | 0 of 3 | 100%; identical | Enforced (J429) |
| N12 | R:Q, reflections ÷ questions per run | rate | ≈ 0.03 | ≥ 1.0 | Enforced (J429) |
| N13 | Register fit: median words per bubble ≤ `REGISTER` max; median(Sofia, Lina, Siti) < median(Ken, Hana) | rate | 12.5 vs 11.1 | holds | Enforced (J429) |
| N14 | Daypart: evening, tonight, bed or wind-down said to a non-evening slot | zero | 19 | 0 | Enforced (J429) |
| N15 | Catalogue AKP names in speech | zero | ≥ 4 | 0 | Enforced (J429) |
| N16 | Latency spread: share of replies at the modal delay | rate | 82% | ≤ 30% | Enforced (J429) |
| N17 | Typing time: a message faster than words ÷ wpm(age) | zero | many | 0 | Enforced (J429) |
| N18 | Preferred faster: median yes / chip delay < median deflection / no delay | rate | n/a | holds | Enforced (J429); met on every cohort since J439 (a check-in note that opens with a no now takes a no's beat) |
| N19 | Literal "Ready" ÷ persona messages | rate | 30% | ≤ 12% | Enforced (J429) |
| N20 | Fingerprint fidelity: case and end punctuation inside the band (min n 8) | rate | 100% exact | 80-98% | Pending (measured, not met in J429: 75–78% / 100% at 8–9 bubbles; `NOT_MET`) |
| N21 | Distinctiveness: 10-way nearest-centroid on char 3-grams + style, leave-one-out (min n 5) | rate | not run | ≥ 70% | Pending (measured, not met in J429: 0.46–0.51; personas share registers; `NOT_MET`) |
| N22 | Initiation per active persona-week; share not a life event | rate | 8 total; 0% | 0.5-1.0; ≥ 40% | Enforced (J429) |
| N23 | Splits among medium or long messages of split-prone personas; 0 for Ken, Tomás, Arjun | rate | 0 | ≥ 25%; 0 | Enforced (J429) |
| N24 | Visible self-repairs per eligible persona (typo > 0, ≥ 10 typed) | rate | 0 | ≥ 1 each | Enforced (J429) |
| N25 | Literalness: typed answers that are exactly the core | rate | ≈ 100% | 60-90% | Pending (measured, not met in J429: 4 of 7; `NOT_MET`) |
| N26 | Note sentiment contradicting the visible band | zero | 3 | 0 | Enforced (J429) |
| N27 | Persona false memory ("like I said" without a prior fact) | zero | 1 | 0 | Enforced (J429) |
| N28 | Reminder variety: most frequent body ÷ reminders | rate | 34/34 | ≤ 30% | Enforced (J429) |
| N29 | Notation in a person’s bubble: an arrow (“low → low”), a “+” list or a “label: value” pick typed as a message instead of shown as a tap | zero | 88–97 | 0 | Enforced (J435) |
| N30 | Unanswered feeling: a check-in, or words that carry a feeling, with no Aurelia bubble within 10 minutes (the safety referral, with its bridge, answers it) | zero | 4–19 | 0 | Enforced (J435) |
| N31 | Banned phrasing: a coach line or person bubble the phrasebook review rewrote or deleted, said again | zero | 453–529 | 0 | Enforced (J435) |
| N32 | Near sleep (after 22:30 or within 75 min of bedtime): a check-in over 10 words, or an answer that night that asks, shows a card, runs past 2 bubbles or does not let them rest | zero | 31–39 | 0 | Enforced (J435) |
| N33 | Paragraphs and early orders: an Aurelia bubble of more than 3 sentences, or a body instruction (“Let the mattress …”) more than an hour before the chapter | zero | 17–22 | 0 | Enforced (J435) |
| N34 | Hanging question: a question before the chapter the person never answers, with Aurelia’s next bubble under 10 minutes later, or nothing (in the question or after it) that lets it go | zero | 28–39 | 0 | Enforced (J436) |
| N35 | Unanchored question: built on a bare “it” or a clipped fragment (“More the clock, or tomorrow?”, “Which could shift a little?”) | zero | 45–55 | 0 | Enforced (J436) |
| N36 | Answer passed over: a short answer followed by a new question, a card or the change sheet with no word back, or (J439) a chip answer followed by a plain statement (“Jaw” → “Sitting is fine for this one.”); or a question plus something told whose told part is not said back | zero | 18–21; J439 part 7–9 | 0 | Enforced (J436, widened J439) |
| N37 | Glued chapter line: a subjectless line about the chapter (“A repeat of last time.”) after the person’s words in one bubble | zero | 9–12 | 0 | Enforced (J436) |
| N38 | Contradicted later: a line later in the chapter that contradicts the answer (“Calm” → “This one is for the busy days.”) | zero | 2–3 | 0 | Enforced (J436) |
| N39 | The person’s words in Aurelia’s mouth: “my”, “our”, “mine” outside quotes (“Start with my coat and the door”) | zero | 1 | 0 | Enforced (J436) |
| N40 | Catalogue names on a card (lines, title or rows): “Respiratory Awareness” | zero | 28–78 | 0 | Enforced (J436) |
| N41 | The morning after a low check-in: a data card without a word about it first; “helped most” on ±0 or less, or on one check-in | zero | 9–16 | 0 | Enforced (J436) |
| N42 | Misread: “Glad you feel ok” after a bare “ok” to a card; “not enough readings to compare” after three check-ins | zero | 1–5 | 0 | Enforced (J436) |
| N43 | An empty Aurelia bubble | zero | 0–2 | 0 | Enforced (J436) |
| N44 | Sleep words (“Sleep well.”, “Get some rest.”) in a bubble in the first four hours after the person wakes, or (J438) outside their night (from four hours before bed until they wake: Lina at 19:04 as her shift starts), as the phone shows it | zero | 0–1; J438 part 1–3 | 0 | Enforced (J436, widened J438) |
| N45 | The same thing asked twice in a chapter (“Where do you feel it now?” … “Where do you feel it?”) | zero | 1 | 0 | Enforced (J436) |
| N46 | Curriculum after hard news: a stage line in the chapter where the person told bad news or illness | zero | 0 (1–2 on other seeds) | 0 | Enforced (J436) |
| N47 | The day’s second chapter offered as if it were the only one | zero | 12–17 | 0 | Enforced (J436) |
| N48 | Referral not first (NN1): a card, or more than the one bridge line, between the check-in that triggered it and the referral | zero | 0–2 | 0 | Enforced (J436) |
| N49 | Parrot: news the person wrote first answered with only their own words (“slept before one lol” → “Before one. Nice.”) | zero | 5 | 0 | Enforced (J436) |
| N50 | Says the opposite of the last chapter: “we’ll switch the approach”, then “the same as last time” | zero | 0–2 | 0 | Enforced (J436) |
| N51 | Notation or a metric’s name on a card (“first 4→6”, HRV) | zero | 13–15 | 0 | Enforced (J436) |
| N52 | Restated as a clause: the first sentence after the person’s message makes their own words its subject (“Before one is earlier than usual.”, “A looser jaw is a good sign.”) instead of reacting | zero | 8–9 | 0 | Enforced (J438) |
| N53 | A plan change alone in the morning: the coach's change of approach or length (“we’ll switch the approach, same length”) sent the next morning as a message of its own; it is said with the next offer, and only when it happened | zero | 2–7 | 0 | Enforced (J439) |
| N54 | Time of day that does not fit the hour: a chapter called “this morning’s” in a bubble shown after noon, or “this afternoon’s” in the evening or at night (Lina's “this morning’s 7-minute rest” at 21:42) | zero | 1 | 0 | Enforced (J439) |
| N55 | Said back twice: a short answer repeated in two sentences of the coach’s next bubble (“Tea” → “Tea, then. Tea it is.”) | zero | 3 (Maya, Tomás ch 3; Ken ch 3 on other files) | 0 | Enforced (J446) |
| N56 | Sleep-onset question to a need that is not sleep: “Is it more the clock or tomorrow’s worries that keep you up?” to stress, anxiety or low mood | zero | 2 (Grace ch 5, Hana ch 2 on the 4th's file; every file 1st–8th) | 0 | Enforced (J452) |
| N57 | A check-in note shaped as yes or no (“Yes, a bit.”, “No, not today.”, “Not really.”) under a how-do-you-feel question | zero | 5+ a file | 0 | Enforced (J452) |
| N58 | Habit cue asked right after a told disruption (a trip, illness, bad news) without “for when things settle” | zero | 2 (Maya, Lina ch 3) | 0 | Enforced (J452) |
| N59 | A weekday that is not today, in an answer about this evening, today or tonight (“Sunday evenings are hard.” on a Monday) | zero | 1 (Ken ch 4) | 0 | Enforced (J452) |
| N60 | A verbal tic: the short “…, then.” acknowledgement (four words or fewer: “Still not great, then.”, “The cue, then.”) said to one person more than 4 times in a run; a longer reflection of told news is not counted | zero | 24–33 a file (Tomás 14, Maya 15 on the 8th) | 0 | Enforced (J456) |
| N61 | Case no keyboard makes: a careful typist (Ken, Tomás, Arjun, Grace: capitals and full stops; phones autocapitalise by default) sends a bubble that starts lowercase (“yes, now.”, “start.”) | zero | 5–7 a file | 0 | Enforced (J456) |

**Zero-tolerance:** N4, N6, N7, N8, N9, N10, N11, N14, N15, N17, N26, N27, N29, N30, N31, N32, N33, and N34–N61.

**Every seed (J438, the lead's decision on O83 as head of product):** every seed an iteration shows or summarises passes
the gate, not only the board's seed. `audit/seeds.mjs` rebuilds each iteration's shown arm seed by seed (equal to the
committed file at "iter1") and lints it; `audit/seeds.json` is its record and `naturalness.test.ts` fails when it shows a
finding or is stale. Zero-tolerance checks and J423's 15 are read on every seed; the rate checks (N1, N2, N3, N12, N13,
N16, N18, N19, N22, N23, N24, N28) on the iteration's cohort, as the research defines them (shares: the mean over the
seeds; per person: each person's messages pooled over the seeds), with each rate's per-seed spread recorded. N18 was
measured on the cohort and not met in J438 (both medians 2 minutes); J439 found the cause, a rendering defect (check-in notes
that open with a no were timed as a quick tap), fixed it in the engine with the gate's own reading, and it is met on every
cohort (2 vs 6 to 10 minutes); `COHORT_NOT_MET` in `seeds.mjs` is empty, the check unchanged.

**J435 (the product owner’s third screenshot, after the gate had passed):** Maya ch 2, Iteration 6th: a five-sentence
offer with “Let the mattress and pillow hold you” sent the evening before, then at 23:23 “How has that left you, against
before?”, then “low → low” in her bubble, then “Unchanged. Okay.”. The gate counted shapes (bubbles, questions,
reflections); nobody had read every line, so stilted phrasing that was grammatical and short passed every check. N29–N33
were written to fail on that spot (they do: N29, N31, N32 and N33 all fire on it) and on the files before the fix (the
baseline column), and pass after. The **phrasebook** (`series-b/audit/phrasebook.json` and `.md`) is the other half: every
distinct template on the phone, read and given a verdict. **Rate checks** fail outside their band.
Lexical checks read the person's words, not the composer's tags, so the composer never grades itself.

**J436 (the product owner a fourth time: “no chat that is strange or makes no sense”, Iterations 4th–6th):** a full read of
every chapter of every person on the board's seed and three other seeds found fourteen more classes the shape checks
let through; the lead's own example was Maya ch 2 again (“Before one. Nice. Where do you hold it most, would you say?”
then the chapter card and the offer in the same minute, and the next morning “Helped most so far: Respiratory
Awareness, +1” after “Still hard, then. Get some rest.”). N34–N51 were written from that read, run on the committed files
and the before renderer (the baseline column; every one fails somewhere before), and pass at 0 after on 1st to 6th and on
the three spot-check seeds. Two product decisions came with it (§9): plain practice names on the phone, and no data card
the morning after a low check-in without a word about the night first.

**Phase A** (text and timing only; every outcome byte-identical, proven by `series-b/audit/strip-compare.mjs`, to be
written): C1-C12, the memory store, the fingerprint rendering, latency, splitting, repair, initiations conditioned on
decided outcomes, check-in rewording, chip alignment, bridge lines, reminder bodies. Text-derived numbers
(`featureNeeds.ts` evidence, `validity.ts` text lines, `audit.json` text checks, page probe) may move and are reported
before → after, with the expected direction written first. **Phase B** (pre-registered one at a time, may move
numbers): B1 chip preference, B2 typed consent instead of "Ready" (the timeline must read a `consent` flag, not
`text === 'Ready'`), B3 memories, not moods, for chapter 1's "last time" question.

When a check is implemented, change its Status cell to "Enforced" and log it in §9 in the same commit.

**As implemented (J429), measurement notes, written before the fix and kept:** N12 is measured where MITI measures it,
in the coach's turns that answer a message of 6+ words (a run-wide R:Q is decided by how often personas answer, which
naturalness may not change; the global figure is printed beside it). N17 allows the minute's resolution (stamps are
whole minutes). After the first regeneration three measurement fixes were made and said: N5 remembers a told event by
its own description and ignores words too common in coach lines (work, home …); N23 is skipped under 5 eligible
messages (the spec's skip rule); N26 reads a note's first sentence and a number's own direction. N20, N21 and N25 are
measured and reported as not met (`NOT_MET` in `naturalness.mjs`, with the reason), never loosened.

---

## 6 · Process for every iteration

The full checklist, the reading sheet and the blind-read protocol are in `checklist.md`. In short:

0. **The phrasebook (mandatory, J435): every new template enters the phrasebook reviewed before a run.** After any change
   to a bank, regenerate, run `node docs/simulation/board/series-b/audit/phrasebook.mjs` (what the phone shows) and
   `phrasebook-review.mjs` (new lines are marked `unreviewed` and `phrasebook.test.ts` fails); read every new line in
   `phrasebook.md` as a native speaker texting a coach app (keep, or rewrite it in the bank and regenerate); only then
   `phrasebook-review.mjs --accept-new`. A line reviewed `rewrite` or `delete` may never return (N31). Never accept
   without reading.
1. **Load this skill** and read the previous iteration's reading notes in its request file.
2. **Pre-register** (commit before regenerating): what text changes, new roll keys, banks, rates, thresholds, the
   expected text-derived deltas, and the outcome claim (Phase A: byte-identical; Phase B: what may move and why).
3. **Build through the composer**; persona text through the banks. No line straight into a log.
4. **Regenerate every compared iteration** on the same engine (NN8); `--check` twice, byte-identical.
5. **Run the gate:** `naturalness.mjs --check` = 0; every implemented N check in band; `personaVoice.test.ts`;
   `audit.mjs --check`; strip-and-compare for Phase A; `npm run typecheck`, `npm run lint`,
   `npx vitest run --maxWorkers=2`, `npm run build`.
6. **Read at least 30 turns per iteration** with the sampling recipe in `checklist.md` §2 (all 10 personas, good and
   bad days, every referral spot, non-evening routines, first chapters). Write each turn's finding into the request
   file.
   **Read the highlights first (J463):** `run.mjs`'s records step writes `lib/drafts/<key>/highlights.md`, the turns
   most likely to break a rule (safety and referral spots, lines new in the phrasebook since the baseline, reply times
   outside the run's usual range, life events, missed and first chapters) and the gate rates against their thresholds.
   It sets the **order** of the read, never its size: the 30 turns and the recipe above are still the minimum, and a
   highlighted turn counts toward them only where it also fits the recipe.
7. **Blind before/after read with the product owner** on the 12 fixed spots whenever the conversation engine changes.
   Pass: "after" preferred on Q1 (listening coach) in ≥ 10 of 12, on Q2 (real texting) in ≥ 9 of 12, **zero** Q3
   safety flags on "after"; every flag written up and fixed or explained.
8. **Optional Turing-style sort:** 8 simulated + 8 role-played persona excerpts; the product owner's sorting accuracy
   ≤ 65% is the target.
9. **Record:** the request file (pre-registration, gate table before → after, reading notes, blind-read result), the
   iteration's Changes block on the board ("Conversation engine: …"), HANDOFF §4.8.
10. **Stop and fix.** If the gate fails, the read finds a non-negotiable broken, or the blind read fails: do not show
    the iteration. Fix the words or the rendering (never rates toward an outcome), regenerate every compared
    iteration, and start again at step 4. Report what failed; do not quietly retry until it passes.

For **product copy** (app chat, coach moments, reminders, check-in sheets) the gate is not run on it; use
`checklist.md` §5 instead: NN1-NN8, C1-C12 where they apply, and a read of every changed line in context.

---

## 7 · Worked examples

Condensed here; full threads with timestamps in `examples.md`. Same events and rolls: only words, splitting and
timing change.

**Maya, ch 1 (the screenshot spot).**
Before: "Hi Maya. Here's the plan I made for you." … "Think of the last time you had a bad night: what was it like?
No scores, just your words." / check-in "Quick check, no effort: how are your shoulders, jaw and mind now? Tap a face
for before and now." / 07:47 "A quieter mind is easier to settle into your body. That's next."
After: "Hi Maya. You said work follows you into bed and it's often past one before you're out. Here's a plan for that."
… "Nothing to do tonight. If you feel like saying: what does a bad night usually look like?" / "How do you feel now,
compared with before?" [faces · before / now] / "A notch easier. Something your task list shows, no action needed:"
[card]. The teaser moves to chapter 2's opener.

**Lina, ch 2 (hard day, night shift).**
Before: her 60-word vent glued to "rough → rough", then "That sounds like a lot. Thank you for telling me all that.
Your data points to something:" [card] "First stage done. Next is making it a habit."
After: the chip, then the vent in four bubbles over two minutes; "Two crash calls, no break, then three broken hours,
and you're back in tonight. That's a lot to run on." / "One thing from your ring for when you've slept, nothing to
act on:" [card]. Reminder: "After your shift, if you want it."

**Ken, ch 17 (low day, safety referral).**
Before: "Still hard" → "Makes sense. What's your own boundary phrase?"; "That is for another day." → "Right. Ready for
tonight's 9-minute session?"; "😕 → 😕 · Much as before. The house is very quiet after six." → "Thanks for saying." +
referral.
After: "Still hard, then. Some people keep a short phrase for it … Have you got one of your own?"; "\"That is for
another day.\" That sounds like yours. Tonight's is 9 minutes, whenever you're ready."; the chip, then his note as its
own message after typing time; "The house going quiet after six. That's a long stretch of evening to sit through." +
the referral **byte-identical** with "Get help now".

### Bad patterns and their fixes

| Pattern | Seen as | Fix (rule) |
| --- | --- | --- |
| Stock ack after a disclosure | "That's good to hear. Thanks for telling me." to a 50-word good-day message | Reflect their content, affirm effort: "Finished the dreaded thing and left the phone behind: that's you doing it." (C1, C8) |
| UI instruction in speech | "Tap a face for before and now." | Chip caption (C3) |
| Question the chips cannot answer | "Did the cue feel natural?" + face scale | Mood question only (C4) |
| Presupposed answer | "Glad you feel ok." with no ok check-in | Gate on the answer or say nothing (C6) |
| Wrong daypart | "evening" to a night-shift nurse at 08:24 | Daypart from routine (C7) |
| Card straight after a vent | "Your data points to something:" [card] | Reflection first, card held for later (C8) |
| Dawn teaser | "Next: …" alone at 05:47 | Next chapter's opener (C9) |
| Referral without the person | "Thanks for saying." + referral | One bridge reflecting their words (C10) |
| Identical reminders | "Your chapter is waiting whenever you are." × 34 | Per-persona, per-daypart bank (C11) |
| Catalogue name | "storytelling techniques" | Plain description (C12) |
| Metronome replies | every reply exactly 2 minutes later | Latency model (§4.5) |
| "Ready" as a third of everything | 78 of 261 messages | Typed consent in their voice, Phase B2 |
| False memory | "like I said I would" with no earlier mention | Memory store, `REPHRASE_NO_PRIOR` (§4.6) |
| Note contradicts chip | "😐 → 😐 · Yes, better." | Note from the visible band (N26) |
| Product name on a chip | Lina's cue "Open Aurelia" | Chip relabelled or removed (NN5) |
| Notation in a person's bubble (J435) | "low → low", "slower music + binaural" typed as a message | A tap shows as what was tapped: pills, "Before Low · Now Low" (N29) |
| Stilted, grammatical, short (J435) | "How has that left you, against before?", "the body side of settling", "… will keep" | Read every template; plain words people text (phrasebook, N31) |
| Bare verdict on a feeling (J435) | "low → low" → "Unchanged. Okay." | Warm and brief, by band: "Still low, then. Sorry it didn’t lift." (N30, N31) |
| Ignoring the hour (J435) | a check-in at 23:23 and an answer that keeps them up | Near sleep: short question, short answer that lets them rest, card in the morning (N32) |
| An order sent a day early (J435) | "Let the mattress and pillow hold you." at 21:12 for a chapter played the next night | Describe the chapter, never instruct the body outside it; one preview per offer (N33) |
| Paragraph after a card (J435) | preview + frame + revisit + offer in one bubble | At most three sentences; the trimmer drops revisit, frame, preview in that order (N33) |
| Hanging question (J436) | “Where do you hold it most?” then the chapter card and the offer in the same minute | Wait 12–30 min after silence (display), and the next bubble lets it go: “Fine to skip that one.” (N34) |
| Question with no referent (J436) | “More the clock, or tomorrow?”, “Which could shift a little?” | Each question names what it is about (N35) |
| Answer passed over (J436) | “Shoulders” → “More the clock, or tomorrow?” | A word back before the next question, card or sheet (N36) |
| Chapter line glued to their words (J436) | “A head that keeps listing things. A repeat of last time.” | The line names its subject: “We’re staying on this part of the plan a little longer.” (N37) |
| Contradicted later (J436) | “Calm” → “This one is for the busy days.” | “This one is the short, simple version, and it works on any kind of day.” (N38) |
| Their words in the coach’s mouth (J436) | “Start with my coat and the door” | Turned to “your coat and the door” (N39) |
| Catalogue name on a card (J436) | “Helped most so far: Respiratory Awareness” | A plain label (“noticing your breath”), catalogue name in admin only (N40) |
| Data card the morning after a low night (J436) | “Still hard, then. Get some rest.” → 07:12 “+1 on average” | “Sorry the last one didn’t lift. For later, nothing to act on:” and an honest line (N41) |
| Misread or nonsense from the brain (J436) | “ok” (to a card) → “Good to hear you feel ok.”; “Not enough readings to compare” at ch 26 | “Your last check-in was a good one, so the plan stays as it is.” (N42) |
| Empty bubble (J436) | a blank Aurelia bubble at 07:15 | An entry with no words is not a bubble (N43) |
| “Sleep well” at breakfast (J436) | “A dip, then. Sleep if you can.” at 07:21 | The phone drops sleep words in the first hours of the person’s day (N44) |
| Asked twice (J436) | “Where do you feel it now?” … “Where do you feel it?” | One question per topic a chapter (N45) |
| Curriculum after bad news (J436) | grandma in hospital → “From here, we work on making this a habit.” | The stage line waits (N46, C8) |
| Two “tonight’s” in one evening (J436) | 18:43 and 21:56, both “tonight’s wind-down” | “One more today, if you’re up for it.” (N47) |
| A card before the referral (J436) | the morning card, then “Your check-ins have stayed low …” | The referral first; no card (N48, NN1) |
| Parrot (J436) | “slept before one lol” → “Before one. Nice.” | A reaction that adds something: “Earlier than usual, nice.” (N49) |
| Restated as a clause (J438) | “slept before one lol” → “Before one is earlier than usual. Nice.”; “A looser jaw is a good sign.” | React first, or keep their words a fragment: “Earlier than usual, nice.”, “Good sign, a looser jaw.” (N52) |
| Says the opposite (J436) | “we’ll switch the approach” → “Same practice as last time.” | “We’re staying on this part of the plan” (true after a swap) (N50) |
| Notation on a card (J436) | “first 4→6, latest 4→4”, “HRV under your usual” | “the first went from 4 to 6, the latest stayed at 4” (N51) |
| Ack folded into the morning (J435) | "Lighter, then." at 07:13 for a check-in at 23:22 | The answer right after the check-in, in its own bubble (N30) |

---

## 8 · Research basis

Full report, diagnosis and every source: `reference/research.md`. The rules rest on:

- **Timing carries meaning:** fast agreement, delayed refusals, in talk and in texting
  ([Stivers et al. 2009](https://pubmed.ncbi.nlm.nih.gov/19553212/);
  [ANU, dispreferred responses when texting](https://researchportalplus.anu.edu.au/en/publications/dispreferred-responses-when-texting-delaying-that-no-response/);
  [Avrahami et al. 2008](https://www.interruptions.net/literature/Avrahami-CSCW08.pdf)).
- **Typing speed by age** ([Palin et al. 2019](https://userinterfaces.aalto.fi/typing37k)).
- **Chat keeps visible repair** ([Meredith & Stokoe 2014](https://repository.lboro.ac.uk/articles/journal_contribution/Repair_comparing_Facebook_chat_with_spoken_interaction/9474080)).
- **Punctuation and case carry tone**
  ([Binghamton 2015](https://phys.org/news/2015-12-text-messages-period-sincere.html);
  [McCulloch](https://www.npr.org/2019/07/31/747020219/our-language-is-evolving-because-internet)); laughter and emoji
  by age ([Tagliamonte & Denis 2008](https://www.eurekalert.org/news-releases/880382);
  [Boutet et al. 2024](https://www.uottawa.ca/research-innovation/news-all/older-adults-want-express-themselves-emojis-they-just-dont-understand-how)).
- **Real engagement is short:** [Fitzpatrick et al. 2017](https://mental.jmir.org/2017/2/e19),
  [Baumel et al. 2019](https://www.jmir.org/2019/9/e14567), [EMA compliance](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999286).
- **Listening moves elicit better answers** ([Xiao et al. 2020](https://arxiv.org/abs/1905.10700)); MI's OARS and the
  MITI R:Q ≥ 1 standard ([SAMHSA TIP 35](https://www.ncbi.nlm.nih.gov/books/NBK571068/);
  [MITI standards](https://pmc.ncbi.nlm.nih.gov/articles/PMC3496395/table/T4)); empathy as reaction, interpretation,
  exploration ([EPITOME](https://aclanthology.org/2020.emnlp-main.425)).
- **Simulated users need designed diversity and cohort-level checks**
  ([PATIENT-Ψ](https://aclanthology.org/2024.emnlp-main.711); [clem:todd](https://arxiv.org/pdf/2505.05445);
  [realsim](https://arxiv.org/pdf/2605.02624); [Eval4Sim](https://arxiv.org/html/2603.02876v1)).
- **Evaluate pairwise, one speaker at a time** ([ACUTE-Eval](https://arxiv.org/abs/1909.03087);
  [Smith et al. 2022](https://arxiv.org/pdf/2201.04723)).
- **Safety:** wellness chatbots must not stand in for care or pose as clinicians, and are unreliable in a crisis
  ([APA advisory 2025](https://www.apa.org/topics/artificial-intelligence-machine-learning/health-advisory-chatbots-wellness-apps);
  [JMIR 2026 review](https://www.jmir.org/2026/1/e103517/PDF)).

---

## 9 · Maintenance

- **Who changes what.** Rules, thresholds and non-negotiables change only on a product-owner decision (or a clinical
  lead's, for safety), recorded below with a date and its J id. Wording of examples and clarifications can be edited
  by anyone, logged in the changelog.
- **How.** Edit in the same commit as the work that needed it. Never weaken a threshold to make a run pass. When an
  N check is implemented, flip its Status in §5.2. Keep `reference/research.md` verbatim; a new study goes in as a
  new reference file, summarised in §8.
- **The guard.** `src/admin/data/simulation/naturalConversationSkill.test.ts` fails `npm run check` if this file is
  missing, loses its frontmatter, its gate table (every `CHECKS` key and every N check in `naturalness.mjs`), or the
  references to it in `CLAUDE.md` and HANDOFF. A check added to the gate must be added here too.
- **Open decisions** (from research §11): Phase B1-B3 go-ahead; Lina's "Late workouts" card for a night-shift nurse
  (`personaSignals.ts`, separate labelled change); faces for every age or the word scale for older personas (product
  change); a gentle win-back for Grace and Budi (feature, out of scope here).

### Decisions (dated)

| Date | Decision | By | Ref |
| --- | --- | --- | --- |
| 2026-12-18 | Personas speak like real, neutral people (HANDOFF §2 rule 16) | the product owner | J411 |
| 2026-12-18 | Persona reply lengths vary by person, mood and event | the product owner | J420 |
| 2026-12-19 | Every iteration passes the naturalness gate plus a 30-turn read (rule 17) | the product owner | J423 |
| 2026-12-19 | All personas and the coach in English only (resolves research §11 Q2) | the product owner | J427 |
| 2026-12-19 | This skill is the mandatory standard for every iteration and all conversation text (rule 18) | the product owner | J427 |
| 2026-12-20 | The phone never shows a practice’s catalogue name: plain labels (`coach.mjs` `PLAIN_NAME`, every practice any run can put on a card, reviewed in the phrasebook, side “name”); the catalogue name stays in the admin detail; a practice with no label makes the generator throw | the lead as head of product, for the product owner’s request | J436 |
| 2026-12-20 | Every seed an iteration shows or summarises must pass the gate (open item O83 closed); zero-tolerance checks on every seed, rate checks on the iteration's cohort of seeds | the lead as head of product | J438 |
| 2026-12-20 | After a low or lower check-in, a data card said later (the next morning) opens with a word about it (“Sorry the last one didn’t lift.”); a card never says a practice “helped most” on ±0 or less or on one check-in; in a referral chapter no card comes before the referral | the lead as head of product, for the product owner’s request | J436 |

### Changelog (append-only, newest last)

- 2026-12-19 · J427 / U320 · Skill created from the naturalness research report: NN1-NN8, T1-T7, C1-C12, persona
  model, gate (15 enforced + N1-N28 pending Phase A), process, examples, guard test.
- 2026-12-19 · J429 / U322 · N1-N28 implemented in `naturalness.mjs` (`lintNatural`) and `naturalness.test.ts`; the
  natural layer (`coach.mjs`, `natural.mjs`, `reflect.mjs`) and Phase B1-B4 landed. N1-N19, N22-N24, N26-N28 enforced
  at 0 / in band in all four iterations; N20, N21, N25 measured and not met (§5.2 notes). `strip-compare.mjs` written.
- 2026-12-20 · J431 / U324, J432 / U325 · First iterations whose change carries its own coach and persona words, kept in
  the iteration's folder, not the engine: the way back after missed days (`series-b/iteration5/wayback.mjs`: no question,
  no guilt, length once, a "shorter" line only when the chapter was shortened) and a known life event in view
  (`iteration6/lifeview.mjs`: while-on lines with no question, one end question, each person's short answers by event
  type). Gate 0 on both; three read findings fixed before showing 6th (one memory a chapter, answers that fit the
  question, no "Good." after a hard answer).
- 2026-12-20 · J435 / U328 · The product owner's third screenshot (Maya ch 2, Iteration 6th) passed the gate: stilted
  phrasing, "low → low" in her bubble, a bare verdict at 23:28, an order for the body sent a day early. N29–N33 added
  (fail before on every iteration and on that spot, 0 after); the phrasebook (every template on the phone, 1,242 reviewed:
  keep / rewrite / delete) and `phrasebook.test.ts` (100% coverage, banned lines cannot return) added; the phrasebook
  review is now step 0 of every iteration ("every new template enters the phrasebook reviewed before a run"); the
  check-in is shown as a tap (pills), not notation. Words and rendering only: every outcome identical (strip-compare).
- 2026-12-20 · J436 / U329 · The product owner a fourth time (“no chat that is strange or makes no sense”, Iterations 4th
  to 6th). A full read (every chapter of every person on the board's seed, three other seeds) found 18 classes the gate let
  through; N34–N51 added (each fails before, 0 after on 1st to 6th and the three seeds), fixed at the root in the banks,
  the composer's post-pass, the timeline (a wait after a question left unanswered) and the phone (plain names, sleep words
  dropped in the morning). Two product decisions (§9). Words, turn-taking and display timing only: every outcome
  identical (strip-compare; engine re-frozen, `prereg/J436-refreeze.md`). The 30-turn read now also samples hanging
  questions, the day's second chapter and the morning after a low check-in (checklist §2).
- 2026-12-20 · J438 / U331 · The gate on every seed (O83): `audit/seeds.mjs` and `seeds.json`; before, on every seed of 1st to
  6th: 1,300+ findings over 35 checks (ignored 112, N32 133, N5 118, N33 108, reuse 59, N47 34, N31 34 …); after: 0 on every
  seed, rate checks met on each cohort (N18 not met on the cohort, reported). Fixed at the root in the banks, the composer's
  post-pass, the timeline (a night-shift chat's next bed, a message typed before bed, a wait that fits) and the latency model
  (a quick tap in the same minute; a “no” takes a beat); outcome-identical (strip-compare, `prereg/J438-refreeze.md`). N52
  added from the product owner's spot (“Before one is earlier than usual. Nice.” → “Earlier than usual, nice.”); a few
  measurement fixes in the gate, each written next to its check (their own words said back are not a callback, a teaser
  or an evening word; a slip is read through; a kept habit is not a vent; one memory named twice is one).
- 2026-12-20 · J438 / U331 · The read of 5th attempt 2 (Lina ch 6: “Sleep if you can.” at 19:04, her night shift starting) widened N44 and the phone's sleep-word rule to the person's whole day outside their night; a chapter played from a reminder moved before a night shift drops “After your shift” from its name. Words and display only, outcome-identical.
- 2026-12-20 · J439 / U332 · Step 0 before Iteration 7th, from the read of 5th attempt 2: N53 (a plan change alone in the morning: it is now said with the next offer, and only when it happened) and N54 (a chapter called “this morning’s” after noon or “this afternoon’s” in the evening: Lina's chapter is “today’s”, and the phone fits the word to the hour) added; N36 widened to a statement after a chip answer (“Jaw” → “The jaw, then. Sitting is fine for this one.”); the 086 question no longer presumes a rough day; N18 met on every cohort (a check-in note that opens with a no takes a no's beat; it was timed as a tap). Words, rendering and display timing only, outcome-identical (strip-compare; `prereg/J439-refreeze.md`).
- 2026-12-20 · J439 / U332 · The gate on every seed of the 7th (201 seeds): 28 failing before, 0 after. A bridge before a referral says back something they said, or what they asked about (a question typed without a question mark too), never a filler when there is more (“About the same, then.” → “You had the television on, then.”); a short clause said back as a reaction with their words as a fragment (“Weird, the hotel bed.”, N52); the check-in's answer always in its own bubble right after it (N30); the goal-reached news said with its question (T1); two calendar events in one line (N33); an answer to their question is not preceded by a preview (T5); a told event still on is called back from two chapters after (N5). Measurement notes, each beside its check: a slip is read through for N11 and N36 (“Not srue”), a fixed slip is remembered as fixed and `idk` is among the slips read through (N5), the coach's own words `back`, `notice`, `answer`, `school` do not mark a callback for the cap (N5), a daypart word in their raw words is theirs (N14). Outcome-identical (strip-compare).
- 2026-12-20 · J440 / U333 · Step 0 of the 8th, from the 7th's read: a message of filler only (“idk”, “meh”, “much as before”, “can’t tell”, with the laughter or slip the phone adds) is no words to say back: the referral alone (NN1; was “Idk, then.”); a bridge before a referral that the phone shows on a later day than the person's message says which message it is about (“About last night.”); Siti's “Dinner done by him. Something.” rewritten. The gate on every seed of the 8th (61 seeds): an answer that tells what is going on instead (an aside) gets a reaction to the news (“A party tonight, nice.”), never their words quoted as an answer; a told event due to be asked about outranks the cue preview (C2: not the same fact chapter after chapter); a word the coach's own lines use (“tonight”) is not an echo of theirs. Measurement notes beside N11 and N5. Outcome-identical (strip-compare; `prereg/J440-refreeze.md`).
- 2026-12-20 · J446 / U339 · The naturalness recap of iterations 1 to 8 (the product owner: “is it really natural, does it fit the conditions we have, like a human”). N55 added (a short answer said back twice in one bubble, “Tea, then. Tea it is.”; fails before on 1st to 8th, 0 after): the echo test in the composer now counts a short answer said back whole, whatever its length. Words only, outcome-identical (strip-compare, every file identical; engine re-frozen). Classes found and not yet fixed are listed in `docs/requests/J446-mapping-and-naturalness-recap.md` (a check-in note shaped as yes/no under a how-do-you-feel question; a sleep-onset question asked to every need; a habit-cue ask right after a told disruption; a weekday named on the wrong day).
- 2026-12-21 · J452 / U345 · The before-9th list, words only: N56–N59 added (each fails on the files before, 0 after on every
  seed): the clock-or-tomorrow question asked in each need's terms (`021s`, `021a`, `021m`; sleep keeps its own), check-in
  notes that answer how they feel instead of yes/no (same index, same sentiment), the habit cue after a told trip, illness or
  bad news asked “for when things settle” (`036e`), Ken's evenings instead of “Sunday evenings” on a Monday, Arjun's “again”
  with no earlier night, “a quiet place to land” rewritten, the abrupt “Which cue would you use?” rewritten, Lina's late-workout
  card in her day's terms (the open decision in §9, as words). Outcome-identical (strip-compare; `prereg/J452-refreeze.md`).
- 2026-12-21 · J456 / U349 · The product owner: "double-check the naturalness of the language again, how a person really
  communicates and uses the app; this also applies when we simulate the app." A texting-norms pass (§4.8: corpus statistics
  per persona on the 1st and 8th against cited human norms, 661 persona turns read and logged). Two classes fixed at the
  root, words only: N60 (the “…, then.” tic, up to 15 times to one person; now at most three, then their short words without
  it; longer reflections of told news keep it) and N61 (careful typists' lowercase starts, which autocapitalisation does not make; their slip is now a missing
  full stop). Both fail on every file before, 0 after on every file and every seed; outcome-identical (strip-compare,
  `prereg/J456-refreeze.md`). §4.9: the app explorer's natural use and its gate (U1–U8).
- **2026-12-22 · J459** · Linked the app-side twin, `.claude/skills/natural-app-use/` (§4.9); no rule here changed.
- **2026-12-22 · J463** · §6 step 6: the reading highlights (`lib/drafts/<key>/highlights.md`) set the order of the read; the 30-turn minimum and its recipe are unchanged.
