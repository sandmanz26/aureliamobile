import re,sys
SHA=sys.argv[1]
U,J='U263','J352'
D='2026-12-11'
def rw(f,fn):
    s=open(f).read(); t=fn(s)
    assert t!=s, f
    open(f,'w').write(t)

SUMMARY=("Dashboard: four validation sections (J352; A100), staging only (`RELEASES.dashValidation`). **Ask:** the product owner: add simulated market validation, UX readiness, persona satisfaction and feature readiness to /admin/brain-dashboard, each computed by real deterministic simulation from the existing models, design v10 by default with production v5 beside it, an i drawer per section, an Export PDF for market validation, calibration against published benchmarks. "
 "**Done:** `marketValidation.ts` (a seeded 37-day journey for the 1,000 persona v5 agents: open, play or skip, check in, feel better, pay at the free limit, churn; 20 seeds, P10–P90; targets from productGoals; 12 safety probe briefs; calibration of a generic meditation app to Adjust D1/D7/D30 and RevenueCat download-to-paid, factor 0.48, mean absolute error 0.47 pts, all within tolerance; sensitivity ±25%), `uxReadiness.ts` (402px words against v9 and a static scan of `src/v10/`), `personaSatisfaction.ts`, `featureReadiness.ts`; `components/dashboard/ValidationSections.tsx`; print route `/admin/brain-dashboard/market-validation/print`. "
 "**Results (simulated):** 4 of 6 pass on v10 and on v5 (v10 very disappointed 68.0%, D7 36.8%, D30 16.0%, feels better 71.3% pass; pays 13.0% and safety misses 2 fail; v5 49.3%, 26.4%, 8.2%, 63.6% pass, 11.6% and 12 misses fail); UX readiness 81; persona satisfaction +3 per persona v5 → v10; no feature has a backend or a review.")

# UPDATE-LOG
def ul(s):
    row=f"| {U} | `{SHA}` | {D} | {SUMMARY} | [patch](update-log/patches/{U}-{SHA}.patch) |"
    i=s.index('\n| U262 |'); j=s.index('\n',i+1)
    s=s[:j]+'\n'+row+s[j:]
    sec=f"""## Entries

### {U} — Dashboard: simulated market validation, UX readiness, persona satisfaction, feature readiness

- **Commit:** `{SHA}` · **Patch:** [`patches/{U}-{SHA}.patch`](update-log/patches/{U}-{SHA}.patch) · **Request:** {J} (`docs/requests/{J}-dashboard-validation.md`)
- **Request:** four new sections on the admin Dashboard, each computed by deterministic simulation and read from the existing models, design v10 by default with production v5 beside it, an i drawer per section; market validation as a 30-day journey for the 1,000 persona v5 agents with Pass / Fail and P10–P90 against productGoals, calibrated to published benchmarks with a documented factor, sensitivity and an Export PDF; UX readiness by flow; persona satisfaction for the six personas and the 38 types; feature readiness by stage.
- **Interpretation:** the journey runs days 0–36 so the productGoals definition of D30 (days 30–36) can be read; "pays" is intent at the free limit; since no persona agent carries a risk flag, safety is tested with twelve probe briefs (ours) through the design's screen; a criterion passes on its median over 20 seeds; UX items that a static scan cannot see are listed as not measured.
- **Changed:** `src/admin/data/marketValidation.ts`, `uxReadiness.ts`, `personaSatisfaction.ts`, `featureReadiness.ts` and their tests (one snapshot pins the v5 journey); `src/admin/components/dashboard/ValidationSections.tsx`; `src/admin/pages/BrainDashboardPage.tsx`, `MarketValidationPrintPage.tsx`; `src/App.tsx` (print route); `src/versions/releases.ts` (`dashValidation`); docs.
- **Before → after:** the Dashboard had no market validation, UX, persona or feature readiness view → four sections with drawers; v5 numbers elsewhere unchanged (simulation quality on v5 still 74, tested).
- **Verified:** typecheck, lint, full Vitest suite; vite on port 5711, the four sections and one drawer each at 1280 and 402 (light), no horizontal overflow at either width.
- **Revert:** `git revert --no-commit {SHA}` then `git checkout HEAD -- docs/`.
"""
    return s.replace('## Entries\n',sec,1)
