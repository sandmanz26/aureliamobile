# J384 · UI Playground runs the real app, v13 and v14, with an override layer

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | Product owner |
| **Kind** | Code (playground build only) and artifact |
| **Journal** | J384 in `docs/WORK-JOURNAL.md` |
| **Update** | U288 (`433f221`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U288-433f221.patch` |

## Original request

“Jalan 1”: of the options offered, the product owner chose to rebuild the "Aurelia UI Playground" artifact so the phone shows the real Aurelia app (design v13 and v14), pixel-perfect, with an override layer so the business owner can change the UI with controls and by asking Claude, then save and compare versions. Same artifact URL.

## Interpretation and assumptions

- "Real app" = the app's own bundle, built in a playground mode, running in an iframe inside the artifact. The earlier playground drew hand-made copies of the screens; those are gone.
- Staging and production must not change: every playground hook is behind `VITE_PLAYGROUND=1`.
- "Pixel-perfect" is checked against the staging build at the same size with the staging bar removed (the playground leaves the bar out by design).
- Overrides are previews for the dev team, not app changes. A saved version is a brief.

## What was done

1. `npm run build:playground` → `dist-playground/`: relative paths, HashRouter, `?ui=13|14`, no service worker, no site lock, no staging bar, no /api, no click insights or annotations, signed in as the demo user with onboarding done, admin and wiki code in two lazy chunks (182 files in all).
2. Cover photos: the 28 Unsplash crops the screens request were downloaded and bundled under `app/pg-img/`; `unsplash()` points there in this mode.
3. Override layer (`src/playground/overrides.ts`, tested): CSS tokens on `:root`, colour swaps across stylesheets and SVG (the gold stops are literal hex), copy by `data-pg` key, sections hidden or reordered by `data-pg-section` key. `PlaygroundBridge` takes overrides by postMessage or storage and reports route, copy keys, section keys and tokens back.
4. Keys added to v13/v14 Create (hero, feelings, recent, suggestions, more), Discover (search, hero, journeys, live, community, creators, challenge, picked, impact), Progress v13 (story, noticed, numbers, next, ask) and v14 (story, next, ask, rows), Me (cover, menu).
5. The artifact was republished at the same URL: shell (picker, tab shortcuts, This screen, Look, Ask Claude, Versions, undo/redo, compare) around `app/index.html?ui=14#/home`; capabilities `sample` and `artifact`; versions saved to `state.json`.

## Files and pages touched

`src/playground/*`, `src/main.tsx`, `src/App.tsx`, `src/auth/AuthContext.tsx`, `src/components/SiteLock.tsx`, `src/demo/FeatureFlags.tsx`, `src/lib/photos.ts`, `src/versions/{versions.ts,StagingBar.tsx}`, `vite.config.ts`, `package.json`, `.gitignore`, `scripts/playground/*`; keys in `src/pages/{HomePage,ExplorePage,ProfilePage}.tsx`, `src/v13/{AskBarV13,CalmOverviewV13,DiscoverChapterV13,DiscoverHeroVideoV13,DiscoverSearchBarV13,HomeMoreV13,MeCoverV13,NoticedV13,NumbersV13,RecentChatsV13,SectionHeaderV13}.tsx`, `src/v14/ProgressHomeV14.tsx`.

## Staging location

None: nothing changes on staging or production. The playground is https://claude.ai/artifact/62vDe6yiBnSiBnBBYvVrsq.

## Goal, baseline and "done when"

Goal: let the business owner try UI changes on the real app without a developer. Baseline: a hand-drawn copy that drifted from the app. Done when the phone is the app (pixel-identical apart from photos and timers) and overrides, save and compare work.

## Results and numbers

Measured, 402 x 874, playground phone vs the staging build: Discover v13/v14 0 differing pixels, Progress v13 0, Progress v14 3 (anti-aliasing), Me 16 (re-encoded avatar), Create about 3,100 (the rotating headline word and the typewriter placeholder, both timer-driven). Full-page: Discover differs only inside cover photos.

## Verification

Typecheck, lint, the full Vitest suite (`--maxWorkers=2`) and `npm run build` pass. Playwright: every screen of v13 and v14 in the phone vs the staging build; accent swap, hidden section and edited headline applied; Ask Claude with a mocked answer reordered a section, logged a dev request, and undid in one tap; Save published `state.json`; Compare showed two phones. Checked in a real artifact viewer: the iframe loads, shortcuts move it, no failed requests. Not testable here: a live Claude answer and a real save on claude.ai.

## Commits

`433f221` (code); the logging commit follows it.

## Open questions and follow-ups

- The Accent preset swaps the main gold stops; a few literal golds (the Progress curve, the play button's light stop) stay gold. Add them to the shell's swap list if the business owner wants a full recolour.
- Sections can only move among siblings in the same container (Create's hero group and its lower group are separate).

## Related research, reports and patches

`scripts/playground/publish-notes.md`, `docs/update-log/patches/U288-433f221.patch`, CHANGE-LOG 2026-12-16 "UI Playground runs the real app".
