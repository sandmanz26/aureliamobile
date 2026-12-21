import re, sys
SHA = sys.argv[1]
J1, J2, U = 'J442', 'J443', 'U337'
A = 'A172'
ROW = '75'

def rd(p): return open(p).read()
def wr(p, s): open(p, 'w').write(s)

q_text = ('The product owner asked: “a summary of iterations 1 to 8 against the metrics we set?” Answered in chat by the lead, no code: first read as the design versions, then redone for the Simulation Board iterations 1st to 8th: '
          'a table per step (against the one before, paired by seed) of mood per person, retention (chapters played), stopped, AI cost per chapter and the verdict by its own rule. '
          'Retention gains from the 5th and 5th·2 are robust (13 / 0 and 14 / 0 seeds); mood moves only from the 7th and depends on A-resp and, for the 8th, on A-cohort; no guard was ever breached; cost per chapter about $0.37. '
          'Files: `docs/requests/J442-iterations-1-to-8-against-the-metrics.md`')
c_text = ('The product owner asked “you know the metrics the business owner asked for our simulation?” and relayed the business owner’s WhatsApp: a screenshot of Admin → Reports → Cost’s four summary cards and “Lastly a real time ticker.. of AI compute cost increasing over Chapters. This should be enough.” '
          'Read by the lead (head of product): the Cost report’s four plus the ticker are the complete set every iteration reports, from its own run and the same cost model. '
          f'{U} (`{SHA}`, admin, staging): `costFunction` / `breakEvenStage` moved unchanged into `src/admin/data/costFunction.ts` (report numbers unchanged); `ownerMetrics.ts` (the four over the run’s seeds, paired with the iteration before, the reconciliation bridge, the ticker); '
          'Results → The business owner’s metrics (four tiles with the report’s badges Estimate / Simulated / Assumption and its figures beside them, “Why $11 here and $26.46 in the Cost report”, the run’s cost line); '
          'the real-time log’s “AI cost so far” (U307) became the ticker (all ten, counting up chapter by chapter, the person’s share, + this chapter, per StateFlip so far, a gold line chart) with previous / next chapter steps; '
          'Progress summary → one row per iteration (cost / chapter, cost / StateFlip, chapters to it, profit per person helped, a paired-change bar), from the trend snapshot’s new `owner` block; page probe and audit (272 / 272) extended. '
          'Numbers: cost a chapter $0.36 to $0.38, a StateFlip $10.49 to $12.67, profit $7.32 to $9.50, Stage 1 of 3 in every run; the report: $0.47, $26.46, −$6.47, Stage 2. '
          'Reconciled: the run’s chapters are 3 to 8 minutes (×0.79 of the report’s 10-minute price) and about 30 chapters are played per person helped against the report’s 56.3; chat is priced in neither. A172. '
          'Files: `docs/requests/J443-business-owner-simulation-metrics-cost-ticker.md`')

# ---------------- WORK-JOURNAL
p = 'docs/WORK-JOURNAL.md'
s = rd(p)
lines = s.split('\n')
idx = max(i for i, l in enumerate(lines) if re.match(r'^\| J44\d \| 2026-12-20', l))
lines[idx+1:idx+1] = [f'| {J1} | 2026-12-20 | Question | {q_text} | none |', f'| {J2} | 2026-12-20 | Code | {c_text} | {U} |']
wr(p, '\n'.join(lines))

