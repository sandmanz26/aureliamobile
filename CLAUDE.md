# Aurelia — web client

Context for anyone (human or AI) reading this code for the first time. It covers
what is here, the decisions that are not obvious from the source, and the things
that will mislead you if nobody tells you.

**Picking this project up cold, or taking it over? Read `docs/AI-KNOWLEDGE.md` (short, current) and then `docs/HANDOFF.md`**: the people, the standing rules, the current state of every branch and environment, the recording and release procedure, verification recipes, the traps, and the open decisions, in one place.

**The newest complete cold-start snapshot is `docs/HANDOFF-AI-2026-12-15.md`** (J367, U271): orientation (branches, the deploy check), every standing rule with its intent, workflow and traps, the full admin and consumer inventory (design versions v1 to v13, the Changelog, the Dashboard validation sections, the print routes), the current numbers, the business owner's A-row ledger (A1 to A105), open items and pending decisions, prioritised next steps and the local WIP branches. Read it first; it supersedes `docs/HANDOFF-AI-2026-12-10.md` (and `-09.md`).

**This branch is the React app.** The repository keeps one app per branch:

| Branch | What is on it |
| --- | --- |
| `web_app` | This app — the consumer web client *and* the admin CMS. **Work happens here.** |
| `admin_cms` | **Deliberately identical** to `web_app` |
| `web_prod` | The production cut — `web_app` as of the last time someone asked to ship |
| `mobile_app` | The Flutter app |
| `storybook` | A Storybook catalogue of every component in `src/components/`, for design-system consistency. Branched from here; see `docs/STORYBOOK.md` on that branch. |

`admin_cms` exists as a name for a workstream, not as different code. Keep them
identical: commit on `web_app`, then `git checkout admin_cms && git merge
--ff-only web_app`, and push both. A divergence between them is a mistake, not
a feature.

**A new or changed shared component should get a story on `storybook`
close to when it lands here** — not necessarily the same commit, since that
branch carries its own `.storybook/` setup this one doesn't, but soon
enough that the catalogue does not quietly fall behind what it exists to
keep consistent. See that branch's `docs/STORYBOOK.md`.

**Since J076 (2026-11-12) `/wiki` (was `/guide` until U083) must be identical on staging and production**, so `web_prod` is fast-forwarded whenever the documents change. That carries the app code with it, so **new app work lands behind `RELEASES` in `src/versions/releases.ts`**: on for staging, off for production. Shipping app work is setting its flag to `true`, still only on request.

**`web_prod` is different in kind: it is allowed to be behind.** `web_app` is
the staging branch and every commit lands there first; `web_prod` moves only
when somebody asks for it, by fast-forward:

```bash
# On web_app first, if the release gets a new number:
#   bump "version" in package.json, commit, push web_app + admin_cms
git checkout web_prod && git merge --ff-only web_app && git push -u origin web_prod
git checkout web_app
```

`package.json`'s `version` is the release name and nothing bumps it for you.
It is shown throughout the app beside the commit precisely because it is the
one fact here a human maintains: the version is what a release was *called*,
the short SHA is what it *is*. If they disagree, believe the SHA.

Never commit on `web_prod` directly — a commit there is a divergence that the
next fast-forward will refuse, and the fix is a merge nobody wanted. If
`--ff-only` fails, that has already happened; stop and say so rather than
forcing it. **Do not push it because the work looks finished.** Standing
instruction from the product owner: production moves on request, not on
judgement.

---

**Standing rule from the product owner: the mobile web layout is stable and
frozen.** Do not change anything below the `lg:` breakpoint (the 402px
mobile frame) unless the user explicitly asks for a mobile change. Desktop
work goes in `lg:`-prefixed utilities (or an equivalent media query) only,
and every desktop change is checked against a 402px viewport before it
ships. "It looked like a harmless shared fix" is not an exception.

---

## Running it

```bash
npm install
npm run dev          # vite, port 5173
npm run typecheck    # tsc -b
npm run lint         # oxlint --deny-warnings (a warning fails it)
npm test             # vitest run — unit tests next to the code, *.test.ts(x)
npm run check        # typecheck + lint + test, what CI runs before the build
npm run build        # tsc -b && vite build
```

React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Query, Zod, Vitest +
Testing Library. Verification is `npm run check`, the build, and driving the
real app in a browser for anything visual. CI (`.github/workflows/ci.yml`)
runs typecheck, lint, test and build on every push to the web branches and on
pull requests; a red run is not promoted to `web_prod`.

**`npm run typecheck` runs `tsc -b`, not `tsc --noEmit`.** The root `tsconfig`
has `"files": []` and delegates to project references, so `tsc --noEmit` checks
nothing and passes on a broken tree. Use the script.

---

## Layout

```
src/
  pages/        one file per consumer screen (22)
  admin/pages/  one file per admin module (18)
  components/
    chat/       the cockpit's own parts
    ui/         everything shared
  layouts/      AppLayout (drawer + shell), AdminLayout
  lib/          the catalogue and its helpers, plus http/storage/monitoring/queryClient
  api/          typed fetchers + Zod schemas + query keys, one file per /api resource
  chat/         the cockpit's state (ChatSessionContext) and its pure data (thread, addOptions)
  test/         Vitest setup
  auth/         AuthContext + useSignInGate
  demo/         the /__demo feature-flag console
  guides/       /wiki (old /guide links redirect): the team wiki (feedback playbook, admin guideline, PRD overview, API contract, Research, Backend (old) + Artefact from docs/backend-old/, Design system)
  designsystem/ the wiki's Design system tab (/wiki/design-system; /designsystem redirects): read live from figma-export.json and the components
  styles/       tokens.css — GENERATED, see below
api/            Vercel serverless endpoints; shared code in api/_lib (not routes)
```

---

## Design tokens are generated — do not edit `tokens.css`

```
design-tokens/figma-export.json     <- snapshot of the Figma variables (source of truth)
        |  npm run build:tokens
        v
src/styles/tokens.css               <- GENERATED
        v
  Tailwind utilities (bg-surface-default, text-text-primary, p-16, rounded-12, …)
```

When the design changes, re-export the variables into `figma-export.json` and
run `npm run build:tokens`. Editing `tokens.css` by hand means the next export
silently reverts you.

`figma-export.json` was audited against the live variables (251 across five
collections) and matched everywhere except one entry — spacing, radius, size,
padding/margin, the 12-step type scale with its line-heights, the weights, the
letter-spacing and all 33 semantic colours were already identical. The
exception was `font-family/base`, which the export had as "SF Pro" where the
variable says **Mulish**; that is fixed and the app now loads Mulish.

**The Figma text styles are on Mulish too, and there are sixteen of them.** All
13 `Aurelia/*` styles used to hard-set SF Pro and bind only size and
line-height, so the family variable governed nothing; they now bind
`fontFamily` and `fontWeight` as well. Three were added — `Label Regular`,
`Title Large Regular`, `Headline Regular` — because the library had those
*sizes* but not those *weights*. The snapshot had only 9 of them; it now carries
all 16 and `tokens.css` emits a class for each. The four Light variants are
still composed in code as `text-style-caption font-light!` where that reads
better; the named classes are additive, not a replacement.