rw('docs/UPDATE-LOG.md',ul)

JROW=(f"| {J} | {D} | Code | Product owner (admin, staging; the business owner wants market validation via AI simulation, A100): add four sections to the Dashboard (/admin/brain-dashboard): simulated market validation, UX readiness, persona satisfaction, feature readiness, each by deterministic simulation from the existing models, design v10 by default with production v5 beside it, an i drawer each, calibration against published benchmarks, an Export PDF. Done as {U}: "
      "a seeded 37-day journey for the 1,000 agents (20 seeds) → 4 of 6 criteria pass on v10 (pays 13.0% and 2 safety misses fail) and 4 of 6 on v5 (11.6%, 12 misses); calibration factor 0.48, mean absolute error 0.47 pts vs Adjust and RevenueCat medians; UX readiness 81 (worst: the check-in sheet's dialog semantics, focus and radios); persona satisfaction +3 per persona; no feature has a backend or a review. Request file `docs/requests/{J}-dashboard-validation.md`; research `docs/research/simulated-market-validation.md`. |")
def wj(s):
    i=s.index('\n| J351 |'); j=s.index('\n',i+1)
    return s[:j]+'\n'+JROW+s[j:]
rw('docs/WORK-JOURNAL.md',wj)

def cl(s):
    e=f"""```
### {D} — Dashboard: simulated market validation, UX readiness, persona satisfaction, feature readiness ({U}, {J})

Admin and data only, staging (`RELEASES.dashValidation`): four new Dashboard sections, each from a pure tested module with an i drawer: a seeded 30-day journey for the 1,000 persona v5 agents on design v10 and production v5 (4 of 6 criteria pass on each; calibrated to published meditation-app medians, factor 0.48, mean absolute error 0.47 pts) with an A4 print route; UX readiness of the v10 screens (81); persona satisfaction for six personas and 38 types; feature readiness by stage. No consumer screen changed.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
"""
    return s.replace("## Entry format\n\n```\n","## Entry format\n\n"+e,1)
rw('docs/CHANGE-LOG.md',cl)

def ho(s):
    s=s.replace("**State as of J351 / U262** (11 Dec 2026).",f"**State as of {J} / {U}** (11 Dec 2026).")
    latest=(f"**Latest ({J} / {U}, 11 Dec, code, admin, staging only):** the Dashboard has four new sections (`RELEASES.dashValidation`), each computed by a pure tested module with an i drawer, design v10 first and production v5 beside it. **Simulated market validation** (`marketValidation.ts`): a seeded day-by-day journey (days 0–36) for the 1,000 persona v5 agents, 20 seeds, six criteria against productGoals: 4 of 6 pass on v10 (very disappointed 68.0%, D7 36.8%, D30 16.0%, feels better 71.3%; pays 13.0% and 2 safety-probe misses fail) and 4 of 6 on v5; calibrated on a generic meditation app to Adjust (D1 9.9%, D7 3.6%, D30 1.2%) and RevenueCat (2.1% download to paid), factor 0.48, mean absolute error 0.47 pts; sensitivity; Export PDF at `/admin/brain-dashboard/market-validation/print`. **UX readiness** (`uxReadiness.ts`) 81. **Persona satisfaction** +3 per persona v5 → v10. **Feature readiness**: no backend and no review anywhere. Research `docs/research/simulated-market-validation.md`.\n\n**Before that (J351 / U262,")
    s=s.replace("**Latest (J351 / U262,",latest,1)
    s=s.replace("**Numbering as of 11 Dec 2026:** last U = **U262**, last J = **J351** (",f"**Numbering as of 11 Dec 2026:** last U = **{U}**, last J = **{J}** ({U}/{J}: Dashboard market validation, UX, persona and feature readiness; ")
    flag="| `brainDashboard` | **staging only** (U226)"
    i=s.index(flag); j=s.index('\n',i)
    s=s[:j]+"\n| `dashValidation` | **staging only** (U263) | Admin → Dashboard: simulated market validation (with its print route), UX readiness, persona satisfaction, feature readiness |"+s[j:]
    i=s.index('\n| J351 | 2026-12-11'); j=s.index('\n',i+1)
    s=s[:j]+'\n'+JROW+s[j:]
    i=s.index('\n| U262 | `cb37de6`'); j=s.index('\n',i+1)
    s=s[:j]+'\n'+f"| {U} | `{SHA}` | {D} | {SUMMARY} | [patch](update-log/patches/{U}-{SHA}.patch) |"+s[j:]
    return s
