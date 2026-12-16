# Design v13 — Iteration Notes (Branched on Version 8)

**Status:** Staging only (`RELEASES.uiV13`, `data-ui-version="13"`), branched directly off **Version 8** so v9–v12 overrides never leak into it. All earlier versions (`v1–v8`, `v9`, `v10`, `v11`, `v12.1–12.4`) remain untouched.

---

## 1. Architecture & Isolation
- **Single staging design entry:** `Version 13` (`id: 13`) in `src/versions/versions.ts` behind `RELEASES.uiV13`.
- **Clean branch off v8:** `isV9Branch(ui)` (`ui >= 9 && ui !== 13`) in `src/versions/useUiVersion.ts` ensures `useV9()`, `useV10()`, `useV11()`, and `useV12()` all stay `false` on `v13`, while `v2..v8` features and CSS rules in `src/styles/versions.css` remain active.
- **Zero regressions:** Verified by `src/v13/v13.test.tsx`, `src/versions/v8.test.ts`, `src/versions/v10.test.ts`, `src/versions/v11.test.ts`, `src/v12/v12.test.ts`, and `src/versions/previews.test.ts`.

---

## 2. Create / Home (`src/pages/HomePage.tsx`, `src/v13/`)
1. **Identity AKP subtle personalized hints (signed-in only)** — `src/v13/identityAkp.ts`:
   - Reads live signals across four Identity AKP dimensions (`ID-G07` chronotype/time-of-day, `ID-G01` primary goal, `ID-G02` latest daily check-in mood, `ID-G04` preferred sound modality). Raw AKP codes stay internal (`data-identity-akp`) and never appear in user copy.
   - Displays a quiet one-line whisper above v8's rotating hero headline (`Adam · your evening wind-down`) and a subtle personalized suggestions heading (`Adam, your evening suggestions`) with a single-line cue.
2. **"Start from a feeling" shelf** (removed in U273, J369; see section 21) — was `src/v13/StartFromFeelingV13.tsx`:
   - Six people-free editorial photo cards (`Sleep`, `Breathe`, `Calm`, `Focus`, `Reset`, `Unwind`) in a single-row horizontal scroll rail across mobile, tablet, and desktop.
   - Uses `scroll-px-20` (`lg:scroll-px-24`) so CSS scroll snap aligns the first card cleanly with the section title (`left = 20px`) while cards peek on the right edge.
   - Tapping a card hands its feeling prompt directly into `/chat` via `useSignInGate`.
3. **Feeling chip → sticky `Start Session Chat` bottom CTA**:
   - When the user selects one or more feeling chips (e.g. `Hard to sleep`, `Stressed`, `Anxious`) on Home in `v13`, the mobile bottom `TabBar` is hidden and replaced seamlessly by a portalled sticky **`Start Session Chat`** bar (`data-v13-feeling-cta`) at `bottom: 0` (and a centered inline CTA below the chips on desktop `lg:`).
   - Clicking **`Start Session Chat`** routes directly to `/chat` with the composed feeling sentence (respecting `useSignInGate` if signed out). Deselecting all chips restores the bottom `TabBar`.

---

## 3. Discover (`src/pages/ExplorePage.tsx`, `src/components/journeys/JourneyCard.tsx`)
- **Personal Journeys & photo-card bottom contrast overlay:** Upgraded `JourneyCard` (and `StartFromFeelingV13`) with the same progressive masked `backdrop-blur-sm` + deep dark bottom gradient scrim used on `SessionGridCard` (`from-black/70 via-black/40 to-transparent` over `rgba(0,0,0,0.84)` bottom scrim), ensuring white titles and author metadata stay crisp even over bright or white photo backgrounds.
- **Ongoing Live Sessions (Real-Time Community Data):** Explicitly preserved in `v13` with a pulsing **`Live now`** badge, live pulsing world-map activity dots (`LIVE_DOTS`), and a live green dot indicator on the `Now` count card (`87k People · 20k Today · 50 Now`).
- **Trusted Creators:** Preserved in `v13`; fixed horizontal name overflow (`w-full min-w-0` inside `w-[88px]`) so long creator names truncate cleanly with ellipsis and uniform `16px` gaps.

---

## 4. Library & Recent (`src/pages/SessionsPage.tsx`, `src/pages/HomePage.tsx`)
- **Spotify-style track numbers:** Fixed-width right-aligned `tabular-nums` track indices (`1, 2, 3, ...`) on the left of every row in Library (`Created` & `Played`) and Home `Recent`.
- **Live playing indicator:** Wired to `useAudioPlayer()` — when a track is actively playing, its number swaps to an amber play icon (`aria-label="Now playing"`) with a subtle warm row highlight.

---

## 5. Progress Page — In-Page `v1`–`v4` Switcher (`src/pages/WellnessPage.tsx`, `src/v13/`)
- While staying on single **`Design: v13`** in the StagingBar, the Progress header includes a compact **`v1` | `v2` | `v3` | `v4`** pill switcher (`aurelia.v13.progress.style`, instant 1-click switching with zero dialogs) that transforms the Progress page and **all three tabs inside it (`Journey`, `Plan`, `Data sources`)**:
  - **`v1` Clarity:** Quiet editorial paper, underline word tabs, minimal 3-beat Journey, 7-day Plan strip + hairline active paths, minimal hairline Data sources list.
  - **`v2` Sanctuary:** Floating cream segmented capsule, 2-card Sanctuary Journey, streamlined Plan cards + collapsible 2-week schedule, Connected vs Available Data sources.
  - **`v3` Focus:** Centered gold-dot tabs, centered circular progress halo + single primary CTA on Journey, Today-first minimal Plan, single-tap toggle switches for Data sources.
  - **`v4` Nocturne:** Full edge-to-edge warm twilight obsidian canvas (`#120E0A`, matching frosted obsidian bottom `TabBar` via `:root:has([data-v13-variant='nocturne'])`), glowing amber trajectory curve, dark evening 7-day schedule, and dark privacy vault Data sources.

---

## 6. Session Detail (`src/pages/SessionDetailPage.tsx`, `src/layouts/AppLayout.tsx`, `src/styles/versions.css`)
- **No bottom `TabBar` on `/session/:slug` in `v13`:** `AppLayout` hides `TabBar` on `/session/` routes when `v13` is active so the screen stays focused on inspecting and recreating the session.
- **Sticky `Recreate` bar at `bottom: 0`:** Replaced the floating-above-tabbar offset (`data-above-tabbar`) with a clean sticky footer (`data-v13-recreate-bar`) pinned directly to `bottom: 0` with frosted backdrop and safe-area padding. Any active `FloatingPlayer` sits neatly above it (`bottom: calc(92px + env(safe-area-inset-bottom))`).
- **Fixed giant bottom empty-space bug:** Previously, when `FloatingPlayer` was open on `/session/:slug`, three bottom clearances stacked together (`[data-above-tabbar-page]` `248px` + `FloatingPlayer` `h-96` `96px` + `TabBar` `h-72` `72px` = `416px` blank space for ~`240px` of controls, leaving a ~`176px` white gap above `Recreate`). Removing `data-above-tabbar-page` and `TabBar` in `v13` and using an exact `pb-[104px]` base clearance eliminates the empty gap both with and without the mini player.

---

## 7. Signed-Out Chrome & Sticky Top Scroll Bar (`src/layouts/AppLayout.tsx`, `src/v13/SignedOutStickyBarV13.tsx`, `src/pages/HomePage.tsx`)
- **No bottom `TabBar` while signed out (`!signedIn`) in `v13`:**
  - `AppLayout` suppresses `<TabBar />` whenever `v13 && !signedIn` (in addition to `/chat` and `/session/`). No `data-tabbar` root attribute and no `h-72` bottom spacer are emitted while signed out, keeping the first-time visitor landing flow focused and free of gated member tabs.
  - Once signed in (`signedIn === true`), `<TabBar />` renders normally across `/home`, `/explore`, `/wellness`, `/profile`, and `/sessions` (and stays hidden on `/chat` and `/session/*`). Earlier versions (`v1–v12.4`) remain untouched.
