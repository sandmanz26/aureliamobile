import re
D='docs/'
def ins_after(path, anchor_line_prefix, text):
    s=open(path).read()
    i=s.index(anchor_line_prefix); j=s.index('\n',i)
    s=s[:j+1]+text+s[j+1:]; open(path,'w').write(s)
def sub(path,a,b):
    s=open(path).read(); assert a in s,(path,a[:60]); s=s.replace(a,b,1); open(path,'w').write(s)

TITLE='Simulation Board: Series A deleted, plain short summary with ⓘ, smaller phone'
JROW=f"| J407 | 2026-12-18 | Code | The product owner on `/admin/simulation`: delete the old iterations so they do not confuse; the summary is far too text-heavy, use simpler words (they like the ⓘ for details); the phone is so big the page has to scroll. Built U301 (staging): Series A (iterations 1 and 2) removed from the board, the registry, the app data and the tests (generators and their outputs stay in `docs/simulation/board/`); every summary card is now a big number plus a few plain words, with the full sentence behind ⓘ (intro, run line, What we learnt, next change, Typed answers, Brain decisions, Data-source effect, Behind the scenes rows); the phone is drawn at 0.7 of its 402px size, so the controls and the whole device fit a 1440×900 screen. No number changed. **Goal:** a board a first-time reader takes in at a glance, without scrolling for the phone. **Baseline:** U300. **Done when:** only Series B · Iteration 1 in the picker, each card one short line with ⓘ, phone and controls inside 900px, checks green. Met. **Open items:** O69 updated. File: `docs/requests/J407-simulation-board-simpler.md` | done |\n"
UROW="| U301 | `pending` | 2026-12-18 | "+TITLE+" (J407). **Ask:** delete the old iterations; simpler, shorter text with ⓘ for details; a smaller phone. **Interpretation:** Series A goes from the app entirely (registry, JSON, compare code, tests); its generators stay under `docs/` as the record and now read `docs/simulation/board/v4/sim.json` instead of the deleted app copy. Text moves behind ⓘ, never dropped; numbers untouched. Phone scale 0.7 (`PHONE_SCALE`). **Files:** `simulation.ts` (one entry, `IterationEntry.detail`, `Finding.short`; `findings`, `NEXT_ITERATION`, `iterationGroups`, archive fields removed), `seriesB.ts` (`fmtCounts` moved in, short lines, `nextShort`), deleted `iteration1.json`, `iteration2.json`, `compare.ts`, `iteration2.test.ts`; `SimulationBoardPage.tsx` (+ test); tests moved to the Series B data (`simulation`, `seriesB`, `timeline`, `toThread`, `SimChatScreen`); `docs/simulation/board/iteration2/` and `series-b/iteration1/simulate.mjs` (engine check path). **Before → after:** picker with an Archived · Series A group → one run; sentences under each number → a few words + ⓘ; phone 416px wide and ~775px tall → 295 × ~560px. **Revert:** `git revert --no-commit <commit>` then `git checkout HEAD -- docs/`. |\n"
# WORK-JOURNAL
ins_after(D+'WORK-JOURNAL.md','| J406 | 2026-12-18 | Code |',JROW)
sub(D+'WORK-JOURNAL.md','J402, J403, J406)**','J402, J403, J406, J407)**')
# HANDOFF 17.1/17.2
ins_after(D+'HANDOFF.md','| J406 | 2026-12-18 | Code |',JROW)
ins_after(D+'HANDOFF.md','| U300 | `4c9f312` |',UROW.replace('(J407).','(J407).'))
# UPDATE-LOG
ins_after(D+'UPDATE-LOG.md','| U300 | `4c9f312` |',UROW)
sub(D+'UPDATE-LOG.md','## Entries\n\n### U300','''## Entries

### U301 — '''+TITLE+'''

- **Commit:** `pending` · **Patch:** pending (the deleted JSON files are excluded) · **Request:** J407 (`docs/requests/J407-simulation-board-simpler.md`)
- **Ask:** delete the old iterations; simplify the heavy text with plain words and ⓘ for details; make the phone small enough to see without scrolling.
- **Assumption:** "delete" means from the app (the board, registry, data and tests); the generators and outputs under `docs/simulation/board/` stay as the record. 0.7 is the scale that fits the controls and the whole phone in a 900px-tall screen.
- **Done:** see the summary row.
- **Revert:** `git revert --no-commit <commit>` then `git checkout HEAD -- docs/`.
- **Verified:** full vitest (`--maxWorkers=2`), typecheck, lint, build; both generators' `--check` (Series B byte-identical; Series A iteration 2 against its docs copy); Playwright at 1440×900: summary with ⓘ open, and the phone with its controls inside the viewport (controls top 173px, phone bottom 804px, no horizontal scroll).

### U300''')
# CHANGE-LOG
sub(D+'CHANGE-LOG.md','### 2026-12-18 — Simulation restart: Series B','''### 2026-12-18 — '''+TITLE+''' (U301, J407)

Admin, staging:

- U301 (J407): `/admin/simulation` keeps only Series B · Iteration 1 (Series A deleted from the app; generators stay in `docs/`); each summary card is a big number and a few plain words, the details behind ⓘ; the phone is drawn at 0.7 so it fits a laptop screen.

Reached: `web_app` and `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

### 2026-12-18 — Simulation restart: Series B''')
# HANDOFF §4
sub(D+'HANDOFF.md','**State as of J406 / U300** (18 Dec 2026)','**State as of J407 / U301** (18 Dec 2026)')
sub(D+'HANDOFF.md','**Newest (J406 / U300, 18 Dec, admin, staging):**','''**Newest (J407 / U301, 18 Dec, admin, staging):** the product owner's feedback on the Simulation Board. Series A (old iterations 1 and 2) is deleted from the app: the picker has one run, Series B · Iteration 1; the generators and outputs stay in `docs/simulation/board/` (`iteration2/simulate.mjs` and the Series B engine check now read `docs/simulation/board/v4/sim.json`). The summary is plain and short: each card a big number and a few words, the full sentence behind ⓘ (`Finding.short` / `line`, `findingsB().nextShort` / `next`, `IterationEntry.model` / `detail`); Behind the scenes rows show a title and one short line, details in the expand or ⓘ. The phone is drawn at `PHONE_SCALE` 0.7 (295px wide), so the controls and the whole device fit a 1440×900 screen. No number changed. See `docs/requests/J407-simulation-board-simpler.md`.

**Before that (J406 / U300, 18 Dec, admin, staging):**''')
sub(D+'HANDOFF.md','**Numbering as of 18 Dec 2026:** last U = **U300**, last J = **J406** (J406 / U300:','**Numbering as of 18 Dec 2026:** last U = **U301**, last J = **J407** (J407 / U301: Simulation Board simplified, Series A deleted, phone at 0.7; J406 / U300:')
# AI-KNOWLEDGE
sub(D+'AI-KNOWLEDGE.md','**Covers up to J406**','**Covers up to J407**')
sub(D+'AI-KNOWLEDGE.md','- **Simulation restarted: Series B (J406 / U300, 18 Dec; O69):**','''- **Simulation Board simplified (J407 / U301, 18 Dec; O69):** Series A is **deleted** from the app (no `iteration1.json`, `iteration2.json`, `compare.ts`, `iterationGroups`, `archived`); `ITERATIONS` has one entry; tests use `seriesB-iteration1.json`. The docs generators remain, reading `docs/simulation/board/v4/sim.json`. Owner's taste: plain short words, a big number per card, details behind ⓘ (`InfoTip`); add a `short` beside any long `line`, never drop the long one. Phone at `PHONE_SCALE` 0.7 so it fits 1440×900 without scrolling.
- **Simulation restarted: Series B (J406 / U300, 18 Dec; O69):**''')
sub(D+'AI-KNOWLEDGE.md','Iterations 1 and 2 are **Series A (archived)**: `archived: true` in `ITERATIONS`, grouped by `iterationGroups()`; never call them "the current iteration".','Iterations 1 and 2 were **Series A**, deleted from the app in U301 (kept only in `docs/simulation/board/`).')
# requests INDEX
s=open(D+'requests/INDEX.md').read()
s=s.replace('| J406 | 2026-12-18 |','| J407 | 2026-12-18 | [Simulation Board: simpler, Series A deleted, smaller phone](J407-simulation-board-simpler.md) | The product owner | U301 |\n| J406 | 2026-12-18 |',1)
open(D+'requests/INDEX.md','w').write(s)
