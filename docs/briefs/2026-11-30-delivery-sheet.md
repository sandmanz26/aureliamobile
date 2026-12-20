# Monday delivery sheet (30 Nov 2026)

**For the business owner.** On 27 Nov the product owner committed six items for Monday, then the invoice (EUGENE-CONTEXT §0, A42). Below is each item: where to see it, the commits, an honest grade, what to look at, and the one question we need answered. Everything is in the admin on staging and production (all flags are on). Every number below was worked out from the code on 29 Nov (U162), not typed in; nothing is measured on real people yet.

**Grades.** **Complete** = built, and it answers the ask as you put it. **Done as draft** = built; the content waits for your review. **Partial** = part of the ask is built; what is missing is named.

**Summary: 2 complete, 1 done as draft, 3 partial.** The re-check of 28 Nov (`docs/briefs/2026-11-28-foundation-audit.md`) found that pages disagreed on the same numbers; that is fixed in U162: one model now gives "chance it works", "chapters" and "cost per StateFlip" on every page.

| # | Committed item (hours) | Where | Commits | Grade |
| --- | --- | --- | --- | --- |
| 0 | The first 1,000 AKPs as the foundation (6h) | Admin → AI brain → **AKPs** (`/admin/akps`): the **Foundation 1,000** tile and the Set filter; xlsx sheet "Foundation 1000" | `a82d5b2` (U150), `70d7d7c` (U159), U162 | Done as draft |
| 1 | Graph over time (1.5h) | **StateFlips** → Detail → "The group over time" (`/admin/stateflips?tab=detail#sf-cohort`); **Cost report** → Detail → "Three metric lines" (`/admin/reports/cost?tab=detail#metric-lines`) | `cef90fc` (U140), `0d0683d` (U146), U162 | Partial |
| 2 | Bad-to-good sleep in detail (1h) | **StateFlips** → Detail → "The sleep StateFlip, complete" (`/admin/stateflips?tab=detail#sf-sleep`) | `cef90fc` (U140), `88996c9` (U145) | Complete |
| 3 | How it is calculated (1h) | **StateFlips** → Detail → "How chapters to flip and chance it works are worked out" (`#sf-worked-out`), linked from the Cost report's headline card; **Number checks** (`/admin/reports/metrics`) | `cef90fc` (U140), `689207d` (U135), U162 | Complete |
| 4 | AKPs in our agent (3h) | **AKPs** → "How AKPs relate" (sleep chapter 1 AKP graph); **How a session is built** (`/admin/session-builder`); buyer test 9 (`/admin/reports/buyer-agent?tab=detail#test-9`) | `88996c9` (U145), `620e234` (U148), `a82d5b2` (U150) | Partial |
| 5 | Persona system (2h) | **Personas** (`/admin/personas`): Summary and Detail now show the 12-part Wellness Identity and the mindspace for everyone, not only in one person's drawer | `41455ab` (U134), `cdc5ef7` (U138), `7e6156e` (U141), U162 | Partial |

## Item by item

**0. The first 1,000 AKPs: done as draft.** The catalogue holds **3,106 AKPs** (658 goals, 2,243 strategies and tactics, 205 measures) with **3,266 typed links**. **637** come from your workbooks; **2,469** are drafted by us and marked so. **0 are reviewed** yet. The **Foundation 1,000** is a fixed rule, the same thousand every time:
- **637** from your workbooks (the 125 StateFlip goals included);
- **60** so every function is in (20 each for business, brand and analysis, which have no workbook rows yet);
- **292** so every one of the 125 StateFlips can build a chapter (a script, voice, music and image block each) from foundation AKPs alone;
- **11** of the most-linked drafts that serve a StateFlip.

By function: wellness 789, product 104, identity 47, business 20, brand 20, analysis 20. Brand's 400 AKPs are drafted from your marketing ReadMe types until the sheet arrives (A30).
*Look at:* the Foundation 1,000 tile, then "Show only the foundation"; the xlsx (download box on the AKPs page) has the sheet "Foundation 1000" with the reason for each row.
*Question:* do you already have a populated AKP database (the 2025 backend), or is "120,000 AKPs" the authoring target?

