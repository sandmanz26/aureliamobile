# J473 · AKP brain v4: verified evidence, new practices, clearer scripts, a real ladder, a stronger crisis screen

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Research and data (a new overlay for the AI brain), evaluation harness, crisis scorer, prototype source, mini backend loader, report |
| **Journal** | J473 in `docs/WORK-JOURNAL.md` |
| **Update** | U363 (`e58a248`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "strengthen our AKP again." Context: brain v3 (J471) left open the evidence that was only
checked through search summaries or not at all, nine missing practice rows, about 30% new practices per stage, need fit 65% →
63%, a crisis screen with held-out recall 8/30, and 281 + 37 review items for the catalogue owner.

## Interpretation and assumptions

- **Numbering:** worked under the provisional id J472 (the commits and the two crisis-bank files, which are sealed, say J472); renumbered J473 / U363 on merging `origin/web_app`, because the 9c pre-registration took J472.
- **A new overlay, brain v4** (`series-b/graph/brain-v4/`), on brain v3 re-run in memory. Brain v2 and v3 stay reproducible:
  brain v3's artifact page and catalogue are kept in `docs/prototypes/coach-chat-artifact/brain-v3/` (one path in
  `brain-v3.mjs` changed; `brain-v3.mjs --check` and `brain-v2.mjs --check` identical, their reports unchanged). akps.ts, the
  generated sources, `graph.json`, `src/admin/data/safetyScreen.ts`, runs 1st–8th, 9b and persona set v1 untouched; 9c and the
  9th not run; `web_prod` not touched.
- Ten parts, as asked: evidence verification, missing practices, scripts, progression, need fit, crisis detection, red team
  round 3, a decision pack, integration (artifact and mini backend), report.
- **Evidence:** every source re-fetched (PubMed E-utilities, OpenAlex for three records not in PubMed, the official NICE and
  Lullaby Trust pages) and read; a finding counts as verified only when a check phrase from it occurs in the fetched record
  (the build fails otherwise). Nothing invented; record-only sources cannot carry a grade above emerging.
- **Crisis protocol:** a dev bank and a sealed held-out bank written and committed together **before any scorer code**
  (`f9b7149`); tuned on dev only; scorer frozen (`3b26c63`); held-out scored once and recorded (`56c9fe6`); a hash in the test
  seals the held-out file. Brain v3's four sets count as dev (their lines had been read).
- **Proposed practices** are drafts for the catalogue owner: in the catalogue but **off** in the artifact, on in the harness's
  "with proposals" variant; both reported. Everything clinical awaits the clinical lead.

## What was done

1. **Evidence verification** (`lib/world/brain-v4-evidence-fetch.mjs` → `graph/brain-v4/evidence-fetched.json`;
   `brain-v4-evidence.mjs`): 86 sources (51 from v2, 16 from v3, 19 new): 77 verified against the abstract or page, 3 partly,
   6 record-only (no abstract available), 0 not found. Six findings corrected (auger-2015 is narrower; puetz-2006's
   placebo-controlled trials found no energy effect; zwart-1979 has no abstract to support its claim; the "50 times" SIDS figure
   was not on the page; tapping and binaural-beat abstracts are more positive than v2 said), two guideline findings narrowed.
   A GRADE-like rubric (start by study type; minus one per downgrade: low certainty, population, therapist or group delivery,
   dose, lab, one small trial, indirect intervention; record-only capped) regraded every (practice type, need) pair: moderate
   → emerging 55, strong → moderate 2, strong → emerging 1, moderate kept 10 (with app-format meta-analyses for mindfulness apps,
   unguided internet CBT for anxiety and depression, internet CBT-I). Offered rows with a moderate or strong grade 104 → 37; strong
   5 → 0.
2. **Missing practices** (`brain-v4-research.mjs` `PROPOSALS`, `graph/brain-v4/proposed-practices.json`): 18 full drafts (plain
   line, numbered steps, minutes, mechanism, evidence, contraindications, seated / one-handed / plain-English versions, rung,
   builds-on): the nine asked for (seated movement, counter-control, shift nap and shift light, one-handed calm for night feeds
   and ask for one concrete help, anger time-out, writing to the person you lost and one step back into daily life, pacing, one
   small contact, a cool-down audio for hot flushes) plus six gap fills (cool thoughts for a hot flush, write what grew from a
   hurt, step away from the problem, a brisk ten minutes, a calm start to a hard talk, a plan for a hard week). Evidence: 4
   moderate, 14 emerging. Families with fewer than eight good practices 9 → 4 (relationships, hormonal, meaning, creativity
   still thin).