- **Refined frosted-glass sticky top bar on scroll (`SignedOutStickyBarV13`):**
  - Mounted on `/home` exclusively when `v13 && !signedIn`.
  - Remains hidden while the hero (Aurelia mark + Ask composer) is in view at the top of the page so it never duplicates or clutters the hero.
  - Uses a sentinel directly below the hero section observed with `IntersectionObserver` plus a `window.scrollY > 240` fallback scroll listener to smoothly reveal a portalled frosted-glass top bar (`data-v13-signedout-sticky`, `fixed inset-x-0 z-40`, `top: var(--staging-bar, 0px)`, `lg:left-(--app-sidebar)`).
  - Visual composition: warm alabaster frosted glass (`#FDFBF7/92`, `backdrop-blur-xl`, `#EAE2D6/90` hairline border, soft warm elevation), clickable `28px×28px` Aurelia mark on the left (smoothly scrolls back to top, honoring `prefers-reduced-motion`), `"Start your first session"` copy (with `"Personalised audio in under a minute"` quiet secondary line on `sm:` and wider), and a crisp espresso pill CTA (`Start free`) that triggers `gate('/chat')`.


---

## 8. Feeling Selection CTA Summary + Cancel & Shareable `/chat` State Parameters (`src/pages/HomePage.tsx`, `src/pages/ChatPage.tsx`, `src/components/chat/ChatComposer.tsx`, `src/v13/chatParams.ts`, `src/auth/useSignInGate.tsx`)
- **Clear context & Cancel in Home's sticky `Start Session Chat` bar (`v13`):**
  - When one or more feeling chips (e.g. `Hard to sleep`, `Stressed`) are active on `/home`, the sticky bottom bar (`[data-v13-feeling-cta]` on mobile, `[data-v13-feeling-cta-desktop]` on desktop) displays a quiet amber indicator with `Starting with Hard to sleep · Stressed` (`[data-v13-feeling-summary]`) so the user always knows which feelings will seed the chat even after scrolling.
  - Includes a crisp **`Cancel`** button (`aria-label="Cancel selected feelings"`) right beside the summary that clears the selected feelings, resets unmodified auto-generated Ask text, removes the sticky bar, and restores the bottom `TabBar`.
- **Clean empty chat entry from Home Ask / feeling chips & `Start from a feeling` (`v13`):**
  - Submitting from Home's Ask box / `Start Session Chat` or tapping any `Start from a feeling` card navigates to `/chat?state=empty&from=home|feeling&feelings=...&ask=...` (and `useSignInGate` preserves the full `?search` query string across `/login` and `/signup` redirects).
  - On `?state=empty`, `ChatPage` opens a **clean empty thread** (`EmptyThread`, no demo `OPENING_MESSAGES`, no `ProactiveMessage` card), pre-fills `ChatComposer` with `ask` without auto-sending, and shows a dismissible `Starting with …` context strip above the composer (`[data-v13-chat-feelings]`) with a `Clear` action.
- **Shareable `/chat` URL state parameters for stakeholder demos:**
  | Parameter | Values | Behavior |
  | --- | --- | --- |
  | `state=empty` | Optional `ask`, `feelings`, `from` | Clean empty chat (`EmptyThread`), suppresses proactive card, pre-fills composer with `ask` without auto-sending, shows dismissible `Starting with …` strip when `feelings` is set. |
  | `state=sent` | Optional `ask` | Resets to a fresh thread and sends `ask` (defaults to a sleep + stress prompt) with typing indicator and Aurelia reply. |
  | `state=session` | — | Opens the populated session thread (`OPENING_MESSAGES`) with recommendations, cards, and tuning controls. |
  | `state=proactive` | — | Opens an empty thread with Aurelia's wearable/data-source proactive opener card forced visible. |

  - Example shareable paths:
    - `/chat?state=empty`
    - `/chat?state=empty&from=home&feelings=sleep,stressed&ask=I+can%E2%80%99t+sleep+well+and+I%E2%80%99m+stressed.`
    - `/chat?state=empty&from=feeling&feelings=sleep_card&ask=Help+me+sleep+better+tonight`
    - `/chat?state=sent&ask=Help+me+unwind+after+a+heavy+workday`
    - `/chat?state=session`
    - `/chat?state=proactive`


---

## 9. Data Sources Disconnect Protection & Graceful Degraded UX (`src/v13/sourceGuard.ts`, `src/v13/ManageConnectionSheet.tsx`, `src/v13/DataSourcesV13.tsx`, `src/v13/ProgressV13.tsx`)
- **Zero accidental 1-tap disconnects across all 4 Progress variants (`v1` Clarity, `v2` Sanctuary, `v3` Focus, `v4` Nocturne):**
  - Connecting an available source stays 1-tap (low friction to opt in).
  - Tapping a connected source (`Connected` pill in `v1`, `Manage` pill in `v2`, active `switch` in `v3`, emerald `On` pill in `v4`) opens the calm **`ManageConnectionSheet`** (`[data-v13-manage-sheet]`, styled natively in warm alabaster for `v1`–`v3` and obsidian-gold for `v4` Nocturne) instead of silently cutting off wellness data.
- **Two-tier decision with plain-language Impact Preview (`[data-v13-impact-preview]`):**
  - **Impact preview:** explains up front that the past 14-day sleep/recovery baseline stays saved and tonight's sessions adapt from quick check-ins while the device is off.
  - **Primary recommended action — `Pause syncing`:** stops reading new data while keeping historical baseline intact; reversible in 1 tap (`Resume`) from either `Data sources` or `Journey`.
  - **Secondary expandable destructive disclosure — `Disconnect {source}`:** offers explicit retention choices (`Keep past insights` recommended by default vs `Remove synced readings`) with a deliberate confirm button.
- **Sync-gap resilience (`>= 36h` without readings):**
  - Differentiates a silent device gap (low battery / traveling) from intentional disconnect: displays soft amber `No new readings · Last synced Nd ago` (`Sync gap` pill + `Refresh` action inside the sheet) without ever auto-disconnecting.
- **Graceful degraded state on Progress → `Journey` (`[data-v13-adaptation-cue]`):**
  - Whenever a device is paused, in sync gap, or all devices are disconnected, `ProgressV13` keeps the trajectory curve intact (never dropping scores to zero or showing red errors) and renders a quiet single-row adaptation strip (`Adapting from your check-ins · Apple Watch paused · past 14-day baseline saved`) with a 1-tap **`Resume`** button (or `Check` / `Sources` shortcut).


---

## 10. Progress 4-Tab Multi-Chat Architecture (`Overview` + Multi-Session `Journey`) & Universal Data Source Toggles (`src/v13/progressSessions.ts`, `src/v13/ProgressV13.tsx`, `src/v13/DataSourcesV13.tsx`, `src/v13/ManageConnectionSheet.tsx`, `src/v13/sourceGuard.ts`, `src/pages/WellnessPage.tsx`)
- **Universal Toggle Switches on `Data sources` (all 4 variants `v1`–`v4`):**
  - Replaced all `Connect` / `Connected` / `+` buttons with a single state-aware accessible toggle (`role="switch"`, `SourceToggle`) and removed `"1 of 7 connected"` / `"1/7"` counters across all four variants.
  - Complete 6-state persisted lifecycle (`active`, `stale` sync gap ≥ 36h, `permission_needed` OS/OAuth revoked, `paused`, `disconnected_kept`, `off`): toggling ON is instant 1-tap; toggling OFF or tapping an active/stale/permission-needed/paused row opens `ManageConnectionSheet` with transparent `"What Aurelia reads"` scope pills, plain-language Impact Preview, `Reconnect permissions` / `Refresh` recovery, `Pause syncing` default, and expandable `Disconnect` retention (`Keep past insights` vs `Remove synced readings`).