**Every change to a variable, a token or the type scale is logged in
`docs/DESIGN-SYSTEM-HISTORY.md`** — what changed, why, and the standing
decisions behind the odd-looking ones. Read it before touching the pipeline, and
append to it after. It also lists the colours that have no variable yet
(`#FF881B`, the brand orange, among them) so they are not rediscovered a fourth
time.

**Since J533 `radius/20` and `radius/40` are tokens in the snapshot (not in Figma yet; see `docs/DESIGN-SYSTEM-HISTORY.md`), so the scale is 0/2/4/8/12/16/20/24/32/40/full.** Before that: **`radius/20` and `radius/48` are not variables — in Figma either.** Several
frames use them as raw values, so `rounded-[20px]` and `rounded-tl-[48px]` are
correct rather than a workaround. Do not "fix" them by inventing tokens; that
is a design decision, not a sync gap.

**Two Tailwind v4 traps this codebase has actually hit:**

- **`--spacing: 1px`**, so numeric utilities map 1:1 to pixels — `p-16` is 16px,
  not 4rem. Read every number here as px.
- **The radius scale is closed**: 0/2/4/8/12/16/20/24/32/40/full (20 and 40 since J533). `rounded-6`,
  `rounded-10` and `rounded-20` are not classes; they render **square, silently**.
  Eleven elements were doing exactly that before anyone noticed.
- **v4 orders utilities by its own layers, not by string order**, so a `w-full`
  baked into a component beats a caller's `w-[228px]`. If a width is ignored,
  this is why.
- **`rotate-*` sets the standalone CSS `rotate` property**, not `transform`. A
  probe reading `transform` will report no rotation on an element that is
  plainly rotated.

---

## Engineering foundation (U048) — use these, not the raw APIs

The app is still mock data, but the plumbing is the one the AI backend plugs
into. New code goes through it:

- **Server state → TanStack Query** (`lib/queryClient.ts`, provider in
  `main.tsx`). Every `/api/*` read is a `useQuery`, every write a
  `useMutation`; keys live beside the fetcher in `src/api/<resource>.ts`.
  Defaults: 30s stale, retries only retryable failures (offline, 408, 429,
  5xx) twice with backoff, no refetch on window focus. Devtools in dev only.
- **HTTP → `requestJson` (`lib/http.ts`)**, never bare `fetch`: 10s timeout,
  cancellation from the caller's signal, and a Zod schema the response must
  match. Failures are `HttpError` (`status` 0 = network/timeout,
  `.retryable`). Old-phone fallbacks for `AbortSignal.timeout/any` included.
- **Browser storage → `lib/storage.ts`**, never `localStorage` directly:
  nothing throws, and JSON reads are validated by a schema with a fallback.
- **Errors → `reportError` (`lib/monitoring.ts`)**, the one seam for Sentry
  or similar. Global `error`/`unhandledrejection` listeners are installed in
  `main.tsx`; query/mutation errors are reported centrally (a query whose
  failure is an expected state sets `meta: { reportErrors: false }`). Two
  error boundaries: root (last resort) and route-level, which resets on
  navigation so one broken screen does not stick.
- **Serverless → `api/_lib/kv.ts`**: the Upstash client (8s timeout), the
  per-deployment key scoping, `parseBody` (malformed JSON is a 400, not a
  500) and `noStore`. `_lib` is not a route; imports use `.js` because the
  project is ESM. **Never put a test or helper file directly in `api/`** —
  Vercel turns every file there into an endpoint.
- **Pure data stays out of component files** (`chat/thread.ts`,
  `chat/addOptions.ts`, `demo/insights/stats.ts`) so it can be tested and so
  Fast Refresh works. Provider hooks (`useAuth`, `useChatSession`, …) are
  the allowed exception, listed in `.oxlintrc.json`.
- **Bundle:** React/router and TanStack/Zod are their own long-cached vendor
  chunks; three.js stays lazy behind the 3D network flag.
- **Offline (U049) → `vite-plugin-pwa`** (config in `vite.config.ts`). The
  service worker precaches the shell, every route's code, fonts and bundled
  images, so after one visit every screen opens with no network (the data is
  bundled). Unsplash covers are cached as seen; session audio sits in a
  range-capable cache warmed by `UpdatePrompt`; `/api` and `/__*` are never
  cached. `OfflineBanner` says when the device is offline. **A new deploy
  waits for the user to tap Reload** in `UpdatePrompt` (no auto-reload
  mid-session) — so "I pushed and still see the old one" can also mean the
  toast has not been tapped yet. CSP allows `images.unsplash.com` in
  `connect-src` for the worker. Dev (`npm run dev`) has no worker.

---

## The things that will mislead you

**Framing is same-origin only, and the Simulation Board phone depends on it.**
`vercel.json` sends `X-Frame-Options: SAMEORIGIN` and CSP `frame-ancestors 'self'`.
`/admin/simulation` shows its phone as an iframe of `/__sim/chat.html`; with `DENY` /
`'none'` the deployed site says "refused to connect" while local dev (no such headers)
works fine. Do not tighten them back without removing the iframe. No other site may
frame Aurelia, and none can today.

**Any conversation text between the AI coach and a person follows
`.claude/skills/natural-conversation/`: a mandatory standard (the product owner,
2026-12-19, J427; HANDOFF §2 rule 18).** That covers planning or running a
Simulation Board iteration, the composer and persona banks
(`docs/simulation/board/series-b/`: `compose.mjs`, `voices.mjs`, `lengths.mjs`,
`voices3.mjs`), the board's thread and timing code, and real app chat copy,
check-in prompts, reminders and coach moments. Load the skill before writing a
line. It sits under this file and the safety and clinical rules, and above
`design-taste-frontend`. Its gate (the naturalness checks) must be at 0 and 30
turns read before an iteration is shown; `naturalConversationSkill.test.ts`
fails `npm run check` if the skill goes missing or drifts from the gate.

**Any simulated persona that explores, uses or tests the app follows `.claude/skills/natural-app-use/`: a
mandatory standard (the product owner, 2026-12-22, J459; HANDOFF §2 rule 19).** That covers the app model
(`docs/simulation/board/series-b/lib/app/`), the natural-use parameters and gate (`docs/simulation/app-explore/`
`natural-use.mjs`, `use-gate.mjs`, U1–U13) and the app metrics. Every behaviour from traits by a written formula,
deterministic; every tap records intent, expectation and result; findings are held notes, never UI changes.
`naturalAppUseSkill.test.ts` fails `npm run check` if the skill goes missing or drifts from the gate.

**Everything is mock data and it is meant to look real.** `src/lib/` holds 26
sessions, two challenges, a notification feed and six signal sources. The figures
in them — play counts, "−43% stress" — are invented. They are deliberately
specific because a demo full of "Lorem" cannot be reasoned about, but nothing
here came from a measurement.