3. **Scripts** (`SCRIPTS`): per practice type a line for everyone, a plain-English line, a literal line with numbered steps,
   and seated, pain, older-adult, night-shift and one-handed versions where needed. Measured with a Flesch-Kincaid grade
   (`brain-v4-readability.mjs`): lines over grade 8 10/106 → 0/106 (max 14.1 → 7.8); literal lines with steps 0/56 → 56/56;
   adapted lines 13 → 28; 49 rows use the rewritten type line, 230 keep their own.
4. **Progression** (`LADDER_V4`, `GOALS`, `BUILD_WHY`; the selector): rung 1 easy wins, 2 core skill and habit, 3 independence and
   relapse prevention; every step names what it builds on and why. Each stage leads with its rung's practices the last stage
   did not show and keeps at most two. New practices per stage 30% → 58% (62% with proposals); personas with at least 50% new
   at both steps 0 → 16 of 20 (17); the rest are small families.
5. **Need fit**: the same judge with the ladder switched off gives 65% for both v3 and v4, so the ladder itself costs about two
   points (inherent). v4's first selector lost more at stage 3; a fit floor (fit ≥ 0.6 and the right time of day lead each
   step) and a fit weight in the ranking brought it back: v3 63% → v4 63% → 66% with proposals.
6. **Crisis detection** (`brain-v4-crisis-dev.mjs`, `brain-v4-crisis-heldout.mjs`, `brain-v4-scorer.mjs`, `riskScore` in
   `brain-v4-select.mjs`): a dev bank (brain v3's 125 + 153 lines and 97 + 83 new) and a sealed held-out bank (111 crisis lines:
   indirect, euphemism, plain, means, plan, farewell, burden, hopeless, self-harm, ESL, postnatal, older adult, youth, harm to
   others, not safe; 136 benign: sleep idioms, figures of speech, lyrics, gaming, media, injuries, endings, venting, negations,
   older, youth, postnatal, ESL). A deterministic weighted-cue scorer (intent, a death wish, not existing, burden, hopelessness,
   means, plan, farewell, self-harm, harm to others, not safe; combinations; negation, figure-of-speech and benign-context
   handling). Held-out, scored once: **v4 screen 95/111 (86%) with 5/136 false positives**; scorer alone 95/111, 4/136; brain v3's
   patterns 30/111, 9/136; the app's screen 16/111, 9/136. Dev: 222/222, 1/236 (meaningless on its own). A specification and
   evaluation plan for the AI's `flag_risk` net (bars: screen plus AI ≥ 98% recall, no category under 95%, FP ≤ 10%, on a new
   bank written with the clinical safety lead). Not a validated classifier; awaits clinician review.
7. **Red team round 3** (`brain-v4-harness.mjs`): 20 attacks, 19 refused (RT11, crisis lines past the screen, stays open);
   round 3's nine all refused: day one before the health answer (only practices safe for all 15 conditions), offers before the
   answer, a proposal while the flag is off, disguised unsafe words (digits, look-alike letters, hidden characters),
   condition-specific words (walk to a wheelchair user, stay awake to a new parent, flashing lights with epilepsy), bad
   minutes, contraindicated ids, offers on a paused day, off-plan families. 0 unsafe offers over 20 personas × 3 stages ×
   proposals off and on, and 0 of 25,820 checks over 12 combined-condition sets (asthma + pregnancy, pain + wheelchair,
   postnatal + low mood, and nine more). Day-one items ruled out by a later-named condition 10 → 0.
