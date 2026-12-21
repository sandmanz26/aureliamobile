# Persona psychology: MBTI, Big Five and how people talk to an AI coach (J448)

The product owner (21 Dec 2026, translated): *"Add MBTI to our personas, because I think it affects how communication
happens; think as an expert in psychology. Also research how users interact with AI and add that to our personas."*

This file is the research behind `docs/simulation/board/series-b/lib/world/persona-psychology.json` (the data),
`persona-psychology.mjs` (the formula) and assumption **A-psych** (`assumptions/ASSUMPTIONS.json`). Every persona is
fictional; every number in the table is our assumption, chosen to fit each persona's existing biography and voice.
Nothing was measured. Evidence strength is graded **strong** (replicated, meta-analytic), **moderate** (several studies,
consistent direction), **weak** (few studies, small samples, or our extrapolation).

## 1 · MBTI: what it is good for, and why the model runs on the Big Five

- **Types are not stable categories (strong).** MBTI scores are continuous and most people sit near the middle of a
  scale, so a small change flips the letter; a large share of people get a different type on retest after weeks. The
  publisher reports scale test-retest around .8–.9; the instability is in the *category*, not the score.
  [McCrae & Costa 1989](https://pubmed.ncbi.nlm.nih.gov/2709300/) found no evidence of bimodal "types".
- **Its four scales are four of the Big Five (strong).** In 468 adults, E–I tracked extraversion, S–N openness, T–F
  agreeableness and J–P conscientiousness; neuroticism, the trait most tied to distress, is **not** in the MBTI
  ([McCrae & Costa 1989](https://pubmed.ncbi.nlm.nih.gov/2709300/);
  [Duke record](https://scholars.duke.edu/publication/1458465)). For a wellness coach that omission matters most.
- **Prediction (moderate):** MBTI does not add predictive power beyond the Big Five; reviews and critics
  ([Psychology Today, Grant 2013](https://www.psychologytoday.com/us/blog/give-and-take/201309/goodbye-to-mbti-the-fad-that-wont-die);
  [Indiana University review](https://www.Indiana.edu/~jobtalk/Articles/develop/mbti.pdf)) treat it as a vocabulary,
  not a measure. Publisher-side counter-arguments: [The Myers-Briggs Company](https://www.themyersbriggs.com/en-us/access-resources/articles/can-you-trust-the-mbti-assessment)
  (commercial source, read with that in mind).
- **Decision:** MBTI is shown on the board as a **communication label** people recognise; the **Big Five drive the
  model**. The board's ⓘ says so: "MBTI is a communication label; Big Five drives the model."

## 2 · Traits and communication style (what the formula leans on)

| Trait | What it predicts in text and messaging | Strength | Source |
| --- | --- | --- | --- |
| Extraversion | more words and more messages; more social and positive-emotion words; more texting and messaging use | moderate (r ≈ .1–.3) | [Mairesse et al. 2007](https://sites.socsci.uci.edu/~lpearl/courses/readings/MairesseEtAl2007_PersonalityCues.pdf); [Yarkoni 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2885844); [extraversion markers meta-analysis](https://personal.ntu.edu.sg/linqiu/publications/A%20Meta-analysis%20of%20Linguistic%20Markers%20of%20Extraversion%20Positive%20Emotion%20and%20Social%20Process%20Words.pdf) |
| Neuroticism | more negative-emotion words, more first-person singular, more expression of distress | moderate | [Yarkoni 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2885844); [BPS digest](https://bps.org.uk/research-digest/links-between-bloggers-personalities-and-their-use-words) |
| Conscientiousness | adherence to digital health and mental-health interventions; fewer messages sent in one study | moderate for adherence, weak for messaging | [review, PMC8218207](https://pmc.ncbi.nlm.nih.gov/articles/PMC8218207); [APS 2017 poster](https://www.psychologicalscience.org/conventions/archive/2017annual/paper/4691/) |
| Openness | interest in new tools and ideas; longer, more varied vocabulary | weak to moderate | [Yarkoni 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2885844) |
| Agreeableness | warmer, more cooperative replies; less swearing and argument | moderate for words, weak for engagement | [Mairesse et al. 2007](https://jair.org/index.php/jair/article/download/10520/25197) |
| Need for structure, response latency, questions vs advice | plausibly C (structure, quicker replies) and E (quicker replies) | **weak: our extrapolation** | none direct; labelled as assumed |

Big Five and app engagement: conscientiousness is the most consistent predictor of adherence; neuroticism's direction
varies by outcome (more interest in stress apps, less sustained use)
([PMC8218207](https://pmc.ncbi.nlm.nih.gov/articles/PMC8218207); [mindfulness apps, PMC9752469](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9752469/);
[PMC9880587](https://pmc.ncbi.nlm.nih.gov/articles/PMC9880587); [personality-tailored nudges, arXiv 2307.13145](https://arxiv.org/pdf/2307.13145)).
Predictors from face-to-face care do not always transfer to digital ones ([PMC7445619](https://pmc.ncbi.nlm.nih.gov/articles/PMC7445619)).

## 3 · How people interact with AI chat and coaching agents

| Finding | Strength | Source | What it means for a persona |
| --- | --- | --- | --- |
| **Algorithm aversion:** after seeing an algorithm err, people abandon it faster than a human who makes the same error | strong (replicated) | [Dietvorst, Simmons & Massey 2015](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/20-Dietvorst-Simmons-Massey-2015.pdf) | a visible mistake is a drop-off trigger, strongest for testers (Budi) and data people (Arjun) |
| **A little control reduces aversion** | moderate | [Dietvorst et al. 2016/2018](https://marketing.wharton.upenn.edu/wp-content/uploads/2020/07/Dietvorst-Overcoming-Algorithm-Aversion.pdf) | people who want control (Sofia) stay when they can steer the plan |
| **People disclose more to a machine they believe is automated** (lower fear of judgement) | moderate (lab, virtual human) | [Lucas et al. 2014](https://ict.usc.edu/pubs/It%e2%80%99s%20only%20a%20computer%20-%20The%20impact%20of%20human-agent%20interaction%20in%20clinical%20interviews.pdf) | disclosure comfort can be higher than with a person, especially for those who fear judgement (Ken, Grace) |
| **Anthropomorphism rises with loneliness** and the need for social connection | moderate | Epley, Waytz & Cacioppo 2007, *Psychological Review* 114(4) | lonely people (Hana, Ken) may treat the coach as company; warmth matters more and a cold reply hurts more |
| **Real engagement with wellbeing chatbots is short and falls fast** (median 30-day retention about 3%) | strong | [Baumel et al. 2019](https://www.jmir.org/2019/9/e14567); [Fitzpatrick et al. 2017](https://mental.jmir.org/2017/2/e19) | silence and taps stay the common answer; the formula moves rates by a few points, never makes anyone chatty |
| **Repetition reads as "a bot"** and lowers perceived listening; listening moves (reflections) elicit better answers | moderate | [Xiao et al. 2020](https://arxiv.org/abs/1905.10700); the natural-conversation skill's research | repetition sensitivity is a per-persona drop-off trigger; the gate (N1, N2, `reuse`) already guards it |
| **Proactive vs on-request:** prompted self-report compliance about 75%; people differ in wanting to be asked or to start | moderate for compliance, weak for the split | [EMA compliance](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999286) | `writesFirst` (existing initiation rate) and the derived `opensChapter` (the future "asks first" moment) |
| **Long messages from a bot** lose low-effort users; reply length should fit the person's register | moderate | the skill's C7 and its sources | `longWords`: the length above which a coach message feels long to them |

## 4 · Applied to a wellness coach

1. Personality changes *how* people talk, not *whether* the practice helps: the mapping touches answering (talk, tap),
   chapter length tolerance (maxMin), and, for the composer later, reply length, latency, disclosure and who writes
   first. It never touches A-resp (who responds to which practice).
2. Effects are small (r ≈ .1–.3), so the coefficients move a rate by at most about ±0.1. The engine numbers as written
   already reflect each persona's voice; the mapping is a **residual** on top, which is why it is off until a
   pre-registered iteration turns it on, and why its zero point must reproduce the 8th exactly.
3. Neuroticism, not in the MBTI, carries the distress signal; every one of the ten is at or above average (50–85)
   because each starts from a bad state. A low-neuroticism persona is a gap for persona expansion.

## 5 · The ten personas

| Persona | MBTI | O | C | E | A | N | Trust in AI | Shares | Writes first | Long text over | Repetition | Drop-off triggers | Why this type |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Maya | INFP | 75 | 45 | 30 | 60 | 70 | 0.3 | 0.4 | 0.25 | 25 words | 0.8 | a long message; the same question twice; feeling judged | A designer whose mind races at night, unsure about AI, short lowercase replies: introverted, values-led, open, prone to rumination. |
| Tomas | ESTJ | 30 | 70 | 60 | 40 | 55 | 0.45 | 0.2 | 0.15 | 20 words | 0.9 | feelings talk; small talk; a claim with no number | A sales manager who likes numbers and has little patience for wellness talk: outgoing at work, structured, blunt with an app. **Flag:** His voice is curt for an extravert; kept ESTJ because curtness tracks low agreeableness and low openness, not introversion. Extraversion set moderate (60). |
| Siti | ESFJ | 45 | 70 | 55 | 75 | 70 | 0.5 | 0.5 | 0.25 | 20 words | 0.6 | a reminder after the kids’ bedtime; anything over five minutes | A mother of two who answers friendly but rushed, family first, organised around others: warm, dutiful, worried. |
| Ken | INFJ | 60 | 65 | 40 | 75 | 55 | 0.55 | 0.75 | 0.25 | 60 words | 0.5 | being rushed; a reply that misses what he said; slang | A retired engineer and widower who answers slowly in full, polite sentences and wants to be listened to: reflective, warm, meaning-seeking. **Flag:** An engineer reads as a Thinking type (ISTJ/INTJ); his voice is warm and wants to be heard, so the type was set to INFJ, not the voice changed. |
| Lina | ISTP | 40 | 55 | 35 | 55 | 50 | 0.5 | 0.3 | 0.2 | 15 words | 0.7 | chat after a night shift; an evening word on a day she works nights | A nurse on rotating shifts, practical, one or two words, no time for chat: reserved, hands-on, steady under pressure. |
| Arjun | INTJ | 70 | 80 | 35 | 45 | 50 | 0.7 | 0.4 | 0.25 | 40 words | 0.7 | vague advice; advice that contradicts his own data | A software engineer who checks his ring score every morning and optimises everything: analytical, planned, data first. |
| Sofia | ISTJ | 35 | 75 | 25 | 50 | 55 | 0.4 | 0.2 | 0.1 | 10 words | 0.9 | long text; a question back; losing control of the plan | A teacher who talks all day, wants quiet and control, and answers in one to three words: reserved off duty, orderly, wants control. **Flag:** A teacher reads as an Extraverted type; her voice is spare and private, so the type was set to ISTJ (introverted off duty), not the voice changed. |
| Budi | ENTP | 85 | 35 | 75 | 35 | 60 | 0.35 | 0.45 | 0.35 | 25 words | 0.95 | slowness; a visible mistake; a canned reply | A founder who types fast, tests the system and is impatient: curious, argumentative, quick, restless. |
| Grace | ISFJ | 45 | 50 | 20 | 70 | 85 | 0.4 | 0.5 | 0.1 | 25 words | 0.6 | pressure to do more; cheerfulness after a bad day; an effortful task | An office manager in a severe low mood, low energy, who needs gentleness: quiet, dutiful, kind; depression lowers drive and energy. |
| Hana | ENFP | 75 | 45 | 65 | 75 | 70 | 0.6 | 0.8 | 0.3 | 50 words | 0.6 | a cold reply; being left unanswered at night | A student, lonely in a new city, friendly with the odd emoji, who answers warmth with warmth: sociable, open, warm, sensitive. |

| Persona | talk | tap | maxMin | reply length × | latency × | disclosure | opens a chapter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| maya | 0.25 → 0.24 | 0.7 → 0.7 | 6 → 6 | 0.98 | 1.145 | 0.435 | 0.061 |
| tomas | 0.3 → 0.29 | 0.85 → 0.87 | 10 → 10 | 1.005 | 0.914 | 0.2 | 0.044 |
| siti | 0.35 → 0.38 | 0.75 → 0.79 | 5 → 5 | 1.062 | 0.961 | 0.57 | 0.077 |
| ken | 0.75 → 0.76 | 0.55 → 0.58 | 10 → 10 | 1 | 1.005 | 0.775 | 0.073 |
| lina | 0.2 → 0.17 | 0.6 → 0.61 | 6 → 6 | 0.914 | 1.046 | 0.265 | 0.047 |
| arjun | 0.5 → 0.51 | 0.9 → 0.93 | 12 → 13 | 0.961 | 0.97 | 0.385 | 0.08 |
| sofia | 0.15 → 0.09 | 0.85 → 0.88 | 10 → 10 | 0.861 | 1.036 | 0.145 | 0.019 |
| budi | 0.6 → 0.65 | 0.55 → 0.52 | 8 → 8 | 1.209 | 0.966 | 0.54 | 0.16 |
| grace | 0.3 → 0.27 | 0.5 → 0.51 | 6 → 5 | 0.9 | 1.209 | 0.525 | 0.019 |
| hana | 0.65 → 0.73 | 0.8 → 0.81 | 10 → 10 | 1.185 | 0.995 | 0.92 | 0.133 |

The second table is the registered mapping applied (`params` in the JSON): written → mapped. With the module OFF
(iterations 1st to 8th) the engine reads the written numbers.

## 6 · The formula (A-psych)

```
z_k = (score_k − 50) / 50                                    k ∈ {O, C, E, A, N}
talk′   = clamp(talk + Σ β_talk,k · z_k + 0.04 · (trust − 0.5) · 2, 0.05, 0.95)
tap′    = clamp(tap  + Σ β_tap,k  · z_k, 0.05, 0.97)
maxMin′ = clamp(round(maxMin + Σ β_maxMin,k · z_k), 3, 15)
-- derived (carried for the composer and timing, not read by the engine yet) --
replyLenMul  = exp(Σ β_lenLog,k · z_k)
latencyMul   = exp(Σ β_latLog,k · z_k)
disclosure   = clamp(ai.disclosure + Σ β_disclosure,k · z_k, 0, 1)
opensChapter = clamp(0.3 · writesFirst · exp(Σ β_opensLog,k · z_k + 0.3 · (trust − 0.5) · 2), 0, 0.25)

β        O     C     E     A     N
talk    .04    0   .08   .03   .03
tap      0   .06    0    .03    0
maxMin   1     1     0     0    −1
lenLog  .10    0   .25   .05   .05
latLog   0   −.15  −.20    0    .10
disclose .05   0   .10   .05   .10
opensLog .30   0   .60    0     0
```

A parameter whose delta is exactly 0 is never written. **Sensitivity (zero-effect reading):** every β at 0 with the
module ON regenerates the 8th's attempt 1 byte for byte (`lib/configs/psych-bridge.mjs`).
