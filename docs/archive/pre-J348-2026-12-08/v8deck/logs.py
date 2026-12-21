import re, sys, subprocess
R = sys.argv[1]
C = sys.argv[2]
def rw(p, f):
    s = open(f'{R}/{p}').read()
    s2 = f(s)
    assert s2 != s, p
    open(f'{R}/{p}', 'w').write(s2)

U = (f"| U228 | `{C}` | 2026-12-08 | v8 \"For you\" and \"Your journey\" redesigned to the business owner's Wrapped reference (J317), staging only (v8, `RELEASES.uiV8`). New `CollectibleCardV8`: near-black sparkle card, vertical iridescent band \"AURELIA · FOR YOU · #1\" with the power at its foot (gold → mint → sky → violet → olive, no Spotify mark or colours), Unsplash cover in a 148px circle with a rim, title in Mulish 900 (asked of the variable axis: faces stop at 600) at -0.045em, two small-caps stats; tap flips to why, three facts, POWER N/100 and the top track/technique with the cover as thumbnail; reduced motion swaps faces. **For you** (`RecommendDeckV8`): dark grain panel with blurred violet/gold radial glows, \"#1\" rank, the next recommendation as a real card behind plus one iridescent edge, \"Tap to flip / Swipe right for next\", white Play/Add pill and quiet Skip (swipe right plays or adds, left skips; Example chip before the first check-in). **Your journey** (`JourneyStoryV8`): six grain backgrounds (bands, ember, sea, violet, dusk, gold) as CSS radial gradients, one ink colour per card, huge Mulish 900 number with a short playful line, back arrow + \"Your journey · Example\" pill + sound toggle (visual, no music yet), \"Next ↓\" and \"Share this story\" on every card; \"What helped most\" uses the collectible card. `recommendations()` gains `stats` and `back` (power: modelled fit 40–95 rounded to 5 from chapter uplift; StateFlips 55/70 by layer); test added. CSS only under `:root[data-ui-version='8']`. Roast with three rounds and the final gap list: `docs/research/v8-wrapped-roast.md`. v1–v7 unchanged. | `src/components/wellness/{{CollectibleCardV8,RecommendDeckV8,JourneyStoryV8,JourneyV8}}.tsx`, `src/lib/journeyStory.ts`(+test), `src/styles/versions.css`, `docs/research/v8-wrapped-roast.md` | Plain photo swipe card with X/Play circles, flat-gradient story → collectible flip-card deck on a grain panel, Wrapped-style story with Next and Share | `git revert --no-commit {C} && git checkout HEAD -- docs/` |")
J = "| J317 | 2026-12-08 | Code + review | Product owner, as head of design: the v8 \"For you\" section \"is still far from the reference I gave, not similar at all, and very ugly\"; match the Wrapped reference (collectible flip cards, stacked deck, grain gradients, huge type, Tap to flip / Swipe right, Next ↓, Share this story) with Aurelia branding, then roast against the references and iterate. Built U228; three roast rounds (weight not rendering, power 100, truncation, empty card behind) fixed; seven gaps remain (condensed face, softer bands, card notch, stack depth, no music, back density, rank is order) in `docs/research/v8-wrapped-roast.md`. Production unchanged. | Done (U228) |"

def after_last(s, prefix, row):
    lines = s.split('\n')
    idx = max(i for i, l in enumerate(lines) if l.startswith(prefix))
    lines.insert(idx + 1, row)
    return '\n'.join(lines)

rw('docs/UPDATE-LOG.md', lambda s: after_last(s, '| U2', U))
rw('docs/WORK-JOURNAL.md', lambda s: after_last(s, '| J3', J))

def handoff(s):
    s = after_last(s, '| U2', U)
    s = after_last(s, '| J3', J)
    s = re.sub(r'\*\*State as of J\d+ / U\d+\*\*', '**State as of J317 / U228**', s)
    s = s.replace('Latest (J314 / U225, 8 Dec):', 'Latest (J317 / U228, 8 Dec): v8 "For you" is a fanned deck of collectible flip cards on a dark grain panel and "Your journey" follows the Wrapped reference (grain bands, huge number, Next ↓, Share this story), staging only; roast and gaps in `docs/research/v8-wrapped-roast.md`. Before that (J314 / U225, 8 Dec):', 1)
    s = re.sub(r'\*\*Numbering as of [^*]+:\*\* last U = \*\*U\d+\*\*, last J = \*\*J\d+\*\* \(', '**Numbering as of 8 Dec 2026:** last U = **U228**, last J = **J317** (U228/J317: v8 For you as collectible flip cards, Wrapped-style story; ', s, 1)
    return s
rw('docs/HANDOFF.md', handoff)

def ak(s):
    s = re.sub(r'\*\*Covers up to J\d+\*\*', '**Covers up to J317**', s, 1)
    line = "- v8 Wrapped language (U228, J317): `CollectibleCardV8` is the one collectible flip card (For you deck and the story's \"What helped most\"); backgrounds are `.v8-wrapped` + a variant class in versions.css (radial blobs under `.v8-grain`). Mulish faces are declared only to 600 in `index.css`, so heavy display type uses `.v8-cond`/`.v8-heavy` (font-variation-settings 'wght' 900); `font-black` alone renders at 600. Power on a card is a modelled fit (40–95), not a measurement. No Spotify mark, name or green. Open gaps: `docs/research/v8-wrapped-roast.md`."
    lines = s.split('\n')
    i = next(k for k, l in enumerate(lines) if l.startswith('- Design v8 (U222'))
    lines.insert(i + 1, line)
    return '\n'.join(lines)
rw('docs/AI-KNOWLEDGE.md', ak)

CL = """### 2026-12-08 — v8 For you as collectible flip cards, Wrapped-style story (U228, J317)

"For you" is a fanned deck of collectible flip cards (iridescent "AURELIA · FOR YOU · #N" band, circular cover, heavy title, small-caps stats; back with why, facts, power and top track) on a dark grain panel with a white Play pill; "Your journey" gets grain gradient backgrounds per card, huge numbers, back/sound on top, Next ↓ and Share this story. v8 only. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (v8 is a web staging experiment).

"""
rw('docs/CHANGE-LOG.md', lambda s: s.replace('### 2026-12-08 — API Hub v5', CL + '### 2026-12-08 — API Hub v5', 1) if s.count('### 2026-12-08 — API Hub v5') >= 1 else s)
