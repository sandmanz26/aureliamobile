import sys
root = sys.argv[1]
SHA = '6963337'

U_ROW = ("| U231 | `" + SHA + "` | 2026-12-09 | Admin typography, API Hub v7, Dictionary v3, Dashboard v2 (J320), head of design: \"the font is too small in the admin, and the typography still looks very bad\", API Hub \"make it 4 per row\" and \"the drawer is not aligned because there's no icon\", \"the Dictionary is not clear enough\", \"add AKP readiness to the dashboard\", and make the real-readiness number unmistakable. "
         "**Font decision:** Source Sans 3 stays the admin face (narrower than Mulish so dense tables fit, true tabular figures, holds its x-height at 14px); Mulish stays the consumer brand face. "
         "**Type scale** (`READ` in `src/admin/components/read/type.ts`, applied through the read primitives and `admin.css`): H1 32/40 semibold -0.02em (28/36 on a phone), H2 22–24, H3 18, body 16/1.6, secondary 14, small-caps labels 12px 600 at 0.08em (the only 12px text), weights 400/500/600, tabular figures on tables, `dd`, key facts and `.tabular-nums`. Inside `.adm-root` `text-11` and `text-12` now render 13px and `text-10`/`text-11` are floored at 13px everywhere (was 12px, nav2 only), so no readable admin text is under 13px. "
         "**Shared:** the `Drawer` header takes an `icon` and `meta` (40px icon, kicker, 20px title, close on one line; `DetailDrawer` passes them); `KeyFact`, `Chip`, `ScanList`, `DetailList`, `Disclosure`, `Lead` on the new sizes; sidebar rows 15px/14px at 40/34px with muted ink raised to AA (white/60–70), header 48px with a 14px breadcrumb and the Updated chip hidden below `sm`. "
         "**API Hub v7:** tiles exactly 4 a row on lg (2 on sm, 1 on a phone), titles wrap (no \"Embeddi…\"), 18px title with the supplier count under it; a vendor initial in a tinted circle leads every supplier row (table and drawer); every drawer has its icon (task icon, vendor initial, matrix or trophy glyph). "
         "**Dictionary v3:** key facts removed; a sticky bar with a 48px search, By topic / A–Z and topic chips with icons and counts; group headers with icon, title, intro and count; each word a card (18px term, one 16px sentence, the example as a quote); the drawer has the full meaning, the example, \"where it is used\" as a link button and related words; a new topic \"How AKP 3.0 is organised\" (function, dimension, layer, sub-branch, phase, universal id, tier, evidence level, review status) with five new glossary entries (`phase`, `sub-branch`, `tier`, `evidence-level`, `review-status`); 37 words. "
         "**Dashboard v2:** under the gauge \"Counts only what works with real people, suppliers and backend today.\" with an \"i\" opening how 4 is reached (weight × real per dimension, 3.7 → 4; method unchanged); \"AKP readiness\" right after the hero (`akpReadiness()` in `brainReadiness.ts`): tiers 1,549 / 1,415 / 1,094 of 4,058, evidence 0 / 1,589 / 2,469, core reviewed 0%, naming 100% (2,601 names fixed), 383 orphans, 125/125 StateFlips the core can fill, 1/125 with a chapter plan, real 13 / design 65, the Knowledge base dimension's own score so it is counted once; raised by reviewing the core (+33) or naming evidence (+33), the review blocker +46 knowledge-base points; drawer with the detail and links to AKP 3.0 and the Explorer. Overall scores unchanged (real 4, design 49), history untouched. "
         "Version chips: API Hub v7, Dictionary v3 (new registry entry), Dashboard v2. Verified at 402 and 1280, light and dark (`type-*` screenshots). | `src/index.css`, `src/admin/admin.css`, `src/admin/components/{Drawer.tsx,read/index.tsx,read/type.ts,read/readPass.test.tsx}`, `src/admin/AdminLayout.tsx`, `src/admin/pages/{ApiHubPage,DictionaryPage,BrainDashboardPage}.tsx`, `src/admin/data/{brainReadiness.ts,brainReadiness.test.ts,glossary.ts,elementVersions.ts}` | 12px floor, 24px H1 in READ, auto-fill tiles that truncated, drawers without an icon, Dictionary of rows under key facts, no AKP readiness → 13px floor and a 32/24/18/16/14 scale, 4-up tiles, aligned icon headers, Dictionary cards with topic chips, AKP readiness after the hero and the real number explained | `git revert --no-commit " + SHA + " && git checkout HEAD -- docs/` |")

