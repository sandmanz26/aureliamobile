# Persona set v2: research (J469)

The product owner asked for the personas to be "as good as possible": roasted, researched and improved, because an AI
instance will soon play them (9c). This file is the research behind `personas.mjs`, the formulas in `lib.mjs`
(`FORMULAS_V2`, assumption **A-v2**), the gate (`gate.mjs`) and the AI persona player (`PLAYER.md`, `player.mjs`).

**Rules kept here.** Every source below was found and checked in this pass (title, authors, venue); where only the
abstract or a secondary summary was read, the line says so. Anything not backed by a source is marked
**assumption**. Earlier verified sources from J448 (`docs/simulation/research/persona-psychology.md`) and J456
(`texting-norms.md`) are reused, not repeated. Evidence strength: **strong** (meta-analytic or replicated),
**moderate** (several studies), **weak** (one study, a secondary source or our extrapolation).

## 1 · How real users of mental-wellness apps behave

### 1.1 Engagement curves and dropout

| Finding | Strength | Source | What v2 does with it |
| --- | --- | --- | --- |
| In real-world use of 93 popular anxiety, depression and well-being apps (Android panel data), median **15-day retention was 3.9% and 30-day retention 3.3%**; median daily open rate 4%. Peer-support and mindfulness apps kept more people; breathing apps kept almost none. | strong (large panel; one data source) | Baumel, Muench, Edan & Kane, *JMIR* 2019;21(9):e14567, [jmir.org/2019/9/e14567](https://www.jmir.org/2019/9/e14567) | v1 people played 70–90% of offers; v2 scales `play` × 0.85 (cap 0.8), adds a day-one leaver (Rafi) and a weekly chance of stopping for good. |
| In 70 randomised trials of smartphone mental-health interventions, attrition averaged **24.1% short-term and 35.5% at longer follow-up**; reminders, payment and acceptance-based programmes lowered it; **no baseline participant characteristic reliably predicted dropout**. | strong (meta-analysis; abstract read) | Linardon & Fuller-Tyszkiewicz, *J Consult Clin Psychol* 2020;88(1), doi 10.1037/ccp0000459 | The v2 cohort models motivated pilot users (trial-like), not app-store users: mean week-4 retention band 35–80% (gate Q8). Traits move the weekly stop chance only a little (the meta-analysis found baseline traits weak). |
| In 18 RCTs of apps for depressive symptoms (3,336 people), pooled dropout **26.2%, 47.8% after adjusting for publication bias**; human feedback and in-app mood monitoring were linked to lower dropout. | strong (meta-analysis; abstract read) | Torous, Lipschitz, Ng & Firth, *J Affect Disord* 2020;263:413–419, [PubMed 31969272](https://pubmed.ncbi.nlm.nih.gov/31969272/) | Over-engager and slow-crisis personas test whether the coach notices; the gate requires at least one early leaver. |
| Usage tends to fall over a trial; some participants never open the app. | moderate (qualitative synthesis in Linardon 2020) | as above | Day-one leave (`day1Leave`) is its own number, not folded into the weekly curve. |

### 1.2 Why people quit, and what keeps them

| Finding | Strength | Source | v2 |
| --- | --- | --- | --- |
| In 208 studies, engagement barriers and facilitators sit in three places: the person (e.g. **severe symptoms hamper engagement**), the content (**lack of personalisation**) and the technology (**technical issues**). Facilitators: social connection, insight into one's health, a feeling of control. | strong (systematic review of 208 articles; full text summary read) | Borghouts et al., *JMIR* 2021;23(3):e24387, [jmir.org/2021/3/e24387](https://www.jmir.org/2021/3/e24387) | Every persona has `quitsIf` and `staysIf`; Grace and Elif (severe or worsening) engage less; Sofia and Budi stay for control. |
| A web survey of 170 users of mobile mental-health systems: privacy concern about **sharing** data was higher than about collection, and privacy attitudes affected continued-use intention. | moderate (one survey) | *JMIR Mental Health* 2021;8(12):e31633, [mental.jmir.org/2021/12/e31633](https://mental.jmir.org/2021/12/e31633) | `app.privacy` and `privacyWorry`; Maya, Mei and Budi delay or refuse data connections. |
| After seeing an algorithm err, people abandon it faster than a human making the same error (algorithm aversion). | strong (J448) | Dietvorst, Simmons & Massey 2015 (J448 file) | Budi, Arjun, Marcus quit on a visible mistake or canned reply. |

### 1.3 Honesty in self-report

| Finding | Strength | Source | v2 |
| --- | --- | --- | --- |
| Misreporting on sensitive topics is **common and largely situational**; self-administration helps a little. | strong (review; abstract and secondary citations read) | Tourangeau & Yan, *Psychol Bull* 2007;133(5):859–883, [PubMed 17723033](https://pubmed.ncbi.nlm.nih.gov/17723033/) | `honesty.moodBias`, `noiseSd`, `desirability`, `underreports`; reported ≠ true mood. |
| Prompted self-report compliance in EMA studies is high but incomplete and varies with schedule and sample (pooled figures around 75–80% in other EMA meta-analyses). | moderate (meta-analysis of 477 articles; pooled figure not read) | Wrzus & Neubauer, *Assessment* 2023;30(3):825–846, [PMC9999286](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999286) | `lowSkip`: a bad day goes unreported more often (**assumption**: missing not at random; direction plausible, size ours). |
| A direct study of social desirability in mood check-ins inside wellness apps was **not found** in this pass. | — | search, Dec 2026 | The size of `moodBias` per person is an **assumption** grounded in the persona's culture, role and biography. |

### 1.4 How people talk to chatbots, disclosure and culture

| Finding | Strength | Source | v2 |
| --- | --- | --- | --- |
| Messages to a chatbot are shorter than to a person (4.3 vs 8.0 words). | moderate (J456) | Hill, Ford & Farreras 2015 (texting-norms.md) | Bank medians 1–8 words (gate Q7). |
| Emotional disclosure to a chatbot had **the same** emotional, relational and psychological effects as disclosure to a person. | moderate (one experiment) | Ho, Hancock & Miner, *J Commun* 2018;68(4):712–733, [PMC6074615](https://pmc.ncbi.nlm.nih.gov/articles/PMC6074615) | Disclosure is scheduled (`disclosure.early/late/never`), not assumed to be higher just because it is an app. |
| People can disclose more to a machine they believe is automated (lower fear of judgement). | moderate (J448) | Lucas et al. 2014 (J448 file) | Over-sharer (Hana, Bea) and late disclosers coexist. |
| Asians and Asian Americans are, on average, **more hesitant to ask explicitly for support**, out of concern for relationships, and more comfortable with implicit support; the claim is a group tendency and was criticised as over-broad. | moderate (review; abstract and replies read) | Kim, Sherman & Taylor, *Am Psychol* 2008;63(6):518–526, [eScholarship](https://escholarship.org/content/qt7z9513d5/qt7z9513d5.pdf) | Siti and Mei ask indirectly and shade their answers; **not applied as a rule to everyone of a culture** (Bea and Hana over-share). |
| Depressed outpatients in China and Canada both reported mixed symptoms; Canadians reported **more psychological** ones (the authors frame it as Western psychologisation, not Chinese somatisation). | moderate (one comparative study) | Ryder et al., *J Abnorm Psychol* 2008;117(2):300–313 (abstract and secondary summaries read) | Siti says chest and headaches, not worry; Arjun reports the ring, not feelings. |
| Emotion words carry **less emotional resonance in a later-learned language**, more so at lower proficiency. | moderate (validated scale, several studies) | Toivo, Scheepers & Dewaele 2023 (RER-LX); Champoux-Larsson & Nook 2024; summary in [PMC4172089](https://pmc.ncbi.nlm.nih.gov/articles/PMC4172089) | Ten personas use English as a second language; they use plainer feeling words and body words; English only (J465). |

## 2 · Building valid synthetic personas and LLM-played user simulators

| Failure mode | Evidence | Source | Mitigation in v2 |
| --- | --- | --- | --- |
| **Caricature**: simulations of some groups exaggerate the group's defining traits instead of the individual. | moderate | Cheng, Piccardi & Yang, *EMNLP* 2023, [aclanthology 2023.emnlp-main.669](https://aclanthology.org/2023.emnlp-main.669) | Specific, unclichéd backstories; contradictions; culture used only where it matters; a novelist's pass in the roast. |
| **Flattening and out-group portrayal**: a model prompted with an identity answers like outsiders imagine the group and loses within-group variety. | moderate (preprint; journal version not confirmed) | Wang, Morgenstern & Dickerson, [arXiv 2402.01908](https://arxiv.org/abs/2402.01908) | Identity is never the instruction; the player prompt gives a person (job, week, fears), not a demographic. Two people of one culture differ (Hana and Bea over-share; Siti and Mei do not). |
| **Algorithmic fidelity is possible with rich conditioning**: models conditioned on real backstories reproduce group response distributions. | moderate | Argyle et al., *Political Analysis* 2023;31(3):337–351, [doi 10.1017/pan.2023.2](https://www.cambridge.org/core/product/035D7C8A55B237942FB6DBAD7CAA4E49) | Backstory, calendar and honesty profile are part of every prompt. |
| **Interview-based agents beat demographic agents**: agents built from two-hour interviews matched people's survey answers 85% as well as people matched themselves two weeks later, with less bias across groups than demographic-description agents. | moderate | Park et al., [arXiv 2411.10109](https://arxiv.org/abs/2411.10109) | Calibrating v2 on pilot interviews is the next step (open item); until then every persona is labelled fictional. |
| **Sycophancy**: assistants trained on human preference agree with the user and prefer convincing agreement over correctness. | strong | Sharma et al., [arXiv 2310.13548](https://arxiv.org/abs/2310.13548) | Player rules 2, 4–6 and the anti-sycophancy checklist: never help the coach, agree only with what fits the life, ratings follow the honesty profile. |
| **Persona drift**: a system-prompt persona drifts within about eight rounds of dialogue. | moderate | Li et al., *COLM* 2024, [arXiv 2402.10962](https://arxiv.org/abs/2402.10962) | The runner re-sends the day, true mood and event each turn (`turnPrompt`); consistency rules are listed in the prompt; a per-turn checklist. |
| **Simulators are hard to steer with one prompt; leakage inflates results**: LLM user simulators for recommendation leaked information and were hard to control through a single template. | moderate | Zhu, Huang & Sang, *WWW '24 Companion*, [arXiv 2403.16416](https://arxiv.org/abs/2403.16416) | The player never sees the coach's rules, plans or names (gate Q9); the runner, not the player, decides true mood and life events. |
| **Over-acceptance**: prompt-based simulators accept most suggestions where real users reject many. | weak (one listing; **not verified**) | seen in a search result, not read | Treated as an **assumption**; the checklist still asks "am I agreeing just because it was suggested?". |
| **Principles from experts improve simulated patients**; multi-part principles are often missed without a check step. | moderate | Louie et al., *EMNLP* 2024 (Roleplay-doh), [aclanthology 2024.emnlp-main.591](https://aclanthology.org/2024.emnlp-main.591/) | Rules are short and single-part; the checklist is applied before every reply. |
| **Simulated patients built on a CBT cognitive model** were rated closer to real patients than a plain prompt; automatic LLM judges did not judge fidelity well. | moderate | Wang et al., *EMNLP* 2024 (Patient-Ψ), [arXiv 2405.19660](https://arxiv.org/abs/2405.19660) | Each persona carries beliefs and fears (the cognitive side), not only style; fidelity must be judged by people reading transcripts, not by a model alone. |
| **Verbosity and homogeneity** (everyone long, polite and similar). | moderate (above, plus J456 measurements) | texting-norms.md; Hill et al. 2015 | Texting bands, length rules, a trait-distance duplicate check (Q4), distinct voices (Q6). |

## 3 · What this changes in the model

1. **Real users are mostly absent.** Silence, taps and leaving stay the most common behaviours; v2 lowers play and adds
   leaving formulas.
2. **Reports are not the truth.** Each persona has a true mood (runner) and a reported one (honesty profile); a bad
   day is more often missing. A coach that reads only reports will be fooled, which is the point.
3. **Disclosure has a schedule.** What is told late (a diagnosis, a pregnancy, a passive death wish) is the hard test.
4. **The need named is not always the need.** Five personas carry `mislabelled`; two of the v1 people were labelled
   with the wrong family.
5. **An LLM player drifts toward agreeable, verbose and average.** The player spec is written against those three.

## 4 · Formulas (A-v2) and why each number

| Formula | Value | Why |
| --- | --- | --- |
| New person's written dials | talk 0.35, tap 0.7, play 0.75, maxMin 8 | The middle of the v1 written numbers (**assumption**), so a new person is not born more cooperative than the old ones. |
| Role adjustments | dropout play 0.3; gamer tap 0.95, maxMin 3; skeptic talk 0.25, tap 0.55; over-engager talk 0.85; slow crisis gain −0.02; low-tech tap 0.35 | What each role means, as numbers (**assumption**). |
| Play scale | × 0.85, cap 0.8 | §1.1 (**assumption** on size, direction from Baumel 2019 and Linardon 2020). |
| Starting mood | severity base (mild 5.5, moderate 4.5, severe 2.5) − 1.5 · z(N), 1–7 | v1 started eight of ten at 3 (**assumption** on the numbers). |
| Weekly stop | 0.10 + 0.06·distrust + 0.04·z(N) − 0.05·z(C) + role, 0.02–0.7 | Conscientiousness predicts adherence (J448, PMC8218207); distrust (Dietvorst 2015); sizes **assumption**. |
| Day-one leave | 0.08 + 0.05·distrust + 0.03·z(N) − 0.03·z(C) + role, 0.02–0.95 | As above. |
| Check-in | reported = true + moodBias + Normal(0, noiseSd); skip a day with true ≤ 3 with lowSkip | §1.3. |
| A-psych and natural use | unchanged formulas (J448, J456, J459, J461) applied to the v2 traits | so v1 and v2 are comparable. |

## 5 · Why the coverage targets

The likely user base (**assumption**, from the product's English-only scope, the business owner's market notes and
the 1,000-person libraries): adults 18+, many in South-East Asia using English as a second language, parents, shift
workers, people with chronic illness. Targets (`TARGETS` in `lib.mjs`), set before the set was built: 16–20 people;
15 of 19 need families as a main need and all 19 with second needs; every age band from 18–24 to 65+; at least six
women, six men and one non-binary person; five people with English as a second language; two neurodivergent; three
with a chronic illness; two with a disability; four parents including two fathers; two shift workers; three on a low
income; one with low tech skill; every contraindication on the safety screen's list; two with low neuroticism (v1 had
none); 14 MBTI types; and each of the seven hard cases (day-one leaver, gamer, skeptic, slow crisis, over-engager,
over-sharer, mislabelled need).