- **4-Tab Progress IA in `v13` (`Overview` | `Journey` | `Plan` | `Data sources`):**
  - **`Overview` (new default tab in `v13`):** Synthesises whole-wellness progress accumulated across **all** user chats — explicitly separating multi-chapter guided journeys from quick/exploratory/random chats, paired with 3 cross-domain wellness pillars (`Sleep`, `Stress & calm`, `Focus & energy`), composite trajectory, what helps most across chats, and the graceful wearable adaptation cue.
  - **`Journey` (multi-chapter chat sessions only):** Divided into individual chat sessions that have genuinely completed **2+ chapters** (`Night Rain Sleep`, `Unwind After Work`, `Morning Clarity`), each with its own phase badge, chapter progress bar (segmented for ≤ 10 chapters, smooth bar for > 10 chapters), expandable per-session trajectory + completed chapter log, and direct `Continue Ch. N` CTA to `/chat/:slug` (`v3` Focus provides a horizontal multi-session pill selector above the circular halo). Quick or exploratory chats stay summarized in `Overview`.


---

## 11. `v2` Sanctuary Visual Craft Elevation — `Overview`, `Journey`, and `Plan` (`src/v13/ProgressV13.tsx`, `src/v13/PlanV13.tsx`, `src/v13/progressSessions.ts`)
- **Visual Audit & Roast Fixes across all 3 `v2` Sanctuary tabs:**
  - **Organic Smooth Bezier Curves (`SlimTrajectory`):** Replaced straight polyline segments with cubic-Bezier curves + subtle luminous vertical gradient area fill so progress curves breathe organically rather than feeling ruler-stiff.
  - **`Overview` (`v2` Sanctuary):**
    - Fixed the text bleed inside Quick chats and eliminated rigid 2-up + 3-up boxy KPI grids.
    - Built a unified sculpted cross-chat activity card with tinted domain medallions (`Compass` for multi-chapter journeys, `MessageCircle` + pill topic tags + `82% calmer` badge for quick chats).
    - Replaced cramped 112px 3-column squares with spacious full-width wellness dimension rows (`Moon` Sleep, `Wind` Stress & calm, `Sun` Focus & energy) in a cohesive warm dusk-taupe / sage / honey palette with proportional gradient bars and plain-language shift cues, followed by a warm `"What helps you most"` insight note and an enclosed `"Full trajectory & check-ins"` disclosure card.
  - **`Journey` (`v2` Sanctuary):**
    - Upgraded every multi-chapter chat session card with its own `54×54` rounded sanctuary photograph (`sleepImg`, `calmImg`, `morningImg`) + circular domain icon badge (`Moon`, `Wind`, `Sun`).
    - Replaced the flat 2-column chapter text list with a connected vertical golden **chapter timeline** (completed check-dots + duration pills + dashed `Up next` milestone node), removed redundant score pills while expanded, added `scroll-mt-[112px]` + smooth `scrollIntoView` on expand, and tightened subtitles so nothing truncates at `402px`.
  - **`Plan` (`v2` Sanctuary):**
    - Brought the **7-day living rhythm strip** (`Your rhythm`) out in the open by default with a 1-tap `2 weeks` toggle and an inset selected-day sitting cue (`Begin` or calm rest-day note), eliminating the previous 200px bottom void.
    - Upgraded the daily check-in banner with a warm `Sparkles` / `Check` icon medallion and crisp non-truncating copy (`20s · keeps your pacing gentle.`).
    - Added photographic covers + domain badges + honest progress text (`Ready · 42 chapters` when `0` completed instead of contradicting `0 of 42 · 8%`) to active path cards, and replaced the wireframe dashed box with a warm tactile `"Add another path"` surface.


---

## 12. `v2` Sanctuary Overview — Product-Led Intelligence & Organic Motion (`src/styles/motion.css`, `src/v13/progressSessions.ts`, `src/v13/ProgressV13.tsx`)
- **3 P0 Product Blocks added to `v2` Sanctuary `Overview`:**
  1. **Interactive Time-Horizon Switcher (`7d | 30d | All`, `[data-v13-horizon]`):** Frosted segmented pill inside the dark photographic Hero card dynamically updates the headline, subline, Bezier trajectory curve, and per-dimension shifts — reducing daily score anxiety (*anti-orthosomnia*) by keeping focus on multi-week trends.
  2. **Smart Pattern Promotion Nudge (`[data-v13-pattern-nudge]`):** Tucked cleanly inside the bottom of `"Across your chats"`, highlights recurring exploratory/random topics (*"Afternoon focus came up 3× this week — Turn those quick resets into a gentle 5-chapter journey?"*) with a dismiss `×` button and 1-tap **`Start journey →`** CTA routed via `buildChatStateUrl({ state: 'empty', ... })`.
  3. **Your Rhythm, Word Shift & Personal AKP Toolkit (`[data-v13-patterns]`, `[data-v13-toolkit]`):**
     - **Trigger rhythm:** `"When you tend to dip — Tue–Thu evenings · 8–10 PM"` derived across multi-chat history.
     - **Emotional granularity word shift:** `"In your words"` pills shifting from `Restless · Wired` → `Steadier · Lighter`.
     - **Personal AKP Toolkit (`What settles you fastest`):** 2 proven cross-chat formulas (`Slow exhale breathwork` + `Warm rain + 432Hz bed`) with 1-tap **`Try 3m` / `Try 5m`** pills launching directly into a pre-filled empty `/chat?state=empty` session.
- **Motivated Organic Motion (`src/styles/motion.css`):**
  - `.u-draw-curve` (`720ms`, `--ease-out`, `pathLength="1"`): organically draws the SVG Bezier curve on mount and horizon switches.
  - `.u-beacon` (`3.6s` slow inhale/exhale breathing halo) on the current trajectory point.
  - `.u-bar-grow` (`540ms` staggered `scaleX` bar reveal) on wellness dimension shifts.
  - `.u-stagger` on tab transitions (`Overview` / `Journey` / `Plan`) and `.u-collapse` (`grid-template-rows: 0fr → 1fr`) on Journey card expansion and Overview's `"Full trajectory & check-ins"` disclosure.
  - All motion respects `prefers-reduced-motion: reduce`.


---

## 13. Expressive Interactive Spline Graphs, Negative Case (`Rough`) & `First time` State Switcher, Cinematic `StoryV13`, Brand Glow & Seamless Home Bottom (`src/v13/WellnessGraphV13.tsx`, `src/v13/StoryV13.tsx`, `src/v13/ProgressV13.tsx`, `src/v13/progressSessions.ts`, `src/v13/PlanV13.tsx`, `src/pages/WellnessPage.tsx`, `src/pages/HomePage.tsx`)
- **Expressive Interactive Spline Graphs (`WellnessGraphV13`):**
  - Replaced flat collinear ruler lines in both `Overview` Hero (dark) and `Journey` expanded cards (warm cream light) with realistic undulating human wellness waves, subtle dashed horizontal reference hairlines & right-side scale markers, crisp X-axis labels (`Mon..Now`, `W1..Goal`, `Ch 1..Goal`), feathered vertical+horizontal gradient fill (zero harsh cliff), and tappable nodes showing contextual per-day/per-chapter notes and deltas.
  - Distinct empathetic color semantics: Aurelia sunrise gold (`#FF881B → #FFE07A`) for steady/upward trends, and warm terracotta-amber (`#D96432 → #F5B582`) for dips/rough weeks (never harsh clinical red).
- **Locked `v2` Sanctuary + 3-State Demo Switcher (`First time | Active | Rough`):**
  - Replaced the `v1–v4` style switcher in `WellnessPage` with a 3-state lifecycle/demo switcher (`First time`, `Active`, `Rough`, also readable via `?demo=first_time|active|rough`):
    - **`First time`:** Welcoming Day 1 Sanctuary Hero (*"One quiet session is enough to begin."* + golden brand-gradient `"Start your first chat"` CTA), 3-step `"What unlocks as you listen"`, empty Journey with 3 photographic starter journeys, and welcoming empty Plan.
    - **`Active`:** Full `v2` Sanctuary Overview, multi-chapter Journey, Plan, and universal-toggle Data sources.
    - **`Rough` (Negative Case):** Honest downward wave (`-9` over 7d), `"A heavier week — let’s keep tonight gentle."`, automatic **Strain Signal banner** with interactive **`Gentle Mode (8-min sessions)`** switch, negative pillar deltas (`-8`, `-9`, `-3`) in warm terracotta, honest word shift (`Steady · Grounded → Drained · Tense`), dipped chapter logs with `Gentle Ch. N · 8m` CTAs, and `Gentle pacing active` banner on `Plan`.