J_ROW = ("| J320 | 2026-12-09 | Code + review | Product owner, as head of design: (6) \"the font is too small in the admin, and the typography still looks very bad\": fix the admin type system first (choose Source Sans 3 or Mulish; body 16/1.6, secondary 14, nothing under 13 except small caps, H1 32/40, H2 22–24, H3 18, tabular numbers, 400/500/600, AA in both themes; fix text-11/12 on touched pages and the header, sidebar, drawers, chips); (4) API Hub \"make it 4 per row\", no truncation, drawers and rows aligned with a leading icon; (5) \"the Dictionary is also not clear enough\": cards, chips with icons, sticky search, grouping, drawer with meaning, example, where used and related, drop key facts, follow AKP 3.0 words; (3) \"add AKP readiness to the dashboard\" without double counting; (2) make the real-readiness number unmistakable with a line and an \"i\" breakdown. Decided: keep Source Sans 3 (density, tabular figures, small-size legibility). Built U231; AKP readiness shares the Knowledge base score (real 13, design 65), overall unchanged (4 / 49). Production unchanged. | Done (U231) |")

CHANGE = """### 2026-12-09 — Admin typography, API Hub 4-up, Dictionary cards, AKP readiness (U231, J320)

The admin keeps Source Sans 3 and gets a real type scale: 32/40 page titles, 22–24 section titles, 18 card titles, 16/1.6 body, 14 secondary, 12px only for small-caps labels, tabular figures, and nothing readable under 13px (text-11/12 now render 13px in the admin). Sidebar and header are crisper (15/14px rows, AA muted ink, 48px header). Drawers open with an icon beside the title. API Hub tiles are exactly 4 a row on desktop with wrapping titles and a vendor initial on every supplier row. The Dictionary is cards with topic chips in a sticky search bar, a drawer with where it is used and related words, and the AKP 3.0 words. The Dashboard says what the real number counts, explains how 4 is reached, and shows AKP readiness after the hero (real 13 / design 65, the Knowledge base score, counted once).

Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

"""

STATE = "**State as of J320 / U231** (9 Dec 2026)."
LATEST = ("Latest (J320 / U231, 9 Dec): the admin typography is fixed at the system level: Source Sans 3 kept, a 32/24/18/16/14 scale with 12px only for small caps and a 13px floor, tabular figures, AA muted ink; drawers have an icon header; API Hub tiles are 4 a row with a vendor initial on every supplier row; the Dictionary is cards with topic chips, a sticky search and AKP 3.0 words; the Dashboard explains the real number (3.7 → 4 by dimension) and shows AKP readiness (real 13 / design 65, the Knowledge base score, not counted twice). Staging only.")

KNOW = ("- Admin type scale (U231, J320): Source Sans 3 stays (decided over Mulish for density and tabular figures). Use `READ` (type.ts): h1 32/40, h2 22–24, h3 18, body 16/1.6, caption 14, eyebrow 12px small caps (the only 12px text). In `.adm-root`, text-11/12 render 13px; write explicit px (`text-[14px]`) in new admin code so sizes read as rendered. Drawers take `icon` (40px) and `meta`; give every drawer an icon. AKP readiness on the Dashboard is `akpReadiness()`: it shares the Knowledge base dimension's score, so never add it to the total.\n")


def edit(path, fn):
    p = root + '/' + path
    s = open(p).read()
    s2 = fn(s)
    assert s2 != s, path
    open(p, 'w').write(s2)


def after_line(s, startswith, new):
    lines = s.split('\n')
    for i, l in enumerate(lines):
        if l.startswith(startswith):
            lines.insert(i + 1, new)
            return '\n'.join(lines)
    raise SystemExit('missing ' + startswith)


edit('docs/UPDATE-LOG.md', lambda s: after_line(s, '| U229 |', U_ROW))
edit('docs/WORK-JOURNAL.md', lambda s: after_line(s, '| J318 |', J_ROW))


def handoff(s):
    s = after_line(s, '| U229 |', U_ROW)
    s = after_line(s, '| J318 |', J_ROW)
    s = s.replace('**State as of J318 / U229** (9 Dec 2026).', STATE, 1)
    i = s.index('Latest (J318 / U229, 9 Dec):')
    s = s[:i] + LATEST + '\n\nPrevious (J318 / U229, 9 Dec):' + s[i + len('Latest (J318 / U229, 9 Dec):'):]
    s = s.replace('**Numbering as of 9 Dec 2026:** last U = **U229**, last J = **J318** (', '**Numbering as of 9 Dec 2026:** last U = **U231**, last J = **J320** (U231/J320: admin typography, API Hub 4-up, Dictionary cards, AKP readiness on the Dashboard; ', 1)
    return s


edit('docs/HANDOFF.md', handoff)


def changelog(s):
    i = s.index('### 2026-12-09 — v8 cards in Aurelia')
    return s[:i] + CHANGE + s[i:]


edit('docs/CHANGE-LOG.md', changelog)


def know(s):
    s = s.replace('**Covers up to J318** · updated 9 Dec 2026', '**Covers up to J320** · updated 9 Dec 2026', 1)
    i = s.index('- v8 Aurelia story style (U229')
    return s[:i] + KNOW + s[i:]


edit('docs/AI-KNOWLEDGE.md', know)
