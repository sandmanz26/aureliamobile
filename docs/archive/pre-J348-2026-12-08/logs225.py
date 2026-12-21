import re
J = "| J314 | 2026-12-08 | Code | Product owner: the API Hub is still too text-heavy (\"no breathing room for content; it must be simplified; colour, typography and size have to do the work; hide data in drawers or pop-ups\"); be radical as head of design, the first screen should read in 5 seconds. Rebuilt as API Hub v5 (U225): title + one line, seven task tiles, \"Who uses what\" and the tournament as compact cards, everything else in one drawer or the \"i\" pop-over; nothing removed (tested). Words above the fold: 402px 160 → 58, 1280px 189 → 76. | Done (U225) |"
U = "| U225 | `f81902d` | 2026-12-08 | API Hub v5 (J314), \"make it breathe\". First screen: 32px title, the version chip, an \"i\" button and one line (\"Who can do each AI job, and at what price. None connected yet.\"); seven task tiles (Script, Voice, Music, Image, Video, Analysis, Embeddings), each with a 48px Lucide icon on its own accent (s1, s5, s6, s4, s2, s3, ink-2; the same colour wherever the task appears), the name at 20px, the supplier count at 40px with an uppercase SUPPLIERS label, and the planned default in 13px (\"No default\" when the cost model has none); 2 columns on a phone, 4 on desktop, 24px padding, 40/48px between sections. \"Who uses what\" collapsed to one column of function-coloured dots per task with a legend; \"Matrix\" opens the full matrix (rows open each use in words, Back returns). Tournament collapsed to one card with the champion per task as chips; \"Open simulation\" opens the slider, cost per chapter/StateFlip, the ranked arms, the explanation and the scoring/limits disclosure. Tapping a tile opens one drawer with that task's suppliers as rows (status dot, name, vendor, price big with the unit small, `~` for \"about\"); a row opens the full U224 card (price at 40px, status, vendor, price label, source and date, pipeline step, checklist, every for/against) nested in the same drawer with Back. The status note, figure labels, Cost report link and the summary counts (22 suppliers, 7 vendors, 4 planned defaults, 18 candidates or not integrated) sit in the \"i\" pop-over. `readPass.test.tsx` rewritten: notes only behind the \"i\", one tile per task with its count, every supplier opened from its task drawer with every field and every for/against, every matrix row opened, every tournament value (spec rule, limits, quality signals, every arm and its quality) behind Open simulation. elementVersions API Hub v5, pageHelp rewritten. Words above the fold (`main`, light): 402px 160 → 58, 1280px 189 → 76; whole page 881 → 95 words, 7,381 → 1,697px tall at 402. | `src/admin/pages/ApiHubPage.tsx`, `src/admin/components/read/readPass.test.tsx`, `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts` | Header + key facts + seven supplier lists + matrix + full tournament on the page → title, one line, seven tiles, two compact cards; all detail in drawers and a pop-over | `git revert --no-commit f81902d && git checkout HEAD -- docs/` |"

def ins_after(path, anchor_prefix, row):
    s = open(path).read()
    lines = s.split('\n')
    idx = [i for i, l in enumerate(lines) if l.startswith(anchor_prefix)]
    assert idx, (path, anchor_prefix)
    for i in reversed(idx):
        lines.insert(i + 1, row)
    open(path, 'w').write('\n'.join(lines))

ins_after('docs/WORK-JOURNAL.md', '| J313 |', J)
ins_after('docs/UPDATE-LOG.md', '| U224 |', U)
ins_after('docs/HANDOFF.md', '| J313 |', J)
ins_after('docs/HANDOFF.md', '| U224 |', U)

p = 'docs/CHANGE-LOG.md'
s = open(p).read()
a = '### 2026-12-08 — Admin reading pass: API Hub, Dictionary, Personas (U224, J313)'
entry = "### 2026-12-08 — API Hub v5: tiles and one drawer (U225, J314)\n\nTitle, one line and seven task tiles (icon, colour, supplier count, planned default); suppliers, the full supplier card, the function matrix and the tournament simulation in one drawer; notes behind an \"i\" pop-over; nothing removed (tested). Words above the fold 160 → 58 at 402px. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (admin only).\n\n"
i = s.index(a, s.index('## Entry format') + 200) if s.count(a) > 1 else s.index(a)
s = s[:i] + entry + s[i:]
open(p, 'w').write(s)

p = 'docs/HANDOFF.md'
s = open(p).read()
s = s.replace('**State as of J313 / U224** (8 Dec 2026).', '**State as of J314 / U225** (8 Dec 2026).')
s = s.replace('Latest (J313 / U224, 8 Dec):', 'Latest (J314 / U225, 8 Dec): API Hub v5 on staging: title, one line and seven task tiles; suppliers, supplier card, function matrix and tournament simulation in one drawer, notes behind an "i" (nothing removed, tested; words above the fold at 402px 160 → 58). Before that (J313 / U224, 8 Dec):', 1)
s = s.replace('**Numbering as of 8 Dec 2026:** last U = **U224**, last J = **J313** (', '**Numbering as of 8 Dec 2026:** last U = **U225**, last J = **J314** (U225/J314: API Hub v5, tiles and one drawer; ')
open(p, 'w').write(s)

p = 'docs/AI-KNOWLEDGE.md'
s = open(p).read()
s = s.replace('**Covers up to J313**', '**Covers up to J314**')
s = s.replace('- Admin reading pass (U224, J313):', '- API Hub v5 (U225, J314) is the bar for "breathing" admin pages: title + one line (≤ 12 words), a visual summary (tiles with icon, one accent per item, a 40px number, one small line), every other detail in one drawer whose views nest (Back button, `data-drawer-back`) or in an "i" pop-over; at most 2 lines per element; target < 60 words above the fold at 402px (measured on `main`). Task accents: script s1, voice s5, music s6, image s4, video s2, analysis s3, embeddings ink-2; function dots: wellness s3, brand s6, product s1, business s4, analysis s5. `readPass.test.tsx` opens every door.\n- Admin reading pass (U224, J313):', 1)
open(p, 'w').write(s)
