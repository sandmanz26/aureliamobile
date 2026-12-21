import re,sys
C=sys.argv[1]
U=f"| U235 | `{C}` | 2026-12-09 | Admin density, two readiness headlines, two-level menu (J324), product owner. **Density:** shared read primitives tightened (READ.sections 48→32 desktop / 40→24 phone, card padding 20→16, ScanList rows py-14→py-10, KeyFacts gap 12→8, Lead 40→32, Disclosure and DetailList tighter), Section headings sit over a hairline with the small-caps eyebrow, admin `<main>` padding 24→20; admin.css caps page-level gap-40/48 at 24/32 and lg:p-28/32 at 20 inside the admin only; API Hub and Dictionary tiles tightened. Type floors kept (16/14/13). **Dashboard v4:** dense ops layout, two headline numbers side by side, each with its own line and breakdown drawer: model thinking readiness **65** (weights: AKP base backend readiness 84 ×25%, StateFlip and chapter models 50 ×15%, persona set 75 ×10%, causal network and AI Judge 30 ×10%, recommendation logic 65 ×15%, simulator 54 ×10%, brain design judgement 70 ×15%) and production readiness **2** (real side of the nine non-knowledge dimensions, weights re-scaled to 100%; the Knowledge base real score counts only in thinking, so nothing is counted twice). Dimension tiles 5-up compact; AKP card beside a side column of blockers, trend and overview. The akp-backend blocker removed (it does not move production; it is the AKP card's levers). READINESS_CONFIG v3, READINESS_HISTORY v3 (real 2, built 49, thinking 65); tests for the split and no double counting. Roadmap reads production readiness (`whereWeAre().real` is now 2). **Menu:** AI brain split into Overview (Dashboard, Roadmap, Command Center, AI brain model, Big picture), Knowledge (AKP 3.0, AKP Explorer, AKP Insights, AKPs, Brand AKPs, Dictionary), Wellness model (StateFlips, Chapters, How a session is built, Therapeutic funnel, Wellness map), People and market (Personas, User journey, Business funnel), Integrations (API Hub); the Operations divider (third level) removed; every second-level item has an icon. Routes unchanged; hidden items still hidden. Files: `src/admin/components/read/*`, `src/admin/admin.css`, `src/admin/AdminLayout.tsx`, `src/admin/data/brainReadiness(.test).ts`, `src/admin/pages/BrainDashboardPage.tsx`, `ApiHubPage.tsx`, `DictionaryPage.tsx`, `elementVersions.ts`. Revert: `git revert --no-commit {C}` then `git checkout HEAD -- docs/`. |"
J="| J324 | 2026-12-09 | Code | Product owner: tighten admin spacing everywhere, make the Dashboard dense, split readiness into model thinking readiness and production readiness, flatten the admin menu to two levels. Done as U235: thinking 65, production 2, no shared parts; menu groups Overview, Knowledge, Wellness model, People and market, Integrations, Reports, Research, the four operations groups. | U235 |"
def ins_after_last(path, prefix, row):
    s=open(path).read().split('\n')
    idx=max(i for i,l in enumerate(s) if l.startswith(prefix))
    s.insert(idx+1,row); open(path,'w').write('\n'.join(s))
ins_after_last('docs/UPDATE-LOG.md','| U234 ',U)
ins_after_last('docs/WORK-JOURNAL.md','| J323 ',J)
ins_after_last('docs/HANDOFF.md','| U234 ',U)
ins_after_last('docs/HANDOFF.md','| J323 ',J)
h=open('docs/HANDOFF.md').read()
h=h.replace('**State as of J323 / U234**','**State as of J324 / U235**',1)
h=h.replace('Latest (J323 / U234, 9 Dec):','Latest (J324 / U235, 9 Dec): the admin is denser through the shared read primitives; the Dashboard (v4) shows two headline numbers, model thinking readiness 65 and production readiness 2, which share no part (the knowledge base real score counts only in thinking); the admin menu is two levels: Overview, Knowledge, Wellness model, People and market, Integrations, Reports, Research and the operations groups, each page with an icon. Before that (J323 / U234, 9 Dec):',1)
h=h.replace('last U = **U234**, last J = **J323** (','last U = **U235**, last J = **J324** (U235/J324: admin density, thinking and production readiness, two-level menu; ',1)
open('docs/HANDOFF.md','w').write(h)
c=open('docs/CHANGE-LOG.md').read()
i=c.index('### 2026-12-09')
c=c[:i]+"""### 2026-12-09 — Denser admin, two readiness numbers, two-level menu (U235, J324)

The admin is tighter everywhere through the shared reading primitives (smaller section gaps and card padding, headings over a rule). The AI brain Dashboard is a dense multi-column view with two headline numbers: model thinking readiness 65 and production readiness 2, which share no part. The admin menu is two levels, with an icon on every page.

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

"""+c[i:]
open('docs/CHANGE-LOG.md','w').write(c)
a=open('docs/AI-KNOWLEDGE.md').read()
a=a.replace('**Covers up to J323**','**Covers up to J324**',1)
a=a.replace('## 0 · Standing rules (deduplicated, current)\n','## 0 · Standing rules (deduplicated, current)\n- Readiness has two headlines (U235, J324): model thinking readiness (`r.thinking`, `READINESS_CONFIG.thinking` weights: AKP base, StateFlips, personas, AI Judge, recommendation, simulator, brain design) and production readiness (`r.real`, the real side without the knowledge base, re-weighted). Never let a part count in both; `brainReadiness.test.ts` checks it. Config v3: thinking 65, production 2, design 49.\n- Admin density (U235): use READ (sections 24/32, card p-16, heading over `READ.rule`); admin.css caps page gaps at 24/32 inside admin `<main>`. Admin menu is two levels only, every item has an icon in ITEM_ICONS; no dividers.\n',1)
a=a.replace('(v2 since U233)','(v3 since U235)',1)
open('docs/AI-KNOWLEDGE.md','w').write(a)