# ---------------- UPDATE-LOG
u_text = (f'| {U} | `{SHA}` | 2026-12-20 | The business owner’s simulation metrics and the cost ticker ({J2}). **Ask:** the Cost report’s four cards for the simulation, and “a real time ticker.. of AI compute cost increasing over Chapters”. **Interpretation:** every iteration reports the four from its own run with the report’s own functions, plus the ticker. '
          'Files: `src/admin/data/costFunction.ts` (new, moved unchanged from `reportSummaries.ts`, which re-exports it), `src/admin/data/simulation/ownerMetrics.ts` (+ test, new), `progressSummary.ts` (`ownerRows`, `ownerFinding`, `ownerOf`), `trend.ts` (`owner` on each step) + `seriesB-trend.json`, `validity.ts`, '
          '`src/admin/pages/SimulationOwnerMetrics.tsx` (new), `SimulationBoardPage.tsx` (+ test; Results group `owner`; header picker fits 375px), `SimulationTabs.tsx` (ticker, chapter steps), `SimulationScore.tsx` (LiveScoreBar without the cost box), `SimulationSummary.tsx`, `docs/simulation/board/series-b/audit/{audit.mjs,audit.json,page-probe.mjs}`, `docs/simulation/board/README.md`. '
          'Before → after: Results had cost per chapter and per StateFlip in Cost only, the log a small “AI cost so far” box; now the four with the report beside them on every iteration, the ticker, the summary rows. No Cost report number changed. '
          f'Revert: `git revert --no-commit {SHA}` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/{U}-{SHA}.patch` |')
p = 'docs/UPDATE-LOG.md'
s = rd(p)
lines = s.split('\n')
idx = max(i for i, l in enumerate(lines) if re.match(r'^\| U33\d \| `', l))
lines[idx+1:idx+1] = [u_text]
wr(p, '\n'.join(lines))

# ---------------- CHANGE-LOG
p = 'docs/CHANGE-LOG.md'
s = rd(p)
anchor = '## Entries (newest first; the entry format sits between these and the older entries, from 2026-10-07 back)\n\n'
entry = (f'### 2026-12-20 — Simulation Board: the business owner’s metrics (the Cost report’s four) and the AI cost ticker ({U}, {J2})\n\n'
         f'- {U} ({J2}): admin, `web_app` and `admin_cms` (staging). The business owner’s simulation metrics are the Cost report’s four (cost to make one chapter, cost to help one person reach their StateFlip with the middle person’s chapters, profit per person helped at $19.99, when we start making money) plus a real-time ticker of AI cost rising over chapters. Every iteration shows them on Results from its own run (the report’s own functions, moved unchanged into `costFunction.ts`), compared with the iteration before over paired seeds, the report’s figures beside them and a three-bar reconciliation; the log’s cost box is now the ticker (all ten, chapter by chapter, with a line chart and chapter steps); the Progress summary has one row per iteration. No Cost report number changed. {J1}: the product owner’s question on iterations 1 to 8 against the metrics, answered in chat (no code).\n'
         '- Branches: `web_app`, `admin_cms`. Not `web_prod`, `mobile_app` or `storybook` (admin only).\n\n')
assert anchor in s
s = s.replace(anchor, anchor + entry, 1)
wr(p, s)

# ---------------- INDEX
p = 'docs/requests/INDEX.md'
s = rd(p)
hdr = '| ID | Date | Request | Requested by | Update |\n| --- | --- | --- | --- | --- |\n'
assert hdr in s
rows = (f'| {J2} | 2026-12-20 | [Simulation Board: the business owner’s simulation metrics (the Cost report’s four) and a real-time AI cost ticker](J443-business-owner-simulation-metrics-cost-ticker.md) | The business owner, relayed by the product owner | {U} |\n'
        f'| {J1} | 2026-12-20 | [Simulation Board: a summary of iterations 1 to 8 against the metrics we set (answered in chat)](J442-iterations-1-to-8-against-the-metrics.md) | The product owner | none |\n')
s = s.replace(hdr, hdr + rows, 1)
wr(p, s)

