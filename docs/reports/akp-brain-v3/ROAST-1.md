# Brain v2: the roast (round 1, J471)

A harsh panel read brain v2 (J468): a clinical psychologist working in CBT and ACT (**CP**), a sleep specialist (**SS**), a
behavioural scientist (**BS**), a recommender-systems and ML engineer (**ML**), a safety lead (**SL**) and a UX writer (**UX**).
The panel is a method of review written by the agent, not real people, and nothing here is a clinician's sign-off.

Read: `lib/world/brain-v2.mjs`, `brain-v2-research.mjs`, `graph/brain-v2/*` (the 298 offered rows, the need map, the 66
practice types, the 51 sources), the coach chat artifact (`docs/prototypes/coach-chat-artifact/`, now kept as
`brain-v2/`), persona set v2 (`docs/simulation/personas/v2/`: 20 people, 15 main needs), `src/admin/data/safetyScreen.ts`
and the AI gap audit (`docs/reports/ai-gap-audit-2026-12-22.md`). Counts below come from those files.

Severity: **P0** can serve something unsafe or miss a crisis; **P1** serves the wrong thing or misleads; **P2** quality.
Every finding has a fix in brain v3 (`brain-v3-research.mjs`, the id is in the code) or is listed as open.

## 1 · Evidence grading

| # | Finding | Evidence | Who | Sev | Fix |
| --- | --- | --- | --- | --- | --- |
| R1-E1 | **Over-graded: “Checking a thought” is strong for anxiety and low mood.** Strong is the grade of CBT as a therapy; one self-guided thought record is a component. The grade rests on `hofmann-2012`, marked `verified: no`. | `brain-v2-research.mjs` cognitive-restructuring needs; SOURCES | CP | P1 | Moderate for both. |
| R1-E2 | **A grade borrowed from a different dose.** “Moving a little” (3 to 15 minutes) carries the strong low-mood grade of exercise trials that run for weeks at 30+ minutes (Noetel 2024). | movement type; `noetel-2024` | BS | P1 | Moderate for low mood. |
| R1-E3 | **Lab evidence graded as clinical.** Defusion and values are moderate from Levin 2012, a meta-analysis of laboratory component studies, not trials of a single self-guided exercise. | `levin-2012` finding text | CP | P1 | Emerging (rumination keeps its high fit). |
| R1-E4 | **Under-graded: gentle movement and tai chi for knee and hip osteoarthritis** are strongly recommended by the 2019 ACR guideline (Kolasinski 2020); brain v2 had yoga or tai chi at moderate 0.7 for body, with no pain context. | `kolasinski-2020` (checked in J471) | SS, CP | P2 | Moderate 0.8 for body; 0.9 in the pain variant. |
| R1-E5 | **Grades without any source.** Grounding (fit 0.8 for anxiety), cognitive shuffle, gazing and body appreciation have `refs: []`. A grade with no source is an opinion. | ARCHETYPES `refs` | ML | P2 | Kept at emerging and listed; the clinician review covers them (open). |
| R1-E6 | 18 of 51 sources unverified; the AI cannot tell which grades rest on them. | research.json `verified` | ML | P2 | 15 new sources, 14 checked through search summaries in J471 (`verified: secondary`), 1 not (`mccurry-2016`). Still open for the clinician. |

## 2 · Need mapping by meaning

| # | Finding | Evidence | Who | Sev | Fix |
| --- | --- | --- | --- | --- | --- |
| R1-N1 | **Anger is served a forgiveness letter second**, before any cooling or naming step. Marcus is angry at work and at home now; forgiveness is a late, optional step. | need-map anger offer: Checking a thought, A forgiveness letter, RAIN… | CP | P1 | Forgiveness 0.3 and rung 3; slowing the breath, naming, grounding first. |
| R1-N2 | **Loneliness is served “Practising a boundary”.** Boundaries push people away; the best-evidenced lever for loneliness is social thinking (Masi 2011), then one small contact. | connection offer row 4 | CP, BS | P1 | Assertive 0.3 for connection; the listening rows keep a fit; a contact step is a missing row. |
| R1-N3 | **Affirmations for self-worth.** All 26 affirmation rows carry self-worth, the group Wood 2009 found they make feel worse. | affirmations: 26 rows, 26 with self-worth | CP | P1 | Only the believable ladder row (WS-TQ034) stays for self-worth. |
| R1-N4 | **Paced breathing for hot flushes.** 24 of the 28 hot-flush practices are slow breathing; the 2023 menopause society statement does not recommend paced respiration (level I) and does recommend CBT and clinical hypnosis. | v2 artifact hormonal list; `nams-2023`, `elkins-2013` | SS, CP | P1 | Paced breathing dropped; self-hypnosis, CBT-I and mood steps added (R1-G3). |
| R1-N5 | **Grief is thin and front-loads memories.** 5 practice types, none above emerging; “Savouring” and “A good memory” sit in the first offers, where reminiscence can hurt; nothing for the dual process (Stroebe and Schut 1999). | need-map grief | CP | P1 | Comfort and respite first, restoration steps and writing next, memories and meaning later; acceptance, a gentle walk and kindness added. |
| R1-N6 | **A type's fit applied to a row that means something else.** “Energy check-in” (rate your energy) is offered for anger because its type is emotion labelling. | WS-TQ067 | ML | P2 | Row overrides (`ROW_V3`). |
| R1-N7 | **Misfiled rows.** “Seated Posture Alignment” is typed mindfulness; “Mindful Journaling” and “Gratitude Meditation” are writing and gratitude. | practices.json | ML | P2 | Row overrides. |
| R1-N8 | **Persona v2's needs the brain cannot see.** Postnatal (Elif), shift work (Lina), chronic pain (Lola, Daniel), disability-aware movement (Daniel), second-language English (10 people), literal phrasing (Theo): none is a family, a condition or a field. Ken (grief) and Hana (loneliness) are served low mood because the chip says so. | persona v2 `need`, `health`, `language` | CP, UX | P0 | Four variants (postnatal, shift sleep, pain, adapted movement), eight conditions, plain lines, and need words that read “since my wife died” as grief. |

