# Brain v5 and persona set v3 (J501, U382)

*Simulated. No real person took part. Every score is from code or from an AI judge. Nothing here is live: no app screen, no coach chat and no saved run uses it yet.*

The request: improve the personas and the AKP again, with deep research. Two new overlays came out of it: **brain v5** on brain v4, and **persona set v3** on set v2. Brain v2 to v4, set v1 and v2, prompts v1 to v6 and the runs 1st to 11th are unchanged.

## 1 · Short

| | Before | Now | How measured |
| --- | --- | --- | --- |
| Health answers read correctly | 51 of 100 | **84 of 100** | 100 messages written by a separate AI that never saw the reader; scored once |
| … conditions noticed in them | 9 of 39 | **32 of 39** | same |
| … other talk taken for an answer | 14 of 41 | **6 of 41** | same (all six wrongly add a condition, which only removes practices) |
| Conditions the coach works around | 15 | **20** | panic, bipolar, psychosis, eating disorder, low vision |
| Kinds of practice ready before the health answer, 3 minutes | 3.0 on average, 1 at worst | **4.9, 3 at worst** | all 19 needs |
| Lists with under four kinds, 3 minutes | 192 of 969 | **103 of 969** | every need × health note × stage |
| The brain's own lines its guard refused | 3 kinds | **0** | 40,168 lines |
| After a no, the next offer is another kind | 0 of 60 | **58 of 60** | brain alone, twenty people. Since the 10th the runner already leaves out the refused practice itself, not its kind |
| After “too long”, three minutes at most | 11 of 20 | **20 of 20** | same |
| Practices with timed lines | 0 types | **29 types**, 81% of what people are offered first | |
| … easy to follow from a phone | 2.0 of 5 | **4.6 of 5** | AI judge, blind, 12 practice types |
| People | 20 | **26** | |
| Days they open the app, first eight | 99% (95–97% in the saved runs) | **63%**, from 23% to 97% by person | the runs' rules against the new ones, same twenty people |
| Check-ins left open after a practice | 0% | **13%** (Grace 35%) | same |
| Feel better after a practice | 47–55% for everybody | **17–67%** by person | same |
| Sounds like this one person | 2.4 of 5 | **3.2 of 5** | AI judge, blind, 12 people × 4 turns |

## 2 · The roast: what was wrong, ranked

**The practices and rules (AKP)**

1. **It did not hear people's health.** Brain v4 lists 15 conditions; its own word list knows 8. “I have asthma”, “I am pregnant”, “I have a heart condition”, epilepsy, trauma, a death and depression were all missed (0 of 11 first messages). Only the AI's own note stood between them and a wrong practice. And “going back over it” counted as a health answer (R20, Lina).
2. **Before the health answer there was almost nothing to offer**: one kind of practice for hot flushes and for creative work, two for energy, body, relationships and movement.
3. **After a no, more of the same** (R23): the list had no idea why somebody said no.
4. **The low-mood pause never ends.** Two low check-ins pause the plan; a check-in needs a practice; a paused plan offers none.
5. **Practices were instructions to read, not to do.** No timing anywhere. The runs also show that some are turned down: self-compassion 3 played of 17 offered, an awe walk 2 of 10, getting up at night 5 of 12.
6. **Nine of 19 needs had no well-studied practice** (fog, self-worth, rumination, anger, grief, connection, meaning, creativity, awareness), and 77% of all lists had none.
7. **Sleep leaned on relaxation.** The largest analysis so far (241 trials) finds it adds nothing and may work against the rest.
8. **Its guard refused three kinds of its own lines** (for wheelchair users and for people with trauma), and three catalogue rows were filed wrong: two named “Mindfulness practice” under gratitude and writing, and a candle flame marked safe for everybody.

**The personas**

1. **They always came.** 95%, 94% and 97% of days in the 9th, 10th and 11th; in 74 chats only Rafi, written as the one who leaves, ever stopped (three times). In trials about one in five leaves a chat programme within eight weeks; in the open, nearly everybody does.
2. **They nearly always answered**: 67% to 71% of turns, and mostly one silence a day at the end. The spread between people was small (0.10 to 0.14).
3. **A rule nobody ran.** Set v2 says who skips the check-in on a bad day. No run used it: 90 of 92 and 92 of 94 practices got an answer.
4. **Everybody got better at the same rate** (a coin: half better, a third the same, the rest worse) and had the same small mood swings, with no memory of yesterday.
5. **The new nine were near copies in numbers**: seven of nine had the same chance of playing, 0.64.
6. **People missing**: somebody on a retreat with a group, somebody coming back, a carer, a person who reads with difficulty, a man who makes it small, somebody who already has a therapist.

*Checked and not found:* the note that they answer “whatever the dial says” is half right. The dials exist since the 9th; they combine to 60–99%, so they hardly show.

