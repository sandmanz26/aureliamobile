# UI battle: design 8 against designs 15, 18 and 21 (J519)

Written and committed **before** any judge was run. Nothing here is changed after results are seen.

## The question

The business owner asked to run the new screens against the design system and the early designs (2 to 8) and to
polish the UI at scale. Before changing any screen, this measures two things:

1. **Do the later designs follow the design system less than design 8 does?** Measured by script (no judgement).
2. **Blind, side by side, which design do judges prefer, and on what?** Judged by four separate AI judges.

No screen is changed in this request.

## Why these designs

- **Design 8** is the reference: the last of the early line (2 to 8) the business owner named, card-based.
- **Design 15** is the last design of the next generation (13 to 15): guided journeys, on the same components.
- **Design 18** starts the newest generation: its own look (a living light), four tabs, built on 15.
- **Design 21** is the newest design on staging (18's look plus care between chapters and micro-interactions).

Three generations, one from each, so a win or loss is not about one release.

## What is compared

Five surfaces, the same address in every design, 402 px wide, signed in, with a plan in progress (three chapters
done), the top of the page as it opens: Home (`/home`), Discover or Library (`/explore`), Progress or Journey
(`/wellness`), Me (`/profile`), Chat (`/chat`). The chat was chosen over the player because every design has a chat
at one address, while the player in 18 and 21 is a guided practice with its own clock and has no like-for-like state.

Designs 15, 18 and 21 use their labelled review sample (`?journey=streak`); design 8 reads the same stored journey.
Where the sample opens with a milestone moment over the screen, the moment is closed first and the screen is captured.

## Part 1: the design-system check (`capture.mjs`, `measure.json`)

For every visible element on each of the 20 screens (the staging bar left out), by script:

| Measure | Counted as on the system when |
| --- | --- |
| Type | font size and line height are one of the 12 pairs in `tokens.css` |
| Typeface | the computed family starts with Mulish |
| Colour | text, background and border colours equal a `--color-*` token or one of the three brand gradient stops |
| Radius | 0, 2, 4, 8, 12, 16, 24, 32, a full pill or circle, or the two documented raw values 20 and 48 |
| Spacing | padding, gap and vertical margin are on the Figma spacing scale (2 to 128) |
| Tap targets | links, buttons and fields under 44 px on their short side (`.u-tap` widens its target and is not counted) |
| Variety | number of different font sizes and of different colours on the screen |

Reported per screen and per design (the five screens pooled). The check cannot see taste, hierarchy, balance,
feeling, gradients and pictures, or whether a screen is pleasant to use.

## Part 2: the battle (`battle.mjs`, `results.json`)

- **Pairs:** design 8 against each of 15, 18, 21 on each of the five surfaces: **15 pairs**.
- **Blind:** the judge sees two pictures named A and B, with the staging bar (which names the design) cropped away.
  No version number, file name or date reaches a judge. Which design is A is set by a seeded shuffle (seed 519).
- **Both orders:** every pair is judged twice, the second time with the sides swapped: **30 line-ups**.
- **Judges:** four roles, each a separate process with a clean context and only the Read tool, in a folder that holds
  only the two pictures: a senior product designer, a brand lead, a tired first-time user at night, an accessibility
  reviewer. **30 × 4 = 120 judgements.**
- **Criteria**, each answered A, B or tie with one sentence of reason: clear next action, visual hierarchy, brand fit,
  calm, consistency, readability; plus an overall pick.
- **A failed judgement** (not the JSON asked for, the pictures not read, a process error) is retried once, then
  recorded as missing and left out of the counts. The number of missing judgements is reported.

## How wins are counted

- A **vote** is one judge's answer on one criterion in one line-up.
- **Per pair and judge:** the two orders are combined. Both orders pick the same design: that design wins the point.
  The two orders disagree, or either is a tie: the point is a **tie** (and, when the two orders picked opposite
  designs, it is counted as a **flip**).
- **Headline:** for each rival, design 8's wins, the rival's wins and ties, over 5 surfaces × 4 judges × 6 criteria =
  120 points, and the same for the overall pick (20 points). A design "wins" a rival only with more than half of the
  decided points **and** a lead of at least 10 points of 120; otherwise the result is reported as **close**.
- Also reported: the split by surface, by judge role and by criterion; the **flip rate** (share of pair-judge-criterion
  points where the two orders picked opposite designs) and the **position bias** (share of all votes that went to
  side A); **agreement between judges** (share of pair-criterion points where at least three of four judges gave the
  same answer after combining orders).

## What this cannot show

AI judges are not people, and a picture is not use. A win here says which screen reads better to four AI judges at
first sight. It does not say which design helps a tired person sleep, or which one the business owner will like.

## Expectation, written before the run

No direction is predicted. Design 8 may win on consistency (one component set); the later designs may win on calm and
clear next action (one thing a screen). Both are guesses and are reported as right or wrong.

## Amendment before any judging (28 Dec)

The judge processes described above could not be started in this environment. Written before the first judgement:

- The four judges are run as separate agents instead. Each judge role is **two agents**: one sees the 15 first-order
  line-ups, the other the 15 swapped ones, so no agent ever sees the same pair in both orders.
- An agent therefore judges 15 line-ups in one session, not one line-up per process. It is told to judge each on its
  own. This is weaker than a clean context per line-up: a judge may carry a taste from one line-up to the next.
- Pairs, blindness, criteria, counting and the win rule are unchanged.
