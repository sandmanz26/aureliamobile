import sys, re
root, sha = sys.argv[1], sys.argv[2]
def edit(p, f):
    s = open(root + '/' + p).read()
    t = f(s)
    assert t != s, p
    open(root + '/' + p, 'w').write(t)

def after_line(s, startswith, new):
    lines = s.split('\n')
    idx = [i for i, l in enumerate(lines) if l.startswith(startswith)]
    assert len(idx) >= 1, startswith
    lines.insert(idx[-1] + 1, new)
    return '\n'.join(lines)

U = (f"| U255 | `{sha}` | 2026-12-10 | Roadmap v3: Aurelia Pro (corporate wellness) as a planned track, staging only (`RELEASES.roadmap`) (J344), the business owner's A35 / O32. "
     "**Ask:** add Aurelia Pro / Corporate Wellness (B2B) to the Roadmap as its own track (not only the worst-case \"pivot to employers\"), researched against competitor B2B offers, in every view; Pro goals in productGoals; an optional HR dashboard mock plan; the proposal markdown, A35 status, version chip and help text. "
     "**Interpretation:** a fifth lane `pro` in `LANES` with deliverables in every phase, 8 bars and 10 dependencies (none on the critical path), a RACI row; `PRO_TRACK` per phase (offer, ICP with HR or People lead as buyer, price ranges, sales motion design partners → paid pilots → contracts, gate with KPIs, dependencies, team, budget inside the phase budget: $3k–10k, $5k–15k, $40k–110k, $120k–350k); `PRO_COMPETITORS` (Headspace for Work, Calm Business, Modern Health, Spring Health, Unmind; public estimates with links, no vendor list prices); `PRO_BRANCHES` (long sales cycles, privacy, low seat activation; trigger, warning, contingency, owner, impact); `PRO_GTM` (HR communities, LinkedIn, design partners, brokers and platforms); Pro gates drawn on the Pro lane's third row (Gantt) and as cards per phase (phone); the Gate 2 branch now reads \"Lead with Aurelia Pro\". Pricing hypotheses $2–4 per eligible employee a month or $6–10 per activated seat, paid pilot $5k–15k. Four goals in a new `b2b` group: seat activation 30/35/40% (guardrail 15%), monthly active seats 20/20/25%, pilot to paid 50% (guardrail 25%), renewal intent 70% (guardrail 50%); the 30% and 70% were already the roadmap's employer numbers and those strings now read from the goals. "
     "**Files:** `src/admin/data/roadmap.ts`, `productGoals.ts`, `productGoalsLive.ts`, `roadmapPro.test.tsx` (new), `productGoals.test.ts`, `elementVersions.ts`, `pageHelp.ts`, `src/admin/pages/RoadmapPage.tsx`, `ProductGoalsPage.tsx`, `src/admin/components/ProDashboardWireframe.tsx` (new), `docs/research/aurelia-roadmap-proposal.md` §7, `docs/briefs/EUGENE-CONTEXT.md` (A35). "
     "**Before → after:** employers only as a worst-case branch and one pilot cohort → a planned Pro track in all six views with gates, KPIs, pricing, risks, B2B goals and an HR dashboard mock plan; Roadmap chip v2 → v3. "
     f"**Revert:** `git revert --no-commit {sha}` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U255-{sha}.patch`. |")
J = ("| J344 | 2026-12-10 | Code | Product owner (the business owner's A35 / O32): add Aurelia Pro, corporate wellness, to the Roadmap as a planned track in every view, researched, with B2B goals and an HR dashboard mock plan. Done as U255 (staging). "
     "Pro per phase: design partners (1–3, free) → free 8-week pilots (30–150 seats) → paid pilots ($5k–15k) and annual contracts ($2–4 per eligible employee a month or $6–10 per activated seat) → 10–30 contracts and platforms. Gates: partners ready, employees use it (activation 30%, monthly active seats 20%), employers pay (pilot to paid 50%, renewal intent 70%), Pro pays for itself (renewal 70% actual). Open: the business owner's decision to pursue Pro and his pricing view (A35 partial). |")

