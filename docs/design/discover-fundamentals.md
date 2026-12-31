# Discover fundamentals: what well-designed browse pages do, and what it means for Aurelia

Study date: 31 December 2026. Written for the head of design and the team working on Aurelia's Discover tab (phone first, 402px wide, light theme, Mulish, white ground, espresso text, gold primary action).

The aim is to learn the fundamentals, not the look. Every fundamental below has four parts: the principle, the evidence, the source, and what it means for Aurelia as an instruction that can be checked in a screenshot.

## How to read the labels

- **Primary**: an official source from the company itself (guidelines, newsroom, help centre, a post written by its own designer) that was actually read for this study.
- **Secondary**: a third party describing the product, or a search-result summary of a page that was not read in full.
- **Observation, unverified**: a pattern of a shipped product described from general knowledge, with no document read for it in this study. These are few and are marked every time. Do not treat them as evidence.
- **Derived**: a number worked out for Aurelia from a sourced principle. The principle is sourced; the number is ours.

How the reading was done matters for trust. The Apple Human Interface Guidelines pages were downloaded as Apple's own documentation data and read as full text, so quotes from them are exact. Every other page was read through a fetch tool that returns a summary with quotes; those quotes were relayed by the tool and should be checked against the page before anything is published outside the team.

## Sources actually read

