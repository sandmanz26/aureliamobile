## Persona voice (standing rule, J410 / U304)

**From the product owner, for every simulation and every planned iteration: persona communication must be as
neutral and realistic as a real person.** Coach (Aurelia) messages stay exactly as the product writes them; this
rule is about what the personas type.

A persona types the way a real person types in a chat app:

- **Short and casual.** Fragments are fine: "ok", "meh", "not really", "slept badly again". Lowercase, loose
  punctuation and the odd typo when it fits the person.
- **In their own voice.** Length, case, emoji, formality and typical words follow the persona's traits, age, mood,
  time of day and tiredness. Each persona has a written voice profile (`series-b/iteration1/voices.mjs`), shown on
  the board as one plain line with the profile behind ⓘ.
- **Neutral.** No thanks, no praise of the app, no "this really helped".
- **Not the coach's words.** No therapy or coaching jargon (grounding, mindful, rumination, coping, self-care,
  anxiety...), no echo of the question's wording.
- **No metrics or product names.** No AKP names, scores, readiness, HRV, chapter or StateFlip.
- **Numbers only where the UI asks for a number**, and then just the chip (a mood rating is `4 → 5`; a few words
  after it only sometimes).
- **Silence is a real answer.** No reply, or a later reply, when that is what a person would do (the existing
  response rules already decide who answers).
- **Varied, not templated.** One persona does not send the same line over and over; two personas do not share a
  sentence.
- **Feelings shown, not diagnosed.** "head full", "couldn't get up today", not "I am experiencing low mood".

Wording is content only: lines are picked with the same seeded roll values, so plays, answers and outcomes do not
move. If a wording change would ever feed a rule (for example text-based classification), report it; do not tune.

**Checklist before a run ships**

1. Every persona has a voice profile and a one-line summary.
2. Read ten persona lines aloud: would a real person send them? None thank or praise the app.
3. No coach words, metrics, AKP names or digits in typed text.
4. Mood ratings are the chip, sometimes with a few words.
5. `npx vitest run src/admin/data/simulation/personaVoice.test.ts` passes (length cap 60, banned words, no line more
   than twice per persona, no 3+ word sentence shared between personas, no digits, bank lines unique).
6. The generator's `--check` is byte-identical and the outcomes are unchanged.
