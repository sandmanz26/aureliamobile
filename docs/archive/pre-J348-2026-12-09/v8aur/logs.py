import re
U = "| U229 | `5270d1d` | 2026-12-09 | v8 \"For you\" and \"Your journey\" redrawn in Aurelia's own story language (J318), staging only (v8, `RELEASES.uiV8`): the product owner found the U228 cards \"OK now, but they replicate Spotify too much\". Interaction kept (story cards, big numbers, collectible flip cards, swipe/tap, share, Example chip, all data); visual language replaced. **Style:** `.v8-aur` + a time-of-day sky (`.v8-sky-dawn` warm sand, `-amber` noon, `-rose` rose-gold afternoon, `-dusk`, `-night` espresso night for sleep, `-gold` the closing sunrise), one soft light leak per sky, and the network/constellation motif (thin gold lines and nodes, tiled SVG, masked to fade behind the type) in place of grain; Mulish with calm contrast (`.v8-num` 850 at -0.01em for numbers, `.v8-soft` 300 for sublines, `.v8-caps` gold small caps at 0.16em). **Collectible card:** one rounded espresso card with a fine gold hairline, a gold-foil top ribbon (`.v8-foil`, the app's #FFE682 → #FF881B gradient with a sheen) carrying the Aurelia mark, the label, the StateFlip phase chip with its token dot (Mood red-300, Habit amber-400, Skill green-300) and the power; cover in a gold ring with a glow and a warm soft-light wash; back with a gold power meter and the top item in a hairline tile. **For you:** night panel, \"No. 1\" in the brand gradient, cards stacked straight with foil edges, brand-gradient Play/Add pill (`.v8-cta`). **Your journey:** dawn → amber → rose → dusk → night → sunrise skies, ink from the tokens, glow behind big numbers on dark skies, Aurelia mark in the title pill, gold Play pill, cream Share pill with a gold hairline (`.v8-pill-quiet`); the entry card on Progress uses the dusk sky. Removed: iridescent side band and its vertical text, rainbow rings, violet/mint/sky neon, condensed -0.045em poster type, grain. Reduced motion unchanged (no entrances, no auto-advance, flip swaps faces). Roast (before vs after, two rounds) and the do/don't style note in `docs/research/v8-wrapped-roast.md`. v1–v7 unchanged. | `src/components/wellness/{CollectibleCardV8,RecommendDeckV8,JourneyStoryV8,JourneyV8}.tsx`, `src/styles/versions.css`, `docs/research/v8-wrapped-roast.md` | Wrapped look (iridescent band, rainbow bands, violet, grain, poster type) → Aurelia story look (gold-foil ribbon, dawn-to-night skies, constellation, Mulish calm contrast) | `git revert --no-commit 5270d1d && git checkout HEAD -- docs/` |"
J = "| J318 | 2026-12-09 | Code + review | Product owner, as head of design: \"the cards are OK now, but they replicate Spotify too much. Use a somewhat different style that fits Aurelia's own theme.\" Keep the interaction model (story cards, big numbers, collectible flip cards, swipe/tap, share); define an \"Aurelia story\" style (gold/espresso, dawn-to-dusk gradients, light leak, constellation motif, gold hairline, foil ribbon with the mark and phase colour, Mulish weight contrast) and apply it to the card, the deck, the six story cards and the controls; remove anything that reads as Spotify; roast before/after, iterate at least twice. Built U229; two rounds (round 1: tiled motif too regular, rose sky muddy, score and share both amber, \"Chapter 4\" and \"25 → 32\" wrapping, stack invisible; round 2: fixed, cover photos warmed). Style note and findings in `docs/research/v8-wrapped-roast.md`. Production unchanged. | Done (U229) |"
CH = """### 2026-12-09 — v8 cards in Aurelia's own story style (U229, J318)

The v8 collectible cards, "For you" deck and "Your journey" story keep their interaction but drop the Wrapped look: a gold-foil top ribbon with the Aurelia mark and the phase colour instead of the iridescent side band, dawn-to-night gold/espresso skies with a soft light leak and the constellation motif instead of rainbow bands and grain, Mulish with calm weight contrast, brand-gradient Play and a cream Share pill. v8 only. Reached: `web_app`, `admin_cms`. Not `web_prod` (moves on request); not `mobile_app` (v8 is a web staging experiment).

"""