## 3 · What changed in the AKP

- **A health reader** (`brain-v5-health.mjs`): twenty conditions, other people's illnesses and figures of speech left out, unsure = not answered. A floor under the AI's own note, not a replacement. First bank by a separate AI: 75 of 100; after one round of repairs, a new bank it had never seen: 84 of 100. (A bank by the reader's own author gave 60 of 60 and is not quoted.)
- **Five conditions** that only ever take practices away. Panic: nothing that works on the breath. Bipolar: no staying up or getting up on purpose. Psychosis: no long inward practice. Eating disorder: nothing about food or the body. Low vision: another line instead of looking.
- **42 new links** from needs to practices we already had. No new practice was added.
- **After a no**: another kind; three minutes for a week after “too long”; “I want to move” brings movement whatever the need; tired knees bring rest.
- **29 timed practices**, two to ten minutes, every line under thirteen words, no breath holds, with other lines for a wheelchair, pain, older people, hearing loss, low vision and pregnancy. The blind check of round one found a real fault: “In”, alone on the screen for 17 seconds, could make somebody hold their breath. Fixed.
- **A way to stop** for every one of the 74 practice types.
- **29 new sources** read and dated (§6). Five grades up: slow breathing for anger, movement for low mood and for anxiety, savouring for low mood, mindfulness for sleep. Six marked down, all relaxation or sleep tips for sleep.
- **Proposed, off:** a way out of the low-mood pause. One plain question a day; two answers of Okay or better, at most three days apart, open the plan again with three-minute practices; after two weeks still low it names a doctor. On 200 made-up mood lines it ends 186 pauses, half within 13 days; in 17 the person was still low that week. That last number is the clinical lead's to weigh.

## 4 · What changed in the people

**The runner decides, the AI finds the words.** A 2026 study found that AI-played customers do not walk away, and that telling them to only moves the error. So a written formula now decides, per person and day: do they come, do they answer, type or tap, do they answer what was asked, do they play, are they better after, do they say so. It follows their traits, their week, the day's mood and what they like. Everything is seeded and repeatable.

| New | Who | Why |
| --- | --- | --- |
| Ingrid, 57 | Head teacher in Bergen, back from a five-day retreat with a group | The calm fades within weeks |
| Priya, 36 | Pune; used the app nine days in summer, comes back after an argument | Coming back without shame |
| Nadia, 52 | Alexandria; hot flushes, and her mother has dementia | Never ten minutes to herself |
| Joseph, 43 | Mason in Accra with a bad back; reads with difficulty and hides it | Few words, or none |
| Craig, 59 | Farmer in New South Wales: “bit tired is all” | Low mood under a weather report |
| Camille, 33 | Pharmacist in Lyon, in therapy for panic attacks | A coach that knows its place |

Sheets: `docs/simulation/personas/v3/sheets/`.

## 5 · What did not get better

- **Need fit** (0.62 → 0.63) and the average evidence of the first six practices (0.68 → 0.68) are the same. Scored by brain v4's own judge, evidence drops to 0.63, because v5 moves relaxation down for sleep.
- **Eight needs still have no well-studied practice** a person can do alone: fog, self-worth, rumination, grief, connection, meaning, creativity, awareness. Lists without one: 745 → 693 of 969. We read the studies; most are courses, therapists or groups. One short mindfulness exercise does almost nothing for focus.
- **Realism in the sample is the same**: 4.1 and 4.1 of 5. The judge found v3 more real for 6 people, v2 for 1, no difference for 5. Twelve people, four turns, same kind of AI as player and judge.
- **One week of behaviour does not tell people apart better**: matched to the right person 39% of the time, 43% before (chance 5%). Real weeks are noisier.
- The crisis screen is brain v4's, untouched: 95 of 111 on its sealed bank. Its red-team test RT11 still fails, as before.

## 6 · Sources

Every line was fetched and read (abstract or official page), and the build stops if the words we rely on are not in the record. Kept in `docs/simulation/board/series-b/graph/brain-v5/evidence-fetched.json` with the date.

### Practices

| Key | Kind | What it says, in our words | Record |
| --- | --- | --- | --- |
| `kjaervik-2024` | meta-analysis | Activities that calm the body (deep breathing, mindfulness, meditation) lower anger (g −0.63), also on digital platforms. Activities that raise arousal (hitting a bag, jogging) do not (g −0.02). | [38518585](https://pubmed.ncbi.nlm.nih.gov/38518585/) |
| `joubert-2023` | rct | A three-lesson online programme lowered rumination, anxiety and depression, self-help included; with guidance it worked better. | [37595354](https://pubmed.ncbi.nlm.nih.gov/37595354/) |
| `furukawa-2024` | meta-analysis | What works in CBT for insomnia: changing thoughts about sleep (iOR 1.68), acceptance and mindfulness parts (1.49), sleep restriction (1.49), getting up when awake (1.43). Sleep hygiene advice adds nothing (1.01); relaxation may work against it (0.81, 0.64–1.02). | [38231522](https://pubmed.ncbi.nlm.nih.gov/38231522/) |
| `zuelke-2021` | meta-analysis (low certainty) | Internet programmes lower grief (g 0.54) and depression; the quality is low for grief and the trials are small. | [34889769](https://pubmed.ncbi.nlm.nih.gov/34889769/) |
| `web-grief-2025` | meta-analysis | Web programmes help with grief and depression, with small effects still there after three months. | [40057748](https://pubmed.ncbi.nlm.nih.gov/40057748/) |
| `loneliness-digital-2025` | meta-analysis (low certainty) | Digital help for loneliness works mostly when it involves other people or a psychological programme with a group; things done alone, and chat robots, did little. | [40698012](https://pubmed.ncbi.nlm.nih.gov/40698012/) |
| `manco-2021` | meta-analysis (low certainty) | Programmes can raise meaning in life; smaller against an active control; brief ones without professionals exist. | [33626890](https://pubmed.ncbi.nlm.nih.gov/33626890/) |
| `diniz-2023` | meta-analysis (low certainty) | Gratitude exercises raise gratitude and positive mood and lower anxiety and depression a little; most comparisons are with doing nothing. | [37585888](https://pubmed.ncbi.nlm.nih.gov/37585888/) |
| `walking-2024` | meta-analysis | Walking lowers low mood (SMD −0.59) and anxiety, about as much as other active help. | [39045858](https://pubmed.ncbi.nlm.nih.gov/39045858/) |
| `farias-2020` | systematic-review | About 8 in 100 meditators in studies report an unwanted effect, most often anxiety or low mood. A reason for a clear way to stop. | [32820538](https://pubmed.ncbi.nlm.nih.gov/32820538/) |
| `karyotaki-harm-2018` | meta-analysis | Fewer people got clearly worse with self-guided help (5.8%) than without it (9.1%). Stopping all help in a low spell is not the safer choice by itself. | [29540243](https://pubmed.ncbi.nlm.nih.gov/29540243/) |
| `zainal-2023` | meta-analysis | Mindfulness courses give small to moderate gains in attention, less so when self-guided. | [37578065](https://pubmed.ncbi.nlm.nih.gov/37578065/) |
| `induction-ef-2025` | meta-analysis | One short mindfulness exercise hardly changes focus (g 0.09). We do not promise a clearer head from one session. | [42993403](https://pubmed.ncbi.nlm.nih.gov/42993403/) |
| `ssi-umbrella-2025` | systematic-review | One well-made session can help a little (SMD −0.25): short, complete practices are a fair format. | [39874601](https://pubmed.ncbi.nlm.nih.gov/39874601/) |
| `ourrelationship-2023` | rct | An online couples programme helped as much with automatic messages (d 0.40) as with a coach. | [37674656](https://pubmed.ncbi.nlm.nih.gov/37674656/) |
| `iba-2023` | meta-analysis (low certainty) | Planning and doing small good things works over the internet too; some risk of bias in every study. | [37227760](https://pubmed.ncbi.nlm.nih.gov/37227760/) |
| `apps-176-2024` | meta-analysis (low certainty) | Apps have small, real effects on low mood (g 0.28) and anxiety; chat and mood check-ins go with larger effects; none on panic. | [38214614](https://pubmed.ncbi.nlm.nih.gov/38214614/) |
| `mindfulness-apps-2024` | meta-analysis (low certainty) | Mindfulness apps lower low mood (g 0.24) and anxiety (g 0.28) a little; no better than another active help. | [38056219](https://pubmed.ncbi.nlm.nih.gov/38056219/) |
| `savoring-2026` | meta-analysis | Savouring exercises raise good feelings (g 0.50) and lower negative ones (g 0.61), whatever the format. | [41797412](https://pubmed.ncbi.nlm.nih.gov/41797412/) |
| `menos-work-2018` | rct | A short self-help CBT booklet, no guidance, made hot flushes less of a problem at 6 and 20 weeks. | [29315132](https://pubmed.ncbi.nlm.nih.gov/29315132/) |
| `wakelin-2022` | meta-analysis (low certainty) | Self-compassion exercises lower self-criticism (g 0.51), more when longer. | [33749936](https://pubmed.ncbi.nlm.nih.gov/33749936/) |
| `han-kim-2023` | meta-analysis (low certainty) | Self-compassion programmes help mood, anxiety and stress; few online trials, high risk of bias. | [37362192](https://pubmed.ncbi.nlm.nih.gov/37362192/) |
| `selfcomp-mothers-2021` | rct (low certainty) | Brief online self-compassion resources helped mothers’ mood a little; about four in ten did not open them. | [33063321](https://pubmed.ncbi.nlm.nih.gov/33063321/) |
| `brief-mindfulness-2018` | meta-analysis (low certainty) | Very short mindfulness training looks helpful (g 0.21) until missing negative studies are allowed for (g 0.04). | [29939051](https://pubmed.ncbi.nlm.nih.gov/29939051/) |
| `psychosis-meditation-2019` | review | Rare case reports of psychosis around intense meditation; cause not shown. A reason to leave long inward practices out for people who have had it. | [31668156](https://pubmed.ncbi.nlm.nih.gov/31668156/) |
| `relaxation-panic-1988` | theory | Relaxing with attention on the breath can set off panic in some people with panic disorder (an explanation, not a trial). | [3148637](https://pubmed.ncbi.nlm.nih.gov/3148637/) |
| `bipolar-sleep-2013` | uncontrolled | Getting-up and short-sleep methods brought mild high moods in some people with bipolar disorder; regular bed and rise times came first, with a clinician watching. | [23820830](https://pubmed.ncbi.nlm.nih.gov/23820830/) |
| `writing-2023` | meta-analysis (low certainty) | Writing about good things lifts mood more than writing about hard ones. | [37434395](https://pubmed.ncbi.nlm.nih.gov/37434395/) |
| `nice-ng222-monitoring` | guideline | For people waiting or not in treatment: look again within two to four weeks, and make contact if they do not come back. | [page](https://www.nice.org.uk/guidance/ng222/chapter/Recommendations) |

### People

| Key | What it says | Record |
| --- | --- | --- |
| `jabir-2024` | 41 trials of chat programmes: 21.8% drop out; 18.1% within eight weeks; no personal trait predicts who. | [38412023](https://pubmed.ncbi.nlm.nih.gov/38412023/) |
| `williams-2021` | People asked by phone about their day answer 81.9% of the time, in studies. | [33656451](https://pubmed.ncbi.nlm.nih.gov/33656451/) |
| `rintala-2019` | 78% answered; it falls by the day; lowest in the early morning. | [30394762](https://pubmed.ncbi.nlm.nih.gov/30394762/) |
| `ema-missing-2022` | More stress and more bad feeling now means a higher chance that the next question goes unanswered. | [36372127](https://pubmed.ncbi.nlm.nih.gov/36372127/) |
| `attrition-mindfulness-2023` | 24.7% leave mindfulness app trials, 38.7% in the large ones. | [37862854](https://pubmed.ncbi.nlm.nih.gov/37862854/) |
| `de-bloom-2009` | The good of a holiday (d 0.43) fades soon after work starts (d −0.38). | [19096200](https://pubmed.ncbi.nlm.nih.gov/19096200/) |
| `de-bloom-short-2012` | The same after four or five days away. | [22213478](https://pubmed.ncbi.nlm.nih.gov/22213478/) |
| `retreats-2018` | Residential retreats help in 23 studies, with little follow-up. | [29316909](https://pubmed.ncbi.nlm.nih.gov/29316909/) |
| `seidler-2016` | Holding to “be a man” changes how low mood shows, and lowers help-seeking. | [27664823](https://pubmed.ncbi.nlm.nih.gov/27664823/) |
| `caregivers-2022` | 25% of people caring for somebody with cancer report depression. | [35633789](https://pubmed.ncbi.nlm.nih.gov/35633789/) |
| `older-digital-2024` | Older people name digital skill, motivation and how they see ageing as barriers. | [39491881](https://pubmed.ncbi.nlm.nih.gov/39491881/) |
| `returning-users-2018` | Over 75% of people who stop an activity app come back, and start like beginners. | [page](https://arxiv.org/abs/1802.08972) |
| `never-walk-away-2026` | AI-played customers show half the resistance of real ones (25.1% → 13.5%); telling them to walk away moves the error elsewhere. A preprint, about sales. | [page](https://arxiv.org/abs/2606.20708) |

**Ours, not from a study:** every size in the behaviour formulas, every fit number, who likes what, the rules for bipolar disorder, eating disorders and low vision, and that somebody comes back to a coach as they do to an activity app.

## 7 · Files and how to check

| | |
| --- | --- |
| Brain v5 | `docs/simulation/board/series-b/lib/world/brain-v5*.mjs`, output in `graph/brain-v5/` · `node …/brain-v5.mjs --check` |
| Persona set v3 | `docs/simulation/personas/v3/` · `node …/build.mjs --check`, `gate.mjs`, `measure.mjs` |
| Samples | `personas/v3/sample/sample.json` (n = 12 people), `graph/brain-v5/timed-sample.json` (n = 12 practice types) |
| Tests | `src/admin/data/simulation/brainV5.test.ts`, `personasV3.test.ts` |
| Next run | `docs/simulation/board/series-b/prereg/drafts/J501-iteration12-draft.md` (a draft) |
