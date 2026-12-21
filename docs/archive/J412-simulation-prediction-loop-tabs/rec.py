import re
SHA='6c10e75'
D='2026-12-18'
Jrow=f"| J412 | {D} | Code | The business owner (relayed, approved by the product owner): log prediction vs actual; give the AI brain an Analysis function that checks its own work (the loop); show the graph of the coach and agents; the harness later; and (product owner) split the Simulation Board under the iteration picker into three tabs (Results: what we learnt, what we predicted, the result against our metrics; Simulation; Data used), easy to read, icons, charts, no heavy text. Built U306 (staging, admin): `src/brain/analysis.ts` (predict from prior + the person's own past only, Brier/hit/mood MAE/calibration/per kind, agent, person, chapter, Beta update) run over Series B · Iteration 1 by `predictionLoop.ts`; reality stays the persona's own rolls (tested); measures only, outcomes unchanged, `--check` byte-identical. 391 predictions: loop Brier 0.197 / 70% right vs static prior 0.201 / 68%; mood off by 0.74 (static 0.71, the loop is worse here). Goals vs simulated: 2 of 6 met. Tabs `?tab=results|simulation|data`, real-time log with autoplay, agent graph per chapter, Data used tables linked to `/admin/source-impact/:id`. HANDOFF §4.8 \"Simulation Board: full state\" written for a takeover. A145 in EUGENE-CONTEXT. File: `docs/requests/J412-simulation-prediction-loop-tabs.md` | U306 |"
Urow=f"| U306 | `{SHA}` | {D} | Simulation Board: the brain's Analysis loop (prediction vs actual), three tabs, real-time log, agent graph (J412). **Ask:** predict before each engagement and log prediction, actual and error; an Analysis function that updates the brain's estimates (the loop); the graph; harness later; tabs Results / Simulation / Data used with dashboard elements. **Done:** `src/brain/analysis.ts` (+ test), `src/admin/data/simulation/predictionLoop.ts` (+ test, snapshot), `src/admin/pages/SimulationTabs.tsx`, `SimulationBoardPage.tsx` (tabs, `?tab=`), board READMEs. Loop Brier 0.197 vs static 0.201; 391 predictions; outcomes unchanged. **Revert:** `git revert --no-commit {SHA}` then `git checkout HEAD -- docs/`. |"

def ins_after_line(s, startswith, new):
    i=s.index(startswith); j=s.index('\n',i)+1
    return s[:j]+new+'\n'+s[j:]

# WORK-JOURNAL
f='docs/WORK-JOURNAL.md'; s=open(f).read(); s=ins_after_line(s,'| J411 | 2026-12-18',Jrow); open(f,'w').write(s)

# UPDATE-LOG
f='docs/UPDATE-LOG.md'; s=open(f).read()
entry=f"""### U306 — Simulation Board: prediction vs actual loop, three tabs

- **Commit:** `{SHA}` · **Patch:** [`patches/U306-{SHA}.patch`](patches/U306-{SHA}.patch) · **Request:** J412 (`docs/requests/J412-simulation-prediction-loop-tabs.md`)
- **Ask:** the business owner (relayed, approved by the product owner): before each conversation engagement the brain predicts; after it, log prediction, actual and error; an Analysis function computes calibration and accuracy and updates the brain's per-person estimates (the loop: it checks its own work); show the graph (coach + agents); the harness is later; a real-time log that streams. Product owner: three tabs under the iteration picker (Results, Simulation, Data used), easy to read, icons, charts.
- **Assumption:** the loop measures and feeds no decision (so outcomes stay identical); priors are round guesses set before any result (play 75%, typed 50%, chip 70%, check-in 70%, adds a change 40%, mood +1; weights 4 and 2), never tuned. Mapping of simulated numbers onto product goals is ours (`metricsVsTargets`).
- **Done:** `src/brain/analysis.ts` (predictP, predictMood, update, predictSequence, score, scoreBy, calibration, overChapters) + `analysis.test.ts`; `src/admin/data/simulation/predictionLoop.ts` (engagementsOf, runLoop loop vs static baseline, agentFlow, ROSTER, metricsVsTargets, WHY_SHORT) + `predictionLoop.test.ts` (independence of traits/rolls, actuals from the run, counts, pinned numbers); `src/admin/pages/SimulationTabs.tsx` (InfoTip moved here, GoalsVsRun, Predictions with calibration / learning / per-moment charts, RealtimeLog, AgentGraph, DataUsed); `SimulationBoardPage.tsx` tabs with `?tab=`; page tests updated (+2).
- **Before → after:** one long page → three tabs; no predictions → 391 predictions with Brier 0.197 (static 0.201), 70% right (68%), mood MAE 0.74 (0.71).
- **Revert:** `git revert --no-commit {SHA}` then `git checkout HEAD -- docs/`.
- **Verified:** typecheck, lint, vitest (all; 194 files before the records), build, generator `--check` byte-identical; Playwright 1440×900 of each tab and the log during autoplay (no page errors, no horizontal scroll).

"""
i=s.index('## Entries\n\n')+len('## Entries\n\n'); s=s[:i]+entry+s[i:]
s=ins_after_line(s,'| U305 | `fa202b5`',Urow); open(f,'w').write(s)