edit('docs/UPDATE-LOG.md', lambda s: after_line(s, '| U254 |', U))
edit('docs/WORK-JOURNAL.md', lambda s: after_line(s, '| J343 |', J))
edit('docs/HANDOFF.md', lambda s: after_line(after_line(s, '| U254 |', U), '| J343 |', J))

CL = ("### 2026-12-10 — Roadmap v3: Aurelia Pro, corporate wellness track (U255, J344)\n\n"
      "Admin → Overview → Roadmap, staging only: Aurelia Pro is a planned fifth workstream with its own gate per phase on the desktop Gantt and the phone timeline; per phase the offer (team plans, aggregate anonymous HR dashboard, SSO, HR report, burnout and stress StateFlips, manager resources, privacy guarantees, EAP handoff), buyer and company size, price ranges against Headspace for Work, Calm Business, Modern Health, Spring Health and Unmind, the sales motion, gate KPIs, dependencies, team and budget; B2B go-to-market, three Pro worst cases, Pro targets per phase and an HR dashboard mock plan. Four B2B goals in productGoals. Proposal §7, A35 partial. "
      "Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.\n\n")
edit('docs/CHANGE-LOG.md', lambda s: s.replace('### 2026-12-10 — Feature review v2: simulated impact, mockups, PDF (U254, J343)\n\nAdmin', CL + '### 2026-12-10 — Feature review v2: simulated impact, mockups, PDF (U254, J343)\n\nAdmin', 1))

def handoff4(s):
    s = s.replace('**State as of J343 / U254** (10 Dec 2026)', '**State as of J344 / U255** (10 Dec 2026)', 1)
    s = s.replace('**Latest (J343 / U254, 10 Dec, staging only, admin):**',
        "**Latest (J344 / U255, 10 Dec, staging only, admin):** Roadmap v3 (`RELEASES.roadmap`): Aurelia Pro, corporate wellness, is a planned fifth lane with its own gate per phase (Gantt and phone), a card per phase under Phases with offer, buyer, price ranges against named competitors, sales motion, gate KPIs, dependencies, team and budget, and an HR dashboard mock plan; B2B go-to-market, three Pro worst cases, Pro targets in Metrics. Four goals in productGoals' new Aurelia Pro (B2B) group (seat activation, monthly active seats, pilot to paid, renewal intent). A35 partial: the business owner decides whether to pursue it. **Before that (J343 / U254, 10 Dec, staging only, admin):**", 1)
    s = s.replace('last U = **U254**, last J = **J343** (U254/J343:', 'last U = **U255**, last J = **J344** (U255/J344: Roadmap v3, Aurelia Pro corporate wellness track and B2B goals; U254/J343:', 1)
    return s
edit('docs/HANDOFF.md', handoff4)

def ak(s):
    s = s.replace('**Covers up to J343** · updated 10 Dec 2026', '**Covers up to J344** · updated 10 Dec 2026', 1)
    return after_line(s, '- Feature review v2 (J343, U254', "- Aurelia Pro on the Roadmap (J344, U255, staging, A35 partial): `roadmap.ts` has a fifth lane `pro` plus `PRO_TRACK`, `PRO_COMPETITORS`, `PRO_BRANCHES`, `PRO_GTM`, `PRO_METRICS`; Pro gates are not `PHASES` gates (they draw on the Pro lane's third row and as `data-vt-pro-gate` cards), and Pro risks are not `BRANCHES` (that test caps two per gate). Pro seat targets read from productGoals' `b2b` group (`pro-activation`, `pro-mas`, `pro-pilot-paid`, `pro-renewal`); the roadmap's employer 30% activation and 70% renewal strings read from them too, so change the goal, not the string. Competitor prices are public estimates with links; no vendor publishes a list price.")
edit('docs/AI-KNOWLEDGE.md', ak)
print('ok')
