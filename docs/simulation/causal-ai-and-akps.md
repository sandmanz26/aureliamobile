# Causal AI and AKPs: how the AI brain learns what helps (J415 / U309)

Written for the business owner, the product owner and any agent taking this over. The same content, with live numbers,
is on **Admin → Wellness model → Causal AI & AKPs** (`/admin/causal-ai`, staging). Everything measured so far is
**simulated** (10 made-up people on the Simulation Board), never real users.

## The words

| Word | Meaning |
| --- | --- |
| **AKP** | A building block of a chapter: a practice (script), a voice, a music bed or an image. About 1,000 in the catalogue (`src/admin/data/akps.ts`). |
| **Lead AKP** | The practice a chapter is built around (for example "Pink noise" or "Paradoxical intention"). The plan for a bad state lists which lead AKPs each layer (mood → habit → skill) may use. |
| **Supporting AKPs** | The voice, music, image, the person's own tweaks and the experiments they tried in that chapter. |
| **Building block** | A node on the Wellness Map (Admin → Product lab) that a lead AKP or tweak maps to, for example "longer exhale" or "no melody". |
| **Bad state → good state** | The StateFlip: where the person starts (poor sleep, stress, racing mind, low mood) and where the plan wants them to end (deep sleep, calm, lighter mood). |
| **Goal score** | Every moment scored against what the brain forecast for it: + when it went better than forecast, − when worse (`src/brain/goalScore.ts`). |
| **Learned weight** | A number 0–1 per AKP and per agent: 0.5 = no evidence, higher = the moments after it went better than forecast (`src/brain/akpWeights.ts`). |

## The causal chain

```
bad state  →  lead AKP (+ supporting AKPs)  →  building block  →  good state
 (the goal)     (what the chapter plays)        (Wellness Map)     (the StateFlip)
```

The arrows from building block to good state come from the Wellness Map (research links solid, design samples
dashed). The arrow strength from bad state through an AKP is that AKP's learned weight. On the Simulation Board this is
the **causal network** (Learning tab) and, per person, the **wellness map per session** (Simulation tab), which the
real-time log composes as it plays: a block appears when the log reaches that chapter's play, and lights when the
check-in after it is better.

## How the brain learns, one loop per chapter

1. **Predict** (`src/brain/analysis.ts`): before every moment, the chance the person plays, answers, rates, and how
   their mood will move, from a prior and that person's own past only.
2. **Act**: the chapter is built around the chosen lead AKP; the agents ask their questions.
3. **Observe**: the person plays or not, answers or not, rates the check-in.
4. **Score**: each moment gets ± points against the forecast (minus and plus as above).
5. **Credit (U309: lead AKP only)**: the lead AKP gets the two outcomes a practice can plausibly move: the mood change
   on the check-in after it (against the forecast) and whether the next chapter is played (against the forecast).
   Supporting AKPs get a quarter of that (an assumption, set before looking). Replies, taps and change-sheet moments
   teach only the agents that asked them. Until U308 every AKP in a chapter got the chapter's whole ± score, which mixed
   the practice with everything else.
6. **Update the weights**: minus heavy, plus light (a minus moves a weight twice as far as the same plus), a Beta
   posterior with a 90% band and a trend.
7. **Choose next** (only in the learned-weights variant): Thompson sampling among the plan's lead AKPs for the
   chapter's layer: one plausible weight drawn per candidate, the best draw leads. Thin evidence means wide draws, so
   a lower-ranked AKP is still tried now and then.

## What "causal" means here, and what it does not

- **We can say**: in the simulation, chapters led by this AKP were followed by better (or worse) check-ins and returns
  than the brain forecast; the learning machine finds a response we planted, across 20 seeds.
- **We cannot say**: that a practice causes a person to feel better. The personas' reactions to a practice are our
  assumption (hidden from the brain); the weights can only re-find it. A real causal claim needs real people in a
  controlled comparison (variant vs control), which is what the iterations rehearse.
- Every chart says "association in simulation, not proven cause". A practice, dose or safety change still needs a
  person (wellness reviewer, clinical lead) to decide. The AI proposes, people decide.

## How we keep it honest (the four rules for learning variants)

Null check first (if no persona rule reads what the variant chooses, it must end identically, or the generator
refuses); any responsiveness is an assumption hidden from the brain and labelled; control and variant share the same
assumed reality; report none or worse. Since U309 every comparison is run under **20 seeds** and shown as a median with
a 10–90% band, with a sign test for "better in k of 20 seeds".

## Where it lives

| What | Where |
| --- | --- |
| Admin explainer with live numbers | `/admin/causal-ai` (`src/admin/pages/CausalAiPage.tsx`) |
| Simulation Board | `/admin/simulation` (tabs Learning, Loop & math) |
| Forecast, score, weights | `src/brain/analysis.ts`, `goalScore.ts`, `akpWeights.ts`, `metrics.ts` |
| Credit rule and loop | `src/admin/data/simulation/learningLoop.ts` (`leadCredit`, `Learner`, `SUPPORT_SHARE`) |
| Network, ranking, seeds | `src/admin/data/simulation/learning.ts` |
| The AI's ideas and reasoning plans | `src/brain/ideas.ts` (`proposeIdeas`, `reasoningPlan`) |
| Generator | `docs/simulation/board/series-b/iteration1/simulate.mjs` |