# ---------------- HANDOFF
p = 'docs/HANDOFF.md'
s = rd(p)
s = re.sub(r'\*\*State as of J\d{3} / U\d{3}\*\*', f'**State as of {J2} / {U}**', s, count=1)
newest_anchor = s[s.index('**Newest (J441'):]
newest = (f'**Newest ({J2} / {U}, 20 Dec, admin, staging):** the business owner’s simulation metrics. The product owner relayed the business owner’s WhatsApp (a screenshot of Admin → Reports → Cost’s four cards, then “Lastly a real time ticker.. of AI compute cost increasing over Chapters. This should be enough.”). '
          'Read by the lead as head of product: the Cost report’s four plus the ticker are the complete set, and every iteration reports them from its own run with the report’s own functions. Built: `src/admin/data/costFunction.ts` (the report’s `costFunction` / `breakEvenStage`, moved unchanged), `src/admin/data/simulation/ownerMetrics.ts`; Results → **The business owner’s metrics** (right after the verdict: four tiles with Estimate / Simulated / Assumption, “vs the iteration before … lower in x, higher in y of n seeds”, the report beside each, a three-bar reconciliation, the run’s cost line); Simulation → the real-time log’s cost box is now **the ticker** (all ten, counting up chapter by chapter, the person’s share, + this chapter, per StateFlip so far, a gold line chart; previous / next chapter steps); Progress summary → one row per iteration. '
          'Numbers (simulated, chat not priced): a chapter $0.36 to $0.38, a StateFlip $10.49 to $12.67, profit per person helped $7.32 to $9.50, Stage 1 of 3 in every run; the report says $0.47, $26.46, −$6.47 and Stage 2. Why: the run’s chapters are 3 to 8 minutes and the ten play about 30 chapters per person helped, against the report’s 10-minute chapter and 56.3. '
          f'Before it, {J1} (no code): the product owner asked for a summary of iterations 1 to 8 against the metrics; answered in chat with a table (retention gains from the 5th and 5th·2 robust; mood only from the 7th, under A-resp and for the 8th A-cohort; guards never breached; cost per chapter about $0.37).\n\n**Before that (J441')
s = s.replace('**Newest (J441', newest, 1)
# 4.8
h48 = s.index('### 4.8 Simulation Board: full state')
nl = s.index('\n\n', h48) + 2
s = s[:nl] + (f'**{U} / {J2}: the business owner’s metrics and the cost ticker.** `ownerMetrics.ts`: `reportCost()` (the Cost report’s four from its own `costFunction` / `breakEvenStage`, now in `src/admin/data/costFunction.ts`), `ownerBlock(run)` (the four over the run’s seeds in the verdict’s reality and the arm before, paired tallies; chapters to the StateFlip = middle of those who reached it in the seed shown), `bridge(arm)` (run → at the report’s 10-minute price → the report’s 56.3 chapters per person helped), `costTicker(d, p)`. '
              'Each trend step carries `owner` (regenerate with `TREND_WRITE=1`); the Progress summary’s rows read it (`ownerRows`, the baseline from the first step against it). Results group `owner` sits after `verdict`; the log’s ticker is `CostTicker` (`data-sim-ticker`, `data-sim-cost-now` kept); the log has `data-sim-log-step` back / next. Cost is reported, never judged. Probe and audit cover every registered iteration (audit 272 / 272).\n\n') + s[nl:]
s = re.sub(r'\*\*Numbering as of 20 Dec 2026:\*\* last U = \*\*U\d{3}\*\*, last J = \*\*J\d{3}\*\* \(',
           f'**Numbering as of 20 Dec 2026:** last U = **{U}**, last J = **{J2}** ({J2} / {U}: the business owner’s simulation metrics (the Cost report’s four) and the AI cost ticker on every iteration; {J1}: the product owner’s summary of iterations 1 to 8, answered in chat; ', s, count=1)
lines = s.split('\n')
jidx = max(i for i, l in enumerate(lines) if re.match(r'^\| J44\d \| 2026-12-20', l))
lines[jidx+1:jidx+1] = [f'| {J1} | 2026-12-20 | Question | {q_text} | none |', f'| {J2} | 2026-12-20 | Code | {c_text} | {U} |']
uidx = max(i for i, l in enumerate(lines) if re.match(r'^\| U33\d \| `', l))
lines[uidx+1:uidx+1] = [u_text.replace('`docs/update-log/patches/', '`update-log/patches/')]
wr(p, '\n'.join(lines))

