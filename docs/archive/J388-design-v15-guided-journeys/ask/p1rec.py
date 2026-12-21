import json
quote = "“Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus.”"
req = """# J384 · v14: one ask bar on every menu

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner) |
| **Kind** | Code (consumer, staging only, design v14) |
| **Journal** | J384 in `docs/WORK-JOURNAL.md` |
| **Update** | U288 (`{SHA}`) in `docs/UPDATE-LOG.md`, patch `{PATCH}` |

## Original request

The business owner: """ + quote + """ The reference is the v12.4 composer docked at the bottom above the tab bar ("Tell Aurelia what you need" with a gold mic). The product owner explicitly asked for this mobile change, in v14 only.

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

`{SHA}` (the change); the records commit follows it.

## Open questions and follow-ups

None waiting on a decision.

## Related research, reports and patches

`docs/research/v13-design-notes.md` section 34; `{PATCH}`; CHANGE-LOG 2026-12-16 entry for U288.
"""
c = dict(J='J384', U='U288', date='2026-12-16', datelong='16 Dec 2026',
  file='J384-v14-one-ask-bar-every-menu.md', title='v14: one ask bar on every menu', by='The business owner (via the product owner)',
  jtext='The business owner: ' + quote + ' v14 only: one shared ask bar docked above the tab bar on Create (after the hero composer scrolls away), Discover, Progress and Me, words per menu, opens the chat with `from=<menu>`; Progress’s in-page ask removed. Staging only.',
  utext='v14: one ask bar on every menu (J384; A113), staging only. **Ask:** ' + quote + ' **Before → after:** the ask at the top of Create and mid-Progress only → one docked bar on all four menus (Create after scrolling), the chat field carrying its words. **Files:** `src/v14/askDock.ts`, `AskDockV14.tsx`, `ProgressHomeV14.tsx`, `src/layouts/AppLayout.tsx`, `src/components/chat/ChatComposer.tsx`, `src/styles/motion.css`, `src/versions/versions.ts`. **Revert:** `git revert --no-commit {sha}`.',
  ask='The business owner: ' + quote,
  done='`AskDockV14` (one component, sticky in the page flow above the tab bar, safe-area aware, above the floating player) on the four v14 menus with words per menu (`askDock.ts`, tested); Create shows it once the hero composer has scrolled away; hidden while typing, with a sheet open, in the chat and inside a menu. The chat opens on `state=empty&from=<menu>` with the same words in its field. v14 Progress’s ask field removed. Five v14 preview pairs and a Changelog panel.',
  verified='typecheck, lint, the full suite and the build; 402×874 and 1280 screenshots of every menu, Create scrolled, the page ends, and the chat from Progress.',
  short='v14 one ask bar on every menu',
  newest='**Newest (J384 / U288, 16 Dec, consumer, staging, v14 only):** the business owner asked for the Create ask that docks when you scroll to be the same on every menu. `AskDockV14` (`src/v14/askDock.ts` for the words and rules) is one bar above the tab bar on Create (after the hero composer scrolls away), Discover ("Find something for tonight"), Progress ("Ask about your progress") and Me ("Ask Aurelia anything"); it opens `/chat?state=empty&from=<menu>` and the chat field carries the same words. v14 Progress lost its in-page ask. The bar is sticky in the page flow (never covers content), hides while typing or with a sheet open, and floats over the content column on desktop. Not on production.',
  changelog='Consumer, staging only:\n\n- U288 (J384): v14: one ask bar docked above the tab bar on every menu, words per menu, opens the chat with the same words; v14 Progress’s ask field removed.',
  knowledge='- **v14 ask bar (U288, J384, 16 Dec, staging):** `AskDockV14` is rendered once by `AppLayout` when `useV14()` and the tab bar show; words and rules in `src/v14/askDock.ts` (only `/home`, `/explore`, `/wellness`, `/profile`). It is `position: sticky` in the page flow (`.u-ask-dock` in `motion.css`), so do not portal it or make it fixed: the in-flow space is what keeps the last row clear. Create shows it only after `[data-ask-dock-anchor]` (the hero composer) scrolls away. It hides for any `[role="dialog"]`, `[aria-modal="true"]`, `[data-v13-feeling-cta]` or `[data-ask-dock-hide]`: give a new sheet one of these. The chat reads `?from=` for the field’s words (`askedAs`). Do not put an ask field back into v14 pages.',
  arow='| A113 | Keep the ask docked at the bottom on every menu, the same concept as on Create when scrolling (' + quote + ') | WhatsApp relayed by the product owner, J384 | on staging (U288, J384): StagingBar → v14 → sign in → any menu |',
  aid='A113', ashort='one ask bar on every menu',
  timeline='WhatsApp: ' + quote + ' (relayed by the product owner)',
  request=req)
json.dump(c, open('p1rec.json','w'))