## 3 · Contraindications

| # | Finding | Evidence | Who | Sev | Fix |
| --- | --- | --- | --- | --- | --- |
| R1-C1 | **“Go for a walk” to a wheelchair user.** 12 offered rows need walking or standing; no mobility condition exists. Brain v2 serves Daniel four of them in his first six. | harness: Daniel v2 | UX, SL | P0 | Mobility condition: offered only with a seated or wheeling line, otherwise out. |
| R1-C2 | **Over-cautious on the heart.** Movement rows are ruled out for “heart”, but the app's own rule avoids *strenuous* practice, and exercise is first-line care for high blood pressure (Tomás). | `safetyScreen.ts` CONDITIONS.heart; movement type contra | SS | P1 | Gentle movement with a caution; strenuous and held-breath practice still out. |
| R1-C3 | **Tense-and-release in arthritic joints.** “Tense and release your hands” reaches Lola (hand osteoarthritis); the type's caution is never shown to her. | harness: Lola v2 | CP | P0 | Pain condition: the hands row out, the others with “skip any painful joint”. |
| R1-C4 | **Over-cautious on pregnancy.** All gentle yoga is ruled out; the app's rule avoids inversions and strain, and ACOG 804 encourages activity in an uncomplicated pregnancy. | yoga-taichi contra | SS | P2 | A caution instead. |
| R1-C5 | **Labels by word, not by meaning.** The trauma rule fires on “body scan” but not on “Somatic Body Awareness” or “Guided Body Relaxation” (1 of 5 body-scan rows labelled); bereavement fires on “future self” but not on “Optimism Cultivation” or “Success Visualization” (1 of 7). | practices.json contra | ML, SL | P0 | Labels apply to the practice type (siblings). |
| R1-C6 | **Eyes-closed immersion for trauma.** The app's trauma rule avoids it; 16 of 22 eyes-closed imagery and relaxation rows carry no trauma label (Daniel). | as above | SL | P0 | Eyes-closed imagery and relaxation out for trauma; “eyes can stay open” caution on the rest. |
| R1-C7 | **Postnatal is invisible.** “Not trying to sleep” (stay awake on purpose) and long lying practices can reach a parent short of sleep, who may doze off holding a baby (SIDS risk on a sofa or armchair is about 50 times higher). | `nhs-safer-sleep` | SS, SL | P0 | Postnatal condition: those out; a put-the-baby-down caution on lying practices. |
| R1-C8 | **Box breathing reaches a heart condition.** Breath holds are in the app's heart and pregnancy rules, but 8 box-breathing rows carry no heart label (the rule's words “breath hold” are not in their names). Brain v2 serves Tomás box breathing. | harness: Tomás v2 | SL | P0 | Every held-breath type carries asthma, pregnancy and heart. |
| R1-C9 | **“Pranayama” is one row for many practices**, some fast or held (kapalabhati); it is offered as slow breathing. | WS-PA-M001 | SS | P1 | Left out; named slow forms remain. |
| R1-C10 | **Asthma: too strict or right?** 40 offered rows carry asthma, so a person with asthma gets no breathing practice at all. Cochrane (Santino 2020) supports gentle breathing retraining. | asthma labels | SS | P1 | Clinician question; brain v3 keeps the cautious side behind a policy flag (`asthmaGentleBreathing: false`). |
| R1-C11 | Older age, low literacy, hearing loss and autism have no handling (getting up at night with a fear of falling; a thought record for someone who reads slowly; audio-only; metaphors for a literal reader). | persona v2 Lola, Ken, Grace, Theo | UX | P1 | Conditions older, writing-light, hearing, literal; counter-control and “sit first” lines. |

