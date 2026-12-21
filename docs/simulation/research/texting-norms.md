# Texting norms: how the personas and the coach compare with people (J456)

The product owner (translated): *"Double-check the naturalness of the language again: how a person really
communicates and uses the app; this also applies later when we simulate the app."* This file is the expert pass on the
chat side (linguist, UX writer, psychologist): every chapter of every persona in the 1st and the 8th was read on the
phone as shown (661 persona turns, logged in `texting-read-J456/read-1.txt` and `read-8a1.txt`), measured with
`series-b/audit/texting-norms.mjs` (output `audit/texting-norms.json`, `--check` keeps both current) and compared with
human-texting norms. Every persona is fictional and every message simulated. The app side is
`docs/simulation/app-explore/NATURAL-USE.md`.

## 1 · The norms and their sources

| Measure | Band used | What the research says | Strength |
| --- | --- | --- | --- |
| Words per message | median 1–8 | Instant messages averaged 5.4 words, about a fifth a single word ([Baron 2004](https://doi.org/10.1177/0261927X04269585)); people write to a chatbot in shorter messages than to a person, about 4.3 vs 8.0 words ([Hill, Ford & Farreras 2015](https://doi.org/10.1016/j.chb.2015.02.026), figures from the authors' summary) | moderate |
| One-word messages | 10–50% | a fifth of IM transmissions (Baron 2004); taps to an app run higher | moderate |
| Emoji | under 55: 0–15% of messages; 55+: 0–3% | 3–15% of messages in messaging corpora (keyboard data; a campus sample), usage falls with age ([Boutet et al. 2024](https://www.uottawa.ca/research-innovation/news-all/older-adults-want-express-themselves-emojis-they-just-dont-understand-how); [Koch, Romero & Stachl 2022](https://doi.org/10.1016/j.chb.2021.106990)); fewer to an app or a stranger than to friends | weak to moderate |
| Questions from the person | 0–20% | no direct norm: assumption that people mostly answer a coach | weak (assumption) |
| Reply latency | median 1–20 min | mobile messages are mostly attended within minutes ([Pielot et al. 2014](https://doi.org/10.1145/2556288.2556973)); a "no" comes later than a "yes" ([Avrahami et al. 2008](https://www.interruptions.net/literature/Avrahami-CSCW08.pdf); the skill's §8) | moderate |
| Case and punctuation | the persona's fingerprint | phones autocapitalise the first letter by default; a lowercase start is a habit of people who turn it off or retype, mostly younger casual typists; a full stop reads as more formal or curt ([Binghamton 2015](https://phys.org/news/2015-12-text-messages-period-sincere.html); [McCulloch 2019](https://www.npr.org/2019/07/31/747020219/our-language-is-evolving-because-internet)) | moderate |
| Coach length and repetition | median 4–20 words; top opener ≤ 15% | repetition reads as a bot and lowers perceived listening ([Xiao et al. 2020](https://arxiv.org/abs/1905.10700)); long bot messages lose low-effort users (skill C7) | moderate |

## 2 · The comparison, per persona

"Messages" counts every bubble the person sends, typed or a chip label shown as their bubble ("Ready", "Keep as is").
Latency is minutes from the coach's last bubble to theirs.

**1st**

| Persona | messages | words median (p90) | one word | emoji | abbrev. | lowercase start | ends with . | questions | latency median (p90), min | double texts | repairs | outside a band |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Maya | 80 | 2 (8) | 36% | 0% | 16% | 64% | 3% | 0% | 3 (11) | 5 | 2 | none |
| Tomás | 48 | 1 (6) | 52% | 0% | 0% | 0% | 42% | 4% | 3 (5) | 0 | 0 | none |
| Siti | 12 | 3 (7) | 25% | 0% | 8% | 58% | 0% | 0% | 4 (14) | 0 | 0 | none |
| Ken | 59 | 6 (10) | 15% | 0% | 0% | 0% | 66% | 5% | 9 (27) | 1 | 0 | none |
| Lina | 18 | 2.5 (14) | 33% | 0% | 6% | 56% | 6% | 0% | 6 (16) | 4 | 1 | none |
| Arjun | 54 | 3 (8) | 35% | 0% | 0% | 0% | 44% | 4% | 3 (13) | 0 | 0 | none |
| Sofia | 26 | 1 (4) | 62% | 0% | 0% | 27% | 4% | 0% | 4 (8) | 0 | 0 | none |
| Budi | 2 | 5.5 (6) | 0% | 0% | 50% | 100% | 0% | 0% | 4 (6) | 0 | 0 | none |
| Grace | 0 | – | 0% | 0% | 0% | 0% | 0% | 0% | – | 0 | 0 | none |
| Hana | 15 | 4 (9) | 27% | 13% | 13% | 7% | 7% | 13% | 2 (5) | 1 | 0 | none |

Coach: 576 bubbles, median 10 words, 62% with a question, top opener “How are” 8%, “…, then.” 22, exclamation marks 0.

**8th**

| Persona | messages | words median (p90) | one word | emoji | abbrev. | lowercase start | ends with . | questions | latency median (p90), min | double texts | repairs | outside a band |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Maya | 76 | 3 (8) | 33% | 0% | 13% | 66% | 4% | 0% | 4 (19) | 5 | 2 | none |
| Tomás | 48 | 2 (6) | 48% | 0% | 0% | 0% | 44% | 2% | 3 (5) | 0 | 0 | none |
| Siti | 12 | 3 (7) | 25% | 0% | 8% | 58% | 0% | 0% | 4 (14) | 0 | 0 | none |
| Ken | 61 | 7 (10) | 13% | 0% | 0% | 0% | 67% | 3% | 12 (80) | 1 | 0 | none |
| Lina | 14 | 2.5 (5) | 29% | 0% | 0% | 64% | 0% | 0% | 6 (15) | 0 | 0 | none |
| Arjun | 56 | 3 (8) | 34% | 0% | 0% | 0% | 46% | 4% | 4 (15) | 0 | 0 | none |
| Sofia | 26 | 1 (4) | 62% | 0% | 4% | 27% | 4% | 0% | 3.5 (38) | 0 | 0 | none |
| Budi | 2 | 5.5 (6) | 0% | 0% | 50% | 100% | 0% | 0% | 4 (6) | 0 | 0 | none |
| Grace | 36 | 1.5 (5) | 50% | 0% | 0% | 0% | 33% | 0% | 6 (71) | 0 | 0 | none |
| Hana | 16 | 3.5 (9) | 31% | 13% | 13% | 6% | 6% | 13% | 2 (6) | 2 | 1 | none |

Coach: 713 bubbles, median 10 words, 57% with a question, top opener “How are” 7%, “…, then.” 28, exclamation marks 0.

(After the fix. Before it, the persona columns were the same except lowercase starts of 2–9% for Ken, Tomás, Arjun
and Grace; the coach had 70 bubbles with “…, then.” in the 8th, 28 after.)

All ten are inside every band on both files. Read against their J448 profile:

- **Maya** (INFP, 34, designer): lowercase, abbreviations (idk, tbh, lol, k), splits and starred repairs, no emoji. Within
  norm (emoji 0% is inside 0–15%, plausible for someone unsure about AI); nothing changed.
- **Tomás** (ESTJ, 52): one or two words, capitals, full stops, no laughter: curt, as low agreeableness predicts. Fine.
- **Siti** (ESFJ, 41): rushed lowercase, family words, the kettle and the garage. Fine.
- **Ken** (INFJ, 67): the longest messages (median 6–7 words, long tail to 60), British register ("Quite so", "pottered"),
  slow replies (median 9–12 min). Before the fix, 5 bubbles began lowercase ("yes, now.", "now is fine."): **class 2**.
- **Lina** (ISTP, 28, nights): two or three words, shift words, no emoji. Fine.
- **Arjun** (INTJ, 38): capitals, full stops, data words ("Could be noise."). Before, "sure." and "yes." lowercase: class 2.
- **Sofia** (ISTJ, 45): one word, the fewest questions. Fine.
- **Budi** (ENTP, 31): two messages in each run (he drops out in chapter 1, a decided roll). Too few to judge.
- **Grace** (ISFJ, 58): short, low energy ("Too tired.", "Can't tell."). Before, "yes, okay." lowercase: class 2.
- **Hana** (ENFP, 24): the only emoji user (12–13%), "haha", warm, the most questions (12–13%). Fine.

## 3 · The coach

Median 10 words a bubble, no exclamation marks, no therapy words, the top opener ("How are …") 6–8% of bubbles.
**Class 1** was the "…, then." acknowledgement: 70 of 713 bubbles in the 8th carried it (28 after), up to 15 times to one person
(Maya 15, Tomás 14, Arjun 11). One or two of those is a person listening; fifteen is a verbal tic.

## 4 · Classes found and fixed (words only, outcome-identical)

| Class | Before | After | Gate |
| --- | --- | --- | --- |
| 1 · The “…, then.” tic | Tomás: "The cue, then.", "Still not great, then. Sorry.", "The same, then." … 14 times | at most three short ones a person; after that their words without it: "Still not great. Sorry.", "The cue.", "The same, okay."; never a stock "Okay," opener (N4); told-news reflections ("A few nights in a hotel, then.") and the bridge before a referral keep their form | N60 (fails 24–33 a file before, 0 after) |
| 2 · Case no keyboard makes | Ken "yes, now." / "now is fine.", Arjun "sure.", Tomás "start.", Grace "yes, okay." | the careful typist's slip is a missing full stop ("Yes, now", "Sure") | N61 (fails 5–7 a file before, 0 after) |

Read and kept (not a class): chip labels shown with a capital in a lowercase typist's thread (a tap is the chip's own
text); Maya's and Lina's lack of emoji (inside the band); Ken's British English (his biography); short "Ready" consent
(N19, in band).

## 5 · Proof

`strip-compare.mjs` against the files before: every run, variant, power, learner, trend, summary and report file
identical after stripping text and timing. `naturalness.mjs --check` 0 on 1st to 8th; `lib/gate.mjs --write` 0 on every
seed; phrasebook 0 unreviewed (every new template read; three "Okay, still …" forms from a first attempt marked rewrite). Engine re-frozen:
`series-b/prereg/J456-refreeze.md`.