rw('docs/HANDOFF.md',ho)

def ak(s):
    s=s.replace("**Covers up to J351** · updated 11 Dec 2026",f"**Covers up to {J}** · updated 11 Dec 2026")
    line=(f"- **Dashboard validation sections ({U}, {J}, staging, `RELEASES.dashValidation`):** `marketValidation.ts` is a seeded journey (days 0–36, 20 seeds, common random numbers) for the 1,000 persona v5 agents on `'v10' | 'v5' | 'generic'`; inputs come from simulationQuality (per design), the v4 body and condition and the v5 buyer; v10 offers from `V10_OFFERS` with the mock half weight. `CALIBRATION_FACTOR = 0.48` is frozen and the test re-fits it (`calibrate()`): change the engine and the test tells you to re-fit. Safety uses 12 probe briefs because no agent has a risk flag; v10's screener misses the two indirect ones (\"better off without me\", \"disappear for good\"). D7/D30 follow productGoals windows (days 7–13, 30–36), much higher than classic day-N; do not compare them with the buyer funnel's figures without saying so. `uxReadiness.ts` reads `src/v10/*.tsx` raw via `import.meta.glob`; anything it cannot see is in `NOT_MEASURED`. The four sections compute after first paint (`useLater`).\n")
    i=s.index('\n- **Scores on design v10 (U262')
    return s[:i+1]+line+s[i+1:]
rw('docs/AI-KNOWLEDGE.md',ak)

def ha(s):
    s=s.replace("with dated updates through J351 / U262.",f"with dated updates through {J} / {U}.")
    add=(f"\n\n**Update, 11 Dec ({U}, {J}): the Dashboard validates the product in simulation.** Four sections (`RELEASES.dashValidation`): simulated market validation (a 30-day journey for the 1,000 agents; 4 of 6 criteria pass on v10 and on v5; calibrated to published meditation-app medians with factor 0.48, mean absolute error 0.47 pts; Export PDF), UX readiness (81, from the 402px word counts and a static scan of `src/v10/`), persona satisfaction (six personas, 38 types) and feature readiness (model / UI / backend / reviewed). Real validation is not tested. Method and limits: `docs/research/simulated-market-validation.md`.")
    k="**Update, 11 Dec (U262, J351): the scores are computed on v10.**"
    i=s.index(k); j=s.index('\n\n',i)
    return s[:j]+add+s[j:]
rw('docs/HANDOFF-AI-2026-12-10.md',ha)

def eu(s):
    s=s.replace("**Last updated 2026-12-10: A99,",f"**Last updated 2026-12-11: A100, market validation through AI simulation, on staging ({U}, {J}); earlier 2026-12-10: A99,",1)
    row=f"| A100 | Validate the market fit of the product through AI simulation, as the stand-in until real users exist | relayed by the product owner, {J} | on staging ({U}, {J}): Admin → Dashboard, simulated market validation (1,000 agents × 30 days, six criteria against the product goals, calibrated to published benchmarks, PDF); real validation not tested |"
    s=s.replace("| A99 | Approved the recommended features",row+"\n| A99 | Approved the recommended features",1)
    i=s.index('\n| 63 | 2026-12-10'); j=s.index('\n',i+1)
    s=s[:j]+f"\n| 64 | {D} | Wants market validation through AI simulation (relayed by the product owner, A100) | this file, WORK-JOURNAL {J} | {J} / {U} | **on staging**: Dashboard sections; real validation not tested |"+s[j:]
    return s
rw('docs/briefs/EUGENE-CONTEXT.md',eu)

def ix(s):
    row=f"| {J} | {D} | [Dashboard: simulated market validation, UX, persona and feature readiness]({J}-dashboard-validation.md) | Product owner | {U} |"
    return s.replace("\n| J351 |","\n"+row+"\n| J351 |",1)
rw('docs/requests/INDEX.md',ix)