**1. Graph over time: partial.** Built: the sleep group (90 people) followed chapter by chapter (still going, stopped, flipped; average score), and three metric lines (cost per StateFlip, Causal AI density and velocity, the share flipped) across Causal AI stages 1 → 3, with the top drivers. Since U162 the metric lines use the same model as the cohort, so stage 1 is the same on both: **$26.46** per StateFlip, **31%** flipped within 8 weeks (the planned study's length), **49%** in the end. Missing: a calendar-weeks axis ("like cohort view"), and a chart for the other 124 StateFlips (they have numbers only).
*Look at:* where the flipped line flattens, and stage 1 → 3 on the metric lines ($26.46 → $9.08 → $2.51).
*Question:* is "over time" by chapter and by stage enough for now, or do you want calendar weeks first?

**2. Sleep in detail: complete.** What bad (25) and good (85) sleep mean in four questions anyone can answer each morning, the three steps X → Y → Z (45 / 65 / 85: winds down, falls asleep faster, sleeps through), the DOJO links, and who has it in the 1,000 personas: **92**, of whom **90** start (2 carry a risk flag and are sent to help).
*Look at:* the four check-in questions and the cut-offs.
*Question:* are 45 / 65 / 85 the right thresholds for X, Y and Z? They are ours until you say.

**3. How it is calculated: complete.** One model, the same on StateFlips, the Cost report, the AI brain, the metric lines and the therapeutic funnel:
- Chapters: your +1.43 a chapter, faster in the mood stretch (×1.6), about average in the habit stretch (×1.05), slower in the skill stretch (×0.72), adjusted for each person's start and how long the problem has lasted. With everything average, 25 → 85 takes your 42; the middle person of the real group needs **34**.
- Chance it works: your 54% × how often they listen × readiness × severity × fit, kept within 5–90%. Group average **49%**.
- Cost per StateFlip: $0.47 a chapter (middle choice of suppliers, 10 minutes) × **27.5** chapters played on average (people who stop count what they played) ÷ 49% = **$26.46**.

The Cost report's headline card (the one you circled on 26 Nov) now shows these numbers, with your plan's **42 chapters / 54% / $4.98** beside them as "the plan's assumption", and links to the formulas. Your $4.98 is lower mainly because its chapter costs $0.06–0.18; ours costs $0.47 at today's supplier prices. The average over all 125 StateFlips is **$16.33** per StateFlip, labelled as the average, never as sleep. Number checks: **103 of 107** report numbers trace back to their data, **0** differ, 4 are assumptions.
*Look at:* the three worked people (mild, moderate, severe) on StateFlips, and the Cost report's "How the cost of helping one person adds up".
*Question:* are you happy for the layer speeds (1.6 / 1.05 / 0.72) to stay our assumption until the pilot measures them?

**4. AKPs in our agent: partial.** Built: the AKPs that make up sleep chapter 1 as a graph; your Meta → Path → Script cascade as a page (16 steps: 9 exist in part, 7 are missing) with one fully worked chapter; and the buyer agent of test 9, which assembles each person's first chapter from catalogue AKPs and shows it in the offer (975 people: would pay **17% → 25%**). Missing: the app's own build flow does not read AKPs yet, and the written contract of what a chapter's script, voice, music and image calls receive from its AKPs is still to write. That needs the backend.
*Look at:* the worked example on How a session is built, and test 9.
*Question:* who sets AKP priority and how it is used in a build (open decision 4.6)? Our default: goal AKPs choose, strategy AKPs ranked by fit to the step's layer, then by links; contraindications veto.

**5. Persona system: partial.** Built: 1,000 synthetic people (persona set v4) from cited age and country distributions, each with a life situation, a condition score in five dimensions, risk flags (25 risk-flagged, never sold to), a 12-part Wellness Identity and a mindspace across wellness, product, business and brand. Since U162 the Personas page shows the archetype mix, the 12 dimensions with their commonest values and one person's mindspace on the page itself, and a "persona as its own AI system" strip (state → what updates it → what it predicts). Missing: "each persona like its own AI system" is described, not running: no persona learns until real check-ins exist. Tests 1–7 used the earlier set of 300.
*Look at:* Personas → Summary, then Detail → "Wellness identity and mindspace, all 1,000 people".
*Question:* do the 12 identity dimensions match your Grand list, or should any be renamed? And the persona screenshots you mentioned (A57).

## Also new

- **Therapeutic funnel** (`/admin/therapeutic-funnel`): per StateFlip, has the problem → starts → chapter 1 → X → Y → Z → stays good, with drop-offs, reasons and levers. Sleep: of the 90 who start, about 44 (49%) are expected to flip; the biggest loss is before Y.
- **AI brain** (`/admin/ai-brain`): each function shows its **share of target reached** (Wellness 17%, Product 80%, Business 6.7%). This is how far each is towards its MVP targets, not a probability; the old "0.9% chance" headline is gone.
- **Your asks** (Start here): all 58 asks, the 12 new ones from the chats added as A47–A58, each with a status and a link to its page.
- **Assumptions ledger and claims policy** (Wiki → B2B2C → Assumptions and claims).

## What we need from you

1. The AKP database question (item 0), and your review of the Foundation 1,000.
2. X / Y / Z thresholds (item 2).
3. AKP priority in a build (item 4).
4. The persona screenshots (item 5).
5. Sign the one-sentence wellness purpose on the claims page.