def after_row(path, prefix, row):
    s = open(path).read()
    lines = s.split('\n')
    idx = [i for i, l in enumerate(lines) if l.startswith(prefix)]
    assert idx, (path, prefix)
    for i in reversed(idx):
        lines.insert(i + 1, row)
    open(path, 'w').write('\n'.join(lines))

after_row('docs/UPDATE-LOG.md', '| U228 |', U)
after_row('docs/WORK-JOURNAL.md', '| J317 |', J)
after_row('docs/HANDOFF.md', '| U228 |', U)
after_row('docs/HANDOFF.md', '| J317 |', J)

s = open('docs/CHANGE-LOG.md').read()
k = s.index('### 2026-12-08 — v8 For you as collectible flip cards')
s = s[:k] + CH + s[k:]
open('docs/CHANGE-LOG.md', 'w').write(s)

h = open('docs/HANDOFF.md').read()
h = h.replace('**State as of J317 / U228** (8 Dec 2026)', '**State as of J318 / U229** (9 Dec 2026)', 1)
h = h.replace('Latest (J317 / U228, 8 Dec): ', "Latest (J318 / U229, 9 Dec): the v8 cards keep the Wrapped interaction but now look like Aurelia, not Spotify: gold-foil ribbon with the mark and phase colour on an espresso card with a gold hairline, dawn-to-night gold/espresso skies with a light leak and the constellation motif, Mulish with calm weight contrast, brand-gradient Play and cream Share pills; staging only; style note and roast in `docs/research/v8-wrapped-roast.md`. Before that (J317 / U228, 8 Dec): ", 1)
h = h.replace('**Numbering as of 8 Dec 2026:** last U = **U228**, last J = **J317** (U228/J317:', '**Numbering as of 9 Dec 2026:** last U = **U229**, last J = **J318** (U229/J318: v8 cards in Aurelia\'s own story style; U228/J317:', 1)
open('docs/HANDOFF.md', 'w').write(h)

a = open('docs/AI-KNOWLEDGE.md').read()
a = a.replace('**Covers up to J317** · updated 8 Dec 2026', '**Covers up to J318** · updated 9 Dec 2026', 1)
old_start = a.index('- v8 Wrapped language (U228, J317)')
old_end = a.index('\n', old_start)
a = a[:old_start] + "- v8 Aurelia story style (U229, J318; replaced U228's Wrapped look after \"replicates Spotify too much\"): keep the Wrapped *interaction* (story cards, big numbers, collectible flip cards, swipe/tap, share), never its *look*. `CollectibleCardV8` is the one collectible flip card: espresso `.v8-card-body` with a gold hairline, gold-foil `.v8-foil` top ribbon (Aurelia mark, label, phase chip with token dot: Mood red-300, Habit amber-400, Skill green-300, power). Backgrounds are `.v8-aur` + a sky (`.v8-sky-dawn|amber|rose|dusk|night|gold`); the `::after` is the constellation motif (tiled gold SVG, masked away from the centre). Type: `.v8-num` (wght 850 via font-variation-settings, since faces stop at 600 in `index.css`; -0.01em), `.v8-soft` (300), `.v8-caps` (gold small caps). Pills: `.v8-cta` (brand gradient, espresso ink), `.v8-pill-quiet` (cream, gold hairline). Do not bring back iridescent bands, vertical band text, rainbow rings, violet/mint neon, grain or -0.045em poster type; the do/don't list is in `docs/research/v8-wrapped-roast.md`." + a[old_end:]
open('docs/AI-KNOWLEDGE.md', 'w').write(a)
