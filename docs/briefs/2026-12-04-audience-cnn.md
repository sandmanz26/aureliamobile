# 2026-12-04 · Audience CNN (the business owner's high-level view of personas)

**From:** the business owner, by WhatsApp, relayed by the product owner: "Damn forgot to include this one to a high level view of Our Personas.. check tab PersonalCluster here". A Google Sheet, "Audience CNN", saved as `docs/briefs/2026-12-04-audience-cnn.xlsx`.

**Done as:** U194 / J264, staging only (`RELEASES.audienceCnn`, `RELEASES.elementVersions`). Data: `scripts/audience/extract.py` → `src/admin/data/generated/audienceSource.ts` (his rows, untouched) → `src/admin/data/audienceCnn.ts` (our mapping, marked "ours, to review").

## What the workbook holds (all 11 tabs read)

| Tab | What it is | Rows |
| --- | --- | --- |
| GoldenChip | empty | 0 |
| Segments | 33 targeting **types** (A001–A033) in 5 **segments**: Demographics 8, Behavior 6, Interest 6, Lifestyle 9, Psychographics 4 (cluster rows add a few more types); each with options (e.g. Age: 18-24 Exploration, 25-35 Career-focused…), a wellness note, Entropy Gain and Utility Index. Below the table: a 10-field cultural-profile schema (CulturalID, Region, PreferredTechniques…) | 33 + 10 |
| **PersonaClusters** | the main tab: **215 rows, 195 distinct clusters** (P001–P215), each with segment, type, name, one-line description, Entropy Gain, Utility Index. 20 names repeat with another ID (e.g. Weekend Fitness Participants P003 = P004) | 215 |
| Behavioral States | 139 states for **21** clusters (e.g. Grief Processors → Morning Calm Seeker GP001 … Gratitude for the Present GP006; Urban High Achievers has 19) | 139 |
| BS 2 | 50 behaviour categories (BC001–BC050: Reflective Thinkers, Impulsive Decision-Makers, Auditory Responders…), not tied to clusters | 50 |
| Sheet9 | one "Casual layer" example: Demographics → Age → options → wellness attributes | 1 |
| DB | 3 audience-profile examples (AUD12345…): attribute, objectives, techniques, impact JSON, personalization score, validated ✅/❌ | 3 |
| OnUsers (onboarding) | a 15-question onboarding flow, each question with options and the segment type it fills ("Connected to A001 - Age") | 15 |
| OnScripts (example) | 11 segment types with an example audience and how a script should address them; links to a "simulation" Google Sheet | 11 |
| Sheet7 | 25 database fields (D010–D034) for the segment types, with data type and reference | 25 |
| notes | free notes, partly Swedish: DOJO / DOJO-Go, Khan (micro-service that makes the "compass feed" and prompt templates), Players, Teachers, MY-s, semantic graph, "CNN är kopplingen till graph" (the CNN is the link to the graph), "HUR ALLA MÅR BÄTTRE?" (how does everyone feel better?) | 117 lines |

**His intended structure (as we read it):** segment (5) → type (33+) → persona cluster (195) → behavioural states (139, 21 clusters so far) → onboarding questions that place a user in a type, and script targeting per type. Entropy Gain and Utility Index are on every level but not explained.

## What we built

- `/admin/personas` opens with **Audience CNN** above the existing persona sets (nothing removed): a node tree Audience → Segment → Type → Cluster (states count on each), a filterable cluster list, a drawer per cluster (his description, numbers, states; our mapping in a dashed box), the onboarding flow and script examples, and the other tabs (BS 2, cultural fields, notes).
- Every element says whose it is: blue **his · from the sheet**, amber **ours, to review**.
- **VersionTag** (part B of the ask): every admin page in `src/admin/data/elementVersions.ts` shows "v4 · 4 Dec · was v3" in its header; tap → version history from the update log and links to the previous/next version (AKP proposal 1.0 ↔ 2.0, v6 ↔ v7). 12 entries.

## Our mapping (ours, to review)

Per cluster: **dimension** (MEN/EMO/REL/SPI/PHY) from a rule per Type, overridden by words in the cluster name, then description; **Wellness Identity traits** per Type; **business segment** B2B for work clusters, B2B2C for health conditions a clinic or insurer would offer, else B2C; **v4 life situations** by keywords (and how many of our 1,000 personas live them); **StateFlips** = the two in that dimension sharing the most words with the cluster and its states.

Result: MEN 84, EMO 33, REL 28, PHY 38, SPI 12; B2C 138, B2B 28, B2B2C 29; 119 clusters with a StateFlip; 64 with v4 people.

## Open questions for him

1. 20 cluster names repeat with a second ID (e.g. P003/P004): duplicates to drop, or two variants?
2. What Entropy Gain and Utility Index mean and how they were computed; should they rank clusters?
3. Behavioural states exist for 21 of 195 clusters: will the rest come, or should we draft them (marked ours)?
4. OnUsers "Connected to" uses ids that do not match the Segments tab (its A021 Stress Levels is A022 in Segments, A028 Life Goals is A031; B024 and B025 are not in it): which is right?
5. Are his 195 clusters meant to replace our 16 v4 life situations, or sit above them as the targeting layer?
6. BS 2's 50 categories: a second axis for every cluster (how they behave in a session)?
7. Is our MEN/EMO/REL/SPI/PHY and B2C/B2B/B2B2C mapping right? Correct any cluster on the page.
8. The OnScripts "simulation" sheet it links to: can we have it?