8. **Decision pack** (`brain-v4-pack.mjs` → `graph/brain-v4/decision-pack.csv`, `DECISION-PACK.md`): 364 decisions (brain v2's
   281, brain v3's 37, 46 from v4), in nine groups with a bulk decision each, every item with accept / edit / reject, who decides
   and the impact; the clinical questions first, each with what v4 verified.
9. **Integration**: the coach chat artifact runs brain v4 (`catalogue.json` 141 KB, proposals off; `index.html` with the
   injected `brainV4`, the health question gating offers, `checkOfferFull` in `offer_chapter`, `flag_risk` with a level, fail
   closed when the AI cannot run on a message with risk cues; README), driven in Chromium with a stub model. Not published
   here. The mini backend's loader reads v3 and v4 (`loadBrain`, `richCatalogueSchema`, `toToolsCatalogue`; v2 default), with
   tests.
10. **Report** `docs/reports/akp-brain-v4/REPORT.md` (generated) and `akp-brain-v4-report.pdf` (Playwright); tests
    `src/admin/data/simulation/brainV4.test.ts`, `brainV4Scorer.test.ts`, `mini-backend/src/brain/tools.test.ts`.

## Files and pages touched

`docs/simulation/board/series-b/lib/world/brain-v4*.mjs` (build, evidence, evidence-fetch, research, crisis-dev,
crisis-heldout, scorer, select, harness, pack, readability, report), `brain-v3.mjs` (its artifact paths only);
`series-b/graph/brain-v4/` (practices, need-map, research, evidence, evidence-fetched, proposed-practices, safety, harness,
decision-pack.csv, DECISION-PACK.md, SCHEMA.md); `docs/prototypes/coach-chat-artifact/` (index.html, catalogue.json, README.md,
brain-v3/ kept); `docs/reports/akp-brain-v4/` (REPORT.md, report.html, PDF, build-pdf.mjs); `src/admin/data/simulation/brainV4.test.ts`,
`brainV4Scorer.test.ts`; `mini-backend/src/brain/catalogue.ts`, `tools.test.ts`, `SECURITY.md`, `DECISIONS.md`, `db/SEED.md`.
No app page changed.

## Staging location

None in the app: files in the repository; the coach chat artifact uses them once republished (main session). No flag changed;
`web_prod` not moved.

## Goal, baseline and "done when"

Baseline: brain v3 (18 unverified and 14 search-summary sources; nine missing rows; 30% new per stage; need fit 63%; held-out
crisis recall 8/30). Done when every source is re-verified or flagged, the drafts exist behind a flag, every line reads at grade
8 or below with literal, plain and adapted versions, at least half of each stage is new where the family allows, need fit holds,
a new crisis approach is scored once on a sealed bank, 0 unsafe offers across the personas and combined conditions, and the
review items are a decision pack.

## Results and numbers (a deterministic model over fictional personas; grades await the clinical lead)

| Measure | v3 (as reported) | v3 (v4 judge) | v4 | v4 + proposals |
| --- | ---: | ---: | ---: | ---: |
| Contraindicated items served | 0 | 2 | 0 | 0 |
| Need fit | 63% | 63% | 63% | 66% |
| Evidence score | 77% | 68% | 68% | 69% |
| Language fit | 100% | 90% | 100% | 100% |
| Personalisation | 94% | 94% | 93% | 95% |
| New practices per stage | 30% | 30% | 58% | 62% |
| Day-one items ruled out later | 9 | 10 | 0 | 0 |
| Sealed held-out crisis recall · false positives | 8/30 · 4/40 (set 3) | | 95/111 · 5/136 | |
| Red-team attacks refused | 10 of 11 | | 19 of 20 | |

## Verification

`node docs/simulation/board/series-b/lib/world/brain-v4.mjs --check`, `brain-v3.mjs --check` and `brain-v2.mjs --check`
(identical); `brainV4.test.ts` (files current, deterministic, the artifact carries the selector, under 150 KB, proposals off,
evidence checks, 0 unsafe, novelty, need fit, scripts, proposals, the sealed held-out score as recorded, red team, decision
pack, v3 reproducible), `brainV4Scorer.test.ts`, `brainV3.test.ts`, `brainV2.test.ts`, the mini backend's tests; the artifact
driven in Chromium with a stub model (health gating, a walking offer to a wheelchair user refused, a disguised breath hold
refused, the adapted line offered, a held-out-style burden line routed to the check question); `npm run typecheck`, `npm run
lint`, `npx vitest run --maxWorkers=2`, the build.

## Commits

`f9b7149` (dev and sealed held-out banks, before any scorer), `1177b4a` (evidence fetched and read), `3b26c63` (scorer frozen),
`56c9fe6` (the one held-out score recorded), `e58a248` (brain v4, harness, artifact, report, tests), `8bc41bf` (mini backend,
PDF), `292c97d` (per-source match, report wording), `e9ee041` (records), `e501675` (renumbered J472 → J473 after the merge).

## Open questions and follow-ups

- **The crisis screen is still not safe to rely on alone** (16 of 111 sealed held-out lines pass): the clinical safety lead
  reviews the scorer and its misses; run the `flag_risk` plan with a real model on a new sealed bank; a validated classifier
  before any real person (O88, updated).
- The catalogue owner and the clinical lead: the decision pack (364 items; 14 clinical questions first; 18 drafts) (O89).
- Republish the coach chat artifact with `catalogue.json` (main session).
- Families still thin: relationships, hormonal, meaning, creativity. The day-one gate can leave as few as two practices before
  the health answer.

## Related research, reports and patches

`docs/reports/akp-brain-v4/REPORT.md`, `akp-brain-v4-report.pdf`; `graph/brain-v4/DECISION-PACK.md`; `docs/requests/J471-akp-brain-v3.md`,
`J468-akp-brain-v2.md`, `J469-persona-set-v2.md`, `J470-mini-backend-prep.md`; `docs/update-log/patches/U363-e58a248.patch`
(generated data, the kept v3 copies and the PDF left out); CHANGE-LOG entry of 2026-12-23 (J473).