# ---------------- AI-KNOWLEDGE
p = 'docs/AI-KNOWLEDGE.md'
s = rd(p)
s = re.sub(r'\*\*Covers up to J\d{3}\*\*', f'**Covers up to {J2}**', s, count=1)
rule = (f'- **The business owner’s simulation metrics ({J2} / {U}, 20 Dec; standing):** the business owner’s simulation metrics are the Cost report’s four plus the cost ticker; every iteration reports them. '
        'Cost to make one chapter, cost to help one person reach their StateFlip (with the middle person’s chapters), profit per person helped at the report’s $19.99, when we start making money (the report’s stage rule on the run’s cost), from `src/admin/data/simulation/ownerMetrics.ts`, which reuses the report’s `costFunction` / `breakEvenStage` (`src/admin/data/costFunction.ts`): never retype a report number. '
        'Labels as the report’s tiles: Estimate, Simulated, Assumption. Cost is reported, never judged. The run is about $11 a StateFlip and the report $26.46 because the run’s chapters are 3 to 8 minutes and about 30 are played per person helped (report: 10 minutes, 56.3); chat is priced in neither. A new iteration gets all of it from its run file; the Progress summary row appears once the run is in the trend (`TREND_WRITE=1`).\n')
anchor = '## 0 · Standing rules (deduplicated, current)\n'
s = s.replace(anchor, anchor + rule, 1)
wr(p, s)

# ---------------- EUGENE-CONTEXT
p = 'docs/briefs/EUGENE-CONTEXT.md'
s = rd(p)
s = s.replace('**Last updated 2026-12-20: ', f'**Last updated 2026-12-20: {A} (his simulation metrics: the Cost report’s four plus a real-time AI cost ticker, on every iteration) on staging ({J2}, {U}). Before that: ', 1)
arow = (f'| {A} | “Lastly a real time ticker.. of AI compute cost increasing over Chapters” / “This should be enough” (on a screenshot of Admin → Reports → Cost’s four cards: one 10-minute chapter $0.47; helping one person sleep well $26.46 → $2.51; profit per person helped −$6.47, learned $17.48, at $19.99; making money from Stage 2 of 3) | relayed by the product owner, {J2} | '
        f'on staging ({U}, {J2}): Admin → Simulation Board → Results, The business owner’s metrics: the four from each iteration’s own run with the report’s own functions, the report beside them and why they differ (run about $11 a StateFlip: 3 to 8-minute chapters, about 30 played per person helped; report $26.46: 10 minutes, 56.3); Simulation → the real-time log’s ticker of AI cost rising chapter by chapter; Progress summary, one row per iteration |')
lines = s.split('\n')
i = next(i for i, l in enumerate(lines) if l.startswith('| A171 |'))
lines[i:i] = [arow]
s = '\n'.join(lines)
lines = s.split('\n')
i = next(i for i, l in enumerate(lines) if l.startswith('| 74 | 2026-12-20'))
lines[i+1:i+1] = [f'| {ROW} | 2026-12-20 | A screenshot of Admin → Reports → Cost’s four cards with “Lastly a real time ticker.. of AI compute cost increasing over Chapters” and “This should be enough” (relayed by the product owner: the metrics he asked for the simulation) ({A}) | `docs/requests/J443-business-owner-simulation-metrics-cost-ticker.md` | {J2} / {U} | **on staging** |']
wr(p, '\n'.join(lines))

# ---------------- request file sha
for f in ['docs/requests/J443-business-owner-simulation-metrics-cost-ticker.md']:
    wr(f, rd(f).replace('__SHA__', SHA))
print('ok')