- **Cinematic Full-Bleed `StoryV13`:**
  - Replaced `JourneyStoryV8` in `v13` with a 5-slide full-bleed photographic wellness Story featuring slow Ken Burns sanctuary imagery, Aurelia golden ambient glow, animated progress segments, state-aware copy (works for both `Active` and `Rough` weeks), animated mini spline wave slide, word-shift spotlight, top AKP driver spotlight, and 1-tap `Continue tonight’s chapter` + `Share summary` actions.
- **Brand Gradient Continuity & Seamless Home Bottom:**
  - Restored Aurelia's signature Home brand elements into `Progress` (`WellnessPage.tsx`): top golden sunrise blurred aura (`#FFE682 → #FFB25E`) behind the header and warm vertical page canvas wash (`#FFFFFF → #FFF1DB`) seamlessly extending behind the mobile `TabBar` (`overflow-x-clip` preserving sticky header with 0px overlap).
  - Fixed the sharp `#FFF1DB → #FFFFFF` seam above the bottom `TabBar` on `/home` (`HomePage.tsx`) by extending the warm cream canvas seamlessly behind the mobile `TabBar` spacer (`-mb-72 pb-[112px] lg:mb-0 lg:pb-48` when signed in on `v13`).

---

## 14. Signed-Out 20s Sanctuary Audio, Human-Readable Progress Metrics & Active Dip Case, 6-Week Plan Roadmap, Optical `Me` Icon & Chat Dummy Music (`public/audio/*.mp3`, `src/v13/useHomeAmbientAudio.ts`, `src/v13/HomeAmbientAudioV13.tsx`, `src/audio/dummyTracks.ts`, `src/v13/ChatDummyMusicStripV13.tsx`, `src/v13/WellnessGraphV13.tsx`, `src/v13/PlanV13.tsx`, `src/components/ui/TabBar.tsx`)
- **20-Second Calm Ambient Soundtrack on Signed-Out `/home` (`public/audio/home-sanctuary-20s.mp3`, `useHomeAmbientAudio.ts`, `HomeAmbientAudioV13.tsx`, `SignedOutStickyBarV13.tsx`):**
  - Synthesized a seamless, click-free 20.0-second warm sanctuary chord loop (`Fmaj9 → Dm9 → Bbmaj9 → C6/9` with soft breathing swell and Rhodes-bell tones, `128 kbps` MP3, `313.5 KB`).
  - Autoplays gently (`volume = 0.42`, `loop`) when signed out on `/home` in `v13` (falling back gracefully to arming the first pointer/key interaction if browser autoplay policy blocks initial ungestured playback), pauses immediately on sign-in, route leave, or Quick Start playback.
  - Added a balanced top-left **`Sound on` / `Sound off`** pill (`[data-v13-home-audio="header"]`) with animated 3-bar equalizer indicator (`.u-eq-bar`) opposite `Sign in`, plus a compact circular mute/unmute toggle inside `SignedOutStickyBarV13`.
- **Self-Explanatory Progress Scales (Zero Cryptic `+6` / `32 +7`) (`WellnessGraphV13.tsx`, `ProgressV13.tsx`, `StoryV13.tsx`):**
  - Replaced bare `+13` / `-9` graph chips with explicit **`+13 pts vs W1`** / **`-9 pts vs Mon`**, added **`/100`** directly to point readouts (`Now: 59/100`), and added an explicit `0–100 comfort scale · tap any point to inspect` legend.
  - Replaced cryptic `48 +11` pillar labels in Overview's `"How each area is shifting"` (`0–100 comfort index`) with human-readable trend pills (**`Improving`**, **`Steadier`**, **`Dipped`**) + `48/100` + concrete outcome lines (`~12m faster sleep onset`, `Dipped during deadline week`, `Longer morning focus`).
  - Updated `StoryV13` Slide 2 to display **`+13 pts`** with explicit context (`Wellness comfort index: 46 → 59 out of 100`).
- **Realistic Downward / Dip Case Inside Default `Active` `Journey` (`progressSessions.ts`, `ProgressV13.tsx`):**
  - Even in default `Active` mode (not only `Rough`), `Unwind After Work` models an honest setback (`mood: 'dip'`, `61 → 53`, terracotta spline, `Dipping` pill, expanded `Gentle adjustment active` recovery note explaining how Chapter 4 was shortened to an 8-min gentle decompression, and **`Gentle Ch. 4 · 8m`** CTA) alongside upward journeys (`Night Rain Sleep`, `Morning Clarity`).
- **6-Week Visual Wellness Roadmap in `Plan` (`PlanV13.tsx`):**
  - Added `[data-v13-plan-roadmap]` (`Your 6-week roadmap · Mood → Habit → Skill`) at the top of `v2` Sanctuary `Plan`, featuring a connected golden vertical milestone spine across **Phase 1 · Mood** (`Weeks 1–2 · Ch. 1–10`, `You are here` + live chapter bar), **Phase 2 · Habit** (`Weeks 3–4 · Ch. 11–26`), and **Phase 3 · Skill** (`Weeks 5–6 · Ch. 27–42`) with interactive `.u-collapse` phase previews and `Rough`-mode pause empathy.
- **Optically Density-Matched `"Me"` TabBar Icon (`src/components/ui/TabBar.tsx`):**
  - Replaced the heavier filled `UserIcon` on the `"Me"` tab with Lucide **`CircleUserRound`** (`size={22}`, `strokeWidth={a ? 1.9 : 1.5}`), matching the `1.5px` stroke thickness, enclosed medium visual weight, and bounding silhouette of `Create` (`Sparkles`), `Discover` (`NoteIcon`), and `Progress` (`ChartMediumIcon`).
- **Synthesized Dummy Calm Music Tracks for `/chat` & Player (`public/audio/chat-*.mp3`, `src/audio/dummyTracks.ts`, `AudioPlayerContext.tsx`, `SessionReasoningCard.tsx`, `ChatDummyMusicStripV13.tsx`, `ChatPage.tsx`):**
  - Generated 3 distinct 20.0-second seamless calming MP3 tracks (`chat-night-rain.mp3`, `chat-calm-breath.mp3`, `chat-morning-clarity.mp3`) and mood-based `resolveDummyAudioSrc(slug, title)` resolver.
  - Upgraded `AudioPlayerContext` with optional `audioSrc` on `Track` and gesture-safe `playTrack(track)` so audio starts cleanly on first tap.
  - Added `[data-v13-chat-audio-strip]` (`Preview a calming soundscape`) to empty `v13` Chat AND inline `[data-chat-audio-preview]` Play/Pause preview directly on `SessionReasoningCard` in `v13` Chat threads.
- **Breathable 2-Tier Graph Readout & User-Facing Overview Guide (`WellnessGraphV13.tsx`, `ProgressV13.tsx`):**
  - Refactored the top readout of `WellnessGraphV13` into a 2-tier layout: Row 1 pairs `{label} {score}/100` with a spacious, wrapping `[+13 pts]` pill + separated muted `vs W1` anchor (`flex-wrap gap-x-12 gap-y-6`, locale-formatted via `.toLocaleString()` so even large values like `+10,000 pts` never crowd); Row 2 renders the full-width contextual note without mid-word truncation.
  - Added an expandable **`How to read your wellness overview`** guide (`[data-v13-overview-guide-toggle]` / `[data-v13-overview-guide]`) inside the Overview Hero explaining the `0–100 comfort index`, its 3 data inputs (check-ins, cross-chat words, optional wearables), how to read `pts vs baseline`, and how Aurelia gently adapts when scores dip.

---

