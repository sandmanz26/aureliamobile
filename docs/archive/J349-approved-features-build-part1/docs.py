import re
SHA='e2ddf98'
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p, a[:70])
        s=s.replace(a,b,1)
    open(p,'w').write(s)
def after_line(p, starts, new):
    s=open(p).read().split('\n')
    for i,l in enumerate(s):
        if l.startswith(starts):
            s.insert(i+1,new); open(p,'w').write('\n'.join(s)); return
    raise Exception(p+starts)

JROW="| J349 | 2026-12-10 | Code | Product owner: build the seven approved features (A99), part 1 of 2: the AI brain / model side as pure, tested modules the v10 UI can import later; no consumer screens; the scores must actually go up when the features ship, and anything that does not reach its bar is reported Not met. Done as U260: chapter plans for stress, anxiety and low mood like the sleep template (plans 1 → 4 of 125; anxiety opens on Physical grounding ritual, “Sensual bliss” marked unfit), brief → StateFlip by meaning with a clarifying question (fallbacks 307 → 0), a safety screen with helpline routes and an AI-labelled contraindication list wired into the simulator and planner, the three-question first chapter with a ready-made fallback per StateFlip on the Fast preset against 40 s, a cited single-item check-in with steering rules, pacing modes and one reminder a day, proactive chat recommending plan chapters with champions, and the monthly recap. `SHIPPED` in `productGoals.ts` drives the models: simulation quality 66 → 74, agents satisfied 41% → 80%, thinking 67 → 69, design maturity 49 → 52, production 2 → 2 (nothing real), North Star 35 → 35 (needs v10 screens), mean chance per core target 13% → 14%. Verdicts: StateFlip for every brief Met; the other six Not met with the reason (their own metrics need screens, a backend or the pilot). Admin: shipped report on Dashboard and What's next, plans on Chapters, safety screen demo in the Wellness simulator. Request file `docs/requests/J349-approved-features-build-part1.md`. | U260 |"
UROW=f"| U260 | `{SHA}` | 2026-12-10 | Approved features, model side (J349; A99). **Ask:** build the seven approved What's next features as pure tested modules (part 1 of 2, no consumer screens) and make the models read a shipped state so the scores move only as far as the built work earns. **Interpretation:** “shipped (sim)” = the module exists and the simulation reads it; a feature is Met only when its own “done when” is reached in what can be computed today; scores move only through rules the scorer already named (the missing contraindication list, the fixed slot, the fallback), never by a new assumed bump; production readiness reads no design-side change. **Files:** new `src/admin/data/flipPlans.ts`, `briefMatch.ts`, `safetyScreen.ts`, `firstChapter.ts`, `checkInSteer.ts`, `pacing.ts`, `wrapped.ts`, `approvedFeatures.test.ts`, `src/brain/index.ts`, `src/admin/components/ShippedReport.tsx`, `FlipPlansPanel.tsx`, `SafetyScreenDemo.tsx`; changed `productGoals.ts` (`SHIPPED`), `productGoalsLive.ts` (`shippedResults`, `shippedBeforeAfter`), `simulationQuality.ts` (shipped options, brief matching), `brainReadiness.ts` (`READINESS_BEFORE`, `SHIPPED_JUDGEMENTS`, v6), `predictions.ts` (`shippedForecast`), `wellnessSim.ts`, `champions.ts`, `chapters.ts`, `stateFlipDepth.ts`, `whatsNext.ts`, `src/chat/proactive.ts`, four admin pages and tests. **Before → after:** quality 66 → 74, fit 67 → 85, safety 89 → 97, effort 74 → 84, satisfied 41% → 80%, thinking 67 → 69, design maturity 49 → 52, plans 1 → 4, production 2 → 2, North Star 35 → 35. **Revert:** `git revert --no-commit {SHA}` then `git checkout HEAD -- docs/`. | [patch](patches/U260-{SHA}.patch) |"

after_line('docs/WORK-JOURNAL.md','| J348 |',JROW)
after_line('docs/UPDATE-LOG.md','| U259 |',UROW)
after_line('docs/HANDOFF.md','| J348 |',JROW)
after_line('docs/HANDOFF.md','| U259 |',UROW.replace('(patches/','(update-log/patches/'))

STATE="""**State as of J349 / U260** (10 Dec 2026). This line is checked by `src/guides/records.test.ts`: it must name the latest J and U, so §4 is rewritten with every request (owner, J214: "HANDOFF must be done and never fall behind again"; repeated J292: "always do this").

**Start a cold session with `docs/HANDOFF-AI-2026-12-10.md`** (it supersedes the 9 Dec snapshot), then this section.

**Latest (J349 / U260, 10 Dec, code, staging only):** the seven approved What's next features (A99) are built on the model side as pure, tested modules (part 1 of 2; the consumer screens are design v10, part 2). `SHIPPED` in `productGoals.ts` lists them as "Shipped (sim)" and the models read it: simulation quality 66 → 74 (fallbacks 307 → 0, the contraindication list and pacing modes), thinking 67 → 69, design maturity 49 → 52, StateFlips with a chapter plan 1 → 4, production readiness stays 2 and the North Star stays 35 (no screen and no backend shipped). Loop verdicts: StateFlip for every brief **Met**; first chapter, safety, check-in, pacing, proactive and recap **Not met**, each with its reason. The app imports the brain from `src/brain/index.ts`. Admin: Dashboard and What's next show the shipped report, Chapters the new plans, the Wellness simulator a safety screen demo. Plans and crisis wording wait for the wellness reviewer and the clinical lead. Report: `docs/research/approved-features-build.md`.

**Before that (J348 / U259, 10 Dec, docs plus one test):**"""
s=open('docs/HANDOFF.md').read()
a=s.index('**State as of J348 / U259**')
b=s.index('**Latest (J348 / U259, 10 Dec, docs plus one test):**')
s=s[:a]+STATE+s[b+len('**Latest (J348 / U259, 10 Dec, docs plus one test):**'):]
s=s.replace('**Numbering as of 10 Dec 2026:** last U = **U259**, last J = **J348** (','**Numbering as of 10 Dec 2026:** last U = **U260**, last J = **J349** (U260/J349: the seven approved features built on the model side, scores read what shipped; ',1)
open('docs/HANDOFF.md','w').write(s)