| # | Source | Label |
|---|---|---|
| A1 | Apple HIG, Layout — https://developer.apple.com/design/human-interface-guidelines/layout | Primary |
| A2 | Apple HIG, Typography — https://developer.apple.com/design/human-interface-guidelines/typography | Primary |
| A3 | Apple HIG, Color — https://developer.apple.com/design/human-interface-guidelines/color | Primary |
| A4 | Apple HIG, Materials — https://developer.apple.com/design/human-interface-guidelines/materials | Primary |
| A5 | Apple HIG, Accessibility — https://developer.apple.com/design/human-interface-guidelines/accessibility | Primary |
| A6 | Apple HIG, Motion — https://developer.apple.com/design/human-interface-guidelines/motion | Primary |
| A7 | Apple HIG, Branding — https://developer.apple.com/design/human-interface-guidelines/branding | Primary |
| A8 | Apple HIG, Buttons — https://developer.apple.com/design/human-interface-guidelines/buttons | Primary |
| A9 | Apple HIG, Scroll views — https://developer.apple.com/design/human-interface-guidelines/scroll-views | Primary |
| A10 | Apple HIG, Segmented controls — https://developer.apple.com/design/human-interface-guidelines/segmented-controls | Primary |
| A11 | Apple HIG, Collections — https://developer.apple.com/design/human-interface-guidelines/collections | Primary |
| A12 | Apple HIG, Writing — https://developer.apple.com/design/human-interface-guidelines/writing | Primary |
| A13 | Apple HIG, Designing for iOS — https://developer.apple.com/design/human-interface-guidelines/designing-for-ios | Primary |
| A14 | Apple HIG, Top Shelf (tvOS browse) — https://developer.apple.com/design/human-interface-guidelines/top-shelf | Primary |
| A15 | Apple WWDC25 session 356, "Get to know the new design system" (transcript) — https://developer.apple.com/videos/play/wwdc2025/356/ | Primary |
| A16 | Apple Newsroom, "Apple unveils all-new App Store" (June 2017) — https://www.apple.com/newsroom/2017/06/apple-unveils-all-new-app-store/ | Primary |
| A17 | Apple Developer, "Getting featured on the App Store" — https://developer.apple.com/app-store/getting-featured/ | Primary |
| H1 | Apple Developer, "Behind the Design: Headspace" — https://developer.apple.com/news/?id=fkfnhq8u | Primary (Apple's article, quoting Headspace's own product lead) |
| N1 | Netflix, "The Power of a Picture" (May 2016) — https://about.netflix.com/en/news/the-power-of-a-picture | Primary |
| N2 | Netflix Help Center, how recommendations work — https://help.netflix.com/en/node/100639 | Primary |
| S1 | Spotify Newsroom, new Home feeds (Aug 2022) — https://newsroom.spotify.com/2022-08-09/spotifys-new-home-feeds-make-discovering-your-new-favorites-easy/ | Primary |
| S2 | Spotify Newsroom, new Home with previews (Mar 2023) — https://newsroom.spotify.com/2023-03-08/new-home-page-scroll-clips-previews/ | Primary |
| S3 | Figma blog, "Creating coherence: how Spotify's design system goes beyond platforms", by Spotify's design systems manager — https://www.figma.com/blog/creating-coherence-how-spotifys-design-system-goes-beyond-platforms/ | Primary |
| B1 | Airbnb Newsroom, 2022 Summer Release (Categories) — https://news.airbnb.com/2022-summer-release/ | Primary |
| G1 | Android Developers, "Material Design 3 in Compose" — https://developer.android.com/develop/ui/compose/designsystems/material3 | Primary |
| W1 | W3C, Understanding WCAG 2.2 SC 2.5.8 Target Size — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | Primary |
| R1 | Refactoring UI, "Labels are a last resort" (authors' own preview) — https://www.refactoringui.com/previews/labels-are-a-last-resort | Primary |
| X1 | NN/g, "Designing Effective Carousels on Mobile" — https://www.nngroup.com/articles/mobile-carousels/ | Primary (their own research) |
| X2 | NN/g, "Cards: UI-Component Definition" — https://www.nngroup.com/articles/cards-component/ | Primary |
| X3 | NN/g, horizontal scrolling — https://www.nngroup.com/articles/horizontal-scrolling/ | Primary |
| X4 | NN/g, "Ensure High Contrast for Text Over Images" — https://www.nngroup.com/articles/text-over-images/ | Primary |
| X5 | NN/g, visual hierarchy — https://www.nngroup.com/articles/visual-hierarchy-ux-definition/ | Primary |
| C1 | Pratt Institute IXD, "Design Critique: Calm (iOS app)" (2018) — https://ixd.prattsi.org/2018/01/design-critique-calm-ios-app/ | Secondary |
| Z1 | Search-result summaries only (pages not read): press on Spotify's 2023 Home reaction; a 2019 InVision interview with Calm's head of product design; Fast Company on Headspace; summaries of Refactoring UI's hierarchy chapter; a third-party guide on Airbnb's card | Secondary |

---

## 1. Hierarchy and focal point

**Principle.** A screen has one thing the eye lands on first, and everything else is visibly less important.

**Evidence.**
- Apple: "Order content by relative importance", and place the most important items near the top and leading side, because people read top to bottom and leading to trailing (A1, primary).
- Apple, 2025: "Instead of relying on decoration, hierarchy should be expressed through layout and grouping" (A15, primary). This is the direct answer to "only changed radius and background": radius and background are decoration; position, size and grouping are hierarchy.
- NN/g: use no more than three sizes (small, medium, large); make the most important element the biggest; "limit how many elements are big to a maximum of 2"; no more than three contrast variations, because "if everything is contrasted, then nothing stands out" (X5, primary). They also give a test: blur the design and check that the intended focal point is still the one that stands out (their example used 5 to 10px of blur).
- Apple's App Store Today tab was launched as "a daily destination", "updated daily", built from "original stories and editorial" (A16, primary). The idea is one story at a time, not a shelf of equals. The exact card sizes of Today are not documented by Apple in anything read here.
- Headspace removed four category tabs and centred the app on one Today tab after user research: "There's still simplicity at the surface. But there's an incredible depth of content underneath" (Jeff Birkeland, H1, primary).
- Refactoring UI, as summarised by third parties: emphasise by de-emphasising the things that compete, before making the important thing louder (Z1, secondary).

**For Aurelia.**
- The first screen (402 x about 780 visible) holds exactly one large element: one editorial card or the hero film, not both. Everything else in that first screen is medium or small.
- Run the blur test on every screenshot: at about 8px blur the first thing visible must be that one card's image and title. If two things compete, one of them shrinks or moves down.

## 2. Typography

**Principle.** Few sizes, clear weight contrast, and a readable minimum; hierarchy comes from size, weight and colour working together, not from many sizes.

**Evidence.**
- Apple's iOS text styles at the default size: Large Title 34/41, Title 1 28/34, Title 2 22/28, Title 3 20/25, Headline 17/22 semibold, Body 17/22, Callout 16/21, Subhead 15/20, Footnote 13/18, Caption 1 12/16, Caption 2 11/13 (A2, primary). Default text size on iPhone is 17pt and the minimum is 11pt.
- Apple: "In general, avoid light font weights"; prefer Regular, Medium, Semibold or Bold. "Minimize the number of typefaces you use." "Adjust font weight, size, and color as needed to emphasize important information" (A2, primary).
- Apple: a custom brand font works well for headlines while keeping small text highly legible; a custom font must still support larger text sizes and bold text (A7, A2, primary).
- Apple, 2025: type is "now bolder and left-aligned to improve readability in key moments" (A15, primary; the examples given were alerts and onboarding).
- Material 3: five roles (display, headline, title, body, label), three sizes each; for example title large 22/28, title medium 16/24 medium weight, body large 16/24, body medium 14/20, label large 14/20 medium, label small 11/16. Google adds that a product "will likely not need all 15" and shows a reduced set of five (G1, primary). M3 names two ways to add emphasis: colour pairs and font weight.
- NN/g typical ranges: body 14 to 16px, subheaders 18 to 22px, headers up to 32px (X5, primary).
- Refactoring UI: do not print "label: value"; fold the label into the value ("3 bedrooms", "12 left in stock") and treat any label that remains as supporting text (R1, primary).
- Line length: Apple says the system provides guides that "restrict the width of text for optimal readability" (A1, primary) but gives no number on that page. No sourced number was found.

**For Aurelia.**
- On Discover use at most four text styles in total: page title, section header, card title, meta. Inside one card use two sizes and two weights (title semibold, meta regular). No Light weight anywhere on this page, and nothing under 12px (Apple's floor is 11pt; Aurelia's own rule is 12).
- Left-align everything. No centred titles on cards or sections.
- Write meta as merged phrases, not labels: "8 min · Sleep", "by Maya", never "Duration: 8 min" or "Category: Sleep".
- A summary under a card title is at most two lines; a card title is at most two lines. If the copy does not fit, the copy is cut, not the size.

## 3. Spacing rhythm and alignment

**Principle.** One left edge, a small set of spacing steps, and more space between groups than inside them.

**Evidence.**
- Apple: "Align elements to make them easier to scan"; people assume aligned items are related and indented items are subordinate. "Group related items" using negative space, container shapes or separators (A1, primary).
- Apple on grids (written for tvOS but stated as a general reason): "Use consistent spacing. When content isn't consistently spaced, it no longer looks like a grid and it's harder for people to scan." For titled rows, add extra vertical space above the title so rows do not crowd (A1, primary).
- NN/g: place a heading closer to its own content than to the unrelated content above it; give important elements more surrounding space; use containers sparingly because they add clutter (X5, primary).
- Apple: about 12pt of padding around controls that have a visible background, about 24pt around ones that do not (A5, primary).
- Apple, 2025: nested shapes should share a centre; a concentric inner radius equals the parent's radius minus the padding. Corners that look "pinched or flared" break balance (A15, primary).
- Numbers for iPhone page margins: none were found in the pages read. Apple gives numbers only for tvOS (60pt top and bottom, 80pt sides).

**For Aurelia.**
- Every section header, the first card of every row, and every full-width card starts at the same 20px left edge (Aurelia's existing gutter). Horizontal rows run off the right edge; nothing else breaks the left line.
- Use three vertical gaps only (derived): small inside a card (4 to 8), medium between a header and its row (12), large between sections (32 to 40). The gap above a header is at least twice the gap below it.
- Nested radius check: a cover inside a padded card has radius = card radius − padding (for example a 24 card with 8 padding gives a 16 cover). A cover that fills the card to the edge takes the card's radius.

## 4. Card anatomy

**Principle.** A card is one short summary of one thing, with one tap target, and its fields sit in the same place on every card of the same kind.

**Evidence.**
- NN/g: a card is "a container for a few short, related pieces of information"; make the whole card clickable. Cards suit browsing and mixed content; they are worse than lists for scanning and comparing, take more space, and "deemphasize the ranking of content". For similar items "consider using a standard vertical list" (X2, primary).
- Apple: collections are "ideal for showing image-based content"; "use the standard row or grid layout whenever possible" and avoid a custom layout that "draws undue attention to itself"; for text, prefer a list (A11, primary).
- Apple's Top Shelf templates for media: full-screen artwork with a short title, an optional brief subtitle, and two buttons, a primary one to play and a "More Info" one (A14, primary). Row images come in fixed ratios (a 2:3 poster is one of the documented options).
- Apple: "Keep the number of prominent buttons to one or two per view"; use style, not size, to mark the preferred choice (A8, primary).
- Airbnb's card ratio (about 20:19, near square) appears only in a third-party guide and could not be verified (Z1, secondary).

**For Aurelia.**
- One image ratio per card type, and at most two card types plus the creator item on the whole page. For example: a large editorial card (4:5 or 1:1), a compact row card (1:1 cover with text below), a list row (small square cover, text to the right). Do not mix ratios inside a row.
- Text sits below the image on compact cards. Only the one editorial card may carry text on the photo (see section 7).
- The whole card opens the session. Play may sit on the card as one small control. Recreate does not appear as a second button on every card: it lives on the session's detail, or as a quiet text action on the editorial card only. A screenshot must never show two filled buttons per card.
- For the long tail of the 26 sessions (the "all sessions in a category" view) use a list, not cards.

## 5. Density and air

**Principle.** Show fewer things at a time and let scrolling and tapping reveal the rest.

**Evidence.**
- Apple: "An interface with too much content and too many choices makes it harder to find information quickly"; use progressive disclosure, or "scrollable sections to showcase additional content, which is particularly useful for media-focused apps" (A1, primary). On iPhone, limit onscreen controls and keep secondary details "discoverable with minimal interaction" (A13, primary).
- NN/g: cards mean fewer items per screen and more load on memory, so do not card everything (X2). In a carousel, people should reach the last item in "3–4 steps"; with many items use a list (X1, primary).
- Headspace cut the visible structure to one Today tab with "one-tap access" to a few sessions (H1, primary).
- Netflix measured that people give a title about 1.8 seconds and that artwork took over 82% of their focus while browsing (N1, primary). A browse page is read in glances, not studied.

**For Aurelia.**
- With 26 sessions, the page needs four or five sections, not ten. Each section shows 3 to 8 items. A person should reach the end of any row in at most four swipes.
- One screen height shows at most: one section header, one row or one large card, and the start of the next section. If a screenshot shows three section headers at once, the page is too dense.
- Twenty-six sessions cannot fill many rows without repeats. A session appears once on the page (the editorial pick may repeat in its category view, nowhere else).

## 6. Colour and restraint

**Principle.** The content carries the colour; the interface stays neutral; the brand colour appears only where it means "do this".

**Evidence.**
- Apple: "Apply your app's accent color judiciously. Using your brand color too broadly can overwhelm your interface and dilute its impact." Use it "for primary actions or status indicators". "Ensure branding always defers to content." "Resist the temptation to display your logo throughout your app" (A7, primary).
- Apple: "Avoid using the same color to mean different things"; if a colour marks interactive things, do not use it on text that is not interactive (A3, primary). If the content is colourful, prefer monochrome controls; "refrain from adding color to the background of multiple controls" (A3, primary).
- NN/g: in simple designs limit colour to two primary and two secondary colours (X5, primary).
- Spotify's own account of its system is about a small set of non-negotiables: "By defining what's non-negotiable in your design, you not only elevate its consistency but also spark the creativity within your team" (Juli Sombat, S3, primary). The claim that Spotify derives page backgrounds from artwork comes from a third party (Z1, secondary).

**For Aurelia.**
- Gold gradient appears at most once per screen height, on the primary action only. It is never used for chips, tags, borders, icons or section decoration.
- The page chrome is two neutrals (white or off-white ground, espresso text) plus one muted text colour. All other colour on the page comes from cover photos and portraits.
- No tinted section backgrounds as a way to tell sections apart. Sections are separated by space and by a header.

## 7. Depth, elevation and materials

**Principle.** Depth separates the controls from the content; it is not a way to decorate the content.

**Evidence.**
- Apple: materials separate foreground controls from background content. "Don't use Liquid Glass in the content layer"; "use Liquid Glass effects sparingly"; limit them to "the most important functional elements" (A4, primary).
- Apple: for controls over photos or video, if the content is bright, add a dark dimming layer of 35% opacity (A4, primary).
- Material 3: elevation is shown "mainly using tonal color overlays" rather than shadows alone (G1, primary).
- NN/g: a border and a slight shadow signal that a card can be tapped; containers should be used sparingly (X2, X5, primary).

**For Aurelia.**
- A card uses one separation device, not three: either the photo's own edge on the ground, or a soft tone, or a light shadow. Never border + shadow + tinted fill together.
- Blur and translucency are allowed only on things that float over content (the tab bar, a control on the hero film). No glass cards in the scrolling content.
- A control placed on a bright photo sits on a dark layer of about 35% so it stays visible.

## 8. Imagery and art direction

**Principle.** The picture does most of the persuading, so it is chosen and cropped on purpose: one clear subject, readable at a glance, different from its neighbours.

**Evidence.**
- Netflix: artwork was "over 82%" of focus while browsing; about 1.8 seconds per title. Faces with "complex emotions outperform stoic or benign expressions". An image's chance of winning "dramatically dropped when it contained more than 3 people". Recognisable characters do better. Regional differences exist (N1, primary).
- Apple: on tvOS, "deliver beautiful, edge-to-edge artwork"; in Top Shelf, feature what is new and avoid "advertisements or prices" (A13/A14, primary). When artwork meets a different shape, "don't change the aspect ratio of the artwork; instead, scale it so that it fills" (A1, primary).
- Apple's editors, when choosing what to feature, look at UI design with "beautiful visuals" and at the product page's screenshots and previews (A17, primary).
- Calm's home is one nature image with very little on it, per a third-party critique and a search summary of a 2019 interview (C1, Z1, secondary).

**For Aurelia.**
- Each cover has one subject: one face, one object, or one calm scene. No collages, no more than three people.
- Two covers side by side must differ clearly in subject or dominant tone. A row of six similar misty landscapes fails.
- Give each of the five categories a recognisable art direction (for example Sleep is night and low light, Energy is daylight and movement). The category is then readable from the picture before the label.
- Covers are cropped to the card's ratio by scaling to fill; a face is never cut at the eyes. The gradient under every cover stays as the floor for offline use.

## 9. Text on photos

**Principle.** Text on a photo must pass contrast on the worst photo it will ever sit on, or it moves off the photo.

**Evidence.**
- Apple's contrast table: 4.5:1 for text up to 17pt, 3:1 for 18pt and up, 3:1 for bold text (A5, primary).
- NN/g: 4.5:1 for text over images, 3:1 for large text; design for the "worst-case" image; use a dark gradient ("floor fade") at the lower part of the photo, a blur, or a semi-opaque box. In their REI example a 30% box failed and 50% reached 3:1. Place text near the edge so the effect covers less of the picture (X4, primary).

**For Aurelia.**
- Only the editorial card and the hero film carry text on imagery. That text sits in the bottom third over a bottom-up dark gradient, in white, semibold, 20px or larger.
- Check the lightest cover in the catalogue against that gradient. If it fails 4.5:1 (3:1 for 24px bold), strengthen the gradient for all, not for one.
- No text on photos in compact cards and rows.

## 10. Motion

**Principle.** Something moves only to answer a touch or to show where something went; it is short, and it can be turned off.

**Evidence.**
- Apple: "Add motion purposefully... Don't add motion for the sake of adding motion." "Aim for brevity and precision in feedback animations." "Generally avoid adding motion to UI interactions that occur frequently." "Let people cancel motion." "Make motion optional" (A6, primary).
- Apple under Reduce Motion: reduce automatic and repetitive animation, tighten springs, replace movement with fades, avoid animating into and out of blurs (A5, primary).
- NN/g: a carousel that advances by itself is easy to miss on a phone; by the time it changes, the person has scrolled past (X1, primary).
- Spotify's 2023 Home added audio and visual previews that play in the feed (S2, primary). Press and user reaction was mixed, and coverage says familiar rows were lost to "a few gigantic cards" (Z1, secondary). A lesson, held loosely: moving previews everywhere cost Spotify the scannable page.
- Durations: Apple states none in the pages read. No sourced figure is given here.

**For Aurelia.**
- At rest, at most one thing on the screen moves: the hero film, muted, and only while it is in view. Nothing else loops, pulses or slides in by itself.
- No auto-advancing carousels.
- A pressed card responds at once (a small scale or tone change) and the response never blocks the next tap. With reduce-motion on, the film shows its poster frame and transitions are fades.

## 11. People and creators

**Principle.** People are shown as people (a face and a name) and are visually different from content, so the eye can tell "who" from "what" by shape alone.

**Evidence.**
- Netflix: faces draw attention and expressive faces do better (N1, primary).
- Headspace: warmth and approachability are deliberate: "An app that feels warm, friendly, and easy to use can provide approachable support for tough issues" (Birkeland, H1, primary).
- Apple: aligned and similarly shaped items are read as related (A1, primary); use familiar components so "people can focus on the unique content" (A7, primary).
- Refactoring UI: fold labels into values and keep supporting text quiet (R1, primary).
- Observation, unverified: music and travel products commonly show people as circles and content as squares or rounded rectangles. No primary document for this was read.
- No primary source on follow buttons or creator rows was found.

**For Aurelia (Trusted Creators stays on the page).**
- Creators are the only circles on Discover; sessions are never circles. All eight sit in one row with the next face cut off at the right edge, so the row reads as one group and signals scroll.
- Each creator shows a portrait, a name, and one short line of why they are trusted in plain words ("Sleep coach", "Breathwork teacher"). No counts, no ranks, no badges stacked on the portrait.
- Portraits share one treatment: same crop (head and shoulders), eyes in the upper half, similar light. Eight differently cropped photos read as a stock grid.
- On session cards the author is one quiet line: a 20 to 24px portrait and the name. It never competes with the session title.
- If there is a Follow action, it lives on the creator's own page, not eight times in the row (Apple: one or two prominent buttons per view).

## 12. Sectioning and naming of rows

**Principle.** A row exists because it makes a promise in words a person would say, the best item is first, and the header is quieter than the content it introduces.

**Evidence.**
- Netflix: rows are chosen and ordered per person; "The most recommended titles go to the top", and within a row the strongest are on the left (N2, primary).
- NN/g: the first item of a row sets the expectation for the rest; people skip a row whose first item is not relevant; items in a row should be closely related (X1, primary).
- Apple's Today: "original stories and editorial", "in-depth features and interviews", "hand-picked collections" (A16, primary). The voice is an editor's, not a database's.
- Headspace's library uses plain, specific labels such as "Unlocking Creativity" and "Mindful Eating" (H1, primary).
- Apple on writing: decide the voice, "check each word to be sure it needs to be there", put the most important information first (A12, primary).
- Apple, 2025: express hierarchy with layout and grouping, not decoration (A15, primary).

**For Aurelia.**
- Each section header is a short phrase with a point of view, three to five words, sentence case: "For the end of a long day", "Ten minutes or less", "People we trust". Not "Popular", "Featured", "Recommended", or the bare category name repeated.
- A header is never larger or heavier than the editorial card's title, has no icon, no pill, no coloured bar, and at most one quiet "See all" on its right.
- The first item in every row is the strongest one, chosen by a person. Rows hold closely related sessions; a row of leftovers is removed.
- Personal stories are an editorial format (a person's words and face, one at a time), not another row of the same card.

## 13. Navigation aids: filters, chips, segmented controls

**Principle.** A filter is justified only when there is enough behind it to filter; otherwise it is clutter that also promises more than the page holds.

**Evidence.**
- Apple: a segmented control is for "closely related choices that affect an object, state, or view"; "no more than about five segments on iPhone"; use text or images in it, not a mix; keep segments equal in size (A10, primary).
- Spotify split Home into a small number of feeds so people can "easily scroll through the type of content they're looking for at that moment" (S1, primary), with a very large catalogue behind each.
- Airbnb opened with "55 categories that organize homes based on their style, location, or proximity to an activity", over "millions" of homes (B1, primary). The scrolling category bar itself is not described in the text read.
- Headspace went the other way and removed category tabs from the surface (H1, primary).
- NN/g: horizontal scrolling hides content; do not put essential things only behind it; show how much remains (X3, primary).

**For Aurelia.**
- Five categories over 26 sessions is about five sessions each. That supports one control, not two: either one row of five category entries, or one segmented filter with at most five options. Never a chip bar plus category rows plus a segmented control.
- If a filter is shown, all five options are visible at 402px without scrolling, in text only, equal in weight. A selected filter changes the content below at once and never leaves an empty result.
- No search bar, sort menu or "filters" button on a catalogue of 26.

## 14. Signalling scroll

**Principle.** A row that scrolls sideways shows a cut-off item at the edge; dots and arrows are weak signals.

**Evidence.**
- Apple: "displaying partial content at the edge of a view indicates that there's more content in that direction". Horizontal inside vertical scrolling is fine; never nest two scroll views of the same direction (A9, primary).
- NN/g: half images and cut words are a strong cue; dots are weak and often not noticed; arrows on busy images are missed; support swipe; leave a gutter at the screen edge so a swipe does not trigger the system's back gesture (X1, primary).
- Apple (tvOS grids): keep partially hidden content looking deliberate and consistent (A1, primary).

**For Aurelia.**
- Every horizontal row shows between a quarter and a half of the next card at the right edge at 402px. Derived example: cards of 150px with 12px gaps from a 20px left edge show two full cards and about a third of the third.
- No page dots as the only cue. Rows start at the 20px gutter, so the first card is never flush with the screen edge.

## 15. Accessibility that shapes the visuals

**Principle.** Contrast, target size and text scaling are layout inputs, decided before the visual design, not checks at the end.

**Evidence.**
- Apple: controls 44x44pt by default on iPhone, 28x28 at the very least; a button needs a hit region of at least 44x44pt; spacing between controls matters as much as size (A5, A8, primary).
- W3C: WCAG 2.2 AA asks for targets of at least 24 by 24 CSS pixels; the enhanced level uses 44 by 44 (W1, primary).
- Apple: 4.5:1 for text up to 17pt, 3:1 for 18pt and larger or bold; do not rely on colour alone (A5, primary).
- Apple: let people enlarge text "by at least 200 percent"; when text grows, side-by-side items may need to stack and rows grow taller; not every element needs to grow equally (A5, A1, A2, primary).

**For Aurelia.**
- Every tappable thing on Discover (card, Play, See all, a creator, a filter option) has a hit area of at least 44 x 44px, with at least 8px between neighbours.
- Muted meta text on white must reach 4.5:1. (Design 8's secondary text colour is already recorded as under AA; do not make it smaller or lighter on this page.)
- Test the page at 200% text: titles wrap to more lines, cards grow taller, nothing is cut with an ellipsis after one word.
- State is never shown by colour alone: a selected filter also changes weight or shape.

---

## What makes a browse page look templated or "AI-made"

These are the failure patterns the sources warn against, collected. Each is the opposite of a fundamental above.

1. **Everything is a card of the same size.** No focal point; ranking is lost (X2, X5).
2. **Restyle instead of redesign.** Changing radius, background tint and shadow while layout and grouping stay the same. Apple's wording: hierarchy comes from "layout and grouping", not "decoration" (A15).
3. **Brand colour everywhere.** Gold on chips, icons, borders, headers and buttons, so it no longer means "act here" (A7, A3).
4. **Decorated section headers.** Icons, pills, gradient bars and emoji on headers, louder than the content (A15, X5).
5. **Generic row names.** "Popular", "Trending", "For you", "Featured" on a catalogue of 26 with no real data behind them (A12, A16).
6. **Too many controls for the content.** Search, chips, segmented control and sort on a small catalogue (A10, A13).
7. **Many buttons per card.** Two filled actions on every card, repeated twenty times per page (A8).
8. **Text on every photo.** White titles over unpredictable images, failing on light ones (X4, A5).
9. **Interchangeable stock imagery.** Similar soft landscapes side by side, nothing to tell sessions apart (N1).
10. **Motion for its own sake.** Auto-advancing carousels, entrance animations on every scroll, shimmer and pulse (A6, X1).
11. **Glass, shadow and border together.** Depth used as ornament in the content layer (A4).
12. **Invented numbers and badges.** Counts, ratings and "Top 1%" marks that no data supports. This is an Aurelia rule already (design 24 hides sample figures), and it matches Apple's "branding defers to content".
13. **Centred everything.** Centred titles and centred cards, with no shared left edge (A1, A15).
14. **Carousels with dots and no peek.** The row looks like a static block (X1, A9).
15. **Three variants that are the same page.** Variants that differ only in tokens are one design. A real variant changes what is biggest, what is first, or how many things are on a screen.

---

## (a) Twelve rules for Aurelia's Discover

Each can be checked in one screenshot at 402px.

1. **One focal element.** The first screen has exactly one large element (one editorial card or the hero film), and it wins the blur test.
2. **Four text styles on the page, two in a card.** Title semibold, meta regular; no Light; nothing under 12px; all left-aligned.
3. **One left edge.** Every header and every first card starts at 20px; the gap above a header is at least twice the gap below it.
4. **Quiet headers, loud content.** Headers are plain text, three to five words with a point of view, no icon or pill, never larger than the editorial title.
5. **Every sideways row peeks.** A quarter to a half of the next card shows at the right edge; no dots-only rows; no row longer than four swipes.
6. **Photos carry the colour.** Chrome is white, espresso and one muted tone; gold appears at most once per screen, on the primary action only.
7. **Text on a photo only where it is safe.** Only the editorial card and the film, bottom third, over a gradient, passing 4.5:1 on the lightest cover.
8. **One card, one tap, at most one button.** The whole card opens the session; Play may show; Recreate is not a second button on every card; all targets 44px.
9. **Art-directed covers.** One subject per cover, at most three people, neighbours clearly different, one ratio per card type, at most two card types.
10. **Creators are the only circles.** Eight faces in one peeking row, same crop, name plus one plain line, no counts or badges, no Follow button repeated in the row.
11. **One filter at most.** Five text options visible without scrolling, or none; never chips plus category rows plus a segmented control; no search on 26 sessions.
12. **Flat and still.** One separation device per card, no glass in content, nested radii equal parent minus padding; at rest only the hero film may move.

## (b) Ten yes/no questions for a Discover screenshot

A "no" to any of them sends the design back.

1. Blur the screenshot: is there exactly one thing that stands out first, and is it the thing we intend?
2. Can I count four or fewer text styles on the screen, with no light weight and nothing under 12px?
3. Does every header and first card share one left edge?
4. Is every section header quieter than the content under it, and would a person actually say its words?
5. Does every sideways row show a cut-off card at the right edge?
6. Is gold used once or not at all on this screen, and only on an action?
7. Is all text on photos readable on the lightest photo, and is all other text off the photos?
8. Does each card show at most one button, and is every tap target at least 44px?
9. Can I tell two neighbouring covers apart at a glance, and tell a creator from a session by shape alone?
10. If I removed every shadow, tint and radius, would the page still have a clear order of importance? (If yes, the hierarchy is real; if no, it was decoration.)

## (c) What could not be verified

**Pages that did not load, and are not cited as read**
- Netflix Tech Blog, "Artwork Personalization at Netflix", "Selecting the best artwork for videos through A/B testing" and "Learning a Personalized Homepage": HTTP 403 each time. Netflix's row structure is therefore sourced only from its help centre and its 2016 newsroom post.
- Spotify Design (spotify.design): every article address redirected to a page that returned 404. Spotify's Medium article on its desktop redesign: 403. Nothing from Spotify's own design blog or the Encore writings was read; Encore is represented only by the Figma blog post written by Spotify's design systems manager, which does not discuss cards, shelves, colour or type decisions.
- Material 3 site (m3.material.io): returned only a page title. The type scale, emphasis and elevation points come from Google's Android Developers page instead. M3's spacing and layout pages were not read, so no M3 spacing numbers are given.
- Airbnb Design (airbnb.design, "Building a Visual Language"): HTTP 503. Airbnb's design language principles are not cited.
- Refactoring UI's Medium article "7 Practical Tips": 403. Only the authors' "Labels are a last resort" preview was read; "emphasise by de-emphasising" is from third-party summaries.
- InVision's interview with Calm's head of product design: the address now redirects elsewhere. Only a search summary was seen.
- Apple's App Store promotional artwork guidelines: the page needs JavaScript and returned no content.

**Claims that rest on secondary sources**
- Calm's home screen and browse (a 2018 student critique and search summaries). No primary Calm source was found.
- The reaction to Spotify's 2023 Home and the description of it as large cards replacing rows (press, via search summaries).
- Airbnb's listing card ratio (about 20:19) and the always-visible heart (a third-party guide). Treat as unverified.
- Headspace's illustration principles. Apple's article supports the warm tone and the Today simplification only.

**Things asked for that no source read here states**
- Apple Music "Listen Now" and "Browse", Apple Fitness+ and the Apple TV app: no Apple document describing their layouts was found. The closest primary material is the HIG's Top Shelf and tvOS layout guidance, used above. Nothing in this study describes those apps' screens as fact.
- The exact card sizes, ratios and margins of the App Store Today tab.
- iPhone page margins and gutters as numbers (the HIG Layout page gives numbers only for tvOS).
- Motion durations (Apple gives none in the pages read).
- A line-length number.
- Any primary source on creator rows, avatars or follow patterns. Section 11's instructions are derived from general principles and are marked as such.

**Method limits**
- Except for the Apple HIG pages, quotes were relayed by a fetch tool that summarises pages. They are believed accurate but were not checked word for word against the live pages.
- The WWDC25 session is about Apple's 2025 design system (Liquid Glass). Its fundamentals transfer; its materials do not apply to a web app and are not recommended here.
- Numbers marked "derived" (card widths, the three gap sizes, the 20 to 24px author portrait) are proposals that follow from a sourced principle. They are not sourced figures.