## 15. Discover `v13` Upgrades (Points 2, 3 & 6) & Admin Deep Competitor Research Report + A4 PDF Export (`src/components/ui/SessionGridCard.tsx`, `src/v13/DiscoverSearchBarV13.tsx`, `src/pages/ExplorePage.tsx`, `src/admin/data/competitorResearch.ts`, `src/admin/pages/reports/CompetitorResearchPage.tsx`, `src/admin/pages/reports/CompetitorResearchPrintPage.tsx`)
- **Discover `v13` — Hero Video Preserved + 3 High-Impact Upgrades:**
  - **Hero Video Untouched:** Preserved the Discover top Hero video block as-is (`data-tablet="explore-hero"`).
  - **1-Tap Inline Audio Preview (`SessionGridCard.tsx`, `ExplorePage.tsx`):** Added `inlinePreview` mode on Discover cards in `v13` — tapping the card's circular play button plays/pauses mood-matched calming dummy MP3 audio directly in place via `useAudioPlayer().playTrack(...)` with animated 3-bar equalizer + floating `MiniPlayer`, while tapping the card body still opens `/session/:slug`.
  - **Quick Search + Intent/Duration Filter (`DiscoverSearchBarV13.tsx`):** Added a sculpted search field (`Search sleep, calm, soundscapes, or creators...`) and quick filter chips (`All`, `Under 15m`, `Sleep`, `Calm`, `Meditations`, `Focus & energy`, `Soundscapes`) at the top of `v13` Discover, displaying live matching results with inline audio preview (and a fallback `Create it in Chat` CTA if no exact match).
  - **Brand Continuity, Identity AKP Hint & Creator Specialties (`ExplorePage.tsx`):** Unified Discover `v13` with Aurelia's signature sunrise golden aura (`#FFE682 → #FFB25E`) behind the sticky header and warm cream vertical canvas wash (`#FFFFFF → #FFF1DB`) extending seamlessly behind the mobile `TabBar`; added Identity AKP personalization (`suggestionsTitle`) above `Picked for You`; and added concise data-driven 2-word specialty subtitles beneath each `Trusted Creator`.
- **Admin → Reports → `Competitor research` + Clean A4 PDF Export (`/admin/reports/competitor-research`, `/admin/reports/competitor-research/print`):**
  - Built a comprehensive 2025–2026 competitive intelligence dataset (`src/admin/data/competitorResearch.ts`) covering **8 real competitors across 4 arenas** (`Calm`, `Headspace + Ebb AI`, `Waking Up`, `Endel`, `Balance`, `Oura Advisor + Symptom Radar`, `WHOOP Coach + Journal`, and `Rosebud & Ash`) alongside verified macro market & retention benchmarks (`$7.5B–$8.7B` mental health apps market, `~8.8%/mo` churn, `31%` "Success Paradox" churn, `22%` rough-week dropoff).
  - Interactive Admin page (`CompetitorResearchPage.tsx`) includes macro benchmark tiles, executive takeaways, a reusable SVG **2×2 Strategic Positioning Quadrant** highlighting Aurelia's uncontested whitespace, a **4-Pillar Closed-Loop Capability Matrix**, filterable arena deep-dive cards with cited `https://` sources, and a 3-track **Strategic Playbook for Aurelia**.
  - Added 1-click **`Export PDF`** CTA on both `/admin/reports/competitor-research` and `/admin/reports/competitors`, opening the portal-based light-themed 4-page A4 print view (`CompetitorResearchPrintPage.tsx`, `.frp` print rules hiding app chrome cleanly and calling `window.print()` automatically on `?print=1`).

---

## 16. Admin → Reports → `v13 before / after` Full 2-Day Visual Brief & PDF Export (`src/admin/data/v13Brief.ts`, `src/admin/pages/V13BeforeAfterPage.tsx`, `src/admin/pages/V13BeforeAfterPrintPage.tsx`, `public/versions/v13/*`)
- **Complete 2-Day Visual Coverage (12–14 Dec 2026, 11 Workstreams · 24 Live Screenshots):** Embedded real `402×874` mobile and `1280×800` desktop captures across all 11 workstreams: signed-out Home + sticky scroll bar, signed-in Home + feeling CTA summary/Cancel, Discover search/preview + live map & Trusted Creators, Session Detail sticky Recreate (176px gap fix), Chat calming audio preview, Progress Overview + scrolled Patterns/AKP Toolkit, First-time & Rough-week (`Gentle Mode`) states, cinematic `StoryV13`, Journey active dip + Plan 6-week Roadmap, Data Sources universal toggles + `ManageConnectionSheet` + numbered Library, and Admin AI Brain v9 (96%/100%) + Competitor Research.
- **Admin Visual Sign-Off Page (`/admin/versions/v13`):** Visible directly under Admin → **`Reports`**, pairing 4 Market Validation levers and a compact summary table with all 11 visual comparison blocks (*Why · UX impact · Market validation* + screenshots).
- **1-Click Visual A4 PDF Export (`/admin/versions/v13/print?print=1`):** Dynamically paginated light-mode A4 visual brief (6–7 clean pages, desktop wide aspect support for Admin captures, zero sidebar chrome) ready to save as PDF and share directly.

---

## 17. Unified Admin `Changelog`, Visual UI State Screens & Editorial Report Typography (`src/admin/admin.css`, `src/admin/components/ui.tsx`, `src/admin/AdminLayout.tsx`, `src/admin/pages/ChangelogPage.tsx`, `src/admin/pages/V13BeforeAfterPage.tsx`, `src/admin/pages/reports/ReportHeaderCard.tsx`, `src/admin/pages/reports/ReportSummary.tsx`)
- **Unified `Changelog` Page (`/admin/changelog`) & Clean `Reports` Menu:**
  - Consolidated all version before/after reviews (`v13`, `v10`, `v9`, `v8`, `v7`, `v6`) out of the `Reports` dropdown into a dedicated standalone **`Changelog`** sidebar entry (`/admin/changelog`) with a top release switcher synced to `?v=13|10|9|8|7|6` (legacy `/admin/versions/v*` routes remain live for direct links).
- **Straightforward `v13` Visual UI States (Zero Redundant Summary Table, Zero Text-Pill Wall):**
  - Removed the redundant `Summary` table and prose `UI states (N)` pill lists from both `V13BeforeAfterPage` and `V13BeforeAfterPrintPage`.
  - Captured and embedded **6 additional live `402×874` UI state screenshots** (`home-signedout-muted.png`, `chat-session.png`, `chat-proactive.png`, `progress-overview-guide.png`, `progress-sources-paused.png`, `progress-plan-phase2.png`) bringing the visual catalogue to **30 real screenshots** (4 Before + 26 labeled UI state screens with crisp `stateTag` badges directly above each device frame).
- **Editorial Heading System Across ALL Admin Reports:**
  - Fixed the unlayered `.adm-root :is(.text-10, .text-11)` rule in `admin.css` that previously flattened eyebrows/captions to `13px`, and added warm brand accent tokens (`--color-adm-brand-ink`, `--color-adm-brand-soft`).
  - Upgraded shared `PageHeader` (`h1` `26px / lg:30px` tight tracking + warm amber `eyebrow` kicker + `14px` lead), `Panel` (`h2` `18px` with `3px × 16px` warm gold accent bar + bottom divider), `StatCard` (`28px` value), `ReportHeaderCard` (warm gold numbered badges, `20px` conclusion headline, gold-accented callout strip), `ReportSummary` (`GoalLine`, `22px` headline answer, `26px` KPI tiles, gold-accented section kickers & `16px` `Details` accordions), and added editorial eyebrows across all 9 report pages (`Overview`, `Buyer agent`, `UX feedback`, `Combination`, `Cost`, `B2B2C`, `Competitor research`, `Competitors`, `Number checks`).

---

## 18. Editorial Data Visualization Suite Across All 9 Admin Reports (`src/admin/pages/reports/ReportCharts.tsx`, `src/admin/pages/reports/reportColors.ts`, `src/admin/pages/reports/*.tsx`)
- **Zero-Dependency Editorial SVG Chart Primitives (`ReportCharts.tsx`, `reportColors.ts`):**
  - Built 3 reusable, dark/light-aware executive chart components:
    1. **`DonutChart`**: Interactive SVG Pie/Donut ring with segment gaps, live hover slice highlighting & center readout update, and structured right-hand legend with exact values + `%` share.
    2. **`HorizontalBarChart`**: Ranked horizontal bar chart with optional target benchmark line, warm gold highlight state, and right-aligned tabular figures/notes.
    3. **`GroupedColumnChart`**: Vertical grouped column/bar chart with dashed gridlines, Y-axis ticks, rounded-top bars, direct value labels, and series legend.