**Cover art is hotlinked from Unsplash at runtime.** Every card layers a photo
over a token gradient, and the gradient is the floor, not a fallback. **A page
rendering as flat gradients has no network; it is not broken.**

**A signed-out visitor who forces a signed-in address gets the 404 page
(U049)**, with a Sign in link that returns to it — `RequireAuth` tells a typed,
bookmarked or reloaded address (React Router's first entry, key `"default"`)
apart from a link tapped inside the app, which still goes straight to
`/login`. Because sign-in does not persist, reloading a signed-in page lands
there too.

**Sign-in does not persist, on purpose.** `AuthContext` holds a bool in state
with no localStorage. Every load starts signed out so the app opens on the case
for itself. Right while the data is mock, wrong once an account holds history —
a setting with an expiry date, not the session model.

**Flag changes are local until you Publish.** `/__demo` keeps a local draft in
localStorage *and* a published set in Upstash KV via `/api/config`. Toggling
something — the site lock included — changes only your browser until you press
Publish for everyone. Without `KV_REST_API_URL` + `KV_REST_API_TOKEN` the
endpoint reports `configured: false`, Publish is disabled, and every visitor
falls back to the defaults compiled into `modules.ts`.

**`/api/config` is unauthenticated.** Anyone who finds it can POST a new flag
set, the site lock included. Narrow by design — it only stores booleans — but
it is another reason the lock is a courtesy and not a control.

**Staging and production keep separate flag sets, and that took work.** One
Upstash store sits behind every deployment of the project, so the original
single key `aurelia:demo:config` would have meant pressing Publish on staging
changed what the public site shows — the opposite of why staging exists.
`api/config.ts` now derives its key from `VERCEL_ENV`: production keeps the
bare key (so everything published before the split stayed put) and every other
deployment appends its branch, `aurelia:demo:config:web_app`. `/__demo` prints
the key the server reported next to the sync indicator, so which one Publish is
about to write is never a guess. **The two flag sets do not sync** — publishing
a scope on staging and expecting production to follow is the mistake this
design makes possible; do it twice, deliberately.

**`/__demo` is a feature-flag console, and flags persist in localStorage.** If a
screen or a control is missing and the code plainly renders it, check the flags
before debugging the component. `src/demo/modules.ts` is the registry; `built:
false` means there is nothing behind it, `unreleased: true` means built but
switched off.

**`lucide-react` is not the package here: it is `src/icons/lucide.tsx` (J550).** Vite aliases every `import … from 'lucide-react'` to that generated file, which wraps each icon so /__demo → “Icon set” can draw the whole app in another family (Lucide lighter, or Phosphor in five weights; `src/icons/set.ts`, kept in `aurelia.icons`, this browser only, never on production). The real package is imported there as `lucide-real`. With Lucide chosen the wrapper renders the Lucide icon unchanged. **A Lucide icon the app has not used before must be added:** put its Phosphor name in `scripts/icons/map.mjs` when it differs, run `node scripts/icons/build-shim.mjs`, and commit both generated files (`lucide.tsx`, `phosphorMap.ts`); otherwise the build fails with “is not exported” and `src/icons/icons.test.tsx` fails. If icons look different from the source, check the Icon set card before the component.

**A floating pen button over the app is the `annotations` flag, not a bug.**
`/__demo`'s "Review annotations" card switches on `src/demo/annotations/`: a
review overlay that only renders below 500px wide (`MOBILE_WEB_BREAKPOINT`)
and never on `/__demo`. Like the site lock it is a tool around the demo, so
it is kept out of `DEMO_MODULES` and Enable/Disable all skip it. If a
screenshot from a phone has numbered yellow pins on it, this is why.

**Annotations sync through `/api/annotations`, scoped per deployment the
same way `/api/config` scopes flags.** A pin dropped on staging shows up in
any other browser open to staging within one poll (15s); it does not show up
on production, same reason the flag split exists. `localStorage`
(`aurelia.demo.annotations`) is the offline cache and the whole-tool
fallback when `KV_REST_API_URL`/`KV_REST_API_TOKEN` aren't set — same
`configured: false` contract as the flags endpoint. The menu's bottom line
says which mode it's in (`Synced…` / `Local only…` / `Sync error…`); believe
that line over an assumption that a pin is visible to anyone else. The
server does a last-write-wins overwrite of the whole set, no merge — two
people dropping pins within the same debounce window can lose one, an
accepted gap for a low-traffic internal tool. A `.txt` export is still how
notes move between deployments or to someone outside them.

**Pins are also scoped to the design version** (staging's v1/v2 switcher).
Each pin stores `ui`; a screen shows only the pins written in the version
it is in, and the list, count and delete-all are per version. Pins from
before this existed are v1. Save .txt exports every version, each note
tagged `design: vN`.

**Click insights record every visitor's screens and taps, on by default.**
`src/demo/insights/` sends `view`/`click` events to `/api/clicks` (same
Upstash store and per-deployment key scoping as `/api/config`; localStorage
fallback without KV), reviewed at `/__demo/insights`; append `?heatmap` to
any URL to see that screen's taps (`?heatmap=elements` outlines elements).
Since U034 each tap also describes the element — kind, section, selector,
position on it, state, timing, rage/dead, and what it did in the next 700ms.
It stores labels and positions, never field values — keep it that way. Flag `clickInsights` turns
it off; like annotations it is kept out of `DEMO_MODULES`.

**Home's closing network artwork has a Three.js twin, off by default.**
`/__demo` → "3D network" swaps the PNG for `src/components/network3d/` (with a
Motion sub-switch). It is *measured* from `aurelia-network.png` — node and
line data in the generated `networkData.ts`, the figure is the PNG's own
pixels on a relief — so do not retune colours by eye; re-run
`scripts/network3d/` if the artwork changes. Colour management is disabled
in that chunk on purpose: values go to the screen as sampled.

**A shared password sits in front of the site, but not in front of `/__demo`.**
The console that owns the switch stays open so nobody can shut themselves out of
it — which also means that URL is a way around the lock for anyone who knows it.
The lock defaults **on** and has to: a gate that fails open on a first load or an
unreachable flag store is not a gate.

**The lock is not security, and nothing behind it should depend on it being
one.** The check runs in the browser and the password is inlined into the
JavaScript bundle, so anyone willing to open devtools can read it or skip the
gate. It exists to stop strangers wandering into unfinished work and filing
feedback on things already known and already scheduled. `VITE_SITE_PASSWORD`
overrides the default and keeps it out of git — not out of the bundle.

**This app is the reference implementation for the Flutter client.** Where the
two disagree, this one is right and the other changes. If you alter a shared
shape — the type scale, the 20px page gutter, a brand vector — the mobile app
has to follow, and the vectors are shared as the same SVG path strings rather
than re-traced.

---

## Conventions worth keeping

**`.u-tap` widens a small target with a pseudo-element**, so an audit that
measures element boxes will report a 16px link as too small when it is not.
Verify by clicking above the box, not by reading its height. **It also sets
`position: relative` on the element it's given** — in a later cascade layer
than Tailwind's utilities, so it beats an `absolute` class on that same
element and the "positioned" thing quietly renders in flow instead. Put
`u-tap` on the element that needs the bigger hit area and the positioning on
a wrapper around it, not both on one node. Found when a Player check-in
card's "Skip" link landed top-left in normal flow instead of top-right.

**Absolutely positioned covers paint over normal-flow content.** `CoverImage`
fills its parent, so anything meant to sit on top needs `relative`. A card title
once vanished this way while its siblings looked fine, because `opacity-90`
happened to promote them.

**One rule per gap.** A section's spacing belongs to the section's own
`mt-*`, not to a parent's `pb-*` as well. Home had 92px between Quick Start and
the banner because a scroller's `pb-4`, a column's `pb-40` and the banner's
`mt-48` all set the same gap — and 92 appeared nowhere in the source, so there
was nothing to correct against the frame. If a gap will not match Figma, check
whether it is being set twice before changing the number you can see.

**Grid and flex children default to `min-width: auto`.** A wide child (a chart,
a table) will stretch its column rather than scroll inside it. `min-w-0` on the
item is the fix; `/admin/revenue` overflowed 250px for exactly this reason.

**Sheets and modals must render through a portal.** `.u-page` animates with a
transform, and a transformed ancestor becomes the containing block for
`position: fixed` — so a `fixed inset-0` overlay inside a routed page is pinned
to the *page box*, not the viewport. On a viewport-height screen like the
cockpit this is invisible; on a long scrolling page the sheet lands at the
bottom of the document. Measured at `y=1710` in an 874px viewport before
`createPortal` was added.

**`.claude/skills/design-taste-frontend/` is a vendored design skill, and its
top block outranks the rest of it.** It is taste-skill's "anti-slop" frontend
rules (MIT, upstream `Leonxlnx/taste-skill`), installed so new surfaces do not
come out templated. Left as shipped it would tell an agent to add dark mode,
swap Lucide for Phosphor, replace the Unsplash covers with picsum, ban the
gold-and-espresso palette as an "AI default", and read `gap-2` as 8px — each
of which contradicts a decision recorded here. The **Aurelia overrides** block
above the upstream text lists every such rule and what wins instead; this file
and the Figma tokens outrank both. Keep that block when updating from upstream.

**Do not run Prettier on this repo.** There is no config, so it would reformat
the whole tree to double quotes and semicolons and bury the next diff.

---

**"I pushed that and I cannot see it" is usually the deploy, not the code.**
`/__demo` opens with a **This build** panel — environment, commit, branch, and
when it was built — so the question is answerable from the page. If the commit
is behind the branch you pushed, the *deployment* is behind and clearing a cache
will not help. If it matches and a screen still looks old, it is the browser.

Since there are two sites, the panel leads with **Environment** — `Production`,
`Staging` or `Local`, read from `VERCEL_ENV` at build time — because the two are
identical from a screenshot and "it is not live yet" and "you are looking at
staging" have the same symptom. Set `VITE_PRODUCTION_URL` and
`VITE_STAGING_URL` on both Vercel projects and each panel grows a link to the
other; leave them unset and the link is simply absent, which is right for a
project with one deployment.

**The same answer is in the app, not only in the console.** `BuildBadge` —
`Staging · 0.1.0 · d135f24` — sits at the foot of the consumer drawer, at the
foot of the admin sidebar, and in the `/__demo` header. All of it comes from
`src/lib/build.ts`, the one place that reads the injected constants; nothing is
inferred from the hostname, because a custom domain, a branch alias and a
preview URL all resolve to the same deployment and guessing from any of them is
how a badge ends up confidently wrong.

**The badge does not link to `/__demo`, and must not.** That console sits
outside the password so nobody can shut themselves out of the switch, which
makes its URL a way around the gate — linking it from the drawer would hand
that to every visitor. Staging gets the loud brand chip and production a quiet
grey one: production is the normal state of affairs, and being on the rehearsal
copy without noticing is the mistake worth interrupting for.

`vercel.json` sends `index.html` with `must-revalidate` and `/assets/*` as
`immutable`, so a browser can no longer pin itself to an old build. **That file
takes no comments of any kind** — Vercel validates it against a strict schema
and rejects unknown keys, so a `"comment"` field inside a `headers` entry fails
the build with `should NOT have additional property`. It has happened once.
Explain the config here instead.

---

## Known gaps

- **`/admin` has no authentication at all.** Every module is reachable by URL.
  This is the P0 in `docs/PRD.md` and it is in the code, not just the document.
- No backend. Both clients are frontend-only.
- ~~No automated tests.~~ Since U048: Vitest unit tests for the logic in
  `lib/`, `chat/`, the insights/annotation helpers, the HTTP client, storage,
  the serverless endpoints and one component. Still no end-to-end suite —
  responsive and interaction checks are one-off Playwright scripts.
- ~~Sign-out is unreachable from anywhere in the UI.~~ Fixed: it lives on
  `/settings`, reached by the gear on your own profile.

---

## The other documents

`CLAUDE.md` is the short, authoritative version for engineering conventions on
this branch. Five longer documents sit beside it in `docs/`, each written for
one reader and kept identical on all three branches:

| File | For | What it holds |
| --- | --- | --- |
| `docs/FOR-BACKEND.md` | a backend engineer | Every data shape the clients already model, the endpoints they imply, what is mock, and the six decisions the backend is blocked on. |
| `docs/FOR-MOBILE.md` | a mobile engineer | The Flutter client at length: toolchain, running on an emulator and a real iPhone, the architecture and why, and every trap with the symptom it produces. |
| `docs/FOR-PRODUCT.md` | a product manager | What works, what only looks like it works, the decisions already made and their reasons, the undesigned states, and the open questions. |
| `docs/FOR-AI-AGENT.md` | an automated agent | Orientation for a cold start: the four facts that invalidate the obvious approach, the standing rules, and how to verify honestly. |
| `docs/FOR-FRONTEND-READINESS.md` | whoever sequences FE work before launch | Three parts, all about the consumer site: what a real end user hits first, the engineering work underneath it, and a risk register for when real AI and a real backend replace the mock cockpit and catalogue — written for a project still finalizing scope with no developer seated yet. |

`docs/PRD.md` remains the requirements document and
`docs/DESIGN-SYSTEM-HISTORY.md` the token log. Update the relevant one in the
same commit as the change.

**`docs/CHANGE-LOG.md` is a fifth, and it is not optional.** Every change, on
any of the four branches, gets an entry — what changed and which branch(es)
it actually reached, in the same commit. `web_prod` moves only on request and
is expected to run behind; `web_app` and `mobile_app` do not diverge from
each other for long without a reason, and this is the file that says whether
one currently does. Skipping it is how "did mobile get the thing web has"
turns back into a question nobody can answer without diffing four branches by
hand — which is exactly how `mobile_app`'s `PRD.md` was found to have quietly
drifted two sections behind.

---

## Where the product decisions live

Behaviour that looks arbitrary in the source usually is not — the reasoning is
in `docs/PRD.md`. Two examples: the sign-in ask lands on send rather than on the
first keystroke, and the password-reset confirmation must not reveal whether an
address is registered. If you are about to change one of those, read the entry
first.

---

## Update log (every request, with rollback)

`docs/UPDATE-LOG.md` is the per-request ledger: ID, commit, push time,
request, the interpretation or assumption made when the ask was abstract,
files, before → after, and how to revert that one update. Each update's code
diff is also saved as `docs/update-log/patches/U###-<commit>.patch`. **Every
change gets an entry and a patch in the same push**, alongside
`docs/CHANGE-LOG.md`. Revert one update with `git revert --no-commit <commit>`
then `git checkout HEAD -- docs/` so the logs survive.

## Work journal (every request, code or not)

`docs/WORK-JOURNAL.md` records **every request** — questions answered,
analyses, proposals, discussions, decisions still open, operational steps —
not only code. Standing instruction from the product owner (2026-10-20):
nothing is left unrecorded. Each request gets a J-entry in the same push; one
that changed code also gets its U-entry here and the J-entry links to it.
Anything waiting on a decision goes into the journal's **Open items** table
until decided. No secrets (pairing codes, passwords) in it.

**Every request and change is also in `docs/HANDOFF.md`** (owner, J109): its
§17 copies each J row and U row in the same push, and **§4 is rewritten with
every request** (owner, J214: it must never fall behind); its "State as of
J### / U###" line must name the latest J and U, or `npm run check` fails. `src/guides/records.test.ts` fails `npm run check` when an id in
the journal or the update log is missing from it.

**What the agent learns goes into `docs/AI-KNOWLEDGE.md`** (owner, J129): the
short, current knowledge another AI needs: people, release rules, state,
positions taken, traps. Update it on every request, rewriting stale lines, and
move its "Covers up to J###" line; the same test fails when it is behind.

**Every request or change has its own `.md` file** (owner, 2026-12-10, J348):
`docs/requests/J###-<short-slug>.md`, one per journal entry, with the U### in its
header when code changed, using the fixed template in `docs/requests/README.md`
(original request, interpretation, what was done, files and pages, staging
location, goal / baseline / done when, results, verification, commits, open
questions, related documents). Create it in the same push as the J-entry and add
it to `docs/requests/INDEX.md` (newest first). `src/guides/records.test.ts` fails
`npm run check` when a journal id from J300 on has no file or is missing from the
index. Write "the business owner" and role names, no secrets.

## Design versions (staging, and production since U054)

`src/versions/versions.ts` lists switchable design versions; the picker sits
in `StagingBar`, a 28px bar fixed to the top of every page on staging (it
offsets `h-dvh`/sticky layouts via `--staging-bar` in `versions.css`), and shows a "what changes" dialog before applying. A
version is a set of rules scoped under `:root[data-ui-version='N']` in
`src/styles/versions.css`, so v1 (no attribute) is always the app unchanged.
Production opens on `PRODUCTION_VERSION` — **v5 since U075 (2026-11-13)**, v4 from U052 (on request, 2026-10-27; it was v2 from U020). **Since U054 (on request, 2026-10-28) production has the bar and picker too**, with a grey chip: a browser that picks another version keeps it, everyone else gets `PRODUCTION_VERSION` (`DEFAULT_VERSION` in `versions.ts`; staging's default is still v1). The product owner called this temporary, to be cleaned up later. Pins on production still ignore the version (`IS_PRODUCTION` in `DemoAnnotator`). **Since U075 production offers three versions with its own numbers** — `PRODUCTION_VERSIONS` in `versions.ts`: production v1 = staging v3, v2 = staging v4, v3 = staging v5 (the default). From U055 to U075 it was two: v1 = staging v4, v2 = staging v5. Only the labels differ: `data-ui-version`, `useUiVersion()`, the stored choice and click insights all carry the staging id, so "prod v3" shows up as 5 in the data. Re-point the mapping there; nothing else knows production's numbers. New experiments go
in as a new version first; promoting one to the default is a separate,
explicit step. Versions are cumulative since U038: v2's CSS is scoped
`:root[data-ui-version]` (any version above 1) and code checks
`useUiVersion() >= N`, so **v3 = v2 + the change sheet summary and builds kept
in the thread**.
**v4 = v3 + first-run onboarding** (U047): `/welcome`, shown after a first
sign-in/sign-up on a browser (`aurelia.onboarding` in localStorage — there
are no accounts); Settings → Replay onboarding runs it again.
**v4 also carries the J039 first-time fixes (U050):** a sentence typed on Home
pre-fills onboarding and becomes the first brief; every path opens a thread of
the person's own (never the demo one) whose deck follows their goal; the free
limit counts only after the first build; the first build starts a five-chapter
journey (`lib/journey.ts`, `aurelia.journey`) — the player asks "How do you feel
now?" instead of showing demo progress, offers a calendar (.ics) reminder, and
signed-in Home leads with the next chapter and drops the marketing blocks;
Quick Start Play plays before sign-in; Connect starts all off.
**v4 also carries the J038 simplification (U051, D1–D7):** below `lg` four
bottom tabs (`components/ui/TabBar.tsx`) — Create (`/home`), Discover
(`/explore`), Progress (`/wellness`), Me (`/profile`) — replace the hamburger
(every `aria-label="Open menu"` is hidden by `versions.css` in v4; the chat has
Back instead); the desktop sidebar names the same four. Library is
`/sessions` (Created / Played, edit only your own); the coin balance shows only
in Me, Invite and a challenge (`CoinPill always`); `/progress/:slug` redirects
to Session details or Analysis; others' player sheet is one Recreate + Session
details; the chat's deck opens the "+" sheet as the one list of changes. The
v4 CSS is written for `data-ui-version='4'` exactly — a v5 that keeps the tabs
must widen it — v5 does (`:is([data-ui-version='4'],[data-ui-version='5'])`).
**v5 = v4 + the first real user interviews (U053, J049), staging only:**
progress told in words from the person's own check-ins (`FeelingProgress`,
`feelingSummary`) with no sample analytics anywhere; a Why? on each suggested
change; the wearable asked for in onboarding (`aurelia.onboarding.wearable`,
example readings until a backend exists); a journal in `aurelia.journey`;
community without ranks. Production stays on v4 until asked.
**v6 = v5 + Data sources as one list with a connect flow, and Progress analytics read from the AI brain (U178), staging only** (`RELEASES.uiV6`; not in `PRODUCTION_VERSIONS`).
**v7 = v6 + the Coach Planner (U182), staging only** (`RELEASES.uiV7`; not in `PRODUCTION_VERSIONS`): Progress → Plan, up to 3 StateFlips with game plans from the chapter time model, re-planned after each check-in.
**v14 = v13 + a new Progress (U285) and one ask bar on every menu (U289)**, staging only (`RELEASES.uiV14`; `useV14()`, `src/v14/`): `AskDockV14` sits above the tab bar on Create (after the hero composer scrolls away), Discover, Progress and Me, sticky in the page flow; words and rules in `src/v14/askDock.ts`.
**v15 = v14 + guided journeys (U291)**, staging only (`RELEASES.uiV15`; not in `PRODUCTION_VERSIONS`; `useV15()`, `src/v15/`; `useV13()` and `useV14()` are true on 15, `isV9Branch` excludes it, and every `[data-ui-version='14']` CSS selector also lists 15): Create opens with Start your first StateFlip (`/start`: two questions, one StateFlip with why and what it takes, Begin plays chapter 1); five milestones from the plan (`milestones.ts`) as a path on Progress with a moment when one is reached; coach moments (`coach.ts`: missed night, stall, streak, tonight) at the top of Create and Progress and as the chat's first message; journey events in system language (`events.ts`, click insights `type: 'event'`) with funnels in `/__demo/insights`. `?journey=new|first|tonight|streak|missed|stall|easier|halfway` loads a labelled review sample. Scored on the Dashboard as design 15 (the live design's walk plus `V15_OFFERS`, assumed effects).
**v18 = v15 + a living light, motion, sound and the plan's moments as interactions (U376, J489)**, staging only (`RELEASES.uiV18`; `useV18()`, `src/v18/`): **built on v15, not on v17** (`lineOn` in `src/versions/inherits.ts` takes a base: `useV13()` to `useV15()` are true on 18, `useV16()` and `useV17()` are not; every `[data-ui-version='15']` CSS selector also lists 18). Today (`TodayV18`: the coach moment, one sun to tap, a guided minute of breathing, the plan as a road), Start (`StartV18`), a dusk player whose chapter ends in a check-in on one scale (`PlayerV18`; `?land=feel` opens it there for review), the milestone as a light coming on (`MomentV18`), Journey as a trail (`JourneyV18`), four tabs named Today, Library, Journey, Me, no floating ask. **Sound is made in the browser** (`src/v18/sound.ts`: Web Audio sine waves, no files, one switch `aurelia.v18.sound`, only ever after a tap; its rules are tested). v18's look is `src/v18/v18.css`, loaded only with its lazy screens; an entry animation there must be written `:root[data-ui-version='18'] .x.x`, or v2's scroll reveal (`.u-page :is(section, article, li)`) takes it and leaves the element invisible. The audit, sound rules and roast log are in `docs/design/v18-ux-audit.md`. **A chapter has its own clock (U380, J498):** `src/v18/practice.ts` turns a brain-v4 practice and the chosen minutes into cues that end exactly on time; the recording under it is only a bed on a loop, so never read the audio element for a chapter's length or end. A chapter starts from the tap that opens it (`useBeginChapter`; browsers allow sound only there), counts when it ends whether or not the check-in is answered (`src/v18/store.ts` plays, `journeyProgress`' `unanswered`), and can be carried on. `?speed=30` runs a chapter faster for a review. On v18 everything typed goes through `needsHelp` (`src/v18/safety.ts`, generated rules from brain v4: `node scripts/v18-safety.mjs`) before anything answers; one health question at Start filters practices. v1 to v17 and production have neither.
**v19 = v18 + the brain's own plan for each night (U388, J504)**, staging only (`RELEASES.uiV19`; `useV19()`, `src/v19/`): **built on v18** (`LINE` base 18, followed to v15, so `useV18()` is true and `useV16()`/`useV17()` are not; every `[data-ui-version='18']` selector also lists 19). The practice, its length and the reason come from brain v6 through `src/v19/brainPack.json` (**generated**: `brain-v6.mjs --write`, then `node scripts/v19-brain.mjs`; never edit it), read by `src/v19/brain.ts`, whose picks a test holds equal to the brain's. Eight health notes, changeable in Me (`aurelia.v19.health`); which kind each chapter was (`aurelia.v19.kinds`); Journey says where the plan stands, from check-ins. The v18 screens branch on `useV19()`. Audit: `docs/design/v19-ux-audit.md`. The mini backend runs locally with `npm run mb:dev` (in memory, mock AI, never deployed).
**v20 = v19 + care between chapters (U391, J506)**, staging only (`RELEASES.uiV20`; `useV20()`, `src/v20/`): **built on v19** (`LINE` base 19, so `useV18()` and `useV19()` are true; every `[data-ui-version='19']` selector also lists 20: `sh scripts/widen-version.sh 19 20` does it for a new version). A reminder as a calendar file asked once after the first chapter and changeable in Me (`aurelia.v20.reminder`); "Something for right now" on Today (three minutes, does not count as a chapter); a word for the feeling after a chapter (`aurelia.v20.words`); "How was the night?" the next morning (`aurelia.v20.nights`); milestones by nights in a week, not in a row (`v20Milestones`); This week on Journey; "practice, not treatment" on the plan. Rules only, no AI. The research, the roast and the weak points: `docs/design/v20-research-and-roast.md`.
**v21 = v20 + micro-interactions (U392, J510)**, staging only (`RELEASES.uiV21`; `useV21()`, `src/v21/`): **built on v20** (`LINE` base 20; `useV18()` to `useV20()` are true). Nothing new is asked of the person: a chosen answer settles with a tick, the right-now sheet slides up with a handle, the three minutes have a breathing light in a ring, the week on Journey is seven days (`weekDays`), an answered card folds away. All of it is `src/v21/v21.css`, imported by `src/v20/CareV20.tsx`; every rule names version 21 and every animation is off under reduce-motion (both tested). Two fixes also reach v20: the reminder question sits under the ask field, and the after screen has a soft edge where it scrolls. Roast and rules: `docs/design/v21-micro-interactions.md`.
**v24 = v23 + what the simulations and evaluations found, in design 8's style (U400, J523; finished in U401, J524)**, staging only (`RELEASES.uiV24`; `useV24()`, `src/v24/`): **built on v23** (`LINE` base 23, so `useV23()` is true and `useV9()` to `useV22()` are false; every CSS list naming 23 also names 24). The standing rule holds (`src/v24/v24.test.ts`: no hex, no px text or leading, radii of the scale or 20 / 48, no dusk colours, no `v18-`/`v21-` classes, no `v18/sound`, every new thing to tap 44px; `finished.test.tsx` adds the contrast of the pairs v24's parts use). **Logic is imported from designs 16 to 20, never their look:** `needsHelp` and `markRisk` (help first: `useHelpFirst` also answers on v24, in the chat, the Create field, the floating ask and the journal line after a chapter; `/help-now` is `HelpV24`; the help row is on Create, Progress, Me, in the chat's menu and first after a check-in of 1 or 2); the brain's pick for the person's goal and health notes (`chapter.ts`: design 8's six goals read as the brain's four plans, an assumption) and the chapter clock (`ChapterV24` on `/play/<own slug>`: a practice that ends on time, then design 8's check-in with `honest`; **the chapter has its own `running` state, the recording is only a bed and may be missing, and it runs only when the tap called `armChapter()`: reached any other way it opens paused**; no cue tones); the health notes (`aurelia.v19.health`), a word, the night and the week (`CareV24`, stores of v19 and v20); the reminder and "Something for right now" (`MoreV24.tsx`: v20's store, times and practices, design 8's `reminderIcs`; right now is three minutes, not counted, inside the health notes, not on a risk day). **Welcome ends on the first chapter** (`OnboardingPage` on v24: `startPlan()` with `planStartV24`, Skip at the bottom; with words typed on Home it keeps design 8's path to the chat). One tap on `NextChapterV24` (Create and Progress) plays; Shorter and Carry on are on it; on a day with risk no chapter is offered. **`PlayDockV24` is a rule of the screen's height** (`motion.css`: on a phone of 740px and taller Play is docked above the tabs, the card's own Play and the floating ask are hidden; under that the card keeps its button): never tie it to scrolling. The floating ask hides over anything marked `data-v24-clear`. **v24 is the exception to "mock data is meant to look real":** play and recreate counts, the profile's Played and Recreated, the live sessions, Recent's rows, the figures under Others, the counts beside categories, the outcome figure on Sessions and the promises in the check-in are not shown (other designs unchanged). Words: "A chapter is one short practice.", "Made by me" / "Played by me", the chat's answer is its first sentence after 22:30 (`words.ts`), nothing "in a row". **Since U422 (J548) the Daily check-in sheet never opens by itself on design 24** (`DailyCheckInGate`; older designs still open it after the first message of the day), and by hand it asks about yesterday only if a chapter ended yesterday (`src/v24/daily.ts`). **Since U403 (J528):** going to type the first message in the chat opens `StartersV24` once (Create's feelings as ready-made first messages, the help row, Type my own); the chapter screen has Finish now (ends the chapter, the check-in follows; `?speed=30` still runs one faster for a review); Data sources shows connected apps and three more (`few`, `FEW_SOURCES`), More lists only the others, a row's + connects that one app. **Since U418 (J544):** disconnecting a data source asks first (`DisconnectV24`, a portalled alert dialog, Keep connected as the default; gated on `DataSourcesV6`’s `few` prop, so designs 6 to 23 keep one tap), and the connected sheet shows the source’s icon and name once (`PermissionCard`’s `asks` puts a shield on the permission card). **Since U404 (J529):** the chapter screen is a small picture and the chapter's lines running like lyrics (every cue of `timeline()`, the one being said larger and in the middle, a tap on a line jumps there with `clock.seek`); the words are the brain's short timed lines, there is no narration or voice yet. **Since U407 (J533):** design 24 is one step rounder and its text is tidied, for the consumer app only (`:root[data-ui-version='24']:not([data-admin])` in `motion.css`: the radius variables 12, 16, 24, 32 are re-pointed to 16, 20, 32, 40, and hand-typed `text-[Npx]` sizes take the nearest step of the type scale with its line height; the admin sets `data-admin` on the root). **One plan for each need** (`src/v24/plans.ts`, `aurelia.v24.plans`): a chat about another need opens that need's own plan (`goalOfWords` reads the person's words, fixed words, an assumption), the plan the person is on stays in `aurelia.journey`, and Progress opens on all of them. **Since U420 (J546) Progress on design 24 is `ProgressV24`** (tools beside the title; since U422 (J548) one pill that opens a sheet of plans, `PlanScopeV24`, never tabs; one summary with the only gold action; then the latest five chats with the total and one See all, the Chats page carrying search, the plan filter, groups by time, 20 at a time and a question before a delete; each card (`ChatRowV24`, shared with the Chats page; since U423 it opens with `NeedMarkV24`, one icon for each need, gold-tinted only for the plan the person is on, and shows a built session as a chip) saying its plan and where it stands and its session when one was built, never a chapter number of its own; picking a plan only shows it; an opened chat has `ChatPlanLineV24` under its header; `OverviewV24` is gone and `ProgressHomeV23` serves design 23 only). **Since U411 (J537): chats, plans and Progress are one story.** Every chat is kept on the device (`aurelia.v24.chats`, with the one that is open) and tagged with the need it is about; `allChats` in the chat context is what lists and counts read; `/chats` (`ChatsPageV24`) lists them with their plan and is linked from Me, Create, Progress and the chat's header; Progress with more than one plan opens on `OverviewV24` (a card for each plan with its own sentence, chapters and chats; a need only talked about is a plan "not started yet", `plansWithChats`), and one plan's page is a tap inside with "All plans" to go back. **Since U408 (J534):** `StartersV24` is offered wherever a chat starts, once each: the Create field, the floating ask and the chat's own field (never over words already typed). **Since U409 (J535):** more than one chat: `ChatSessionContext` keeps the conversation that was open whenever a new one starts (`chats`, `openChat`; in memory, like the thread), an ask from Create starts a chat of its own on v24 (`fresh: true`), and the chat header's Chats button opens `ChatsV24` (the list, New chat). **Since U412 (J538), redone in U415 (J541):** Discover has a review switcher on design 24 (`DiscoverSwitchV24`, ids in `src/v24/discoverLab.ts`): the page as it is and, since U419 (J545), two designs built on the twelve rules of `docs/design/discover-fundamentals.md` (One pick, One filter; lazy `DiscoverVariantsV24`, parts in `discoverParts.tsx`; the rules that code can check are tested: four text styles, one gold action, a card is one link, creators the only circles, headers of three to five words), each with a Trusted Creators section of all eight creators and nothing invented shown (no counts, no creator `role` line); read that study before designing any browse page; the choice is part of `aurelia.v24.look`; remove the switcher and the losers when one is chosen. On every design, nothing moves on hover inside a row that scrolls sideways (`overflow-x: auto` clips vertically too; rule at the end of `motion.css`). **Since U413 (J539):** design 24 has a review panel, “Look” in the staging bar on every page outside the admin (`src/v24/look.ts`, `LookPanelV24`): since U420 (J546) spacing presets (since U421: Now, Tidy, Dense; a 4px grid, one title rule of 24 above and 16 below on Tidy, the gap above a section at least twice the gap under its heading) and type presets (Now, Tidy, Large: scale and weight tokens only, never under 12; the chapter screen and the Create greeting on Large are exempt), both phone-only and answering the scan in `docs/design/v24-spacing-scan.md`, a depth of cards and the Discover designs, each an attribute on the root (`data-v24-space`, `-type`, `-depth`; the Progress looks are gone) with its rules at the end of `motion.css`, and Copy, which gives the choices as text starting “Aurelia look · design 24”. With every control on Now the app is unchanged (tested). **Since U425 (J551) design 24 opens on the product owner’s chosen look** (`LOOK_CHOSEN`: Dense spacing, Tidy type, Soft cards, Discover as One pick; stored under `aurelia.v24.look.2`; “Before” in the panel is the app as first built and Reset returns to the chosen look; the switch box on the Discover page is gone) **and plays design 13’s calm loop on Create before sign-in** (`useHomeAmbientAudio`, `SoundToggleV24`). **Since U424 (J550) design 24 has gradients:** `AuraV24` (a slow gold light behind the top of Progress and Chats; its parent must be `relative isolate`; the stuck title of Progress is clear at the top and solid once scrolled, `useAtTop`), and a gold light that sweeps across the top of every bottom sheet as it opens (a background image on `.u-sheet` and on portalled `rounded-t-*` panels; rules under “GRADIENTS (J550)” at the end of `motion.css`, gold and amber tokens only, still under reduce-motion). **Type roles on a phone (J536)** (`motion.css`, under 1024px, scoped to `#root`, the staging bar excluded): one style for each kind of element on every screen: screen title (every `h1`) 24 / 32 semibold, section heading (`h2`) 18 / 24 semibold, small label over a section 14 / 20 semibold, `h3` 16 / 24 semibold, main button semibold, the sentence under Progress's title 20 / 28, nothing under 12px, no light weight on small text. Sheets are portalled outside the root: write them in the same roles by hand (sheet title `text-style-title font-semibold`). **Not in v24:** the community row behind a link, the chat's own Begin as a chapter, cue tones or motion beyond design 8, anything clinical; design 8's secondary text colour is under AA on white and is recorded by a test, not changed. The inventory (87 rows), what was built and what is still out: `docs/design/v24-feedback-plan.md` §6 and §7.
**v23 = design 8 again + what was asked for by screenshot (U399, J522)**, staging only (`RELEASES.uiV23`; `useV23()`, `src/v23/`). **Standing rule (the product owner, 29 Dec 2026): the UI style and the design system of v23 and v24 stay with design 8.** In code: `src/v23/` holds no colour typed by hand, no text size or line height outside the type scale, and only radii of the scale or the documented raw 20 and 48 (`src/v23/v23.test.ts` fails otherwise); new parts are drawn with design 8's tokens, text styles and parts (`v8-cta`, `ChapterCheckIn`). **Built on 8, not on 9 to 22** (`LINE` base 8): `useV9()` to `useV22()` and `isV9Branch` are false, every `useUiVersion() >= N` up to 8 is true, and every CSS `:is()` list that names version 8 also names 23. What it adds, each from a request that came with a screenshot: the film in Discover's hero (J364, J374); Progress as one calm page (`ProgressHomeV23`: a sentence over the person's own check-ins, the next chapter, Your journey and Data sources as rows, the plan one tap inside the journey; J381, J441, J370) with Others under it (`ImpactV23`, J426); the player from the business owner's markup with the production seek bar (`PlayerV23`; Finish on your own chapter opens design 8's check-in; J401, J441); the floating ask (`AskFabV15`, J426); Sessions instead of Library and Data sources under it in Me (J380, J441); the six-petal thinking mark (J380); "plan" where it said StateFlip (J426). **Not in v23:** `/start`, milestones and coach moments (v15), and everything of v16 to v22; where v15's version of a part read the guided journey, v23's reads `lib/journey.ts`.
**v22 = v21 + the next thing to do as a button with words (U398, J521)**, staging only (`RELEASES.uiV22`; `useV22()`, `src/v22/`): **built on v21** (`LINE` base 21; `useV18()` to `useV21()` are true; every `[data-ui-version='21']` selector also lists 22, `src/v21/v21.css` included). From the blind comparison with design 8 (`docs/reports/ui-battle/`): `NextV22` on Today, on Journey (not when the coach's step is the path itself) and in the chat opener; on a day with risk it is Talk to someone now. The look's four colours are tokens (`dusk/ink`, `muted`, `line`, `sand` in `figma-export.json`; **not in Figma yet**, see `docs/DESIGN-SYSTEM-HISTORY.md`): never type `#331B04`, `#6B5A49`, `#EADFCF` or `#E7DEC9` in `src/v18` to `src/v22` (tested). A new look that needs a value outside the design system: stop and propose a token.
**v17 = v16 + a free redesign after a UX audit (U372, J484)**, staging only (`RELEASES.uiV17`; `useV17()`, `src/v17/`): for a signed-in person `/home` is Tonight (`TonightV17`: one sentence, one action in thumb reach, an ask field; before a plan, the first question); three tabs below `lg` (Tonight, Journey, Me), the library one link away, no floating ask. A first cut: the other screens are v16's. The audit and its measured baseline are in `docs/design/v17-ux-audit.md`.
**v16 = v15 + what the simulations found (U371, J483)**, staging only (`RELEASES.uiV16`; `useV16()`, `src/v16/`): the first question as a list on Create, Play docked in thumb reach, Skip at the bottom, one health card with taps after chapter 1, 44px tap targets, plainer labels. Each change names its finding in `docs/design/v16-simulation-insights.md`. From v13 on a version inherits through `lineOn()` in `src/versions/inherits.ts`, and every `[data-ui-version='15']` CSS selector also lists 16.
**v8 = v7 + a card-based, simple consumer experience (U222), staging only** (`RELEASES.uiV8`; not in `PRODUCTION_VERSIONS`): the "Your journey" story, the recommended-needs swipe deck, short copy on Plan and Data sources, each feature wired to an MVP metric target.
**v9 = v8 + simplicity (U244, A93), staging only** (`RELEASES.uiV9`; not in `PRODUCTION_VERSIONS`): onboarding in three questions, no coins, one Progress view, share only from the journey story, about two thirds fewer words. v8's CSS is widened to `:is([data-ui-version='8'], [data-ui-version='9'])`; v9's own rules are `[data-ui-version='9']` and, since U261, v10 (`:is('9','10')`; v8's and the tab bar's lists include 10 too).
**v10 = v9 + the seven approved features on screen (U261, J350; A99), staging only** (`RELEASES.uiV10`; not in `PRODUCTION_VERSIONS`; code checks `useV10()` in `src/v10/useV10.ts` = `useUiVersion() >= 10 && RELEASES.uiV10`): onboarding is the first chapter in three minutes (three questions, crisis → route to care with no session, clarify question, honest wait on the Fast preset's timing, ready-made chapter after 40 s); a plan for every brief on Create and in chat; the check-in that steers in a portalled sheet over your own chapter (fills the daily check-in, once a day kept); pace, one reminder (.ics) and health notes in Settings; Get help now (`/help-now`, no sign-in) in Me and chat; safety notes on Session details; proactive chat opens with the plan chapter; Progress's story is the monthly recap (example month until three own check-ins). The screens live in `src/v10/` and are only ever `lazy()`-imported, because they import the AI brain (`src/brain`); pages may statically import only `useV10` and `store` (tested in `src/versions/v10.test.ts`). Admin → v10 before / after.
