# Admin AKP Strategic Intelligence & Readiness v9 (December 2026)

Summary of the v9 Admin & AI Brain upgrades shipped in `src/admin/**` without
modifying any consumer app files (`src/pages/*`, `src/v10/*`, `src/v11/*`,
`src/components/*`, `src/layouts/*`, or `src/versions/versions.ts`).

## 1 · Headline Score Changes (Before → After)

| Score | Before (v8) | After (v9) | Why it moved |
| --- | ---: | ---: | --- |
| **AKP backend readiness** | **95** | **100** | All 125 StateFlips now have deterministic 42-chapter AKP plans (`chapters` criterion `53 → 100`; 10 of 10 backend checks passing, fingerprint `c75bfc19` unchanged). |
| **Model thinking readiness** | **70** | **96** | Driven by AKP backend readiness `95 → 100`, 125/125 StateFlip chapter plans (`7/125 → 125/125`), AKP 3.0 structural checks (`10/10`), zero-fallback semantic brief matching (`1,000/1,000`), and v9 design-side judgements backed by new pure tested modules. |
| **Design maturity (`built`)** | **53** | **73** | Follows the design-side indicators and judgements for Knowledge, Wellness, Personalisation, Measurement, Learning and Business. |
| **Simulation quality** | **79** | **79** | Unchanged: no consumer screens or persona scoring rules were modified. |
| **Production readiness (`real`)** | **2** | **2** | Strictly unchanged: `REAL_WORLD` remains honest (`realUsers: 0`, `suppliersConnected: 0`, `backendHoursBuilt: 0`, `safetyPiecesLive: 0`, `realBuyers: 0`, `learningEvents: 0`). |

Historical `LIVE_DESIGN = 3` (v5) scores remain pinned at `[2, 52, 69]` via
`factsForV5()` in `src/admin/data/brainReadiness.ts`.

## 2 · 125 / 125 StateFlip Chapter Plans

- **Curated priority plans (7):** Sleep (`SF-PHY-01`) plus Stress (`SF-EMO-11`),
  Anxiety (`SF-EMO-02`), Low mood (`SF-EMO-01`), Loneliness (`SF-REL-01`),
  Slow recovery (`SF-PHY-09`) and Stress in the body (`SF-PHY-07`) remain
  completely intact (`CURATED_FLIP_IDS`).
- **Deterministic model-composed draft plans (118):** `composedTemplateFor()` in
  `src/admin/data/flipPlans.ts` builds a 42-chapter `Mood → Habit → Skill` plan
  for every remaining StateFlip from its own non-dormant, `UNFIT`-filtered AKP
  3.0 picks (ranked by tier, evidence weight, chapter presence and specificity),
  paired with zero-contraindication core alternates so every chapter stays safe
  under all 7 contraindication conditions (`safetyScreen.ts`).
- Every composed template is explicitly tagged `origin: 'model-composed'` and
  labelled as awaiting wellness review.
- `akp3()` and its frozen fingerprint (`c75bfc19`) remain byte-identical.

## 3 · AKP Strategic Intelligence (`src/admin/data/akpDashboardValue.ts`)

Wired into `/admin/brain-dashboard` via
`src/admin/components/dashboard/AkpValueSections.tsx`:

1. **AKP Bottleneck & Quality Watchlist (`akpWatchlist()`):**
   - Tracks 7 curated vs 118 model-composed plans and ranks the top 10
     unreviewed draft plans by simulated persona v5 demand (`1,000` agents) so
     the wellness reviewer knows where to focus first.
   - Audits all 500 champion slots (`champions.ts`) and surfaces the 10
     tightest contested slots currently won by a `draft` AKP.
2. **AKP Attribution × Unit Economics (`akpUnitEconomics()`):**
   - Cross-references `ROLE_SHARE` (`akpInsights.ts`) against Fast-preset
     (`aiSpeedQuality.ts`) and Balanced-preset (`chapters.ts`) supplier costs.
   - Highlights that **Script** carries ~64% of modelled therapeutic uplift for
     < 1% of fresh render cost, **Voice (TTS)** dominates Fast fresh render
     cost (95%), and **Cover image** carries ~9% of uplift for ~5% of Fast
     fresh cost (and a larger share on Balanced).
   - Models **StateFlip × phase cover caching** (375 pre-rendered covers),
     saving 4.5% per Fast session (`$9.5 / 1,000 sessions`, and additional
     savings when combined with cached music beds on Balanced) while preserving
     100% of script, voice and music therapeutic uplift (explicitly labelled
     *Modelled*).
3. **Wellness Identity AKP Coverage (`identityAkpCoverage()`):**
   - Audits all 12 Grand Wellness Identity dimensions (`ID-G01`…`ID-G12`):
     4 Active (`33%`), 4 Modelled only (`33%`), 4 Unwired (`33%`).
   - Publishes an explicit 8-step wiring order led by `ID-G10` Dynamic Risk
     Flags, `ID-G05` Capacity & Skill Mastery, `ID-G03` Cognitive Style & Load,
     and `ID-G11` Cultural Context Layer.
4. **Pilot Launch Gate & 3-Layer Outcome Tracker (`pilotGateTracker()`):**
   - Reads canonical targets directly from `productGoals.ts` alongside v11
     simulated P50s (`marketValidation.ts`) and honest live pilot status
     (`0 / 60 users · awaiting backend`).
   - Specifies the 3-layer outcome verification blueprint ready for the AI
     Judge: (1) Daily Pre→Post 0–10 micro-signal, (2) 14-day validated anchors
     (ISI-2, PHQ-4/GAD-2, daily function), and (3) 7-day consented wearable and
     behavioural trends.

## 4 · Assumptions & Honesty Boundaries

- Modelled unit-economics savings, attribution shares (`ROLE_SHARE`), and 30-day
  market validation runs are **simulated/modelled**, not real user outcomes.
- Model-composed chapter plans (118 of 125) are **drafts awaiting wellness
  review**, never presented as clinician-approved protocols.
- Production readiness (`2 / 100`) cannot rise until backend accounts, real
  supplier generation, safety pieces, and real pilot users exist.