- **Live Data-Driven Charts Embedded Directly on Load Across ALL 9 Reports:**
  - **Overview (`/admin/reports`):** Report Readiness Donut + Evidence-to-Release Pipeline Horizontal Bar.
  - **Cost (`/admin/reports/cost`):** Live Chapter Cost Mix by Media Donut (`$0.47` split across Script/Voice/Music/Image/Video) + Cost vs Profit per StateFlip Grouped Column (Stages 1–3).
  - **Buyer Agent (`/admin/reports/buyer-agent`):** Annual Price Sensitivity Grouped Column + Non-Buyer Objection Donut + Offer Performance Horizontal Bar.
  - **UX Feedback (`/admin/reports/ux-feedback`):** Pilot Participant Status Donut + Sessions Played by Wellness Cohort Horizontal Bar.
  - **Combination (`/admin/reports/combination`):** 5-Stage Funnel Simulated vs MVP Target Grouped Column + Funnel Health Split Donut.
  - **B2B2C (`/admin/reports/b2b2c`):** Partner Channel Scorecard Horizontal Bar (of 21) + Feature Roadmap Mix Donut (`Now`/`Next`/`Later`).
  - **Competitor Research (`/admin/reports/competitor-research`):** Annual Subscription Price Positioning Horizontal Bar (8 rivals + Aurelia `$89/yr` target line) + Why Subscribers Churn Donut (`31%` Success Paradox · `22%` Rough Week · `47%` Other).
  - **Competitors (`/admin/reports/competitors`):** Core 4 Annual Price Horizontal Bar + Closed-Loop Product Depth Grouped Column (`0–5`).
  - **Number Checks (`/admin/reports/metrics`):** Data Quality Audit Split Donut (`Consistent`/`Mismatch`/`Untraceable`) + Audited Figures per Report Horizontal Bar.

---

## 19. Progress → Overview as one calm story (U269, J363; `src/v13/CalmOverviewV13.tsx`, `src/v13/calmOverview.ts`)

The business owner read the Overview as a widget dashboard. It is now one story per state: a greeting in plain words, one soft curve with no numbers (4 weeks ago → Now, a faint "where you're heading" marker), two facts, one next step. The range toggle, "Synthesised from…", the points pill, the 0–100 axis, the How-to-read guide and the stat cards left the Overview; patterns and the full trajectory moved to Journey. The source line is a tiny sentence under the story ("This is based on your daily check-ins. Data sources"). The state switcher sits under the title. Copy follows `docs/research/v9-simplicity.md`: second person, short sentences, feelings and moments, no metrics words.

**Visible words on the Overview at 402px (whole tab, signed in, measured in the browser):**

| State | Before | After |
| --- | --- | --- |
| First time | 112 | 77 |
| Active | 284 | 69 |
| Rough | 303 | 90 |

---

## 20. Recent chats, Your numbers at the end, Journey pop-ups (U272, J368; `src/v13/RecentChatsV13.tsx`, `src/v13/recentChats.ts`, `src/v13/V13Dialog.tsx`, `src/v13/journeyDetail.ts`)

**Home reads top to bottom as: next chapter, ask, feelings, Recent, suggestions, then Your numbers and help.** Doing comes first and reflection last, which is where v12.4's Today puts the numbers; the help list stays directly under them so "Need someone now?" is never far from a low number.

**Recent is your conversations, not the catalogue.** One white card, rows of at least 60px with hairline dividers: the gold mark in a pale gold circle, the first brief on one truncated line, then "2h ago · made a 10-min sleep session" (or "still talking"), and a gold chevron. Three rows at most. No "See all", because no list of chats exists yet; adding one is the natural next step once there is a backend.

**Empty: keep the heading, one quiet line** ("Your conversations with Aurelia will appear here."). Hiding it was the alternative; keeping it wins because Create is where conversations start, the line tells a new person that Aurelia keeps them, and the page does not change shape after the first chat. It costs one line, no card, no illustration.

**Journey: a row opens a pop-up; nothing unfolds in the list.** The list stays scannable (three rows fit on one screen at 402px), and the details get a whole sheet: the arc ("Restless mind → Deep sleep"), how it has felt in plain words with the curve, chapters with minutes and the next one, what helped most, then "Talk about this in chat" (primary, pre-fills the composer with the journey, never sends) and Close. Continue and Story stay as quiet links inside. "When you tend to dip" and "Full trajectory & check-ins" use the same pop-up. Sheet below `lg`, centred dialog from `lg`, through a portal; focus moves to the primary action, Tab is trapped, Escape and the backdrop close it, focus returns to the row.

---

## 21. Fixed-height hero, no feeling shelf, Example numbers, About as a caption (U273, J369; `src/pages/HomePage.tsx`, `src/v13/homeNumbers.ts`, `src/v13/HomeNumbersV13.tsx`, `src/v13/CalmOverviewV13.tsx`)

**The feeling shelf went; the chips stayed.** Six photo cards ("Sleep · Let the day go", "Breathe · Three slow minutes", ...) repeated what the chips directly above them already offer, in a heavier form, between the composer and the person's own Recent chats. Removing them puts Recent (signed in) or Quick Start (signed out) right after the chips; the gap is the next section's own top margin, one rule per gap.

**The hero has one height.** Mark, personal line, headline, composer. The personal line is always rendered on v13, signed in or out (the same Identity AKP line without a name when signed out, "Your evening wind-down"), 18px tall, one line, ellipsis when long; the full text is in its `title`. The headline is two lines at every width: a line break after the cycling word ("Create the *mind* / you imagine."), clamped to two lines with a reserved min-height of two line-heights. Measured with Playwright at 402 and 1280: hint 18px and headline 64px signed out, signed in with "Adam · your evening wind-down" and with an 80-character line, and across all four cycling words; the composer's top did not move. (Signed out sits lower on the page because of the sound and Sign in pills above the hero, not because the hero is taller.)

**Your numbers shows an Example until there is something real.** A first visit saw four rows of dashes, which says nothing about what the card is for. Now anyone with zero check-ins sees a fixed sample (seven sample chapters over four weeks, run through the same formulas as the real rows): How you left 4 of 5, pleasant; Change per chapter +0.5, lifting; Time for you 42 min this month; Chapters 6, by week, with the gold glyphs. An "Example" chip sits beside the heading (the same chip Progress → Overview uses for its demo data) and the line under it says "What this looks like after a few chapters. Yours replaces it after your first check-in." The first real check-in replaces the whole set; nothing mixes sample and real. Decision on the empty state: the labelled sample wins over the honest-empty rows for every zero-data person, because Home's numbers are already signed-in only, and the caption keeps the honest part (your own figures will replace this). The empty-row code path stays in `v13NumberRows([])` and its test.

**About this is not a disclosure any more.** The sentence "This picture comes from your check-ins and the words you use in chats. It's a gentle guide, never a grade." sits under Watch your month as 12px caption text in the same warm grey as the curve's labels. One tap to read one sentence cost more than the sentence.

---

## 22. Journey looks back, Plan looks ahead (U275; `src/v13/weekPlan.ts`, `src/v13/WeekPlanV13.tsx`, `src/v13/ProgressV13.tsx`)

**The business owner's feedback, on build `b307307`:** "Here again Journey and Plan is having the same content with slight different data and CTAs ... this is really not good UX" and "When I enter Progress.. I feel overwhelmed.. this is my first impression." The Overview had already been rewritten as one calm story (section 19, U269) after that build. Journey and Plan had not.

**The cause was two data sources, not only two layouts.** Journey listed the sample chat sessions (Night Rain Sleep, ...); Plan listed Coach Planner paths (Mental stillness, Calm, Stability). Same card, different names and counts. Plan is now computed from the Journey tab's own list (`buildWeekPlan`), so they cannot disagree, and today's chapter is the one the Overview offers (tested).

