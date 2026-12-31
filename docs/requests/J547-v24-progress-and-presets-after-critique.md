# J547 · Design v24: Progress and presets after the critique

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J547 in `docs/WORK-JOURNAL.md` |
| **Update** | U421 (`832d670`) in `docs/UPDATE-LOG.md` |

## Original request

The request of J546 (spacing and type switcher after a new scan; Progress as a list of chats with chapter information and tools near the title). This entry is the second pass, after the critique.

## Interpretation and assumptions

- The critic's must-fix findings were taken as the work list; nothing was asked back.
- Presets were reduced from four to three per control, because the critic found the four barely differed.
- Picking a plan on Progress shows it without making it the person's plan: the lead's decision on a weak point the builder had named.

## What was done

**Design v24: Progress and the spacing and type presets, after an independent critique.** The same request as J546; the first cut was pushed before the critic’s report arrived, although the lead had said the critique would come first. The critic (an agent that built neither) found that Progress still hid the chat list below the fold, that a chat card and an opened chat said nothing about their plan, that “All” was ambiguous, and that the presets barely differed, left card insides alone, damaged Create and rested on a scan that had measured the wrong page. **Progress now:** with three plans three whole chat cards are on the first screen (none before); every card says its plan and where it stands (“Sleep better · chapter 4 next”, “not started”, “No plan yet”) and names its session when one was built in that chat; an opened chat carries one line under its header that leads back to its plan; the summary says “The plan you are on · …” or “… · not the plan you are on”; picking a plan only shows it, and playing its chapter makes it the person’s plan (said on the page); one empty state for a new person; the Chats page uses the same chat row and the same “New chat”; the only gold on the page is Play. **Presets now:** three options each in place of four. Spacing: Now, Tidy (recommended: 24 above every title, 16 under it, 32 above a section, 12 under its heading, 16 between blocks and inside cards, 24 at the foot), Dense. Typography: Now, Tidy (recommended: title 20, section heading 16, body 14, secondary 12), Large. Card insides are tidied on Sessions, Me and Settings; Sessions’ clipped titles are fixed on every setting; the Create greeting no longer wraps; the chapter screen and the inside of the chat are exempt. The scan is redone on one build.

## Files and pages

See the U421 row. Pages: Progress, Chats, the chat, and every consumer screen on a phone for the presets.

## Where to see it on staging

Version 24. Progress: the page. Presets: "Look · spacing & type" in the top bar.

## Goal, baseline, done when

- **Goal:** close the critic's must-fix list.
- **Baseline:** the critic's report on the first cut (J546).
- **Done when:** each finding is fixed or named as remaining, measured in the built app.

## Results

Progress, three plans and ten chats, 402 x 874:

| | First cut | Now |
| --- | --- | --- |
| Whole chat cards on the first screen | 0 | 3 |
| What a chat card says | first words, time | first words, time, its plan and where it stands, its session if built |
| An opened chat | nothing about its plan | one line under the header, back to its plan |
| Picking a plan | made it the person's plan | only shows it |
| Gold on the first screen | Play, the line, a help icon | Play |

Title rule under Tidy spacing (above / below the title): Discover 46/57 → 24/29, Progress 52/26 → 24/20, Me 52/30 → 24/16, Sessions 48/38 → 24/16, Settings 52/38 → 24/16, Your journey and Data sources 52/46 → 24/16, Chats 52/14 → 24/16. Page heights: Create 1295 → 1219, Discover 2467 → 2297, Me 1109 → 1031.

Remaining, said plainly: Progress is 4px off the title rule; the count of different gaps per screen fell on only two of six screens (the odd values left are listed in the scan); on Create content still passes under the docked Play; under Large the Create field's placeholder is cut; Tidy type puts body text at 14 and secondary at 12, small for long reading; the line's dot on Progress still pulses; the session name on a card was seen with seeded data only, not built through the real chat in a browser; the app's floating ask is still gold.

## Verification

Builders: typecheck and lint clean; the built app driven as their reports say. Lead: typecheck, lint and 196 tests on the combined tree; nine pictures looked at (Progress with three plans on two screens, one plan picked, an opened chat, the new person; Progress, Create and Sessions under Tidy, Sessions before). **Not checked:** the combined tree in a browser by the lead (each agent built with the other's work in progress); the second pass has not been through the critic again; the Look panel with the new ids in a browser; Dense on Me, Sessions and Progress; a risk day, the night question, a chapter left half-way; desktop below the first screen; 320 and 375px; a real phone; large text; the full test suite; CI.

## Commits

`832d670` (code), then the records commit.

## Open questions

- Tidy or Dense for spacing, Tidy or Large for type, or the app as it is?
- Is 14 for body text acceptable, given the earlier request for text "a little smaller"?

## Related documents

`docs/requests/J546-v24-progress-chats-list-spacing-type-presets.md`, `docs/design/v24-spacing-scan.md`, `docs/design/discover-fundamentals.md`.