# CHANGE-LOG
f='docs/CHANGE-LOG.md'; s=open(f).read()
i=s.index('## Entry format\n\n```\n')+len('## Entry format\n\n```\n')
s=s[:i]+f"""### {D} — Simulation Board: prediction loop and three tabs (U306, J412)

Admin, staging:

- U306 (J412): the brain's Analysis function (`src/brain/analysis.ts`) predicts before each engagement and scores itself; run over Series B · Iteration 1 (391 predictions, Brier 0.197 vs 0.201 static). Board split into Results / Simulation / Data used tabs (`?tab=`), real-time log, agent graph, goals vs simulated. Outcomes unchanged. Reached `web_app` and `admin_cms`; not `web_prod`.

"""+s[i:]
open(f,'w').write(s)

# AI-KNOWLEDGE
f='docs/AI-KNOWLEDGE.md'; s=open(f).read()
s=s.replace('**Covers up to J411**','**Covers up to J412**')
s=s.replace('## 0 · Standing rules (deduplicated, current)\n','## 0 · Standing rules (deduplicated, current)\n- **Simulation Board, prediction loop and tabs (J412 / U306, 18 Dec):** `src/brain/analysis.ts` predicts before each engagement from the prior + the person\'s own past only, scores (Brier, hit, mood MAE, calibration) and updates (Beta / shrunk mean). Reality must stay the persona\'s own traits and rolls, never the prediction (tested in `predictionLoop.test.ts`); the loop feeds no decision, so outcomes stay identical; a loop that steers would be a separate labelled variant. Series B · Iteration 1: 391 predictions, Brier 0.197 vs 0.201 static, mood MAE 0.74 vs 0.71 (worse; reported, not tuned). Board tabs `?tab=results|simulation|data`; full state for a takeover in HANDOFF §4.8. Harness not built.\n',1)
open(f,'w').write(s)

# HANDOFF
f='docs/HANDOFF.md'; s=open(f).read()
s=s.replace('**State as of J411 / U305**','**State as of J412 / U306**')
s=s.replace('**Newest (J411 / U305, 18 Dec, admin, staging):**','**Newest (J412 / U306, 18 Dec, admin, staging):** the Simulation Board is three tabs under the iteration picker (`?tab=results|simulation|data`), and the AI brain has an Analysis function (`src/brain/analysis.ts`) that predicts before every engagement, scores itself against what the persona really did and updates its per-person estimate (the loop). Series B · Iteration 1: 391 predictions, Brier 0.197 with the loop vs 0.201 static, 70% vs 68% right, mood off by 0.74 vs 0.71. Real-time log, agent graph, goals vs simulated (2 of 6 met). Everything about the board is in **§4.8 Simulation Board: full state**.\n\n**Before that (J411 / U305, 18 Dec, admin, staging):**',1)
s=s.replace('**Numbering as of 18 Dec 2026:** last U = **U305**, last J = **J411** (','**Numbering as of 18 Dec 2026:** last U = **U306**, last J = **J412** (J412 / U306: prediction loop and board tabs; ',1)
s=ins_after_line(s,'| J411 | 2026-12-18',Jrow)
s=ins_after_line(s,'| U305 | `fa202b5`',Urow)
sec=open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/sec48.md').read()
i=s.index('---\n\n## 5 · Stack and architecture')
s=s[:i]+sec+'\n'+s[i:]
open(f,'w').write(s)

# requests
open('docs/requests/J412-simulation-prediction-loop-tabs.md','w').write(open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/j412.md').read())
f='docs/requests/INDEX.md'; s=open(f).read()
s=s.replace('| J411 | 2026-12-18 |','| J412 | 2026-12-18 | [Simulation Board: prediction loop and three tabs](J412-simulation-prediction-loop-tabs.md) | The business owner (relayed) and the product owner | U306 |\n| J411 | 2026-12-18 |',1)
open(f,'w').write(s)

# EUGENE-CONTEXT
f='docs/briefs/EUGENE-CONTEXT.md'; s=open(f).read()
s=s.replace('**Last updated 2026-12-17:','**Last updated 2026-12-18: A145, prediction vs actual log, the brain\'s Analysis function and the loop, graph, harness later, interactions per StateFlip (J412); earlier 2026-12-17:',1)
row="| A145 | Log prediction vs actual for every engagement; give the AI brain an Analysis function that checks its own work and updates (the ladder: prompt → bot → loop → graph → harness, harness later); and how many interactions one StateFlip takes | relayed by the product owner, J412 | on staging (U306, J412): Admin → Simulation Board → Results (what the brain predicted) and Simulation (real-time log, graph); loop measures only, 391 predictions, Brier 0.197 vs 0.201 static; harness not built. Answer to interactions: in Series B · Iteration 1 the two who reached their StateFlip had about 105–120 interactions (Arjun 16 chapters: 104 messages from Aurelia + 1 reminder, 63 asked for a reply; Tomás 18 chapters: 117 messages + 4 reminders, 73 asked) |\n"
i=s.index('| --- | --- | --- | --- |\n')+len('| --- | --- | --- | --- |\n')
s=s[:i]+row+s[i:]
open(f,'w').write(s)