edit('docs/AI-KNOWLEDGE.md',[("**Covers up to J348** · updated 10 Dec 2026","**Covers up to J349** · updated 10 Dec 2026"),
("## 0 · Standing rules (deduplicated, current)\n","## 0 · Standing rules (deduplicated, current)\n- **Approved features built, model side (U260, J349, part 1 of 2):** pure modules `flipPlans.ts` (stress SF-EMO-11, anxiety SF-EMO-02, low mood SF-EMO-01 plans like sleep; `UNFIT` keeps “Sensual bliss” off anxiety, also in champions), `briefMatch.ts` (brief → StateFlip by meaning, clarifying question below 0.2, nothing under 0.1), `safetyScreen.ts` (crisis patterns stop with helpline routes; AI-labelled contraindication list, seven conditions, read by `wellnessSim` and the planner), `firstChapter.ts` (three questions; Fast preset vs 40 s; a ready-made chapter per StateFlip), `checkInSteer.ts` (0–10 single item, Ahearn 1997; dose-down, swap, pace-up, referral, keep), `pacing.ts` (standard, short track, carer, shift; one reminder a day), `wrapped.ts`, and `INSIGHT_PLAN` in `src/chat/proactive.ts` (a table, tested against the plans and champions, so the chat bundle does not load the AKP catalogue). The v10 UI imports them from `src/brain/index.ts`. `SHIPPED` in `productGoals.ts` drives the scores: `simulationQuality(shipped)` (`[]` = before), `READINESS_BEFORE` / `configFor` / `SHIPPED_JUDGEMENTS` in brainReadiness (design side only), `shippedForecast()` in predictions, `shippedResults()` / `shippedBeforeAfter()` in productGoalsLive. Numbers: quality 66 → 74, thinking 67 → 69, built 49 → 52, plans 1 → 4, production 2 (stays: nothing real), North Star 35 (stays: no screens). Only the StateFlip-for-every-brief loop is Met; do not mark the others Met until their own metric is measured (v10 + pilot). Plans and crisis wording await the wellness reviewer and the clinical lead.\n")])

INDEXROW="| J349 | 2026-12-10 | [Approved features built, part 1: the AI brain side](J349-approved-features-build-part1.md) | Product owner | U260 |"
after_line('docs/requests/INDEX.md','| --- | --- | --- | --- | --- |',INDEXROW)

CL=f"""### 2026-12-10 — Approved features, model side; scores read what shipped (U260, J349)

Admin and data only, staging; no consumer screen changed (design v10 is part 2). The seven approved What's next features are pure, tested modules: chapter plans for stress, anxiety and low mood; brief → StateFlip matching by meaning; a safety screen with helpline routes and an AI-labelled contraindication list; the three-question first chapter with a ready-made fallback per StateFlip; a cited single-item check-in that steers; pacing modes and one reminder a day; proactive chat recommending plan chapters with champions; the monthly recap. `SHIPPED` in `productGoals.ts` drives simulation quality (66 → 74), readiness (thinking 67 → 69, design maturity 49 → 52, production 2 unchanged), predictions and the iteration log. One loop Met, six Not met with reasons. Admin: Dashboard and What's next shipped report, Chapters plans panel, Wellness simulator safety screen demo.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

"""
edit('docs/CHANGE-LOG.md',[("### 2026-12-10 — One .md file per request",CL+"### 2026-12-10 — One .md file per request")])

edit('docs/briefs/EUGENE-CONTEXT.md',[("the recommended start is StateFlip plans for stress, anxiety and low mood","**10 Dec, U260 / J349: all seven built on the model side (Shipped (sim)); the StateFlip-for-every-brief loop is Met (simulation quality 66 → 74), the other six Not met until v10 screens, a backend and the pilot measure them; production readiness stays 2.** The recommended start was StateFlip plans for stress, anxiety and low mood")])

edit('docs/HANDOFF-AI-2026-12-10.md',[("### 9.1 NEW: approved on 10 December 2026, \"Approved, next to build\" (A99, O59)\n","### 9.1 NEW: approved on 10 December 2026, \"Approved, next to build\" (A99, O59)\n\n**Update, same day (U260, J349): part 1 built.** The seven What's next features exist on the model side as pure, tested modules (`src/brain/index.ts` re-exports them for the v10 UI) and are \"Shipped (sim)\" in `SHIPPED` (`productGoals.ts`). The models read it: simulation quality 66 → 74, thinking 67 → 69, design maturity 49 → 52, StateFlips with a chapter plan 1 → 4, production readiness 2 → 2, North Star 35 → 35. Loop status: StateFlip for every brief Met; the other six Not met with reasons (`shippedResults()`). Part 2 (design v10 consumer screens) is next. Report: `docs/research/approved-features-build.md`.\n")])