**One question per tab.** Journey: how has each one felt. A row is the photo, the name in full, one line in words, and how far along; scores, bars, phase labels and status pills are gone. Plan: what comes next. Seven rows from today, rest days included, one Begin button. Past days are not shown, so nothing can look missed.

**Moved or removed.** The 6-week roadmap is a row that opens a pop-up. The check-in card is a row. The calendar strip, the path cards, "Add another path" and the remove (x) buttons are gone from v13; "Start something new" (Journey) and "Change this week" (Plan) open a chat with the composer pre-filled, not sent. Coach Planner data in storage is untouched and v7 to v12 still use it. `PlanV13.tsx` and its three unreachable variants were deleted.

---

## 23. Recent is the way back (U276; `src/v13/RecentPageV13.tsx`, `src/v13/RecentRowV13.tsx`, `src/v13/recentChats.ts`)

**The job.** Aurelia's bet is one sentence instead of a library. The sentence costs the most when someone feels bad, so nobody should have to say it twice. Recent answers one question: how do I get back to that? Library holds what you made, Progress holds how it has felt; Recent holds the conversations and adds neither a score nor a mood. It serves return and completion: last night's session is one tap from Create.

**One row, two targets.** The words go back to the conversation. Play replays what it made. A conversation that made nothing has a chevron and no status: "still talking" read as unfinished business and was removed.

**The page (`/recent`).** Today, Yesterday, Earlier this week, Before that. Search appears from seven conversations. Edit removes a conversation with Undo instead of a warning. "Kept on this device only" is true of this build (localStorage) and must be rewritten when accounts exist. On the expanded desktop sidebar, one "Recent conversations" link replaces three catalogue sessions labelled Recent. v1 to v12 redirect `/recent` to Library and are unchanged.

**Three defects fixed on the way.** (1) Click insights stores the text of what is tapped, so a Recent row or a chat bubble sent up to 80 characters of the person's own words to `/api/clicks`. `data-insights-label` now gives such elements a fixed name; use it on anything whose text is the person's own. (2) Reopening a conversation rewrote its record without what it had made. (3) A conversation over 40 messages lost its first brief, so reopening it made a duplicate.

**Reopening opens on the conversation.** The proactive "Connect a source" card no longer sits on top of `/chat?thread=`.

---

## 24. Overview: the picture, then ask (U277, replaced the same day by U280; `src/v13/askProgress.ts`, `src/v13/AskProgressV13.tsx`)

**First attempt (U277), rejected by the product owner.** The graph was replaced by one insight, a twelve-dot night chart as evidence and "Does that sound right?". "I don't understand it", "too heavy on text", "I prefer the previous one". They are right: it asked a tired person to read a chart the way an analyst does, and it needed facts (what happened before each night) that a check-in does not record. The code was removed.

**What stays.** The greeting and the soft four-week curve.

**What changed is under the graph, which did not look like an AI app.** The business owner's reference is ChatGPT Health, whose home (as described in their audit brief of 2026-12-01 and OpenAI's own page) is recent trends with sparklines, suggested prompts and an always-there message bar. Ours, in order: two suggested questions answered in place, three trend rows (a name, one word, a line; a tap opens the journey), tonight as one playable card, and "Ask about your progress", which sends to a chat. The "Lately" facts are gone.

**The answers are written, not generated.** There is no model behind the demo. They are short, use the same journeys as the Journey tab, and the Example chip is on the picture above.

---

## 25. Discover poster: both eyes (U278; `src/v13/DiscoverHeroVideoV13.tsx`)

The business owner: "Maybe you should see both eyes?" The card is 362:244 and the poster 16:9, so a centred crop lost the left eye. The poster now crops from its left edge; the play disc falls between the eyes. The image itself ends just beside the left iris, so a little more of that eye would need a wider original. The film still plays centred.

---

## 26. One section heading, and Recent is never blank (U279; `src/v13/SectionHeaderV13.tsx`, `src/v13/recentChats.ts`)

**The product owner's note:** Recent and "Adam, your late-night suggestions" right under it did not match. Measured: Recent and Your numbers 24/32 semibold, the suggestions 19/25 medium; 24 was also the size of the page's own headline. "See all" had two colours and the gaps were 24 and 32.

**The rule.** Every section heading on v13 is `text-style-title` (20/28 medium), the size Discover already used, through `SectionHeaderV13` (title, caption, Example chip, See all). `homeHeadings.test.ts` fails if a Home section writes its own `<h2>`. Journey, Plan and the Recent page use the same class. Recent's rows use the page's own body and label styles. The signed-out Home is unchanged.

**Recent starts full.** Five labelled examples that open and play like real ones. They are never stored: opening one keeps nothing, saying something in one makes it yours, and the first conversation replaces the set. Someone who removes all their conversations sees an empty list, never the examples again.

---

## 27. Overview: graph, noticed, numbers, ask (U281; `src/v13/noticed.ts`, `src/v13/NoticedV13.tsx`, `src/v13/NumbersV13.tsx`, `src/v13/AskBarV13.tsx`; replaces what section 24 put under the graph)

**The product owner's direction.** Suggested questions with fixed answers are no use: remove them. Under the graph, a dashboard of other data we can extract; then Your numbers, moved from Create; Ask about your progress is good but must not float; hide the demo chips for now.

**One job per page.** Create starts something; Progress shows what came of it. "Need someone now?" was attached to Your numbers and deliberately stayed on Create: help belongs on the first page.

**What Aurelia noticed.** Four cards, one conclusion and one small picture each: best time (hour and mood of check-ins, at least five and two parts of the day), what you come for (first words of conversations, at least three), in your words (feeling words in check-in notes), what helps most. No scores, no sentences. Example until the first check-in; then only what is really known, else "Still learning". **What helps most cannot be worked out yet:** a check-in does not record which session it was about.

**The risk we accepted knowingly.** The business owner once rejected this page as a "widget dashboard" (section 19). The limit is four cards; a fifth should replace one.

**Demo states** show only on `/wellness?demo=active`, `rough` or `new`.

---

## 28. Insights that lead somewhere, a way back from Connect, and remakes in Recent (U282)

The product owner on section 27's four cards: "do you think that is meaningful?" It was not. They are replaced.

**The test every insight must pass: what can someone decide with this tonight?** "What you come for" failed (people know why they came) and "In your words" failed (nice, nothing follows). Three questions pass, and each ends in one action:

| Insight | Evidence | Action | Computed from |
| --- | --- | --- | --- |
| When it works | four named parts of the day | Remind me at 9 pm (calendar file) | hour and mood of check-ins, at least 5 over two parts |
| What works | named kinds, side by side | Play one now | daily check-in's "did yesterday's session help?" joined with what Recent says was made yesterday |
| What gets in the way | seven named days | Plan something short (chat, pre-filled) | mood by weekday, at least 7, one day 0.75 below the person's usual |

**Principles used.** Explainable AI: conclusion, evidence, action, in that order. Label the data itself (Tufte), so no bar needs a legend or a guess. Hick's law: one action per insight, three insights. Honesty over filler: what cannot be computed is absent, never an empty "Still learning" card. No duplicates: "When you tend to dip" left Journey, because the Overview now says it.

**Connect a source from a chat (`returnToChat`).** Nielsen's user control and freedom, and visibility of status. The person came to do one thing, so the tabs are gone, Back is on the left and Done on the right of a header that stays in view, and both return to the same conversation, where Aurelia immediately uses the new source.

**Data sources' privacy line.** The lock hung between two lines and "without losing your baseline" was our word, not theirs. It is now a standard section heading with one line: "Summaries only, never raw messages. Pause any time." Descriptions wrap instead of ending in "…".

**Recent: yours or a remake.** Recognition over reading: Aurelia's mark for something you started; the original's cover with the app's Recreate sign, and "recreated from <creator>", for a remake. Reopening keeps the attached original and its credit.

---

## 29. One Journey with a calendar, and two story-page bugs (U283; `src/v13/RhythmV13.tsx`, `src/v13/DayFeelingV13.tsx`, `src/components/journeys/StoryAuthorProfile.tsx`)

