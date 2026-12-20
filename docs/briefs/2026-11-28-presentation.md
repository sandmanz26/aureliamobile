# AI brain made visual, and dark mode made readable (U161, J216)

For the business owner, who found the AI brain "heavy to read" and asked for icons or
diagrams, and for the product owner, who reviews the admin in dark mode.

## 1. Unreadable text: the cause, and the fix

**Cause.** The admin had no text colour of its own. Any table cell without a colour
class took the consumer app's body colour, espresso `#3C2405`, which is fine on white
and 1.2:1 on the dark theme's near-black. That was the "dark brown numbers on
near-black" in the Buyer agent report's test 9 tables (*By dimension of the main need*,
*By identity archetype*). Status and series colours were also used as text: green
`#0CA30C` on its own tint is 2.9:1, blue "Simulated" badges 3.6:1, and heat-map cells
put white on mid blues (1.9 to 3.8:1).

**Fix, at the source, in tokens with dark values** (`src/admin/admin.css`):

- `.adm-root` now sets the admin ink as the base text colour (base layer, so every
  `text-*` utility still wins).
- New text tokens, light and dark: `adm-good-ink`, `adm-critical-ink`, `adm-serious-ink`,
  `adm-info-ink`, plus `adm-s1-solid` / `adm-on-solid` for a solid bar that carries a
  number. Badges and every `text-adm-good/critical/s1/serious` use them; the mark
  colours stay for fills.
- Dark `adm-muted` raised from `#8A8880` to `#A3A097`; light `adm-muted` from `#6B6962`
  to `#63615A`, so muted text holds 4.5:1 on tinted panels too.
- Heat-map cells (Buyer viz, buyer runs, re-runs, Revenue cohorts) stop at 70% of the
  series colour and always use the admin ink, instead of switching to fixed white.
- Therapeutic map corners: ink on surface inside a coloured ring, not white on colour.
- Sidebar "coming soon" items: marked inactive and raised from 40% to 55% white.
- Wiki (`src/guides/guides.css` and the content CSS): new `--gd-accent-ink`,
  `--gd-warn-ink`, `--gd-link-on-side`; eyebrows, "Open →", links and playbook chips use
  them. The Design system tab's own captions use the wiki's muted ink instead of the
  Figma `text-secondary` (`#7B7B7B`, 4.3:1 on white), hex labels sit under swatches, and
  the label ink on a colour is picked by real contrast.

**Measured with `npm run qa:contrast`** (new, `scripts/qa/contrast-sweep.mjs`): every
visible text node and SVG text on 39 admin routes (Summary and Detail) and 11 wiki
documents, at 1440px, about 21,000 text nodes per theme.

| | Light | Dark |
| --- | --- | --- |
| Failing text nodes before | 2,254 (admin 1,135, wiki 1,119) | 2,216 (admin 1,097, wiki 1,119) |
| Failing text nodes after | **0** | **0** |

Not checked: 22 text nodes over gradients or photos per theme (reported by the script,
not measured), and the live consumer components and colour ramps on the wiki's Design
system tab, which show the Figma colours as specimens. One finding for design:
Figma's `text/secondary` `#7B7B7B` is 4.3:1 on white, under AA for body text. The
consumer app still uses it; changing it is a Figma decision.

## 2. Two wordings: reports and tools

The shared Summary card read "What this report is for / Conclusion / Where it comes
from" with numbered circles everywhere. Reports keep exactly that. The AI brain pages
are tools and models, so they now read **What this page shows / What it tells us /
Where the numbers come from**, with an icon per block and no numbered circles, and open
on one plain headline sentence. Every sentence on those pages is 20 words or fewer
(tested).

## 3. Each AI brain page, before and after

| Page | Before | After (Summary) |
| --- | --- | --- |
| Overview | Report card: purpose, three numbers, a text answer. The 5-function diagram, chance formulas and a 7-column feature table were in Detail. | Headline: "Today we have about a 0.9% chance of reaching all three MVP goals." A diagram of the five parts (icons, arrows saying how each feeds the next, a ring gauge per part with "N of M goals met"). A "what chance means" card: a now-vs-goal bar and two short sentences. The top 5 features as a ranked list with Impact / How sure / Effort chips and a value bar. |
| AKPs | Page title, then the catalogue. | Headline "Every session is built from about 3,100 small building blocks, in 11 families", family tiles with icon, colour, shape and count. The graph legend now shows each family's icon too. |
| StateFlips | Report card in text. | Headline "About 49% of people with bad sleep reach good sleep in our model." Bad sleep → X → Y → Z → still good at 12 weeks, as five icon cards with the score and the share who get there. |
| How a session is built | Report card in text. | Headline "None of the 16 steps … is finished yet." Meta → Path → Script as three columns with icons, each step marked Partly or Missing. |
| Therapeutic funnel | Report card; bars in Detail. | Headline for the picked StateFlip; a centred funnel chart, worked-out vs assumed stages, the biggest drop called out. Follows the StateFlip picker. |
| Personas | Report card in text. | Headline "1,000 made-up people stand in for real users until the pilot starts." Five icon tiles for the five areas of life, each with how many people need it most. |
| User journey | Report card in text. | Headline on the biggest gap (today: every moment has a screen). The four stages as icon cards with moments, screens and gaps. |
| Business funnel | Report card in text. | Headline "We lose the most people at 'keeps using'." Five step cards with icons, status, the weakest number against its goal as a bar; the leak outlined. |
| Wellness map | Report card in text. | Headline "Only 9 of the map's 45 links are backed by published research so far." Bad states → building blocks → good states with counts, and a "how sure are we" bar: research / design sample / learned. |

Everything that was on these pages is still in Detail. Reports are unchanged apart from
the contrast fixes.

## 4. Checked

All AI brain pages and all reports at 1440 in light and dark, key pages at 402: no
horizontal scroll, no console errors. `npm run check` and `npm run build` pass.
