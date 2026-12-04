# 2026-12-04 · Persona set v5: the assumptions behind it

**What:** persona set v5, 1,000 made-up people generated from the business owner's Audience CNN clusters (`docs/briefs/2026-12-04-audience-cnn.md`). Staging only (`RELEASES.personasV5`), on /admin/personas, where it is the default set on staging. Set v4 is untouched and one tap away. Code: `src/admin/data/personasV5.ts` (tests beside it), view `src/admin/pages/personas/PersonasV5View.tsx`. Done as U206 / J289.

The business owner has not answered the questions this depends on (OPEN-QUESTIONS AUD-1 to AUD-4). Each choice below is the default now in use, why we think it is the best one, the alternative, and what changes if he answers otherwise.

## Headline numbers (seed 20289)

| Measure | v4 | v5 |
| --- | --- | --- |
| People | 1,000 | 1,000 |
| Groups covered | 15 of 15 of our life situations | 195 of 195 of his clusters |
| StateFlips covered (main one per person) | 49 | 52 (67 clusters, 338 people, on a fallback) |
| Segment split | not carried | Demographics 267 · Behavior 194 · Interest 54 · Lifestyle 311 · Psychographics 174 |
| B2C / B2B / B2B2C | not carried | 709 / 138 / 153 |
| Fields his / ours / computed | 0% / 100% (our generator on cited figures) / — | 11% / 18% / 71% |

Other facts: every person's onboarding answers place them back in their own type (1,000 of 1,000); 4–7 people per cluster; 909 distinct v4 bodies used; his behavioural states for 21 clusters, drafted ones (ours) for 174; price sensitivity high 568 · medium 350 · low 82.

(The 24 Nov briefs speak of 16 life situations; the v4 code has 15. The table uses the code.)

## The assumptions

### A1 · His clusters sit ABOVE as the targeting layer; people are generated from them
- **Why best:** his sheet is a targeting hierarchy (segment → type → cluster → states → onboarding), and our v4 situations answer a different question (what is happening to a person now). Making people from clusters keeps both: every v5 person has a cluster (who we target) and a v4 body with a life situation (what they are living). It also matches buyer agent v2, which already pairs cluster × v4 person.
- **Alternative:** clusters replace the life situations; v4 is retired.
- **If he says "replace":** drop the v4 body's life situation from the story and identity, re-derive wellness from the cluster only; the allocation, onboarding, states and StateFlips stay as they are.

### A2 · Allocation by segment share × his Entropy Gain and Utility Index, floor 1, cap 12
- **Rule:** weight = (his rows in the segment ÷ 215) ÷ (clusters in the segment) × (0.5 + 0.5 × quality), where quality = the mean of Entropy Gain and Utility Index, min–max scaled over the 195 clusters (a repeated name uses the mean of its rows). Largest remainder to 1,000, at least 1 per cluster, at most 12 (1.2% of the set); overflow is shared again. Result: 4–7 people per cluster; the cap does not bind today, it is a guard.
- **Why best:** segment share follows his own emphasis (how many rows he wrote per segment); his two numbers are the only ranking signal on every row, and the 0.5 floor keeps them from deciding alone while their meaning is unknown (AUD-2).
- **Alternative:** equal per cluster (5.1 each), or equal per segment (200 each, which would give each Interest cluster about 18).
- **If he explains E and U:** replace `quality` with his definition; if they are not a ranking, set the factor to 1 and the split becomes segment share only.

### A3 · His 20 repeated names are variants of one cluster, both ids kept
- **Why best:** same name, same type, near-identical descriptions; two clusters would double-count them in allocation. Keeping every id lets his ids still be found.
- **How:** one cluster, `ids` lists all of them; its people alternate between the ids (`sheetId`).
- **If he says they are different clusters:** split them (215 clusters); allocation reruns as is.

### A4 · Onboarding placement: a three-answer profile per type, ties by a priority list (ours)
- **The gap:** his OnUsers tab says which type each question fills ("Connected to A001 - Age"), not how a person is placed in one type. 38 types use 15 questions.
- **Rule:** each type has a profile of three answers; the anchor is his own question for that type where one exists (Age → question 1, Stress → 4, Activity → 5, Life Goals → 7, Health Challenges → 8, …). A person is placed in the type whose profile they match in full; when two match, the one higher on `TYPE_PRIORITY` wins (pressure and life-event types first). Answers are drawn from the v4 body's facts (age, gender, stress, activity, pain, app use, life event) and the cluster's words, then the fewest answers outside the type's profile are changed until the round trip holds. The test runs his questions on all 1,000.
- **Why best:** deterministic, explainable, uses his questions only, and fails loudly in a test if a profile is unreachable.
- **Alternative:** a scoring model (weights per answer), or asking more questions.
- **If he sends his placement logic (or the "simulation" sheet, FILE-3):** replace `TYPE_PROFILES`/`placeType`; the round-trip test stays the check. His id mismatches (AUD-3) do not matter here: we link questions by type name, following the Segments tab.

### A5 · Behavioural states: his where they exist, else three drafted from BS 2 by a fixed template
- **Template (ours):** the three BS 2 categories that share most words with the cluster's name, type and description (ties by id; padded by a fixed stride through BS 2 when fewer match); name = category + cluster, description = the category's line + the cluster's description. No free invention, no chance.
- **Why best:** drafted states are visibly ours, reproducible, and use his vocabulary.
- **Alternative:** leave 174 clusters without states, or write states by hand.
- **If he sends more states:** re-run `scripts/audience/extract.py`; his replace ours cluster by cluster with no code change.

### A6 · Wellness Identity and mindspace: the v4 model on the borrowed body, conditioned on the cluster
- **How:** each v5 person borrows a v4 person (matched on age band and gender, from the cluster's life situations where the keyword map has some); the v4 identity model runs unchanged; "Wellness Outcomes" becomes the cluster's StateFlip and the traits the cluster's type reads (audienceCnn's mapping) carry a cluster-focus line.
- **Why best:** one identity model, never a second; v4 stays byte-identical.
- **If he answers AUD-6 (each persona as its own AI system):** that is a new layer on top, not a change here.

### A7 · StateFlips: improved word match, with a marked fallback
- **Rule:** the cluster's name counts twice, description and his states once; a strong match (3+ shared words) in another area may beat a weak one in the cluster's mapped area. No match → the area's most common StateFlip among the 1,000 v4 people, marked **fallback** (ours). Secondary = the next match, else the area's next most common.
- **Result:** 128 clusters match by words (was 119 in the Audience CNN mapping), 67 use the fallback.
- **If he maps clusters to StateFlips himself:** his mapping replaces ours per cluster.

### A8 · Buyer side, ready for buyer agent v2 (results unchanged)
- **How:** B2C / B2B / B2B2C from the audienceCnn mapping; income, attitude to AI and English from the body (the same inputs v2 reads); price sensitivity = high for lower income, low for higher income who bought wellness products recently, medium otherwise (ours, the v4 mindspace rule plus his purchase question).
- **Not done:** buyer agent v2 still runs on its own cluster × v4 draw; switching it to v5 is a v3 of the buyer agent, on request.

### A9 · Provenance per field
- **his** = copied from his sheet (cluster, segment, type, description; his states). **ours** = a rule or template we drafted (drafted states, fallback StateFlips). **computed** = a fixed rule over his data and ours (attributes, answers, identity, mindspace, matched StateFlips, buyer). Ten fields per person; the shares above count them.
