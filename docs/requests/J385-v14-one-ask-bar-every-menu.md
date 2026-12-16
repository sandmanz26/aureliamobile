# J385 · v14: one ask bar on every menu

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner) |
| **Kind** | Code (consumer, staging only, design v14) |
| **Journal** | J385 in `docs/WORK-JOURNAL.md` |
| **Update** | U289 (`eaa6fe8`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U289-eaa6fe8.patch` |

## Original request

The business owner: “Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus.” The reference is the v12.4 composer docked at the bottom above the tab bar ("Tell Aurelia what you need" with a gold mic). The product owner explicitly asked for this mobile change, in v14 only.

## Interpretation and assumptions

- One shared bar with one look on Create, Discover, Progress and Me; only the words change with the menu: Create "Tell Aurelia what you need", Discover "Find something for tonight", Progress "Ask about your progress", Me "Ask Aurelia anything".
- On Create it appears only once the hero composer has scrolled above the screen (the v12.4 behaviour); on the other menus it is always there.
- Tapping it opens `/chat?state=empty&from=<menu>` (the `chatParams` mechanism); the chat's field carries the same words with the caret in it. The mic opens the chat listening.
- One ask pattern: v14 Progress's ask field in the page is removed. Create's hero composer stays (it is the page's main action). Discover's search stays (it filters the catalogue, a different job).
- Assumed: the bar belongs to the four menus only, not to screens inside them (a session, Settings, Recent) and never to the chat itself.

## What was done

- `src/v14/askDock.ts` (pure, tested): the menu contexts, `askDockFor(pathname)`, `askDockUrl`, `askPlaceholderFor(from)` and the visibility rule `askDockVisible`.
- `src/v14/AskDockV14.tsx`: the bar, rendered once by `AppLayout` above the tab bar when v14 is on and the tab bar shows. It is sticky in the page's flow, so the space it needs is always at the end of the page and no row can sit under it; it respects the safe-area inset and moves above the floating player. It hides while a field has focus or the visual viewport shrinks (keyboard), while any dialog, `aria-modal` sheet or Create's feeling bar is open, and when Data sources was opened from a chat.
- Styles `.u-ask-dock*` in `src/styles/motion.css`: a white glass pill, espresso-grey words, the gold gradient mic. Desktop: 24 px above the bottom of the content column, 560 px wide, and the page makes room for it.
- `ChatComposer` takes `askedAs` (placeholder and focus); `ChatPage` passes it on `state=empty` from a menu. `ProgressHomeV14` no longer has its own ask field. `HomePage` marks the hero composer as the anchor (v13 and up; only v14 reads it).
- Previews: five new before/after pairs in the v14 "What changes" dialog and an "One ask bar on every menu" panel in Admin → Changelog → v14; `progress.webp` recaptured.
- Design reasoning: `docs/research/v13-design-notes.md` section 34.

## Files and pages touched

`src/v14/askDock.ts`, `askDock.test.ts`, `AskDockV14.tsx`, `ProgressHomeV14.tsx`; `src/v13/ProgressV13.tsx`; `src/layouts/AppLayout.tsx`; `src/pages/HomePage.tsx`, `ChatPage.tsx`; `src/components/chat/ChatComposer.tsx`; `src/styles/motion.css`; `src/versions/versions.ts`; `src/admin/pages/V14BeforeAfterPage.tsx`, `ChangelogPage.tsx`; `public/versions/v14/*.webp`.

## Staging location

Design picker → v14, signed in: Create (scroll down), Discover, Progress, Me. Admin → Changelog → v14. v1 to v13 unchanged; not on production.

## Goal, baseline and "done when"

Goal: activation and retention in the product goals tree (`activation`, `d7`): asking is the way into a chapter, so it must be one tap from every menu. Baseline: on v14 the ask was reachable from the top of Create and the middle of Progress only. Done when every menu has the same bar, it never covers content, and it steps aside for the keyboard and sheets (checked at 402 and 1280). No measurement with real people; click insights will show taps on `[data-ask-dock]` per menu.

## Results and numbers

None measured. The bar adds 60 px at the end of each page; nothing else moves.

## Verification

Typecheck, lint, the v14, v13 and versions tests and the full suite; build. Driven in a browser at 402×874 and 1280: each menu with the bar, Create before and after scrolling, the end of every page (the last row clear of the bar), the chat opened from Progress with "Ask about your progress" in the field.

## Commits

`eaa6fe8` (the change; its message says U288 / J384, the ids it was built under before a parallel session took them, so this request is U289 / J385); the merge with the playground build mode (U288) kept its `data-pg` markers and gave the bar its own; the records commit follows.

## Open questions and follow-ups

None waiting on a decision.

## Related research, reports and patches

`docs/research/v13-design-notes.md` section 34; `docs/update-log/patches/U289-eaa6fe8.patch`; CHANGE-LOG 2026-12-16 entry for U289.