**The business owner:** "Overview + Journey + Plan, these 3 can be simplified a bit. They are a bit overwhelming for normal user. It's too much copy." "Maybe merge roadmap into rhythm calendar view, and make it expanded if user want to know roadmap." "Great AI apps today is not using old application with sections of content, all is moved to Chat more or less." The product owner: apply it to Journey.

**Three tabs.** Plan is gone; its calendar opens Journey. Keeping both would have repeated the complaint section 22 answered (the same thing twice).

**One grid, two distances.** Closed, it is this week. "See the whole road" opens the same calendar to six weeks in three named phases, with "You are here" on the current one. Progressive disclosure: the roadmap costs nothing until someone asks for it, and nobody has to learn a second picture. Full dots are the next seven days, where the chapter is known; pale dots carry the rhythm on and cannot be tapped, because later chapters depend on how these go. Past days carry no mark: a gap must not read as something missed.

**Chat carries the change.** There are no controls for moving days; "Change it" opens a chat with the request started.

**"How did today feel?" now saves to the app's daily check-in.** The old Plan kept a private copy that nothing else read; what Aurelia notices (section 28) learns from this one.

**Story page, all designs.** (1) The sheet looked see-through over the photo. The scroll reveal fades a block in as it enters the screen; this one is taller than the screen, so at the top of the page it was never finished. It is switched off there, and the reveal now also respects reduced motion everywhere. (2) A storyteller's name had a chevron but no link when they had published no session. Everyone who has told a story now has a profile: their stories and the sessions that helped them. The chevron is never shown without a destination.

---

## 30. The week says itself; Sessions; Aurelia thinking (U284)

**The week.** The product owner, reading section 29's calendar as a user: "I'm confused and don't understand it." It made people decode dots, faded dates and forty-two numbers. Each of the next seven days now says what it is: minutes, or rest; one line above says how to read it. "Where is this going?" opens three outcomes in plain words with "You are here", instead of more dates and our phase names.

**Sessions, not Library** (the business owner), with "Made by you, and the ones you played". v13 and v14 only.

**Thinking (`ThinkingV13`, `.u-bloom`).** The business owner: "a nicer thinking loading icon, close in quality to the one when computing an audio track, something for wellbeing, calmness, zen." Six translucent petals open and close over 3.6 seconds, the pace of a slow breath, turning almost unnoticeably, with "Listening", "Taking it in", "Finding what helps". With reduced motion it rests open.

## 31. Design v14: a new Progress (U285; `src/v14/`, `src/admin/data/progressConcepts.ts`)

**The business owner:** "Explore various tests on this matter using our personas, and explore many different solutions, with the goal to keep it simple as Claude itself, Apple simplicity, ChatGPT Health. Progress is the only section we have not yet nailed. The others are good, MVP wise." So v14 is v13 with one screen changed.

**The test, and its limits.** Five concepts (everything on one page, trend rows, only a conversation, one picture, a story) against the 1,000 v4 personas' tiredness, worry, doubt and need. The weights are ours. A sixth, our hybrid, won everything on the first run, which showed only that we had built it to; it was taken out of the contest. Among the five, trend rows (ChatGPT Health) come first and stay first in 98% of 300 runs with every weight moved by up to 75%. v13's page was too much for everyone. Removing one part at a time from the hybrid: the action matters most, then asking, then the line; putting v13's content back costs almost all of it. None of this is evidence from people.

**The screen.** One sentence over the line of four weeks; tonight, with the reason; ask; three quiet rows (What works for you, Your journeys, Data sources), each a screen with a way back. About 32 words, no scroll at 402 x 874. The line draws itself and today glows.

**Where it lives.** `useV13()` is true on 14, so v14 inherits everything; `useV14()` switches Progress. v13's CSS lists carry 14. The Dashboard still scores v11; scoring v13 or v14 is a separate decision (O66).

## 32. A shorter session page, a hero that takes turns, no one-sided bars (U286; v13 and v14)

**Session details.** The business owner: "Remove the detailed section for now, figure out a simple nice UI tag in start to show date, and add play and heart icons where you see how many listed and recreated." The published date is now a tag beside the maker (`SessionFactsV13.tsx`), in words; a draft says so. Played has a play icon, Recreated a heart. Publishing, version history and the lineage tree are off this page on v13 and v14, also on your own sessions; v12 and earlier keep them. `SessionDetails` is untouched, so it can come back.

**Discover's hero.** The business owner, on v12.4's chapter card: "This one is good to have somewhere, maybe Discover sometimes instead of the Flower video banner on top." The hero alternates by calendar day (`discoverHero.ts`), so it never swaps during a visit; even days since 1970 show the chapter. `/explore?hero=chapter` and `?hero=film` show one for a review. The chapter is the one Progress offers tonight, from the same journeys (`tonightChapter.ts`), not v12's own plan: two screens must not name two different chapters. The picture is a place, not a person.

**No solid bar on one side of a box.** The product owner does not like it. Removed on v13 and v14 from Me's Working on card, story quotes, quoted chat messages and the Reasoning note; a soft fill does the job.

## 33. Two answers to one message, and what was kept (U274, J370; merged in U287)

The same WhatsApp feedback (Journey and Plan twice; Progress overwhelms) was answered in two sessions on 16 Dec. One reached staging first (U274): two tabs, "What I noticed" in Aurelia's voice, one card per journey with a Continue button. The other is sections 22 to 32 above. The product owner chose the second for v13 and asked to keep the first one's **chat Summary**.

**Kept.** Summary in every v13 and v14 chat header and its menu (`ChatSummaryV13.tsx`, `chatSummary.ts`): what you asked, what Aurelia made, how you felt, what helped, the journey, the next step, then Continue this chat and Play. It is honest when there is no check-in. Changed on merging: journeys carry the names Your journeys uses; on lists it sits on `/recent`, not on Create's three rows, which stay to two targets; names and answers stay out of click insights.

**Not kept.** `AiVoiceV13`, `aiVoice.ts`, `JourneysV13`, `journeys.ts` and their screenshots. They are in git at `74cfc6e`, with the rationale in that commit's version of these notes.

## 34. One ask bar on every menu (v14; `src/v14/askDock.ts`, `src/v14/AskDockV14.tsx`)

**The business owner:** "Keep the ask for progress chat at the bottom as I asked you for it on create when user scrolls down. So we keep same concept across menus." The reference is the v12.4 composer that docks above the tab bar ("Tell Aurelia what you need", a gold mic).

**Who, what job, which moment.** A signed-in person on any of the four menus who has just read something (their progress, a shelf on Discover, their profile) and has a question about it. The moment is "I'm looking at this, and I want to ask about it", which happens mid-scroll, not at the top of a page. v14 answered it in three different ways: a composer at the top of Create that scrolls away, a field in the middle of Progress, and nothing on Discover or Me.

**Why this design.**
- *Consistency and standards (Nielsen 4), recognition over recall (6).* One bar, one place, one look on every menu: learned once, found everywhere. It sits where the thumb already is, just above the tabs.
- *Context in the words, not in the shape.* The bar is identical; only the words change: Create "Tell Aurelia what you need", Discover "Find something for tonight", Progress "Ask about your progress", Me "Ask Aurelia anything". Tapping it opens the chat with `from=<menu>`, and the chat's field carries the same words with the caret in it, so the question continues instead of restarting.
- *One ask pattern.* Progress's field in the page is gone (it duplicated the bar). Create keeps its hero composer, the page's main action; the bar appears only once that composer has scrolled above the screen, exactly the v12.4 behaviour. Discover's search stays: it filters the catalogue, a different job.
- *Never in the way.* It is in the page's flow and sticks to the bottom, so the room it needs is always at the end of the page: the last row can never sit under it (checked at 402 and 1280). It respects the safe-area inset, moves above the floating player, and steps aside while a field has focus (the keyboard), while any dialog or sheet is open (Create's feeling bar included), on the chat itself and inside a screen of a menu (a session, Settings).
- *Desktop.* No tab bar, so it floats 24 px above the bottom of the content column, 560 px wide; the page makes room for it.

**v13 is unchanged** (its Overview keeps the ask at the end of the page). v15 inherits the bar.