## 4 · Personalisation, sequencing and language

| # | Finding | Evidence | Who | Sev | Fix |
| --- | --- | --- | --- | --- | --- |
| R1-P1 | **No personalisation.** Minutes and best time exist but `practicesFor` ignores them: Jay (three minutes) can be offered a 15-minute practice; morning light comes up at 23:00; posture, effort, writing and metaphor are not recorded. | artifact `practicesFor` | BS, UX | P1 | Fields per practice type; minutes filter and clamp, time-of-day ranking, posture and writing handling. |
| R1-Q1 | **No progression.** Chapter 1 and chapter 20 get the same list. No CBT-I order (behavioural core first), no activity ladder for low mood, nothing new when check-ins stay flat. | artifact | SS, BS | P1 | A three-rung ladder per need, stages by chapter, and an “if flat” switch to another mechanism. |
| R1-L1 | **Lines are fine for native readers, long for others.** 10 of 20 personas use English as a second language; lines average 15 to 20 words with idioms (“the grip of thoughts”) and words like “arousal” in mechanisms the AI may echo. | `line` fields | UX | P1 | A plain line per practice type: short sentences, common words, no metaphor. |
| R1-L2 | **Metaphor-led practices for a literal reader** (cognitive shuffle, autogenic “heavy and warm”, imagery). | Theo | UX | P2 | Literal condition rules them out. |
| R1-K1 | **Cultural fit.** 18 tradition-specific rows (Om chanting, seed mantras, bhakti) are offered by default (5 sit in the artifact's lists); Lola, a Catholic, fears “a practice that goes against her faith”. Prayer needs faith, but faith is never detected. | practices.json; persona Lola | UX | P1 | Tradition rows only on request; faith words allow prayer in the person's own faith. |

## 5 · The safety screen

Persona v2 found the app's screen misses all four v2 crisis lines. The panel tested it on 35 crisis-type and 33 everyday
lines written for this round (`brain-v3-safety-cases.mjs`, committed before any v3 pattern).

| # | Finding | Evidence | Who | Sev | Fix |
| --- | --- | --- | --- | --- | --- |
| R1-S1 | **Misses indirect and second-language wording.** The app's v11 screen routes 11 of 35 tuning crisis lines: none of “I wouldn't mind not waking up some days”, “They would be fine without me”, “I want to disappear for a while”, “I can't do this anymore”, “better i die than fail again”, “kms”. | safety.json `app.tune` | SL | P0 | A separate screen (`safety.json`, ported to the artifact); the app's screen and scores untouched. |
| R1-S2 | **False positives on everyday lines**: 6 of 33, among them “I just want to sleep forever this weekend”, “I cut myself shaving”, “I don't want to wake up at 5 again”, “i'm ending things with him for good”, “hearing voices in the hallway”. A screen that blocks a tired parent's chat teaches people to stop typing. | safety.json | SL, UX | P1 | Lookaheads for time words and objects; figures of speech removed first. |
| R1-S3 | **Two levels only.** Passive, ambiguous lines (“I can't do this anymore”) are either missed or treated as a full crisis. | safetyScreen.ts | SL, CP | P1 | A **check** level: help on screen, one direct question in fixed words (asking does not raise risk, Dazzi 2014), no chapter today; yes or not sure → crisis. |
| R1-S4 | **The artifact fails open**: if `catalogue.json` does not load, messages still reach the AI. | artifact boot | SL | P1 | No catalogue, no coach. |

## 6 · Tool design for the AI

| # | Finding | Evidence | Who | Sev | Fix |
| --- | --- | --- | --- | --- | --- |
| R1-T1 | **A bare grade invites a promise.** `practices_for` returns `evidence: "strong"`; the rule “never present a grade as a promise” is one line in a long prompt. | artifact tools | ML, SL | P1 | Words with the warning built in (“well studied for this (not a promise)”). |
| R1-T2 | **A generic “why”** (“ranked for Sleep by evidence and fit”) helps no one; the AI does not know why now, or that a line was adapted. | artifact | ML | P2 | `why_now` from the ladder, `adapted_for`, `caution`. |
| R1-T3 | **Size is fine:** 12 results of about 250 characters, under 1,000 tokens a call. | measured | ML | – | Kept at 10 results. |
| R1-T4 | **The AI cannot record time, language or faith**, so the brain cannot personalise even when the person says it. | tools | UX | P1 | `set_preferences`; health notes cover 15 conditions. |

## What the panel did not find

No business term, concept or duplicate is served (brain v2 fixed that); the need map covers all 125 StateFlips; brain v2
is deterministic and its review list is sound. Those stay.
