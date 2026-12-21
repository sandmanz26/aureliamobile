import re
U = ('| U230 | `cb3e821` | 2026-12-09 | v8 "For you" deck reads as a real stack of collectible cards (J319), staging only (v8, `RELEASES.uiV8`). '
     'Request: the product owner said the stacking of the "For you" cards is barely visible; make it read as 3-4 cards as in the flip-card reference (brief images 357-359), in the Aurelia style. '
     'Interpretation: real `CollectibleCardV8` cards behind the top one (up to three), not a bare edge; offsets down-right so their gold-foil ribbons show at the top-right corner. '
     'Before: one dimmed card 16px straight down at scale 0.95 plus one blank `CardStackBack` edge, so the stack read as a single card. '
     'After: `RecommendDeckV8` renders the top card and up to three real cards in one keyed list; each layer is offset 13px down and right per depth, tilted 3.5/-3/4deg, scaled 0.96/0.92/0.88 and dimmed (brightness -0.2 per depth); '
     'each back layer casts a soft espresso shadow with a faint gold top line (`.v8-stack-layer`), the top card its own shadow; keyed by item, so when the top card is swiped the next one transitions forward (320ms); reduced motion keeps the static offset and tilt with no transition. '
     'The stack is nudged 16px left so the fan fits at 402px; the hint gap grew 28 to 48px for the fan, the controls stay on screen (Play bottom 757 of 874; no horizontal scroll). '
     'Screenshots: scratchpad `shots/v8stack-front.png`, `v8stack-midswipe.png`, `v8stack-flipped.png`, `v8stack-advancing.png`, `-rm` variants. '
     'Files: `src/components/wellness/RecommendDeckV8.tsx`, `src/styles/versions.css`. Revert: `git revert --no-commit cb3e821 && git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U230-cb3e821.patch`. |')
J = ('| J319 | 2026-12-09 | Code | Product owner: "the stacking of the For you cards is barely visible"; make the deck clearly read as a stack of 3-4 collectible cards as in the reference, in the Aurelia style (2-3 real cards behind, offset, tilted, scaled, dimmer, ribbons visible, shadow between layers, next card animates forward, reduced motion respected, fits at 402px). '
     'Done in U230 (staging only, v8): up to three real cards behind the top one, 13px down-right per depth, 3-4deg tilts, 0.96/0.92/0.88, dimmer, layered shadows; next card moves forward on swipe; reduced motion static. Verified at 402x874 with screenshots (front, mid-swipe, flipped, advancing). No open item. |')
CH = '''### 2026-12-09 — v8 "For you" as a real card stack (U230, J319)

The v8 "For you" deck now shows up to three real collectible cards behind the top one, each offset down and right, tilted 3-4deg, scaled 0.96/0.92/0.88 and dimmer, with their gold ribbons and a soft shadow between layers; when the top card is swiped the next one moves forward, and reduced motion keeps the static fan. Branches: `web_app`, `admin_cms` (staging only, v8). Not `web_prod`, not `mobile_app`.

'''
def ins_after(path, marker_re, row):
    s = open(path).read()
    m = list(re.finditer(marker_re, s, re.M))[0]
    end = s.index('\n', m.start()) + 1
    s = s[:end] + row + '\n' + s[end:]
    open(path, 'w').write(s)
ins_after('docs/UPDATE-LOG.md', r'^\| U229 \|', U)
ins_after('docs/WORK-JOURNAL.md', r'^\| J318 \|', J)
ins_after('docs/HANDOFF.md', r'^\| U229 \|', U)
ins_after('docs/HANDOFF.md', r'^\| J318 \|', J)
s = open('docs/CHANGE-LOG.md').read()
i = s.index('### 2026-12-09 — v8 cards in Aurelia')
s = s[:i] + CH + s[i:]
open('docs/CHANGE-LOG.md', 'w').write(s)
h = open('docs/HANDOFF.md').read()
h = h.replace('**State as of J318 / U229**', '**State as of J319 / U230**')
h = h.replace('Latest (J318 / U229, 9 Dec):', 'Latest (J319 / U230, 9 Dec): the v8 "For you" deck reads as a real stack: up to three real collectible cards behind the top one, offset down-right, tilted, scaled and dimmer with layered shadows; the next card moves forward on swipe; staging only. Before that (J318 / U229, 9 Dec):', 1)
h = h.replace('last U = **U229**, last J = **J318** (', 'last U = **U230**, last J = **J319** (U230/J319: v8 For you as a real 3-4 card stack; ', 1)
open('docs/HANDOFF.md', 'w').write(h)
a = open('docs/AI-KNOWLEDGE.md').read()
a = a.replace('**Covers up to J318**', '**Covers up to J319**')
a = a.replace('- v8 Aurelia story style (U229', '- v8 "For you" stack (U230, J319): `RecommendDeckV8` renders the top card and up to three real cards in one list keyed by item (depth = position behind the top), so a swipe animates the next card forward; offsets/tilts in `stackTransform`, shadows in `.v8-stack-layer`. The stack is shifted 16px left to fit 402px; keep the controls on screen when changing heights.\n- v8 Aurelia story style (U229', 1)
open('docs/AI-KNOWLEDGE.md', 'w').write(a)
