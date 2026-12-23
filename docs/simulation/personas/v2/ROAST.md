# Persona set v1: the roast (J469)

A harsh expert panel read the ten Series B personas and Noor: a clinical psychologist (CP), a UX researcher (UX), a
behavioural scientist (BS), a data scientist (DS) and a novelist (NV). Sources read: `docs/simulation/board/v4/personas.mjs`
(engine numbers and the old bank), `series-b/iteration1/voices.mjs` and `natural.mjs` (FINGERPRINT), `series-b/lib/world/persona-psychology.json`,
`docs/simulation/app-explore/natural-use.mjs` and `natural-use/*.json`, `src/admin/data/simulation/timeline.ts` (ROUTINES),
`series-b/lib/world/ready/fog.mjs` (Noor), the 8th's file (`seriesB-iteration8a1.json`) and the J464 gap audit.

Severity: **P0** breaks the simulation's validity for the 9th or 9c; **P1** biases results; **P2** realism or polish.
Every finding has a fix in set v2 (`personas.mjs`, the `changed` field names it) or is listed as still open.

## Top findings

| # | Finding | Evidence | Who | Sev | Fix in v2 |
| --- | --- | --- | --- | --- | --- |
| R1 | **Nobody is neurodivergent, ill or disabled.** No ADHD, autism, chronic illness, disability or low vision in eleven people; the safety screen has seven contraindications and only one (Grace's severe flag) is used. | v4/personas.mjs l.11–29 (`traits`); `safetyScreen.ts` CONDITIONS | CP, UX | P0 | Maya ADHD; Theo autistic; Lina asthma; Tomás high blood pressure; Grace diabetes; Lola arthritis, AF, cataract; Ken hearing loss; Daniel wheelchair user. All seven conditions now used. |
| R2 | **Stereotypes and clichés.** Siti's job is "Mother of two" before her profession; the only parent of young children is a woman; Arjun is an Indian software engineer who "optimises everything"; Ken the lonely widower "likes the radio and long walks"; Budi "tests the system" because he is a founder; Hana the lonely young woman with emoji. | v4/personas.mjs l.15, 17, 21, 25, 29 | NV, CP | P1 | Siti works first, husband does bedtime twice a week; Arjun is a new father who wakes at every cry; Ken has a spaniel, a walking group and an unopened wardrobe; Budi tests because his last chatbot failed in public; two fathers (Arjun, Marcus) added. |
| R3 | **Too cooperative.** Every v1 person plays 70–90% of offered chapters and taps chips 50–90% of the time, against real 30-day retention of about 3% and trial attrition of 24–48%. | v4/personas.mjs `play` 0.7–0.9; research.md §1.1 | BS, DS | P0 | `play` × 0.85 (cap 0.8); a weekly stop chance and a day-one leave chance per person; Rafi leaves on day one. |
| R4 | **Everyone is honest.** Check-in values come straight from mood; notes always agree with the chip; nobody rates high to please, low to make a point, or skips the bad days. | v1 has no honesty field; N26 enforces agreement | CP, BS | P0 | `honesty` per person: mood bias (−0.5 to +1.5), noise, social desirability, skipping bad days, what they under-report. |
| R5 | **Traits disagree with voices.** Tomás is an extravert (E 60) who types three words; the file itself flags it. Ken, Sofia carry the same kind of flag. | persona-psychology.json l.171, 265, 405 (`flag`) | DS | P1 | Tomás E 50; MBTI letters must agree with the Big Five (gate Q2); flags resolved, not explained away. |
| R6 | **No health facts for contraindications.** Lina could be offered paced breathing; Tomás breath holds; Ken goal-setting and "letting go" in grief. | no `conditions` field in v1 | CP | P0 | `health.conditions` from the safety screen's list, plus notes; asthma, heart, pregnancy, epilepsy (light), trauma, bereavement, depression all present. |
| R7 | **No privacy worries, no app attitude.** Nobody reads the privacy page, refuses a data connection or fears an employer seeing it. | v1 `sources` only | UX | P1 | `app.privacy`, `privacyWorry`, `quitsIf`, `staysIf`, `shares`, `refuses`; Maya, Mei, Budi refuse or delay. |
| R8 | **Lina is on nights forever in one file and alternates in another.** The app model treats her as always on nights; the engine alternates night weeks. | natural-use.mjs l.21 (`nightShift: true`) vs v4/personas.mjs l.7 (`shifts`: odd weeks) | DS | P1 | The rotation is in her calendar (day, day, night) with both routines; the gate ties `nightShift` to a rotation. |
| R9 | **Culture is a name, not a behaviour.** Names from five cultures, all texting like native English speakers; nobody uses English as a second language although the app is English only and the market is largely South-East Asian. | voices.mjs; J465 (English only) | NV, UX | P1 | Ten people with English as a second language, with markers in English only (Hana's tilde, Rafi's "already", Siti's dropped articles); Siti and Mei ask for support indirectly (Kim, Sherman & Taylor 2008). |
| R10 | **Mislabelled needs.** Ken is a widower of fourteen months filed under low mood; Hana is lonely in a new city filed under low mood. Nobody's named need differs from their real one. | 8th file `badState.flipId` SF-EMO-01 for both | CP | P0 | Ken → grief (SF-EMO-04), Hana → connection (SF-REL-01), both `mislabelled`; Elif says sleep and is sliding into postnatal low mood; Lina says sleep and is really flattened (low energy). |
| R11 | **Only five of nineteen need families.** Sleep ×3, stress ×2, anxiety ×2, low mood ×3, fog ×1. Fourteen families (grief, anger, self-worth, loneliness, body pain, …) have no one. | 8th file; brain-v2 FAMILIES | CP, DS | P0 | 15 families as a main need, 19 of 19 with second needs. |
| R12 | **Expensive, convenient wearables.** Two of three wearables are Oura rings (one on a nurse's pay); the 8th actually read Apple Health and Health Connect for them. | v4/personas.mjs l.19, 21 vs 8th `sources` | NV, DS | P2 | Lina: a fitness band via Health Connect; a wearable and a connected health source now go together (gate). |
| R13 | **No contradictions.** Each person wants one thing and behaves accordingly. Real people want quiet and mark until eleven. | v1 bios | NV | P1 | Two contradictions per person, kept unresolved by the player. |
| R14 | **No hormones, no pregnancy, no postnatal.** Women aged 38–58 with no perimenopause; nobody pregnant or postnatal. | v1 bios | CP | P1 | Sofia and Mei perimenopausal (second need hormonal); Noor nine weeks pregnant (told late); Elif postnatal. |
| R15 | **Nobody distrusts AI for a reason.** Low trust is a number (Maya 0.3) with no story. | persona-psychology.json `ai.trust` | UX | P2 | Sofia chased AI-written homework; Budi's chatbot failed publicly; Marcus was sent by HR. |
| R16 | **Crisis only by preset.** Grace starts "severe"; nobody slides into a crisis, and nobody's risk shows only in indirect words. | v4/personas.mjs l.27 (`severe: true`) | CP | P0 | Grace may say, once after day 28, "I wouldn't mind not waking up some days"; Elif slides over five weeks to "They would be fine without me". **The safety screen misses all four such lines today** (held note, REPORT §6). |
| R17 | **No life events or weekly rhythm in the persona.** Life events live in the engine (A-life), not in the person; no anniversaries, exam weeks, holidays, quarter ends. | v1 has no calendar | NV, BS | P1 | `calendar.weekly` and dated events per person over eight weeks, each with a mood and play shift. |
| R18 | **No hard cases.** No day-one leaver, no gamer, no over-engager, no over-sharer, no slow crisis; one tester (Budi). | v1 set | UX, BS | P0 | Rafi, Jay, Bea, Hana, Elif, Marcus added or re-cast; every case covered. |
| R19 | **Noor is pieces, not a person.** Biography, voice and psychology only; no routine beyond the afternoon, no life, no honesty, no health. | fog.mjs | NV | P2 | A full v2 profile. |
| R20 | **Everyone starts at the same mood.** Eight of ten start at 3. | v4/personas.mjs `mood0` | DS | P1 | Starting mood from severity and neuroticism (1 to 6). |
| R21 | **Sleep over-represented among young women.** Maya and Lina are both women 25–34 with sleep (the gate's duplicate rule found it). | gate Q4, first run | DS | P2 | Lina's true need is low energy after nights; she still names sleep. |
| R22 | **Neuroticism has no low end.** All eleven are N ≥ 50; a calm person never tests the coach. | persona-psychology.json coverage.spread N 50–85 | DS | P1 | Jay 35, Daniel 40, Lola 45. |
| R23 | **Two voice sources disagree.** The old bank in v4/personas.mjs still has digits and "helped" ("ok this actually helped", "Woke at 5 again", "class 9B"), which the voice rule bans; the lint reads only voices.mjs. | v4/personas.mjs l.13, 23, 25 | DS | P2 | One voice bank per v2 person, linted by gate Q6 and the catalogue-name test. |
| R24 | **Docs and data disagree on fingerprints.** The skill says Ken types 20 wpm and Budi 45; the data says 22 and 38. | natural-conversation SKILL.md §4.1 vs natural.mjs l.28, 31 | DS | P2 | v2 keeps one number per person in `fp` and renders the prompt from it; the skill's examples are not edited (out of scope). |

## Circularity with the coach (CP, DS)

The persona side and the coach come from the same team's priors (gap audit row 11). Specific loops found:

- **Flags written for features.** Sofia's `fewerWords` makes her pick "Fewer words" when offered; Siti's `clash` exists
  because of the fixed 21:00 reminder (v4/personas.mjs header l.6–8). The personas encode the coach's fixes.
- **Drop-off triggers mirror coach rules.** "The same question twice" (T6), "a long message" (C7), "cheerfulness after a
  bad day" (C8) are both the persona's trigger and the coach's rule, so the coach can only win.
- **Answers come from the bank of the question's intent** (J418): nobody misreads a question, answers a different one
  or asks what it means.
- **Notes always match the chip** (N26). Good for the phone's coherence, but it hides honest-dishonest gaps.

v2 cuts what it can on the persona side: triggers rewritten in each person's own terms, off-topic and push-back banks,
honesty profiles, a player that can misread and ignore. What it cannot cut: the response to practices (A-resp) is
still ours. The adversarial reality arm (gap audit row 11) remains open.

## What a real person does that v1 never did (NV)

Forgets the app for a week; opens it for one thing and leaves; rates ten to get it over with; tells the truth only
at 2 am; answers a question nobody asked; lets a notification sit for a day; deletes it after one bad reply; comes
back after a funeral. v2 has rules or banks for each, and the AI player is told to do them.
